import { B, launch } from '../lib/env.mjs';
import { rate } from '../lib/score.mjs';
const b = await launch();
const errors = [];
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('React Router Future')) errors.push(m.text().slice(0, 200)); });
p.on('pageerror', (e) => errors.push(String(e)));
p.setDefaultTimeout(5000);
const ok = (n, c) => console.log(c ? 'PASS' : 'FAIL', n);
const ar = (s) => Number(String(s).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d]/g, ''));
// in-app navigation, so the in-memory demo store survives (also across roles)
const go = async (u) => { await p.evaluate((x) => { history.pushState({}, '', x); dispatchEvent(new PopStateEvent('popstate')); }, u); await p.waitForTimeout(500); };
const dialog = () => p.getByRole('dialog');
const settle = () => p.waitForTimeout(400);
const step = async (name, fn) => { try { await fn(); } catch (e) { console.log('FAIL', name, String(e).split('\n')[0]); await p.screenshot({ path: `r6-fail-${name}.png` }); await p.keyboard.press('Escape'); await settle(); } };
const queue = () => p.locator('section[aria-label="بانتظار التسميع"] li');

await p.goto(`${B}/teacher`, { waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
await p.screenshot({ path: 'r6-overview.png', fullPage: true });
const waitingAtStart = await queue().count();
console.log('waiting', waitingAtStart);

await step('logger', async () => {
  ok('live session shown', await p.getByText('حلقتك جارية الآن').isVisible());
  await queue().first().getByRole('link', { name: /^تسميع/ }).click();
  await settle();
  const form = p.locator('form[aria-label^="تسميع"]');
  const name = await form.locator('h2').textContent();
  await p.screenshot({ path: 'r6-logger.png', fullPage: true });
  const total = () => form.getByTestId('recitation-total').textContent();
  ok('starts unassessed', (await total()) === '—' && (await form.getByText('لم يُقيَّم').count()) === 4);
  await rate(form, [20, 10, 15, 10]);
  ok('total recalculates', ar(await total()) === 55);
  ok('weak grade suggests repeat', await form.getByText('إعادة المقطع نفسه').isVisible());
  await form.getByLabel('السورة').first().selectOption('78');
  await form.getByLabel('إلى الآية').first().fill('41');
  ok('out of range blocks save', (await form.getByRole('button', { name: 'حفظ التسميع' }).isDisabled()) && (await form.getByText('نطاق غير صحيح').first().isVisible()));
  await form.getByLabel('من الآية').first().fill('1');
  await form.getByLabel('إلى الآية').first().fill('20');
  ok('juz and page from metadata', await form.getByText('الجزء ٣٠ · صفحة ٥٨٢ من مصحف المدينة').first().isVisible());
  await form.getByRole('slider', { name: 'الحفظ' }).fill('45');
  await p.waitForTimeout(100);
  ok('continuation suggested', (await form.getByLabel('من الآية').nth(1).inputValue()) === '21');
  await form.getByRole('button', { name: 'الغنة' }).click();
  await form.getByRole('button', { name: 'حفظ التسميع' }).click();
  await settle();
  ok('moves to next student', (await form.locator('h2').textContent()) !== name);
  ok('roster marks done', (await p.locator('aside[aria-label="طلاب الحلقة"] li', { hasText: name }).textContent()).includes('سُمّع'));
  await go('/teacher');
  ok('queue shrinks', (await queue().count()) === waitingAtStart - 1);
  await p.getByRole('combobox').fill(name);
  await p.keyboard.press('Enter');
  await settle();
  ok('search opens profile', /\/teacher\/students\/s\d+/.test(p.url()));
  const log = p.locator('section[aria-label="سجل التسميع"]');
  ok('profile shows new record', (await log.locator('li').first().textContent()).includes('اليوم'));
  await p.screenshot({ path: 'r6-profile.png', fullPage: true });
  const id = p.url().split('/').pop();
  await go(`/admin/students/${id}`);
  ok('admin sees the recitation', (await p.locator('section[aria-label="سجل التسميع"] li').first().textContent()).includes('النبأ'));
});

await step('attendance', async () => {
  await go('/teacher/attendance');
  await p.screenshot({ path: 'r6-attendance.png', fullPage: true });
  const save = p.getByRole('button', { name: 'حفظ الحضور' });
  ok('save disabled until all marked', await save.isDisabled());
  await p.getByRole('button', { name: 'الكل حاضر' }).click();
  await p.locator('form fieldset').first().getByText('غائب', { exact: true }).click();
  await save.click();
  await settle();
  ok('saved state shown', await p.getByText('· مسجّل').isVisible());
  ok('nothing left to save', await save.isDisabled());
  const absent = await p.locator('form fieldset legend').first().textContent();
  await go('/teacher');
  ok('overview knows attendance', await p.getByText('الحضور مسجّل').isVisible());
  ok('absent student leaves queue', (await queue().filter({ hasText: absent }).count()) === 0);
});

await step('exams', async () => {
  await go('/teacher/exams');
  const badge = () => p.locator('aside nav a[href="/teacher/exams"] [aria-label$="بانتظار الإجراء"]').textContent();
  const before = ar(await badge());
  await p.getByRole('button', { name: 'طلب اختبار' }).first().click();
  const who = await dialog().getByLabel('الطالب').locator('option:checked').textContent();
  await dialog().getByRole('button', { name: 'رفع الطلب' }).click();
  await settle();
  ok('badge +1', ar(await badge()) === before + 1);
  await p.screenshot({ path: 'r6-exams.png', fullPage: true });
  await go('/admin/exams');
  ok('admin receives request', await p.getByRole('link', { name: who }).first().isVisible());
  await go('/teacher/exams');
  await p.locator('section[aria-label="بانتظار تحديد الموعد"] li', { hasText: who }).getByRole('button', { name: 'سحب الطلب' }).click();
  await dialog().getByRole('button', { name: 'سحب الطلب' }).click();
  await settle();
  ok('withdraw restores badge', ar(await badge()) === before);
});

await step('notes', async () => {
  await go('/teacher/notes');
  const items = () => p.getByRole('button', { name: /^حذف ملاحظة/ });
  const before = await items().count();
  await p.getByRole('button', { name: 'ملاحظة جديدة' }).click();
  await dialog().getByLabel('نص الملاحظة').fill('ملاحظة للاختبار');
  await dialog().getByRole('checkbox').check();
  await dialog().getByRole('button', { name: 'حفظ الملاحظة' }).click();
  await settle();
  ok('note added', (await items().count()) === before + 1);
  await p.screenshot({ path: 'r6-notes.png' });
  await p.getByLabel('توصيات ولي الأمر فقط').check();
  ok('parent filter', (await items().count()) === 2);
  await items().first().click();
  await dialog().getByRole('button', { name: 'حذف' }).click();
  await settle();
  ok('note deleted', (await items().count()) === 1);
});

await step('lists', async () => {
  await go('/teacher/students');
  await p.screenshot({ path: 'r6-students.png' });
  await p.getByLabel('الحلقة', { exact: true }).selectOption('h4');
  await settle();
  ok('halaqa filter', (await p.locator('tbody tr').count()) === 3);
  await go('/teacher/grades');
  await p.waitForTimeout(800);
  await p.screenshot({ path: 'r6-grades.png', fullPage: true });
  ok('grades rows', (await p.locator('tbody tr').count()) === 8);
  await go('/teacher/students/s4');
  ok('other teacher student hidden', await p.getByText('هذا الطالب ليس ضمن طلابك').isVisible());
  await go('/teacher/live');
  const main = p.getByRole('main');
  ok('live classroom open with its tools', (await main.getByRole('toolbar', { name: 'أدوات المعلم' }).isVisible())
    && (await main.getByText('غرفة تجريبية').first().isVisible()) && (await main.getByRole('list', { name: 'دور التسميع' }).isVisible()));
  const toggle = async (label) => {
    await go('/admin/schedule');
    await p.locator('section[aria-label^="السبت"] button', { hasText: 'حلقة براعم الإتقان' }).click();
    await dialog().getByRole('button', { name: label }).click();
    await settle();
  };
  await toggle('إلغاء هذه الجلسة');
  await go('/teacher/live');
  ok('out of session: empty state with a working link', (await main.getByText('لا حلقة جارية الآن').isVisible())
    && (await main.getByRole('link', { name: 'سجل التسميع' }).isVisible()) && (await main.getByRole('toolbar').count()) === 0);
  await toggle('إعادة هذه الجلسة');
  await go('/teacher/live');
  await p.getByRole('button', { name: /^الإشعارات/ }).click();
  ok('teacher notices', (await p.getByRole('region', { name: 'الإشعارات' }).locator('li').count()) >= 1);
  await p.keyboard.press('Escape');
});

const routes = ['/teacher', '/teacher/recitation', '/teacher/students', '/teacher/students/s1', '/teacher/attendance', '/teacher/grades', '/teacher/exams', '/teacher/notes', '/teacher/live'];
const over = [];
for (const w of [360, 390, 430, 768, 1024, 1280, 1920]) {
  const q = await b.newPage({ viewport: { width: w, height: 900 } });
  q.on('pageerror', (e) => errors.push(String(e)));
  for (const r of routes) {
    await q.goto(B + r, { waitUntil: 'networkidle' });
    await q.waitForTimeout(200);
    const d = await q.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (d > 0) over.push(`${r}@${w}:${d}`);
    if (w === 390) { await q.waitForTimeout(700); await q.screenshot({ path: `r6m-${r.replace(/\//g, '_')}.png` }); }
    if (w === 1024 && (r === '/teacher/recitation' || r === '/teacher/attendance')) await q.screenshot({ path: `r6t-${r.replace(/\//g, '_')}.png` });
  }
  await q.close();
}
console.log('overflow:', over.length ? over.join(' ') : 'none');
console.log('console errors/warnings:', errors.length, errors.slice(0, 6));
await b.close();
