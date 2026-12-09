import { Link } from 'react-router-dom';
import { CalendarPlus, ClipboardCheck, GraduationCap, Inbox, UserPlus, UserRound, Users, UserX, type LucideIcon } from 'lucide-react';
import { ActivityFeed, BarList, ColumnChart, StatusBadge, num, pct, time12 } from '@/design-system';
import { PageHeader } from '@/layouts';
import { DEMO_TODAY, addDays, fmtDate, fmtDay, weekDays, dayIndex } from '@/data/demoDate';
import { useStore, type ActivityKind } from '@/data/store';
import { enrollmentSeries, sessionsOn, teacherLoad, weeklyAttendance } from '@/data/selectors';
import { Panel, StatStrip, useLookups } from '@/components/dashboard';

const kindIcon: Record<ActivityKind, LucideIcon> = { application: Inbox, exam: ClipboardCheck, student: UserRound, teacher: GraduationCap, halaqa: CalendarPlus };

export default function Overview() {
  const { students, teachers, halaqat, teacherName, student, seats } = useLookups();
  const applications = useStore((s) => s.applications);
  const exams = useStore((s) => s.exams);
  const cancelled = useStore((s) => s.cancelled);
  const activity = useStore((s) => s.activity);

  const today = sessionsOn(halaqat, cancelled, DEMO_TODAY);
  const active = teachers.filter((t) => t.status === 'active');
  const weeks = weeklyAttendance(useStore((s) => s.attendance));
  const lastWeek = weeks[weeks.length - 1].value;
  const change = lastWeek - weeks[weeks.length - 2].value;
  const enrol = enrollmentSeries(students);
  const joinedThisMonth = students.filter((s) => s.joinedAt >= addDays(DEMO_TODAY, -30)).length;

  const newApps = applications.filter((a) => a.status === 'new');
  const toSchedule = exams.filter((e) => e.status === 'requested');
  const toApprove = exams.filter((e) => e.status === 'graded');
  const absentees = students.filter((s) => s.status === 'absent');

  const queue = [
    { label: 'طلبات التحاق جديدة', detail: newApps[0]?.studentName, count: newApps.length, icon: Inbox, to: '/admin/applications' },
    { label: 'نتائج تنتظر الاعتماد', detail: toApprove[0] && student(toApprove[0].studentId)?.name, count: toApprove.length, icon: ClipboardCheck, to: '/admin/exams?tab=graded' },
    { label: 'اختبارات تنتظر تحديد موعد', detail: toSchedule[0] && student(toSchedule[0].studentId)?.name, count: toSchedule.length, icon: CalendarPlus, to: '/admin/exams' },
    { label: 'طلاب كثيرو الغياب', detail: absentees[0]?.name, count: absentees.length, icon: UserX, to: '/admin/students?status=absent' },
  ];

  const upcoming = [
    ...exams.filter((e) => e.status === 'scheduled').map((e) => ({ id: e.id, date: e.date!, title: student(e.studentId)?.name ?? '', meta: e.title })),
    ...applications.filter((a) => a.status === 'exam_scheduled').map((a) => ({ id: a.id, date: a.examDate!, title: a.studentName, meta: 'اختبار تحديد مستوى' })),
  ].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);

  return (
    <>
      <PageHeader
        title="نظرة عامة"
        summary={`${weekDays[dayIndex(DEMO_TODAY)]}، ${fmtDate(DEMO_TODAY)} · بيانات تجريبية`}
        actions={
          <>
            <Link to="/admin/applications" className="btn-primary"><UserPlus size={16} aria-hidden />مراجعة الطلبات</Link>
            <Link to="/admin/schedule?new=1" className="btn-ghost"><CalendarPlus size={16} aria-hidden />حلقة جديدة</Link>
            <Link to="/admin/teachers?invite=1" className="btn-ghost"><GraduationCap size={16} aria-hidden />دعوة معلم</Link>
          </>
        }
      />

      <div className="space-y-5">
        <StatStrip items={[
          { label: 'الطلاب المسجلون', value: num(students.length), note: `${num(joinedThisMonth)} خلال آخر ٣٠ يومًا`, to: '/admin/students' },
          { label: 'المعلمون', value: num(active.length), note: teachers.length > active.length ? `${num(teachers.length - active.length)} دعوة معلّقة` : `${num(halaqat.length)} حلقة`, to: '/admin/teachers' },
          { label: 'حلقات اليوم', value: num(today.filter((s) => s.status !== 'cancelled').length), note: `${num(today.filter((s) => s.status === 'live').length)} مباشرة الآن`, to: '/admin/schedule' },
          { label: 'حضور الأسبوع الماضي', value: pct(lastWeek), note: change === 0 ? 'دون تغيير' : `${change > 0 ? 'أعلى' : 'أقل'} بـ ${num(Math.abs(change))} نقطة من سابقه`, to: '/admin/reports' },
        ]} />

        <div className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
          <Panel title="حلقات اليوم" hint={`الساعة الآن ${time12('17:35')}`} to="/admin/schedule" toLabel="الجدول الأسبوعي" flush>
            <ol className="divide-y divide-line">
              {today.map(({ halaqa: h, status }) => (
                <li key={h.id} className={`flex items-center gap-3 px-4 py-2.5 ${status === 'live' ? 'bg-gold-100/50' : ''}`}>
                  <span className="tnum w-16 shrink-0 text-caption font-semibold text-ink-muted">{time12(h.startTime)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-sm font-semibold">{h.title}</span>
                    <span className="block text-caption text-ink-muted">{teacherName(h.teacherId)} · {num(seats(h.id))} طلاب</span>
                  </span>
                  <StatusBadge kind="halaqa" status={status} />
                </li>
              ))}
            </ol>
          </Panel>

          <Panel title="بانتظار قرارك" flush>
            <ul className="divide-y divide-line">
              {queue.map((q) => (
                <li key={q.label}>
                  <Link to={q.to} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-primary-50">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gold-100 text-gold-700"><q.icon size={17} aria-hidden /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-body-sm font-semibold">{q.label}</span>
                      <span className="block truncate text-caption text-ink-muted">{q.count ? `منها: ${q.detail}` : 'لا يوجد ما ينتظرك'}</span>
                    </span>
                    <span className={`tnum min-w-8 rounded-full px-2 py-0.5 text-center text-body-sm font-bold ${q.count ? 'bg-primary-800 text-white' : 'bg-primary-50 text-ink-faint'}`}>{num(q.count)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <Panel title="نمو التسجيل" hint="الطلاب المسجلون بنهاية كل شهر">
            <ColumnChart title="الطلاب المسجلون بنهاية كل شهر" data={enrol} />
          </Panel>
          <Panel title="نسبة الحضور" hint="آخر ثمانية أسابيع (٪)">
            <ColumnChart title="نسبة الحضور الأسبوعية" data={weeks} unit="٪" max={100} />
          </Panel>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-3">
          <Panel title="عبء المعلمين" hint="عدد الطلاب لكل معلم" to="/admin/teachers">
            <BarList title="عدد الطلاب لكل معلم" data={active
              .map((t) => { const l = teacherLoad(t.id, halaqat, students); return { key: t.id, label: t.name, value: l.students.length, note: `${num(l.weeklySessions)} جلسات أسبوعيًا` }; })
              .sort((a, b) => b.value - a.value)} />
          </Panel>
          <Panel title="اختبارات قادمة" to="/admin/exams?tab=scheduled" flush>
            <ul className="divide-y divide-line">
              {upcoming.map((u) => (
                <li key={u.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="w-20 shrink-0 text-caption font-semibold text-gold-700">{fmtDay(u.date)}</span>
                  <span className="min-w-0"><span className="block truncate text-body-sm font-semibold">{u.title}</span><span className="block truncate text-caption text-ink-muted">{u.meta}</span></span>
                </li>
              ))}
              {!upcoming.length && <li className="px-4 py-8 text-center text-body-sm text-ink-muted">لا اختبارات مجدولة</li>}
            </ul>
          </Panel>
          <Panel title="آخر النشاط" flush>
            <div className="px-4"><ActivityFeed items={activity.slice(0, 5).map((a) => ({ icon: kindIcon[a.kind] ?? Users, text: a.text, when: a.date === DEMO_TODAY ? 'اليوم' : fmtDay(a.date) }))} /></div>
          </Panel>
        </div>
      </div>
    </>
  );
}
