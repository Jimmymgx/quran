import { B, launch, routes } from '../lib/env.mjs';
const b = await launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', acceptDownloads: true });
await ctx.addInitScript(() => { window.__fx = 0; window.print = () => { window.__fx++; }; const c = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) window.__fx++; return c.call(this); }; });
const p = await ctx.newPage();
const errors = [];
p.on('pageerror', (e) => errors.push(`${p.url()} ${String(e).slice(0, 150)}`));
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(`${p.url()} ${m.text().slice(0, 150)}`); });
let clicked = 0; const dead = [], failed = [];
const sel = 'button, [role=button], summary';
const sig = () => p.evaluate(() => [location.href, window.__fx, scrollY, document.body.innerHTML.length, document.body.innerHTML, [...document.querySelectorAll('input,select,textarea')].map((e) => e.value + e.checked + e.type).join()].join('|'));
const load = async (r) => { await p.goto(B + r, { waitUntil: 'networkidle' }); await p.waitForTimeout(250); };
for (const route of routes) {
  await load(route);
  const list = await p.$$eval(sel, (els) => {
    const seen = {};
    return els.map((e, i) => {
      const r = e.getBoundingClientRect();
      const key = `${e.className}|${(e.getAttribute('aria-label') ?? e.textContent).replace(/[0-9٠-٩]+/g, '#').slice(0, 25)}`;
      const shape = String(e.className);
      seen[shape] = (seen[shape] ?? 0) + 1;
      const skip = !r.width || e.disabled || seen[shape] > 4 || e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-selected') === 'true' || e.getAttribute('aria-current') === 'true';
      return skip ? null : { i, name: (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 40), chart: shape.includes('cursor-default') };
    }).filter(Boolean);
  });
  for (const t of list) {
    if (t.chart) continue;
    await load(route);
    const el = (await p.$$(sel))[t.i];
    if (!el) continue;
    try {
      await el.scrollIntoViewIfNeeded({ timeout: 2000 });
      await p.waitForTimeout(150);
      const before = await sig();
      await el.click({ timeout: 2500 });
      await p.waitForTimeout(350);
      clicked++;
      if (before === (await sig())) dead.push(`${route} :: ${t.name}`);
    } catch (e) { failed.push(`${route} :: ${t.name} :: ${String(e).split('\n')[0].slice(0, 80)}`); }
  }
}
console.log('clicked', clicked);
console.log('NO EFFECT', dead.length); dead.forEach((d) => console.log('  ', d));
console.log('FAILED', failed.length); failed.forEach((d) => console.log('  ', d));
console.log('errors', errors.length); [...new Set(errors)].slice(0, 20).forEach((d) => console.log('  ', d));
await b.close();
