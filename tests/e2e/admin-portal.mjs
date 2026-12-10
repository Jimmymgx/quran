import { B, launch } from '../lib/env.mjs';
const b = await launch();
const errors = [];
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('React Router Future')) errors.push(m.text().slice(0, 200)); });
p.on('pageerror', (e) => errors.push(String(e)));
p.setDefaultTimeout(5000);
const ok = (n, c) => console.log(c ? 'PASS' : 'FAIL', n);
const ar = (s) => Number(String(s).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d]/g, ''));
const nav = async (href) => { await p.locator(`aside nav a[href="${href}"]`).click(); await p.waitForTimeout(250); };
const dialog = () => p.getByRole('dialog');
const closed = async () => { await p.waitForTimeout(350); return (await dialog().count()) === 0; };
const step = async (name, fn) => { try { await fn(); } catch (e) { console.log('FAIL', name, String(e).split('\n')[0]); await p.screenshot({ path: `r5-fail-${name}.png` }); await p.keyboard.press('Escape'); await p.waitForTimeout(300); } };

await p.goto(`${B}/admin`, { waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
await p.screenshot({ path: 'r5-overview.png', fullPage: true });
const stat = async (label) => ar(await p.locator('main ul a', { hasText: label }).locator('span').nth(1).textContent());
const studentsAtStart = await stat('الطلاب المسجلون');
console.log('students', studentsAtStart);

await step('applications', async () => {
  await nav('/admin/applications');
  await p.screenshot({ path: 'r5-applications.png' });
  await p.getByRole('button', { name: /زياد ماجد/ }).click();
  await p.getByRole('button', { name: 'تحديد موعد الاختبار' }).click();
  await p.getByRole('button', { name: 'تأكيد الموعد' }).click();
  ok('schedule level test closes dialog', await closed());
  await p.getByRole('button', { name: /^بانتظار الاختبار/ }).click();
  await p.getByRole('button', { name: /زياد ماجد/ }).click();
  await p.getByRole('button', { name: 'قبول وإسناد إلى حلقة' }).click();
  await p.screenshot({ path: 'r5-accept.png' });
  await p.getByRole('button', { name: 'قبول وإضافة' }).click();
  ok('accept toast', await p.getByText('أُضيف الطالب إلى قائمة الطلاب').isVisible());
  await closed();
  await p.getByRole('button', { name: /^مقبولة/ }).click();
  ok('accepted tab lists applicant', (await p.getByRole('button', { name: /زياد ماجد/ }).count()) === 1);
  await nav('/admin');
  ok('student count +1 across pages', (await stat('الطلاب المسجلون')) === studentsAtStart + 1);
});

await step('students', async () => {
  await nav('/admin/students');
  await p.screenshot({ path: 'r5-students.png' });
  await p.getByPlaceholder(/ابحث باسم الطالب/).fill('زياد');
  ok('table search finds new student', (await p.getByRole('link', { name: 'زياد ماجد الحربي' }).count()) === 1);
  await p.getByPlaceholder(/ابحث باسم الطالب/).fill('احمد محمد عبد');
  ok('table search ignores hamza', (await p.getByRole('link', { name: 'أحمد محمد عبد الرحمن' }).count()) === 1);
  await p.getByPlaceholder(/ابحث باسم الطالب/).fill('');
  await p.getByRole('button', { name: 'الصفحة التالية' }).click();
  await p.getByLabel('القسم').selectOption('girls');
  await p.waitForTimeout(300);
  ok('filter resets to page 1', await p.getByText(/^١ \/ /).isVisible());
  ok('filter kept in URL', p.url().includes('section=girls'));
  const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'تصدير CSV' }).click()]);
  ok('CSV download', dl.suggestedFilename() === 'students-demo.csv');
  await p.getByRole('button', { name: 'إزالة التصفية' }).click();
  await p.getByPlaceholder(/ابحث باسم الطالب/).fill('احمد محمد عبد');
  await p.getByRole('link', { name: 'أحمد محمد عبد الرحمن' }).click();
  await p.waitForTimeout(1200);
  ok('profile breadcrumb', (await p.getByRole('navigation', { name: 'مسار التنقل' }).textContent()).includes('الطلاب'));
  await p.screenshot({ path: 'r5-profile.png', fullPage: true });
  await p.getByRole('button', { name: 'نقل إلى حلقة أخرى' }).click();
  await p.getByRole('button', { name: 'نقل', exact: true }).click();
  ok('move student', await p.getByText('تم نقل الطالب').isVisible());
  await closed();
});

await step('teachers', async () => {
  await nav('/admin/teachers');
  await p.screenshot({ path: 'r5-teachers.png' });
  await p.getByRole('button', { name: 'الجدول والتفاصيل' }).first().click();
  ok('teacher details dialog', (await dialog().textContent()).includes('حلقة'));
  await p.keyboard.press('Escape');
  ok('Escape closes dialog', await closed());
  await p.getByRole('button', { name: 'دعوة معلم' }).click();
  await dialog().getByLabel('الاسم').fill('الأستاذ سعيد المالكي');
  await dialog().getByLabel('البريد الإلكتروني').fill('saeed@almanara.example');
  await dialog().getByLabel('التخصص').fill('التجويد');
  await p.getByRole('button', { name: 'إعداد الدعوة' }).click();
  await closed();
  ok('invited teacher listed', await p.getByText('دعوة لم تُقبل بعد').isVisible());
});

await step('schedule', async () => {
  await nav('/admin/schedule');
  await p.screenshot({ path: 'r5-schedule.png', fullPage: true });
  const range = await p.locator('h1 + p').textContent();
  await p.getByRole('button', { name: 'الأسبوع التالي' }).click();
  ok('week navigation', (await p.locator('h1 + p').textContent()) !== range);
  await p.getByRole('button', { name: 'هذا الأسبوع' }).click();
  await p.getByRole('button', { name: 'حلقة جديدة' }).click();
  await dialog().getByLabel('اسم الحلقة').fill('حلقة الاختبار');
  await dialog().getByRole('button', { name: 'السبت' }).click();
  await dialog().getByLabel('من').fill('17:30');
  await dialog().getByLabel('إلى').fill('18:00');
  ok('conflict warning blocks save', (await dialog().getByRole('alert').isVisible()) && (await p.getByRole('button', { name: 'إنشاء الحلقة' }).isDisabled()));
  await p.screenshot({ path: 'r5-conflict.png' });
  await dialog().getByLabel('من').fill('20:00');
  await dialog().getByLabel('إلى').fill('21:00');
  await p.getByRole('button', { name: 'إنشاء الحلقة' }).click();
  await closed();
  ok('new halaqa on grid', (await p.getByRole('button', { name: /حلقة الاختبار/ }).count()) === 1);
  await p.getByRole('button', { name: /حلقة الاختبار/ }).click();
  await p.getByRole('button', { name: 'إلغاء هذه الجلسة' }).click();
  await closed();
  ok('session cancelled', (await p.getByRole('button', { name: /حلقة الاختبار/ }).textContent()).includes('ملغاة'));
});

await step('levels', async () => {
  await nav('/admin/levels');
  const before = await p.getByTestId('total').textContent();
  await p.getByRole('slider').first().fill('40');
  ok('grade calculator', (await p.getByTestId('total').textContent()) !== before);
  await p.screenshot({ path: 'r5-levels.png', fullPage: true });
});

await step('exams', async () => {
  await nav('/admin/exams');
  await p.getByRole('button', { name: 'تحديد موعد' }).first().click();
  await p.getByRole('button', { name: 'تأكيد الموعد' }).click();
  await closed();
  await p.getByRole('button', { name: /^مجدولة/ }).click();
  await p.getByRole('button', { name: 'رصد الدرجة' }).first().click();
  await dialog().getByLabel('الدرجة من ١٠٠').fill('91');
  await p.getByRole('button', { name: 'رصد', exact: true }).click();
  await closed();
  await p.getByRole('button', { name: /^بانتظار الاعتماد/ }).click();
  await p.screenshot({ path: 'r5-exams.png' });
  ok('failed exam offers retry', (await p.getByRole('button', { name: 'إعادة الاختبار' }).count()) === 1);
  const row = p.locator('li', { hasText: 'سارة محمد عبد الرحمن' });
  await row.getByRole('button', { name: 'اعتماد الانتقال' }).click();
  await p.screenshot({ path: 'r5-approve.png' });
  await p.getByRole('button', { name: 'اعتماد', exact: true }).click();
  await closed();
  await p.getByRole('button', { name: /^معتمدة/ }).click();
  await p.getByRole('link', { name: 'سارة محمد عبد الرحمن' }).click();
  await p.waitForTimeout(300);
  ok('promotion changed level', (await p.locator('main ul.card').first().textContent()).includes('التأسيسي'));
});

await step('reports', async () => {
  await nav('/admin/reports');
  await p.waitForTimeout(1000);
  await p.screenshot({ path: 'r5-reports.png', fullPage: true });
  await p.getByRole('button', { name: 'عرض كجدول' }).click();
  ok('chart table view', (await p.locator('table').count()) === 2);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'تصدير CSV' }).click()]);
  ok('report CSV', dl.suggestedFilename().endsWith('.csv'));
  await p.getByLabel('القسم').selectOption('girls');
  ok('section filter', (await p.locator('main ul.card').first().textContent()).length > 0);
});

await step('settings', async () => {
  await nav('/admin/settings');
  await p.getByLabel('سعة الحلقة الجماعية').fill('12');
  await p.getByRole('button', { name: 'حفظ الإعدادات' }).click();
  ok('settings saved', await p.getByText('حُفظت الإعدادات').isVisible());
  await p.screenshot({ path: 'r5-settings.png', fullPage: true });
  await p.getByRole('button', { name: 'إعادة ضبط البيانات' }).click();
  await p.getByRole('button', { name: 'إعادة الضبط' }).click();
  await closed();
  await nav('/admin');
  ok('reset restores count', (await stat('الطلاب المسجلون')) === studentsAtStart);
});

await step('badges', async () => {
  await p.getByRole('button', { name: /^الإشعارات/ }).click();
  ok('live notifications', (await p.getByRole('region', { name: 'الإشعارات' }).locator('li').count()) >= 3);
  await p.keyboard.press('Escape');
  await p.getByRole('combobox').fill('سلمان');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(300);
  ok('search opens student profile', /\/admin\/students\/s\d+/.test(p.url()));
});

console.log('console errors/warnings:', errors.length, errors.slice(0, 6));
await b.close();
