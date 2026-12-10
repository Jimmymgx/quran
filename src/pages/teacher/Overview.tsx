import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, BookOpen, CalendarCheck, Video } from 'lucide-react';
import { StatusBadge, num, time12 } from '@/design-system';
import { PageHeader } from '@/layouts';
import { Panel, StudentStatus, passageText, timeRange } from '@/components/dashboard';
import { DEMO_TIME, DEMO_TODAY, dayIndex, fmtDate, fmtDay, weekDays } from '@/data/demoDate';
import { currentSession, upcomingSessions, useMine } from './mine';
import { isGraded } from '@/data/selectors';

const day = (date: string) => (date === DEMO_TODAY ? 'اليوم' : weekDays[dayIndex(date)] ?? fmtDay(date));

export default function Overview() {
  const { halaqat, students, recitations, attendance, cancelled, exams, student, halaqaName } = useMine();
  const sessions = upcomingSessions(halaqat, cancelled).slice(0, 6);
  const now = currentSession(sessions);
  const roster = now ? students.filter((s) => s.halaqaId === now.halaqa.id) : [];
  const isToday = now?.date === DEMO_TODAY;
  const recited = new Set(recitations.filter((r) => r.date === DEMO_TODAY).map((r) => r.studentId));
  const away = new Set(attendance.filter((a) => a.date === DEMO_TODAY && (a.status === 'absent' || a.status === 'excused')).map((a) => a.studentId));
  const waiting = isToday ? roster.filter((s) => !recited.has(s.id) && !away.has(s.id)) : [];
  const done = roster.filter((s) => recited.has(s.id)).length;
  const attendanceTaken = !!now && attendance.some((a) => a.halaqaId === now.halaqa.id && a.date === now.date);

  const latest = (id: string) => recitations.find((r) => r.studentId === id);
  const followUp = students.filter((s) => s.status !== 'active');
  const changes = students
    .filter((s) => s.gradeHistory.length > 1)
    .map((s) => ({ s, delta: s.avgGrade - s.gradeHistory[s.gradeHistory.length - 2] }))
    .filter((c) => c.delta !== 0)
    .sort((a, b) => a.delta - b.delta);
  const movers = [...changes.filter((c) => c.delta < 0).slice(0, 3), ...changes.filter((c) => c.delta > 0).slice(-3).reverse()];
  const homework = students.map((s) => ({ s, r: latest(s.id) })).filter((x) => x.r?.homework).sort((a, b) => b.r!.date.localeCompare(a.r!.date)).slice(0, 5);
  const openExams = exams.filter((e) => e.status !== 'approved');
  const examState = { requested: 'بانتظار الموعد', scheduled: 'مجدول', graded: 'بانتظار الاعتماد', approved: 'معتمد' };

  return (
    <>
      <PageHeader title="السلام عليكم، الشيخ عبد الرحمن" summary={`${weekDays[dayIndex(DEMO_TODAY)]}، ${fmtDate(DEMO_TODAY)} · الساعة ${time12(DEMO_TIME)} · بيانات تجريبية`} />

      <div className="space-y-5">
        {now ? (
          <section className="on-dark overflow-hidden rounded-xl bg-primary-900" aria-label="الحلقة الحالية أو القادمة">
            <div className="flex flex-wrap items-end justify-between gap-5 p-5 sm:p-6">
              <div>
                <p className="text-body-sm font-semibold text-gold-300">{now.status === 'live' ? 'حلقتك جارية الآن' : `حلقتك القادمة · ${day(now.date)}`}</p>
                <h2 className="mt-1 text-h2">{now.halaqa.title}</h2>
                <p className="mt-1 text-body-sm text-primary-100">{timeRange(now.halaqa)} · {num(roster.length)} طلاب</p>
                {isToday && (
                  <p className="mt-3 text-body-sm text-primary-100">
                    {done ? <>سُمّع <b className="text-white">{num(done)}</b> من {num(roster.length - roster.filter((s) => away.has(s.id)).length)}</> : 'لم يبدأ التسميع'} · الحضور {attendanceTaken ? 'مسجّل' : 'لم يُسجّل بعد'}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to={`/teacher/recitation?halaqa=${now.halaqa.id}`} className="btn-gold"><BookOpen size={16} aria-hidden />ابدأ التسميع</Link>
                {isToday && <Link to={`/teacher/attendance?halaqa=${now.halaqa.id}`} className="btn border border-white/30 text-white hover:bg-white/10"><CalendarCheck size={16} aria-hidden />تسجيل الحضور</Link>}
                <Link to="/teacher/live" className="btn border border-white/30 text-white hover:bg-white/10"><Video size={16} aria-hidden />غرفة الصف</Link>
              </div>
            </div>
          </section>
        ) : <Panel title="الحلقة القادمة"><p className="text-body-sm text-ink-muted">لا جلسات خلال الأيام السبعة القادمة.</p></Panel>}

        <div className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
          <div className="min-w-0 space-y-5">
            <Panel title="بانتظار التسميع" hint={isToday ? now!.halaqa.title : 'لا حلقة اليوم'} to="/teacher/recitation" toLabel="سجل التسميع" flush>
              {waiting.length ? (
                <ul className="divide-y divide-line">
                  {waiting.map((s) => {
                    const r = latest(s.id);
                    return (
                      <li key={s.id} className="flex items-center gap-3 px-4 py-2.5">
                        <span className="min-w-0 flex-1">
                          <Link to={`/teacher/students/${s.id}`} className="block truncate text-body-sm font-semibold hover:text-primary-700">{s.name}</Link>
                          <span className="block truncate text-caption text-ink-muted">{r?.homework ? `المطلوب: ${passageText(r.homework)}` : r ? `آخر تسميع: ${passageText(r)}` : 'أول تسميع'}</span>
                        </span>
                        <Link to={`/teacher/recitation?student=${s.id}`} className="btn-ghost btn-sm shrink-0" aria-label={`تسميع ${s.name}`}>تسميع</Link>
                      </li>
                    );
                  })}
                </ul>
              ) : <p className="px-4 py-8 text-center text-body-sm text-ink-muted">{isToday ? 'اكتمل تسميع الحاضرين.' : 'لا أحد ينتظر التسميع الآن.'}</p>}
            </Panel>

            <Panel title="الواجبات الجارية" hint="آخر ما كُلّف به كل طالب" flush>
              <ul className="divide-y divide-line">
                {homework.map(({ s, r }) => (
                  <li key={s.id} className="flex flex-wrap items-baseline justify-between gap-x-3 px-4 py-2.5">
                    <Link to={`/teacher/students/${s.id}`} className="text-body-sm font-semibold hover:text-primary-700">{s.name}</Link>
                    <span className="text-caption text-ink-muted">{passageText(r!.homework!)} · منذ {fmtDay(r!.date)}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>

          <div className="min-w-0 space-y-5">
            <Panel title="يحتاجون متابعة" to="/teacher/students" flush>
              {followUp.length ? (
                <ul className="divide-y divide-line">
                  {followUp.map((s) => (
                    <li key={s.id}>
                      <Link to={`/teacher/students/${s.id}`} className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-primary-50">
                        <span className="min-w-0"><span className="block truncate text-body-sm font-semibold">{s.name}</span><span className="block text-caption text-ink-muted">الحضور {num(s.attendanceRate)}٪ · المتوسط {isGraded(s) ? num(s.avgGrade) : '—'}</span></span>
                        <StudentStatus status={s.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : <p className="px-4 py-6 text-center text-body-sm text-ink-muted">كل طلابك منتظمون.</p>}
            </Panel>

            <Panel title="جدولك القادم" flush>
              <ol className="divide-y divide-line">
                {sessions.map((x) => (
                  <li key={`${x.halaqa.id}-${x.date}`} className={`flex items-center gap-3 px-4 py-2.5 ${x.status === 'live' ? 'bg-gold-100/50' : ''}`}>
                    <span className="w-16 shrink-0 text-caption font-semibold text-gold-700">{day(x.date)}</span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-body-sm font-semibold">{halaqaName(x.halaqa.id)}</span><span className="block text-caption text-ink-muted">{time12(x.halaqa.startTime)}</span></span>
                    <StatusBadge kind="halaqa" status={x.status} />
                  </li>
                ))}
              </ol>
            </Panel>
          </div>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-2">
          <Panel title="تغيّر الأداء" hint="متوسط هذا الشهر مقارنة بالسابق" to="/teacher/grades" flush>
            <ul className="divide-y divide-line">
              {movers.map(({ s, delta }) => (
                <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <Link to={`/teacher/students/${s.id}`} className="truncate text-body-sm font-semibold hover:text-primary-700">{s.name}</Link>
                  <span className={`tnum flex shrink-0 items-center gap-1 text-body-sm font-bold ${delta > 0 ? 'text-success' : 'text-danger'}`}>
                    {delta > 0 ? <ArrowUp size={14} aria-hidden /> : <ArrowDown size={14} aria-hidden />}
                    <span className="sr-only">{delta > 0 ? 'ارتفاع' : 'انخفاض'}</span>{num(Math.abs(delta))}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="طلبات الاختبار" to="/teacher/exams" flush>
            {openExams.length ? (
              <ul className="divide-y divide-line">
                {openExams.map((e) => (
                  <li key={e.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <span className="min-w-0"><span className="block truncate text-body-sm font-semibold">{student(e.studentId)?.name}</span><span className="block truncate text-caption text-ink-muted">{e.title}</span></span>
                    <span className="shrink-0 text-caption font-semibold text-gold-700">{examState[e.status]}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="px-4 py-6 text-center text-body-sm text-ink-muted">لا طلبات مفتوحة.</p>}
          </Panel>
        </div>
      </div>
    </>
  );
}
