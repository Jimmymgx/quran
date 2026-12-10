import { B, launch } from '../lib/env.mjs';
const b = await launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(B + '/teacher', { waitUntil: 'networkidle' }); await p.waitForTimeout(900);
await p.screenshot({ path: 'r4-teacher.png' });
const m = await b.newPage({ viewport: { width: 360, height: 700 }, deviceScaleFactor: 2 });
await m.goto(B + '/admin', { waitUntil: 'networkidle' }); await m.waitForTimeout(600);
await m.getByRole('button', { name: 'بحث' }).click(); await m.getByRole('combobox').filter({ visible: true }).fill('حلقة'); await m.waitForTimeout(500);
await m.screenshot({ path: 'r4-m-search.png', clip: { x: 0, y: 0, width: 360, height: 330 } });
// regression: public pages still render without errors
const errs = []; const q = await b.newPage(); q.on('pageerror', e => errs.push(String(e))); q.on('console', e => e.type() === 'error' && errs.push(e.text()));
for (const path of ['/', '/login', '/apply', '/design-system']) { await q.goto(B + '' + path, { waitUntil: 'networkidle' }); }
await q.goto(B + '/login', { waitUntil: 'networkidle' }); await q.locator('button[type=submit]').click(); await q.waitForTimeout(500);
console.log('login ->', new URL(q.url()).pathname, 'errors', errs.length, errs.slice(0, 3));
await b.close();
