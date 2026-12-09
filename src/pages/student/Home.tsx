import { Link, useNavigate } from 'react-router-dom';
import { Award, CalendarClock, CheckCircle2, Lightbulb } from 'lucide-react';
import { IslamicPatternBg, QuranProgressRing, StatusBadge, SurahJuzGrid, num } from '@/design-system';
import { Panel, levelName, passageText, timeRange } from '@/components/dashboard';
import { DEMO_TODAY, dayIndex, fmtDate, fmtDay, weekDays } from '@/data/demoDate';
import { achievements, attendanceStreak, juzState } from '@/data/student';
import { TaskList, dayName, streakText, useMe } from './mine';

const topicTips: Record<string, string> = {
  'الغنة': 'أعطِ الغنة زمنها كاملًا في النون والميم المشددتين، ولا تستعجلها.',
  'المدود': 'عُدّ حركات المد بهدوء، وثبّت مقدارًا واحدًا في التلاوة كلها.',
  'الإخفاء': 'في الإخفاء لا تُلصق طرف اللسان، وأبقِ الغنة مسموعة.',
  'القلقلة': 'أظهر القلقلة خفيفة دون أن تضيف إليها حركة.',
  'الإدغام': 'استمع إلى معلمك في مواضع الإدغام ثم أعدها خلفه.',
  'مخارج الحروف': 'تدرّب على الحرف الصعب ساكنًا قبله همزة لتعرف مخرجه.',
};
const generalTips = [
  'راجع محفوظك السابق قبل أن تبدأ مقطعًا جديدًا.',
  'اقرأ من المصحف نفسه كل مرة، فذلك يثبّت مواضع الآيات.',
  'وقت قصير كل يوم أنفع من ساعة طويلة مرة في الأسبوع.',
  'سمّع المقطع لأحد في بيتك قبل موعد الحلقة.',
];

export default function Home() {
  const { student, halaqa, log, records, exams, next, plan, doneTasks, teacherName } = useMe();
  const navigate = useNavigate();
  const today = plan[0];
  const doneToday = today.tasks.filter((t) => doneTasks.includes(t.id)).length;
  const latest = log[0];
  const streak = attendanceStreak(records);
  const earned = achievements(student, log, records, exams).filter((a) => a.earned);
  const exam = exams.find((e) => e.status === 'requested' || e.status === 'scheduled');
  const tip = (latest?.tajweed[0] && topicTips[latest.tajweed[0]]) || generalTips[dayIndex(DEMO_TODAY) % generalTips.length];
  const juz = Array.from({ length: 30 }, (_, i) => ({ number: i + 1, state: juzState(i + 1, student.totalJuz) }));

  return (
    <div className="space-y-5">
      <section className="on-dark relative overflow-hidden rounded-xl bg-primary-900" aria-label="ملخص رحلتك">
        <IslamicPatternBg />
        <div className="relative flex flex-wrap items-center justify-between gap-6 p-5 sm:p-7">
          <div className="min-w-0">
            <p className="text-body-sm text-gold-300">السلام عليكم ورحمة الله · {weekDays[dayIndex(DEMO_TODAY)]}، {fmtDate(DEMO_TODAY)}</p>
            <h1 className="mt-1 text-h2">{student.name}</h1>
            <p className="mt-2 text-body-sm text-primary-100">المستوى: {levelName(student.levelId)} · {halaqa.title} · مع {teacherName(halaqa.teacherId)}</p>
            {streak > 1 && <p className="mt-3 inline-block rounded-lg border border-gold-500/40 px-3 py-1 text-body-sm font-semibold text-gold-300">{streakText(streak)}</p>}
          </div>
          <Link to="/student/map" className="flex items-center gap-4 rounded-xl bg-surface p-3 pl-5 text-ink [--heading:#0F4C3A]">
            <QuranProgressRing value={(student.totalJuz / 30) * 100} size={96} stroke={9} />
            <span><span className="block text-body-sm font-bold text-primary-800">{num(student.totalJuz)} من {num(30)} جزءًا</span><span className="block text-caption text-ink-muted">خريطة حفظي</span></span>
          </Link>
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0 space-y-5">
          <Panel title="مهام اليوم" hint={doneToday ? `أنجزت ${num(doneToday)} من ${num(today.tasks.length)}` : 'ضع علامة على ما تنجزه'} to="/student/assignments" toLabel="خطة الأسبوع" flush>
            {today.tasks.length ? <TaskList tasks={today.tasks} done={doneTasks} />
              : <p className="px-4 py-6 text-center text-body-sm text-ink-muted">لا مهام بعد. يحدد معلمك الواجب عند أول تسميع.</p>}
            {today.tasks.length > 0 && doneToday === today.tasks.length && (
              <p role="status" className="flex animate-fade-up items-center gap-2 border-t border-gold-300/60 bg-gold-100/70 px-4 py-3 text-body-sm font-semibold text-gold-700"><CheckCircle2 size={18} aria-hidden />أحسنت، أتممت مهام اليوم.</p>
            )}
          </Panel>

          <Panel title="خريطة الأجزاء" hint="المكتمل وما تعمل عليه الآن" to="/student/map" toLabel="التفاصيل">
            <SurahJuzGrid items={juz} columns="grid-cols-6 sm:grid-cols-10" onSelect={(n) => navigate(`/student/map?juz=${n}`)} />
          </Panel>
        </div>

        <div className="min-w-0 space-y-5">
          <Panel title={next?.status === 'live' ? 'حلقتك جارية الآن' : 'حلقتك القادمة'}>
            {next ? (
              <p className="flex gap-3">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg ${next.status === 'live' ? 'bg-gold-100 text-gold-700' : 'bg-primary-100 text-primary-700'}`}><CalendarClock size={20} aria-hidden /></span>
                <span><span className="block font-bold text-primary-800">{halaqa.title}</span><span className="block text-body-sm text-ink-muted">{dayName(next.date)} · {timeRange(halaqa)}</span></span>
              </p>
            ) : <p className="text-body-sm text-ink-muted">لا جلسات خلال الأيام القادمة.</p>}
            {next?.status === 'live' && <Link to="/student/live" className="btn-primary mt-3 w-full">دخول الحلقة</Link>}
            {exam && <p className="mt-3 border-t border-line pt-3 text-body-sm">{exam.title}: <b className="text-gold-700">{exam.status === 'scheduled' ? `موعده ${fmtDay(exam.date!)}` : 'بانتظار تحديد الموعد'}</b></p>}
          </Panel>

          <Panel title="آخر تقييم" to="/student/grades" toLabel="كل درجاتي">
            {latest ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div><p className="text-body-sm font-semibold">{passageText(latest)}</p><p className="text-caption text-ink-muted">{latest.date === DEMO_TODAY ? 'اليوم' : fmtDay(latest.date)}</p></div>
                  <StatusBadge kind="grade" score={latest.total} showScore />
                </div>
                {latest.errorNotes && <p className="mt-3 rounded-lg bg-primary-50 px-3 py-2 text-body-sm">{latest.errorNotes}</p>}
              </>
            ) : <p className="text-body-sm text-ink-muted">يظهر بعد أول تسميع.</p>}
          </Panel>

          <Panel title="إنجازاتي" to="/student/achievements" flush>
            {earned.length ? (
              <ul className="divide-y divide-line">
                {earned.slice(-3).reverse().map((a) => (
                  <li key={a.id} className="flex items-center gap-3 px-4 py-2.5"><Award size={18} className="shrink-0 text-gold-700" aria-hidden /><span className="text-body-sm font-semibold">{a.title}</span><span className="mr-auto text-caption text-ink-muted">{a.date ? fmtDay(a.date) : ''}</span></li>
                ))}
              </ul>
            ) : <p className="px-4 py-4 text-body-sm text-ink-muted">أول إنجاز بعد أول تسميع.</p>}
          </Panel>

          <aside className="flex gap-3 rounded-xl border border-gold-300/60 bg-gold-100/50 p-4" aria-label="نصيحة اليوم">
            <Lightbulb size={20} className="mt-0.5 shrink-0 text-gold-700" aria-hidden />
            <p><span className="block text-caption font-semibold text-gold-700">نصيحة اليوم</span><span className="text-body-sm">{tip}</span></p>
          </aside>
        </div>
      </div>
    </div>
  );
}
