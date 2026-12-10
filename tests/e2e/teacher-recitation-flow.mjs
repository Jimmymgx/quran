import { B, launch } from '../lib/env.mjs';
import { rate } from '../lib/score.mjs';
const b = await launch();
const errors = [];
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('pageerror', (e) => errors.push(String(e)));
p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
const ok = (n, c) => console.log(c ? 'PASS' : 'FAIL', n);

// finishing a surah: no homework is invented
await p.goto(`${B}/teacher/recitation?student=s1`, { waitUntil: 'networkidle' });
const form = p.locator('form[aria-label^="تسميع"]');
await rate(form);
ok('no fields until picked', (await form.getByLabel('السورة').count()) === 1 && (await form.getByRole('button', { name: 'اختيار المقطع' }).isVisible()));
await form.getByRole('button', { name: 'اختيار المقطع' }).click();
ok('picker opens on next surah', (await form.getByLabel('السورة').nth(1).inputValue()) === '79');
await p.reload({ waitUntil: 'networkidle' });
await rate(form);
await form.getByRole('button', { name: 'حفظ التسميع' }).click();
await p.evaluate(() => { history.pushState({}, '', '/teacher/students/s1'); dispatchEvent(new PopStateEvent('popstate')); });
await p.waitForTimeout(700);
ok('saved without homework', await p.getByText('لا واجب محدد').isVisible());

// charts below the fold, scrolled into view
await p.locator('section[aria-label="تطور الدرجة"]').scrollIntoViewIfNeeded();
await p.waitForTimeout(1400);
await p.screenshot({ path: 'r6-chart.png' });
await p.goto(`${B}/teacher/grades`, { waitUntil: 'networkidle' });
await p.locator('section[aria-label="توزيع التقديرات"]').scrollIntoViewIfNeeded();
await p.waitForTimeout(1400);
await p.screenshot({ path: 'r6-bars.png' });

const m = await b.newPage({ viewport: { width: 390, height: 844 } });
await m.goto(`${B}/teacher/students/s1`, { waitUntil: 'networkidle' });
await m.waitForTimeout(900);
await m.screenshot({ path: 'r6m-profile.png' });
await m.goto(`${B}/teacher/exams`, { waitUntil: 'networkidle' });
await m.getByRole('button', { name: 'طلب اختبار' }).click();
await m.waitForTimeout(500);
await m.screenshot({ path: 'r6m-dialog.png' });
console.log('errors', errors.length, errors.slice(0, 4));
await b.close();
