import { B, launch } from '../lib/env.mjs';
import { rate } from '../lib/score.mjs';
const b = await launch();
const errors = [];
const watch = (p) => {
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
};
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
watch(p);
const ok = (n, c) => console.log(c ? 'PASS' : 'FAIL', n);
const go = async (path) => {
  await p.evaluate((u) => { history.pushState({}, '', u); dispatchEvent(new PopStateEvent('popstate')); }, path);
  await p.waitForTimeout(500);
};
const main = p.locator('main');
const step = async (name, fn) => { try { await fn(); } catch (e) { ok(`${name}: ${String(e).split('\n')[0]}`, false); } };
const shot = async (name) => { await p.waitForTimeout(1300); await p.screenshot({ path: `r7-${name}.png`, fullPage: true }); };

await p.goto(`${B}/student`, { waitUntil: 'networkidle' });
await step('home', async () => {
  ok('greeting and level', (await main.getByRole('heading', { name: 'أحمد محمد عبد الرحمن' }).isVisible()) && (await main.getByText('المستوى: التأسيسي').first().isVisible()));
  ok('three tasks today', (await main.locator('section[aria-label="مهام اليوم"] input[type=checkbox]').count()) === 3);
  await shot('home');
  for (const box of await main.locator('section[aria-label="مهام اليوم"] label').all()) await box.click();
  ok('all done message', await main.getByText('أحسنت، أتممت مهام اليوم.').isVisible());
});
await step('assignments', async () => {
  await go('/student/assignments');
  ok('ticks carried over', (await main.locator('input[type=checkbox]:checked').count()) === 3);
  ok('seven days', (await main.locator('section.card input[type=checkbox]').count()) >= 14);
  ok('history graded', (await main.locator('section[aria-label="واجبات سابقة"] li').count()) === 3);
  await shot('assignments');
});
await step('map', async () => {
  await go('/student/map');
  await main.getByRole('button', { name: 'الجزء ٢٩ - مكتمل' }).click();
  await p.waitForTimeout(300);
  ok('juz 29 detail', (await main.getByText('سورة الملك').isVisible()) && (await main.getByText('سورة المرسلات').isVisible()));
  ok('juz in url', p.url().includes('juz=29'));
  await shot('map');
});
await step('grades', async () => {
  await go('/student/grades');
  ok('latest open', await main.getByText('ملاحظة المعلم:').first().isVisible());
  await main.locator('button[aria-expanded]').nth(1).click();
  ok('second opens', (await main.locator('button[aria-expanded="true"]').count()) === 1);
  await shot('grades');
});
await step('others', async () => {
  await go('/student/achievements');
  ok('achievements', await main.getByText('اجتياز اختبار').isVisible());
  await shot('achievements');
  await go('/student/certificates');
  ok('certificate marked demo', (await main.locator('article').count()) === 1 && (await main.getByText('نموذج تجريبي لأغراض العرض').isVisible()));
  await shot('certificates');
  await p.emulateMedia({ media: 'print' });
  await p.setViewportSize({ width: 794, height: 1123 });
  await p.screenshot({ path: 'r7-print.png' });
  await p.emulateMedia({ media: 'screen' });
  await p.setViewportSize({ width: 1440, height: 900 });
  await go('/student/profile');
  ok('profile path', await main.getByText('مرحلتك الآن').isVisible());
  await shot('profile');
  await go('/student/nothing');
  ok('not found', await main.getByText('الصفحة غير موجودة').isVisible());
});
await step('teacher to student', async () => {
  await go('/teacher/recitation?student=s1');
  await rate(main);
  await main.getByRole('button', { name: 'حفظ التسميع' }).click();
  await p.waitForTimeout(400);
  await go('/student');
  ok('new evaluation on home', await main.locator('section[aria-label="آخر تقييم"]').getByText('اليوم').isVisible());
  await go('/student/assignments');
  ok('old assignment now graded', (await main.locator('section[aria-label="واجبات سابقة"]').getByText('لم يُسمّع بعد').count()) <= 1);
  await p.getByRole('button', { name: /^الإشعارات/ }).click();
  ok('live notice', await p.locator('section[aria-label="الإشعارات"]').getByText('قُيّم تسميعك').isVisible());
  await p.keyboard.press('Escape');
});
await step('admin to certificate', async () => {
  await go('/admin/exams');
  const card = () => main.locator('li, article, tr').filter({ hasText: 'اختبار جزء عمّ' }).first();
  await card().getByRole('button').first().click();
  await p.getByRole('dialog').getByRole('button').last().click();
  await p.waitForTimeout(500);
  await go('/admin/exams?tab=scheduled');
  await card().getByRole('button').first().click();
  const dlg = p.getByRole('dialog');
  await dlg.locator('input').first().fill('94');
  await dlg.getByRole('button').last().click();
  await p.waitForTimeout(500);
  await go('/admin/exams?tab=graded');
  await card().getByRole('button', { name: /اعتماد/ }).click();
  await p.getByRole('dialog').getByRole('button').last().click();
  await p.waitForTimeout(500);
  await go('/student/certificates');
  ok('second certificate', (await main.locator('section[aria-label="شهاداتي"] li').count()) === 2);
});

const routes = ['', '/assignments', '/map', '/grades', '/achievements', '/certificates', '/profile'];
const over = [];
for (const w of [360, 390, 430, 768, 1024, 1280, 1920]) {
  const m = await b.newPage({ viewport: { width: w, height: 844 } });
  watch(m);
  for (const r of routes) {
    await m.goto(`${B}/student${r}`, { waitUntil: 'networkidle' });
    const x = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (x > 1) over.push(`${w}${r}:${x}`);
    if (w === 390) { await m.waitForTimeout(1200); await m.screenshot({ path: `r7m${r.replace('/', '-') || '-home'}.png`, fullPage: true }); }
  }
  await m.close();
}
ok(`no overflow ${over.join(' ')}`, !over.length);
console.log('errors', errors.length, errors.slice(0, 4));
await b.close();
