import { B, launch, routes } from '../lib/env.mjs';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const b = await launch();
const out = { console: {}, overflow: {}, axe: {}, headings: {}, hrefs: {}, small: {}, imgs: {} };
const add = (k, key, route) => { (out[k][key] ??= new Set()).add(route); };
for (const width of (process.env.W ? process.env.W.split(',').map(Number) : [1440, 390, 360, 430, 768, 1024, 1280, 1920, 2560])) {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  let cur = '';
  p.on('pageerror', (e) => add('console', String(e).slice(0, 200), `${cur}@${width}`));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) add('console', m.text().slice(0, 200), `${cur}@${width}`); });
  p.on('response', (r) => { if (r.status() >= 400) add('console', `HTTP ${r.status()} ${r.url()}`, `${cur}@${width}`); });
  for (const route of routes) {
    cur = route;
    await p.goto(B + route, { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);
    // scroll through so reveal-on-scroll content is mounted and visible
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
    await p.waitForTimeout(400);
    const info = await p.evaluate((w) => {
      const vw = document.documentElement.clientWidth;
      const over = document.documentElement.scrollWidth - vw;
      const desc = (e) => `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ').slice(0, 4).join('.')} "${(e.textContent || '').trim().slice(0, 30)}"`;
      const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden'; };
      const hs = [...document.querySelectorAll('h1,h2,h3,h4')].filter(vis).map((h) => +h.tagName[1]);
      const small = w <= 430 ? [...document.querySelectorAll('button,a[href],input,select,textarea,[role=button]')].filter((e) => {
        if (!vis(e) || e.closest('.sr-only') || e.classList.contains('sr-only')) return false;
        if (e.tagName === 'A' && getComputedStyle(e).display === 'inline') return false;
        if (e.getAttribute('role') === 'button' && e.tagName === 'SPAN') return false;
        const t = ['checkbox', 'radio'].includes(e.type) ? e.closest('label') ?? e : e;
        const r = t.getBoundingClientRect();
        return r.width < 32 || r.height < 32;
      }).map((e) => `${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)} ${desc(e)}`) : [];
      return {
        over,
        offenders: over > 0 ? [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1; }).slice(0, 4).map(desc) : [],
        hs, small,
        hrefs: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
        ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
        broken: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
        title: document.title,
      };
    }, width);
    if (info.over > 0) add('overflow', `${route}@${width} +${info.over}px ${info.offenders.join(' | ')}`, route);
    info.broken.forEach((s) => add('imgs', s, route));
    info.small.forEach((s) => add('small', s, route));
    if (width === 1440) {
      const h1 = info.hs.filter((x) => x === 1).length;
      if (h1 !== 1) add('headings', `h1 count ${h1}`, route);
      let prev = 0;
      for (const h of info.hs) { if (prev && h > prev + 1) add('headings', `skip h${prev}->h${h}`, route); prev = h; }
      add('headings', `title: ${info.title}`, route);
      for (const href of info.hrefs) {
        if (href.startsWith('#')) { if (href === '#' || !info.ids.includes(href.slice(1))) add('hrefs', `anchor ${href}`, route); }
        else add('hrefs', href, route);
      }
    }
    if (width === 1440 || width === 390) {
      await p.addScriptTag({ content: axe });
      const res = await p.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.slice(0, 6).map((n) => `${n.target.join(' ')} :: ${n.html.slice(0, 110)} :: ${(n.any[0]?.message ?? '').slice(0, 130)}`) })));
      for (const v of res) for (const n of v.nodes) add('axe', `[${v.impact}] ${v.id} ${n}`, `${route}@${width}`);
    }
  }
  await ctx.close();
  console.log('done', width);
}
await b.close();
fs.writeFileSync('r10a.json', JSON.stringify(out, (k, v) => (v instanceof Set ? [...v] : v), 1));
