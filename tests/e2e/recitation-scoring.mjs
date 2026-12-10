import { B, launch } from '../lib/env.mjs';
import { rate } from '../lib/score.mjs';
const b = await launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.setDefaultTimeout(5000);
const errors = [];
p.on('pageerror', (e) => errors.push(String(e)));
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text().slice(0, 200)); });
const ok = (n, c) => console.log(c ? 'PASS' : 'FAIL', n);
const go = async (u) => { await p.evaluate((x) => { history.pushState({}, '', x); dispatchEvent(new PopStateEvent('popstate')); }, u); await p.waitForTimeout(500); };
const main = p.getByRole('main');

await p.goto(`${B}/teacher/recitation?student=s1`, { waitUntil: 'networkidle' });
let form = p.locator('form[aria-label^="تسميع"]');
const total = () => form.getByTestId('recitation-total').textContent();
const box = (n) => form.getByRole('textbox', { name: n, exact: true });
const save = () => form.getByRole('button', { name: /^حفظ تسميع|^حفظ التسميع/ });
const before = await form.locator('h2 + p').textContent();
ok('all four unassessed', (await form.getByText('لم يُقيَّم').count()) === 4 && (await total()) === '—');
ok('no homework suggestion yet', await form.getByText('يظهر الواجب المقترح بعد تقييم جميع المعايير').isVisible());
await save().click();
ok('empty save blocked with four messages', (await form.getByRole('alert').count()) === 4 && (await form.locator('h2').textContent()).includes('أحمد') && (await form.locator('h2 + p').textContent()) === before);
ok('focus on first missing', await box('الحفظ').evaluate((e) => e === document.activeElement));
await p.screenshot({ path: 'r101-empty.png', fullPage: true });
await box('الحفظ').fill('٠');
ok('Arabic zero is a score', (await form.getByText('لم يُقيَّم').count()) === 3 && (await box('الحفظ').inputValue()) === '٠' && (await total()) === '—');
await box('التجويد').fill('26');
ok('above weight rejected', (await form.getByText('أدخل عددًا صحيحًا من ٠ إلى ٢٥').isVisible()) && (await total()) === '—');
await box('التجويد').fill('abc');
ok('text rejected', (await box('التجويد').getAttribute('aria-invalid')) === 'true');
await box('التجويد').fill('0');
await box('مخارج الحروف').fill('0');
ok('three of four still hidden', (await total()) === '—' && (await form.getByText('قُيِّم ٣ من ٤').isVisible()));
await save().click();
ok('three of four blocked', (await form.getByRole('alert').count()) === 1);
await form.getByRole('slider', { name: 'شريط الالتزام' }).fill('0.0').catch(() => {});
await box('الالتزام').fill('0');
ok('total zero shown with tier', (await total()) === '٠' && (await form.getByRole('status').textContent()).includes('يحتاج إعادة'));
await save().click();
await p.waitForTimeout(500);
await go('/teacher/students/s1');
ok('zero recorded', (await p.locator('section[aria-label="سجل التسميع"] li').first().textContent()).includes('· ٠'));

// slider alone also counts as assessing
await go('/teacher/recitation?student=s2');
await go('/teacher/recitation');
form = p.locator('form[aria-label^="تسميع"]');
await form.getByRole('slider', { name: 'شريط الحفظ' }).fill('40');
ok('slider assesses', (await box('الحفظ').inputValue()) === '٤٠');
await box('الحفظ').fill('');
ok('clearing returns to unassessed', (await form.getByText('لم يُقيَّم').count()) === 4);

// drawer
await go('/teacher/live');
await main.getByRole('button', { name: 'قيّم' }).click();
const drawer = p.getByRole('dialog', { name: /^تقييم/ });
await drawer.getByRole('button', { name: 'حفظ التقييم' }).click();
ok('drawer blocks empty save', (await drawer.getByRole('alert').count()) === 4 && (await drawer.isVisible()));
await p.screenshot({ path: 'r101-drawer.png' });
await rate(drawer, [45, 22, 13, 9]);
ok('drawer total', (await drawer.getByTestId('recitation-total').textContent()) === '٨٩');

// a new student whose first recitation is zero is "assessed", not "never assessed"
await go('/admin/applications');
const accept = main.getByRole('button', { name: 'قبول وإسناد إلى حلقة' });
if (await accept.count()) {
  await accept.click();
  await p.getByRole('dialog').locator('button[type=submit]').click();
  await p.waitForTimeout(500);
  await go('/admin/students');
  ok('new student unassessed', (await main.getByText('لم يُقيَّم').count()) >= 1);
} else console.log('NOTE no accept button found');
await p.setViewportSize({ width: 360, height: 740 });
await go('/teacher/recitation?student=s3');
ok('no overflow at 360', await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
await p.screenshot({ path: 'r101-phone.png', fullPage: true });
console.log('errors', errors.length, errors.slice(0, 5));
await b.close();
