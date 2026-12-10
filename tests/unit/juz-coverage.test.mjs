// Juz segments must cover every verse exactly once and agree with juzOf.
// Runs in plain Node: the TypeScript metadata module is transpiled in memory with esbuild (a dependency of Vite).
import fs from 'node:fs';
import { transformSync } from 'esbuild';

const src = fs.readFileSync(new URL('../../src/data/quranMeta.ts', import.meta.url), 'utf8');
const { code } = transformSync(src, { loader: 'ts', format: 'esm' });
const m = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));

let total = 0;
let bad = 0;
let prev = [1, 0];
for (let j = 1; j <= 30; j++) {
  for (const s of m.juzSegments(j)) {
    const expected = prev[1] === m.ayahCount(prev[0]) ? [prev[0] + 1, 1] : [prev[0], prev[1] + 1];
    if (s.surah !== expected[0] || s.fromAyah !== expected[1]) bad++;
    if (m.juzOf(s.surah, s.fromAyah) !== j || m.juzOf(s.surah, s.toAyah) !== j) bad++;
    total += s.toAyah - s.fromAyah + 1;
    prev = [s.surah, s.toAyah];
  }
}
const pass = total === 6236 && bad === 0 && prev[0] === 114;
console.log(pass ? 'PASS' : 'FAIL', { total, bad, last: prev });
process.exit(pass ? 0 : 1);
