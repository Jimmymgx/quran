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
const shot = async (name) => { await p.waitForTimeout(1300); await p.screenshot({ path: `r8-${name}.png`, fullPage: true }); };
const panel = (t) => main.locator(`section[aria-label="${t}"]`);
const child = (n) => main.getByRole('group', { name: 'اختيار الابن' }).getByRole('button', { name: new RegExp(n) });
const text = async () => (await main.innerText());

await p.goto(`${B}/parent`, { waitUntil: 'networkidle' });
await step('home', async () => {
  ok('أحمد first', await main.getByRole('heading', { name: 'أحمد محمد عبد الرحمن' }).isVisible());
  ok('attention lists unread message', await panel('ما يحتاج انتباهكم').getByText('رسالة من المعلم لم تُقرأ').isVisible());
  await shot('home');
  await child('سارة').click();
  await p.waitForTimeout(400);
  const t = await text();
  ok('switch to سارة updates page', t.includes('سارة محمد عبد الرحمن') && t.includes('حلقة زهرات الفرقان') && !t.includes('حلقة براعم الإتقان') && !t.includes('سورة النبأ'));
  await shot('home-sara');
});
await step('child persists across pages', async () => {
  for (const [path, must, mustNot] of [
    ['/parent/progress', 'سورة التين', 'سورة النبأ'],
    ['/parent/attendance', 'حلقة زهرات الفرقان', 'حلقة براعم الإتقان'],
    ['/parent/reports', 'سورة الشرح', 'سورة المرسلات'],
    ['/parent/recommendations', 'مخارج الحروف المتقاربة', 'مع الانتباه للغنة'],
    ['/parent/messages', 'قرأت سارة سورة التين', 'مراجعة المدود'],
  ]) {
    await go(path);
    const t = await text();
    ok(`سارة on ${path}`, t.includes(must) && !t.includes(mustNot));
  }
  await child('أحمد').click();
  await p.waitForTimeout(400);
  ok('switch on messages page', (await text()).includes('مراجعة المدود'));
});
await step('progress', async () => {
  await go('/parent/progress');
  await main.getByRole('button', { name: 'الجزء ٢٩ - مكتمل' }).click();
  ok('juz surahs shown', (await text()).includes('المرسلات'));
  await shot('progress');
});
await step('attendance', async () => {
  await go('/parent/attendance');
  ok('opens November', await panel('نوفمبر ٢٠٢٦').isVisible());
  await shot('attendance');
  await main.getByRole('button', { name: 'الشهر التالي' }).click();
  ok('December', await panel('ديسمبر ٢٠٢٦').isVisible());
  ok('next disabled', await main.getByRole('button', { name: 'الشهر التالي' }).isDisabled());
  await shot('attendance-dec');
});
await step('reports', async () => {
  await go('/parent/reports');
  ok('November report', (await text()).includes('تقرير متابعة · نوفمبر ٢٠٢٦'));
  await shot('reports');
  await main.getByRole('button', { name: 'ديسمبر' }).click();
  ok('month in progress flag', (await text()).includes('الشهر لم ينتهِ بعد'));
  await main.getByRole('button', { name: 'نوفمبر' }).click();
  await p.emulateMedia({ media: 'print' });
  await shot('report-print');
  await p.emulateMedia({ media: 'screen' });
});
await step('recommendations', async () => {
  await go('/parent/recommendations');
  await main.getByRole('button', { name: 'علِّموها عند التطبيق' }).first().click();
  ok('ticked', await main.getByRole('button', { name: 'طبّقناها' }).isVisible());
  await shot('recommendations');
});
await step('messages both ways', async () => {
  await go('/parent/messages');
  const box = main.getByRole('textbox');
  await box.fill('رقمي ٠٥٠١٢٣٤٥٦٧');
  ok('phone blocked', (await main.getByRole('button', { name: 'إرسال' }).isDisabled()) && (await main.getByRole('alert').isVisible()));
  await box.fill('جزاكم الله خيرًا، سيحضر يوم الاثنين.');
  await main.getByRole('button', { name: 'إرسال' }).click();
  ok('sent', await main.getByRole('log').getByText('سيحضر يوم الاثنين').isVisible());
  await shot('messages');
  await go('/parent');
  ok('read messages leave attention', (await panel('ما يحتاج انتباهكم').getByText('رسالة من المعلم لم تُقرأ').count()) === 0);

  await go('/teacher');
  await p.getByRole('button', { name: /الإشعارات/ }).click();
  ok('teacher notified', await p.getByText('رسالة من ولي أمر').isVisible());
  await p.getByText('رسالة من ولي أمر').click();
  await p.waitForTimeout(500);
  ok('teacher reads thread', await main.getByRole('log').getByText('سيحضر يوم الاثنين').isVisible());
  await main.getByRole('textbox').fill('حياكم الله، بانتظاره.');
  await main.getByRole('button', { name: 'إرسال' }).click();
  await shot('teacher-messages');
  await go('/parent');
  await p.getByRole('button', { name: /الإشعارات/ }).click();
  await p.locator('section[aria-label="الإشعارات"] a', { hasText: 'حياكم الله' }).click();
  await p.waitForTimeout(500);
  ok('parent gets reply', await main.getByRole('log').getByText('حياكم الله، بانتظاره.').isVisible());
});
await step('notification selects child', async () => {
  await go('/parent');
  await p.getByRole('button', { name: /الإشعارات/ }).click();
  await p.locator('section[aria-label="الإشعارات"] a', { hasText: 'توصية لـسارة' }).click();
  await p.waitForTimeout(500);
  ok('سارة selected and url clean', (await child('سارة').getAttribute('aria-pressed')) === 'true' && p.url().endsWith('/parent/recommendations'));
});
await step('teacher note privacy', async () => {
  await go('/teacher/students/s1');
  await p.waitForTimeout(300);
  await main.getByRole('button', { name: /ملاحظة/ }).first().click();
  const dialog = p.getByRole('dialog');
  await dialog.locator('textarea').fill('ملاحظة داخلية خاصة بالمعلم');
  await dialog.locator('button[type=submit]').click();
  await p.waitForTimeout(500);
  await go('/parent/recommendations?child=s1');
  ok('private note hidden', !(await text()).includes('ملاحظة داخلية'));
});
await step('teacher recitation reaches parent', async () => {
  await go('/teacher/recitation?student=s1');
  await rate(main);
  await main.getByRole('button', { name: /حفظ التقييم|حفظ التسميع|حفظ/ }).last().click();
  await p.waitForTimeout(600);
  await go('/parent');
  ok('latest shows today', (await panel('الواجب الحالي وآخر تقييم').innerText()).includes('اليوم'));
});
await step('unknown route', async () => {
  await go('/parent/zzz');
  ok('not found', await main.getByText('الصفحة غير موجودة').isVisible());
});

for (const w of [360, 390, 430, 768, 1024, 1280, 1920]) {
  await p.setViewportSize({ width: w, height: 850 });
  const bad = [];
  for (const path of ['/parent', '/parent/progress', '/parent/attendance', '/parent/reports', '/parent/recommendations', '/parent/messages', '/teacher/messages']) {
    await go(path);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 1) bad.push(`${path} +${over}`);
  }
  ok(`no overflow at ${w} ${bad.join(' ')}`, !bad.length);
}
await p.setViewportSize({ width: 390, height: 850 });
for (const [path, n] of [['/parent', 'm-home'], ['/parent/attendance', 'm-attendance'], ['/parent/reports', 'm-reports'], ['/parent/messages', 'm-messages'], ['/teacher/messages', 'm-teacher']]) { await go(path); await shot(n); }

console.log('console errors', errors.length, errors.slice(0, 5));
await b.close();
