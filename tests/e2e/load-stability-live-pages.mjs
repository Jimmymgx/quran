import { B, launch } from '../lib/env.mjs';
const N = Number(process.env.N ?? 12);
const b = await launch();
for (const base of [B]) {
  const fails = {}, errs = {};
  let loads = 0;
  for (const route of ['/teacher/live', '/student/live']) {
    for (let i = 0; i < N; i++) {
      const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
      p.on('requestfailed', (r) => { const k = `${r.failure()?.errorText} ${r.resourceType()} ${new URL(r.url()).pathname}`; fails[k] = (fails[k] ?? 0) + 1; });
      p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) { const k = m.text().slice(0, 120); errs[k] = (errs[k] ?? 0) + 1; } });
      p.on('pageerror', (e) => { const k = 'pageerror ' + String(e).slice(0, 120); errs[k] = (errs[k] ?? 0) + 1; });
      try { await p.goto(base + route, { waitUntil: 'networkidle', timeout: 20000 }); await p.waitForTimeout(150); loads++; } catch (e) { fails['goto ' + String(e).split('\n')[0].slice(0, 80)] = (fails['goto ' + String(e).split('\n')[0].slice(0, 80)] ?? 0) + 1; }
      await p.close();
    }
  }
  console.log(base, 'loads ok', loads, 'of', 2 * N, '\n  failed requests:', JSON.stringify(fails), '\n  console:', JSON.stringify(errs));
}
await b.close();
