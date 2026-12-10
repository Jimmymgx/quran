import { B, launch } from '../lib/env.mjs';
const b = await launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
for (const [w, dpr] of [[360, 3], [390, 3], [768, 2], [1024, 2], [1280, 1], [1440, 1], [1920, 1]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: dpr, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(B + '/', { waitUntil: 'networkidle' });
  const img = p.locator('img[src*="home/about"]');
  await img.scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
  const r = await img.evaluate((e) => { const b = e.getBoundingClientRect(); const f = e.parentElement.parentElement.getBoundingClientRect(); return { frame: [Math.round(f.width), Math.round(f.height)], img: [Math.round(b.width), Math.round(b.height)], natural: [e.naturalWidth, e.naturalHeight], current: e.currentSrc.split('/').pop() }; });
  const need = Math.round(r.frame[0] * dpr);
  console.log(`${w}px @${dpr}x frame ${r.frame.join('×')} needs ≥${need}px wide, file ${r.natural[0]}px → ${r.natural[0] >= need ? 'sharp' : 'upscaled ' + (need / r.natural[0]).toFixed(2) + '×'}`);
  if ([390, 768, 1440].includes(w)) await p.locator('section#about, #about').first().screenshot({ path: `r101-about-${w}.png` });
  await ctx.close();
}
await b.close();
