import { B, launch } from '../lib/env.mjs';
import { rate } from '../lib/score.mjs';
const b = await launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.setDefaultTimeout(5000);
const ok = (n, c) => console.log(c ? 'PASS' : 'FAIL', n);
const go = async (u) => { await p.evaluate((x) => { history.pushState({}, '', x); dispatchEvent(new PopStateEvent('popstate')); }, u); await p.waitForTimeout(600); };
const main = p.getByRole('main');
await p.goto(`${B}/admin/applications`, { waitUntil: 'networkidle' });
// schedule a level test for each new application in turn until one can join this teacher's halaqa
const dlg = p.getByRole('dialog');
let name, row;
for (let i = 0; i < 6 && !name; i++) {
  await main.getByRole('button', { name: /^جديدة/ }).click();
  if (!(await main.getByRole('button', { name: 'تحديد موعد الاختبار' }).count())) break;
  const who = (await main.locator('article h2').textContent()).trim();
  await main.getByRole('button', { name: 'تحديد موعد الاختبار' }).click();
  await dlg.locator('button[type=submit], button:has-text("تأكيد الموعد")').last().click();
  await p.waitForTimeout(600);
  await main.getByRole('button', { name: /^بانتظار الاختبار/ }).click();
  await main.locator('ul li button', { hasText: who }).click();
  await main.getByRole('button', { name: 'قبول وإسناد إلى حلقة' }).click();
  const opts = dlg.locator('option', { hasText: 'عبد الرحمن محمود' });
  console.log(who, await dlg.locator('option').count(), 'halaqat,', await opts.count(), 'with t1');
  if (!(await opts.count())) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); continue; }
  await dlg.locator('select').selectOption(await opts.first().getAttribute('value'));
  await dlg.getByRole('button', { name: 'قبول وإضافة' }).click();
  await p.waitForTimeout(600);
  name = who;
}
console.log('accepted', name);
const find = async () => {
  await go('/teacher');
  await p.getByRole('combobox').fill(name);
  await p.keyboard.press('Enter');
  await p.waitForTimeout(600);
  return (await main.getByText('متوسط الدرجة').first().locator('..').textContent());
};
const before = await find();
const id = p.url().split('/').pop();
ok('profile average is a dash before any recitation', (await main.getByText('متوسط الدرجة').first().locator('..').textContent()).includes('—'));
await go(`/teacher/recitation?student=${id}`);
await rate(main, [0, 0, 0, 0]);
await main.getByRole('button', { name: 'حفظ التسميع' }).click();
await p.waitForTimeout(500);
const after = await find();
ok('teacher profile shows zero, not a dash', before.includes('—') && after.includes('٠') && !after.includes('—'));
await go(`/admin/students/${id}`);
ok('admin profile shows zero percent', (await main.getByText('متوسط الدرجة').first().locator('..').textContent()).includes('٠'));
await go(`/teacher/recitation?student=${id}`);
await rate(main, [50, 25, 15, 10]);
await main.getByRole('button', { name: 'حفظ تسميع إضافي' }).click();
await p.waitForTimeout(500);
await go(`/admin/students/${id}`);
ok('zero is averaged in, not overwritten (25)', (await main.getByText('متوسط الدرجة').first().locator('..').textContent()).includes('٢٥'));
await b.close();
