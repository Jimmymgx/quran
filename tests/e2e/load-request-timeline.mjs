import { B, launch } from '../lib/env.mjs';
const b = await launch();
for (const base of [B]) {
  for (let i = 0; i < 3; i++) {
    const p = await b.newPage(); const t0 = Date.now(); const log = [];
    p.on('requestfinished', async (r) => log.push([Date.now() - t0, r.url().replace(base, '').slice(0, 50)]));
    p.on('requestfailed', (r) => log.push([Date.now() - t0, 'FAILED ' + r.failure()?.errorText + ' ' + r.url().slice(0, 60)]));
    await p.goto(base + '/student/live', { waitUntil: 'load' });
    const loaded = Date.now() - t0;
    await p.waitForLoadState('networkidle');
    console.log(base, 'load', loaded, 'ms, idle', Date.now() - t0, 'ms; last requests', JSON.stringify(log.slice(-3)));
    await p.close();
  }
}
await b.close();
