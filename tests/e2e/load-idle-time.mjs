import { B, launch } from '../lib/env.mjs';
const b = await launch();
for (const base of [B]) {
  const p = await b.newPage();
  const t = Date.now(); const reqs = new Set();
  p.on('request', (r) => reqs.add(r.url())); p.on('requestfinished', (r) => reqs.delete(r.url())); p.on('requestfailed', (r) => { console.log('FAILED', r.failure()?.errorText, r.url()); reqs.delete(r.url()); });
  try { await p.goto(base + '/student/live', { waitUntil: 'networkidle', timeout: 15000 }); console.log(base, 'idle after', Date.now() - t, 'ms'); }
  catch (e) { console.log(base, 'TIMEOUT; pending:', [...reqs]); }
  await p.close();
}
await b.close();
