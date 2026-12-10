import { B, launch } from '../lib/env.mjs';
const b = await launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
let bad = 0;
for (let i = 0; i < 6; i++) {
  await p.goto(`${B}/teacher/students`, { waitUntil: 'networkidle' });
  await p.getByLabel('الحلقة', { exact: true }).selectOption('h4');
  const n = await p.locator('tbody tr').count();            // immediately, as the test does
  await p.waitForTimeout(400);
  const m = await p.locator('tbody tr').count();
  if (n !== 3 || m !== 3) { bad++; console.log('run', i, 'immediate', n, 'settled', m); }
}
console.log('mismatches', bad, 'of 6');
await b.close();
