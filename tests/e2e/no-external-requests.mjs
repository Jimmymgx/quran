// The app must not depend on any third-party origin (fonts included), and the three self-hosted
// families must actually load from this origin.
import { B, launch, routes } from '../lib/env.mjs';

const b = await launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const origin = new URL(B).origin;
const external = new Set();
const failed = [];
p.on('request', (r) => { const u = r.url(); if (!u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('blob:')) external.add(u); });
p.on('requestfailed', (r) => failed.push(`${r.failure()?.errorText} ${r.url()}`));
const fontFiles = new Set();
p.on('response', (r) => { if (/\.woff2?$/.test(new URL(r.url()).pathname)) fontFiles.add(new URL(r.url()).pathname + ' ' + r.status()); });

for (const route of routes.filter((r) => !r.includes('nope'))) await p.goto(B + route, { waitUntil: 'networkidle' });
await p.goto(B + '/', { waitUntil: 'networkidle' });
const loaded = await p.evaluate(async () => {
  await document.fonts.ready;
  return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`);
});
const need = ['IBM Plex Sans Arabic 400', 'IBM Plex Sans Arabic 600', 'IBM Plex Sans Arabic 700'];
const has = (n) => loaded.some((l) => l.replace(/"/g, '') === n);
const ok = (n, c) => console.log(c ? 'PASS' : 'FAIL', n);
ok('no request leaves the app origin', external.size === 0);
if (external.size) console.log([...external]);
ok('no failed requests', failed.length === 0);
if (failed.length) console.log(failed);
ok('fonts are served from /fonts/', [...fontFiles].length > 0 && [...fontFiles].every((f) => f.startsWith('/fonts/') && (f.endsWith(' 200') || f.endsWith(' 304'))));
for (const n of need) ok(`font loaded: ${n}`, has(n));
console.log('loaded faces on /:', loaded.join(', '));
// The Mushaf panel of the live classroom uses Amiri Quran.
await p.goto(B + '/student/live', { waitUntil: 'networkidle' });
const live = await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')); });
ok('font loaded: Amiri Quran (live classroom)', live.includes('Amiri Quran'));
console.log('font files:', [...fontFiles].join(', '));
await b.close();
