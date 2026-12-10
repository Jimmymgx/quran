import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ArrowLeftRight, UserX } from 'lucide-react';
import { ColumnChart, EmptyState, Modal, SelectInput, StatusBadge, num, pct, toast } from '@/design-system';
import { PageHeader } from '@/layouts';
import { actions, useStore } from '@/data/store';
import { DEMO_TODAY, fmtDate, fmtDay, fmtMonth } from '@/data/demoDate';
import { AttendanceDots, passageText, Panel, StatStrip, StudentStatus, daysText, levelName, sectionName, timeRange, useLookups } from '@/components/dashboard';
import { isGraded } from '@/data/selectors';

const month = (back: number) => {
  const [y, m] = DEMO_TODAY.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 - back, 1)).toISOString().slice(0, 10);
};

export default function StudentProfile() {
  const { id } = useParams();
  const { student, halaqat, teacherName, seats } = useLookups();
  const exams = useStore((s) => s.exams);
  const capacity = useStore((s) => s.settings.capacity);
  const attendance = useStore((s) => s.attendance);
  const recitations = useStore((s) => s.recitations);
  const [moving, setMoving] = useState(false);
  const [target, setTarget] = useState('');
  const s = student(id ?? '');

  if (!s) {
    return <div className="card"><EmptyState icon={UserX} title="لا يوجد طالب بهذا الرابط" description="ربما أُعيد ضبط البيانات التجريبية." action={<Link to="/admin/students" className="btn-primary">قائمة الطلاب</Link>} /></div>;
  }

  const halaqa = halaqat.find((h) => h.id === s.halaqaId)!;
  const records = attendance.filter((a) => a.studentId === s.id).slice(-12);
  const sessions = recitations.filter((r) => r.studentId === s.id);
  const mine = exams.filter((e) => e.studentId === s.id);
  const options = halaqat.filter((h) => h.section === s.section && h.id !== s.halaqaId && seats(h.id) < capacity);
  const examStatus = { requested: 'بانتظار الموعد', scheduled: 'مجدول', graded: 'بانتظار الاعتماد', approved: 'معتمد' };
  return (
    <>
      <Link to="/admin/students" className="mb-2 inline-flex min-h-8 items-center gap-1 text-body-sm text-ink-muted hover:text-primary-800"><ArrowRight size={15} aria-hidden />كل الطلاب</Link>
      <PageHeader
        title={s.name}
        summary={`${num(s.age)} سنة · قسم ال${sectionName[s.section]} · ولي الأمر: ${s.parentName} · انضم ${fmtDate(s.joinedAt)}`}
        actions={<><StudentStatus status={s.status} /><button type="button" className="btn-ghost" onClick={() => { setTarget(options[0]?.id ?? ''); setMoving(true); }}><ArrowLeftRight size={16} aria-hidden />نقل إلى حلقة أخرى</button></>}
      />

      <div className="space-y-5">
        <StatStrip items={[
          { label: 'المستوى', value: levelName(s.levelId) },
          { label: 'المحفوظ (أجزاء)', value: num(s.totalJuz), note: 'حسب سجل المعلم' },
          { label: 'متوسط الدرجة', value: isGraded(s) ? pct(s.avgGrade) : '—' },
          { label: 'الحضور', value: pct(s.attendanceRate), note: 'آخر ثمانية أسابيع' },
        ]} />

        <div className="grid items-start gap-5 lg:grid-cols-[1.3fr_1fr]">
          <div className="space-y-5">
            <Panel title="تطور الدرجة" hint="متوسط كل شهر (٪)">
              {s.gradeHistory.length
                ? <ColumnChart title="متوسط الدرجة الشهري" unit="٪" max={100} height={150} data={s.gradeHistory.map((v, i) => { const d = month(s.gradeHistory.length - 1 - i); return { key: d, label: fmtMonth(d), value: v }; })} />
                : <EmptyState title="لا تقييمات بعد" description="تظهر الدرجات بعد أول تسميع." />}
            </Panel>
            <Panel title="سجل التسميع" flush>
              {sessions.length ? (
                <ul className="divide-y divide-line">
                  {sessions.map((r) => (
                    <li key={r.id} className="flex items-start justify-between gap-3 px-4 py-3">
                      <div>
                        <p className="text-body-sm font-semibold">{passageText(r)}</p>
                        <p className="text-caption text-ink-muted">{fmtDay(r.date)}{r.errorNotes && ` · ${r.errorNotes}`}</p>
                      </div>
                      <StatusBadge kind="grade" score={r.total} showScore />
                    </li>
                  ))}
                </ul>
              ) : <EmptyState title="لا سجلات تفصيلية" description="تُضاف من سجل التسميع في بوابة المعلم." />}
            </Panel>
          </div>

          <div className="space-y-5">
            <Panel title="الحلقة">
              <p className="text-body-sm font-bold text-primary-800">{halaqa.title}</p>
              <dl className="mt-2 space-y-1.5 text-body-sm">
                <div className="flex justify-between gap-3"><dt className="text-ink-muted">المعلم</dt><dd>{teacherName(s.teacherId)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-ink-muted">الأيام</dt><dd>{daysText(halaqa.days)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-ink-muted">الوقت</dt><dd>{timeRange(halaqa)}</dd></div>
              </dl>
            </Panel>
            <Panel title="آخر الجلسات" hint="الأقدم على اليمين">
              <AttendanceDots records={records} />
            </Panel>
            <Panel title="الاختبارات" to="/admin/exams" flush>
              {mine.length ? (
                <ul className="divide-y divide-line">
                  {mine.map((e) => <li key={e.id} className="flex justify-between gap-3 px-4 py-2.5 text-body-sm"><span>{e.title}</span><span className="shrink-0 text-ink-muted">{examStatus[e.status]}{e.score !== undefined && ` · ${num(e.score)}`}</span></li>)}
                </ul>
              ) : <p className="px-4 py-4 text-body-sm text-ink-muted">لا اختبارات لهذا الطالب.</p>}
            </Panel>
          </div>
        </div>
      </div>

      {moving && (
        <Modal title="نقل الطالب" description="يتغيّر المعلم والمستوى تبعًا للحلقة المختارة، ويبقى السجل كاملًا." onClose={() => setMoving(false)}
          submitLabel="نقل" submitDisabled={!target} onSubmit={() => { actions.moveStudent(s.id, target); toast('تم نقل الطالب (تغيير تجريبي)'); }}>
          {options.length ? (
            <SelectInput label="الحلقة الجديدة" value={target} onChange={(e) => setTarget(e.target.value)} hint="تظهر حلقات القسم نفسه التي بها مقاعد.">
              {options.map((h) => <option key={h.id} value={h.id}>{h.title} — {levelName(h.levelId)} — {teacherName(h.teacherId)}</option>)}
            </SelectInput>
          ) : <p className="text-body-sm text-ink-muted">لا توجد حلقة أخرى بها مقاعد في هذا القسم.</p>}
        </Modal>
      )}
    </>
  );
}
