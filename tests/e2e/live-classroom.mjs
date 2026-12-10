import { B, launch } from '../lib/env.mjs';
import { rate } from '../lib/score.mjs';
import fs from 'node:fs';
const b = await launch();
const errors = [];
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('pageerror', (e) => errors.push(String(e)));
p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
const ok = (n, c) => console.log(c ? 'PASS' : 'FAIL', n);
const go = async (path) => {
  await p.evaluate((u) => { history.pushState({}, '', u); dispatchEvent(new PopStateEvent('popstate')); }, path);
  await p.waitForTimeout(700);
};
const main = p.locator('main');
const step = async (name, fn) => { try { await fn(); } catch (e) { ok(`${name}: ${String(e).split('\n')[0]}`, false); } };
const shot = async (name, full = true) => { await p.waitForTimeout(1200); await p.screenshot({ path: `r9-${name}.png`, fullPage: full }); };
const mushaf = main.locator('section[aria-label="المصحف المشترك"]');
const queue = main.locator('ul[aria-label="دور التسميع"]');
const queueNames = () => queue.locator('li span.truncate').allInnerTexts();
const surah = (n) => JSON.parse(fs.readFileSync(new URL(`../../public/quran/${n}.json`, import.meta.url), 'utf8')).verses;

await p.goto(`${B}/teacher/live`, { waitUntil: 'networkidle' });
await p.waitForTimeout(800);
await step('room', async () => {
  ok('live halaqa', await main.getByRole('heading', { name: 'حلقة براعم الإتقان' }).isVisible());
  ok('labelled as simulation', await main.getByText('لا يوجد اتصال صوتي أو مرئي فعلي').isVisible());
  const verses = surah(78);
  const shown = await mushaf.innerText();
  ok('shows assigned verses 78:21-40 verbatim', verses.slice(20, 40).every((v) => shown.includes(v)) && !shown.includes(verses[19]));
  ok('quran font loaded', await p.evaluate(() => document.fonts.check('32px "Amiri Quran"', 'ٱ')));
  await shot('teacher');
});
await step('mark and passage', async () => {
  await mushaf.locator('[title="تعليم الآية للمراجعة"]').nth(2).click();
  ok('verse flagged', (await mushaf.locator('[role=button][aria-pressed="true"]').count()) === 1);
  await main.getByRole('button', { name: 'تغيير المقطع' }).click();
  const form = main.locator('form[aria-label="تغيير المقطع المشترك"]');
  await form.getByLabel('السورة').selectOption('112');
  await form.getByRole('button', { name: 'عرض في المصحف' }).click();
  await p.waitForTimeout(600);
  const t = await mushaf.innerText();
  const v = surah(112);
  ok('basmala split, text intact', t.includes(v[0].split(' ').slice(0, 4).join(' ')) && t.includes(v[0].split(' ').slice(4).join(' ')) && t.includes(v[3]));
  ok('flags cleared on new passage', (await mushaf.locator('[role=button][aria-pressed="true"]').count()) === 0);
  await mushaf.locator('[title="تعليم الآية للمراجعة"]').nth(1).click();
});
await step('queue', async () => {
  const before = await queueNames();
  const current = await queue.locator('li', { hasText: 'يسمّع الآن' }).locator('span.truncate').innerText();
  await queue.getByRole('button', { name: `تقديم ${before[2]}` }).click();
  const after = await queueNames();
  ok('reordered', after[1] === before[2]);
  ok('reciter unchanged by reorder', (await queue.locator('li', { hasText: 'يسمّع الآن' }).locator('span.truncate').innerText()) === current);
});
await step('student sees room', async () => {
  await go('/student');
  await main.getByRole('link', { name: 'دخول الحلقة' }).click();
  await p.waitForTimeout(700);
  ok('student turn status', await main.getByText('دورك الآن، ابدأ التسميع.').isVisible());
  ok('same shared passage', (await mushaf.innerText()).includes(surah(112)[3]));
  ok('student sees flag but cannot mark', (await mushaf.locator('button').count()) === 2);
  await main.getByRole('button', { name: 'رفع اليد' }).click();
  await shot('student');
  await go('/teacher/live');
  ok('teacher sees hand', (await queue.getByRole('button', { name: /خفض يد أحمد/ }).count()) === 1);
  await main.getByRole('button', { name: 'إخفاء النص عن الطلاب' }).click();
  await main.getByRole('button', { name: 'كتم الطلاب' }).click();
  await go('/student/live');
  ok('text hidden for student', (await mushaf.getByText('أخفى المعلم النص').isVisible()) && !(await mushaf.innerText()).includes(surah(112)[3]));
  await go('/teacher/live');
  ok('teacher still reads text', (await mushaf.innerText()).includes(surah(112)[3]));
});
await step('quick grading', async () => {
  await queue.getByRole('button', { name: 'قيّم' }).click();
  const drawer = p.getByRole('dialog', { name: /تقييم أحمد/ });
  await mushaf.locator('[title="تعليم الآية للمراجعة"]').first().click();
  ok('mushaf usable with drawer open', (await drawer.getByText(/آيات للمراجعة/).innerText()).includes('١'));
  await rate(drawer, [50, 20, 15, 10]);
  await drawer.getByRole('button', { name: 'الغنة' }).click();
  await shot('drawer', false);
  await drawer.getByRole('button', { name: 'حفظ التقييم' }).click();
  await p.waitForTimeout(500);
  ok('queue advances', (await queue.locator('li', { hasText: 'أحمد محمد' }).innerText()).includes('سُمّع · ٩٥') && (await queue.locator('li', { hasText: 'يسمّع الآن' }).count()) === 1);
  await go('/student/grades');
  ok('student gets grade and flagged verses', (await main.innerText()).includes('آيات للمراجعة: ١، ٢'));
});
await step('attendance', async () => {
  await go('/teacher/live');
  await main.getByRole('button', { name: 'الحضور' }).click();
  const form = main.locator('form[aria-label="حضور الحلقة"]');
  await form.getByRole('button', { name: 'الكل حاضر' }).click();
  const n = await form.locator('fieldset').count();
  await form.locator('fieldset').nth(n - 1).getByText('غائب').click();
  await main.getByRole('button', { name: /دور التسميع/ }).click();
  await main.getByRole('button', { name: 'الحضور' }).click();
  ok('draft survives tab switch', await form.locator('fieldset').nth(n - 1).getByRole('radio').nth(3).isChecked());
  await shot('attendance', false);
  await form.getByRole('button', { name: 'حفظ الحضور' }).click();
  await p.waitForTimeout(400);
  await main.getByRole('button', { name: /دور التسميع/ }).click();
  ok('absentee leaves queue', (await queue.locator('li').count()) === n - 1);
  await go('/teacher/attendance?halaqa=h1');
  ok('attendance page agrees', (await main.getByText('مسجّل').first().isVisible()));
});
await step('end', async () => {
  await go('/teacher/live');
  await main.getByRole('button', { name: 'إنهاء الحلقة' }).click();
  await p.getByRole('dialog').getByRole('button', { name: 'إنهاء' }).click();
  await p.waitForTimeout(600);
  ok('summary', await main.getByRole('heading', { name: 'انتهت الحلقة' }).isVisible());
  await shot('ended', false);
  await go('/student/live');
  ok('student sees ended', await main.getByText('انتهت الحلقة').isVisible());
  await go('/teacher/live');
  await main.getByRole('button', { name: 'إعادة فتح الغرفة (للعرض)' }).click();
  ok('reopened', await mushaf.isVisible());
});
await step('recitation page still works', async () => {
  await go('/teacher/recitation');
  ok('homework waits for the grade', (await main.getByLabel('السورة').count()) === 1);
  await rate(main, [40, 20, 12, 8]);
  ok('passage fields and homework', (await main.getByLabel('السورة').count()) === 2);
});

for (const w of [360, 390, 430, 768, 1024, 1280, 1920]) {
  await p.setViewportSize({ width: w, height: 850 });
  const bad = [];
  for (const path of ['/teacher/live', '/student/live']) {
    await go(path);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 1) bad.push(`${path} +${over}`);
  }
  ok(`no overflow at ${w} ${bad.join(' ')}`, !bad.length);
}
await p.setViewportSize({ width: 390, height: 850 });
await go('/teacher/live'); await shot('m-teacher');
await queue.getByRole('button', { name: 'قيّم' }).click(); await shot('m-drawer', false);
await p.getByRole('button', { name: 'إغلاق التقييم' }).click();
await go('/student/live'); await shot('m-student');

console.log('console errors', errors.length, errors.slice(0, 5));
await b.close();
