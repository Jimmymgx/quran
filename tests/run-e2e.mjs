// Runs the end-to-end checks one after another against BASE_URL and prints a summary.
// Usage: node tests/run-e2e.mjs [name-fragment ...]   e.g.  node tests/run-e2e.mjs recitation
// A check fails when its output contains a line starting with FAIL or the process exits non-zero.
// The load-* checks are diagnostics (they print timings) and are not part of the default run.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'e2e');
const only = process.argv.slice(2);
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.mjs'))
  .filter((f) => (only.length ? only.some((o) => f.includes(o)) : !f.startsWith('load-')));
let failed = 0;
for (const f of files) {
  const r = spawnSync(process.execPath, [path.join(dir, f)], { encoding: 'utf8', timeout: 600000 });
  const out = (r.stdout ?? '') + (r.stderr ?? '');
  const pass = (out.match(/^PASS/gm) ?? []).length;
  const fail = (out.match(/^FAIL/gm) ?? []).length;
  const bad = fail > 0 || r.status !== 0;
  if (bad) failed++;
  console.log(`${bad ? 'FAIL' : 'ok  '} ${f}  (${pass} pass, ${fail} fail${r.status ? `, exit ${r.status}` : ''})`);
  if (bad) console.log(out.split('\n').filter((l) => /^FAIL|Error/.test(l)).slice(0, 8).map((l) => '      ' + l).join('\n'));
}
console.log(failed ? `\n${failed} check file(s) failed` : '\nall check files passed');
process.exit(failed ? 1 : 0);
