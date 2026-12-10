import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, ClipboardList, NotebookPen, UserX } from 'lucide-react';
import { ColumnChart, EmptyState, GRADE_WEIGHTS, LinearSkillBar, StatusBadge, num, pct } from '@/design-system';
import { PageHeader } from '@/layouts';
import { AttendanceDots, Panel, StatStrip, StudentStatus, levelName, passageText } from '@/components/dashboard';
import { DEMO_TODAY, fmtDate, fmtDay, fmtMonth } from '@/data/demoDate';
import { average, isGraded } from '@/data/selectors';
import { ExamRequestDialog, NoteDialog } from './dialogs';
import { useMine } from './mine';

const month = (back: number) => {
  const [y, m] = DEMO_TODAY.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 - back, 1)).toISOString().slice(0, 10);
};
const skillNames = { memorization: 'الحفظ', tajweed: 'التجويد', makharij: 'مخارج الحروف', commitment: 'الالتزام' } as const;
const examState = { requested: 'بانتظار الموعد', scheduled: 'مجدول', graded: 'بانتظار الاعتماد', approved: 'معتمد' };

export default function StudentView() {
  const { id } = useParams();
  const { student, recitations, notes, exams, attendance, halaqaName } = useMine();
  const [dialog, setDialog] = useState<'note' | 'exam' | null>(null);
  const s = student(id ?? '');

  if (!s) {
    return <div className="card"><EmptyState icon={UserX} title="هذا الطالب ليس ضمن طلابك" description="ربما نُقل إلى معلم آخر أو أُعيد ضبط البيانات التجريبية." action={<Link to="/teacher/students" className="btn-primary">قائمة الطلاب</Link>} /></div>;
  }

  const log = recitations.filter((r) => r.studentId === s.id);
  const mine = exams.filter((e) => e.studentId === s.id);
  const openExam = mine.some((e) => e.status !== 'approved');
  const myNotes = notes.filter((n) => n.studentId === s.id);
  const topics = Object.entries(log.flatMap((r) => r.tajweed).reduce<Record<string, number>>((acc, t) => ({ ...acc, [t]: (acc[t] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  const homework = log[0]?.homework;

  return (
    <>
      <Link to="/teacher/students" className="mb-3 inline-flex items-center gap-1 text-body-sm text-ink-muted hover:text-primary-800"><ArrowRight size={15} aria-hidden />كل طلابي</Link>
      <PageHeader
        title={s.name}
        summary={`${num(s.age)} سنة · ${halaqaName(s.halaqaId)} · ولي الأمر: ${s.parentName} · انضم ${fmtDate(s.joinedAt)}`}
        actions={
          <>
            <StudentStatus status={s.status} />
            <Link to={`/teacher/recitation?student=${s.id}`} className="btn-primary"><BookOpen size={16} aria-hidden />تسميع</Link>
            <button type="button" className="btn-ghost" onClick={() => setDialog('note')}><NotebookPen size={16} aria-hidden />ملاحظة</button>
            <button type="button" className="btn-ghost" disabled={openExam} title={openExam ? 'يوجد طلب اختبار قيد المعالجة' : undefined} onClick={() => setDialog('exam')}><ClipboardList size={16} aria-hidden />{openExam ? 'طلب الاختبار مرفوع' : 'طلب اختبار'}</button>
          </>
        }
      />

      <div className="space-y-5">
        <StatStrip items={[
          { label: 'المستوى', value: levelName(s.levelId) },
          { label: 'المحفوظ (أجزاء)', value: num(s.totalJuz), note: 'حسب سجل المعلم' },
          { label: 'متوسط الدرجة', value: isGraded(s) ? num(s.avgGrade) : '—' },
          { label: 'الحضور', value: pct(s.attendanceRate), note: 'آخر ثمانية أسابيع' },
        ]} />

        <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="min-w-0 space-y-5">
            <Panel title="الواجب الحالي">
              {homework
                ? <p className="text-body font-bold text-primary-800">{passageText(homework)}<span className="block text-caption font-normal text-ink-muted">حُدد في {fmtDay(log[0].date)}</span></p>
                : <p className="text-body-sm text-ink-muted">لا واجب محدد. يُحدد عند تسجيل التسميع.</p>}
            </Panel>

            <Panel title="سجل التسميع" hint={`${num(log.length)} جلسات`} flush>
              {log.length ? (
                <ul className="divide-y divide-line">
                  {log.slice(0, 6).map((r) => (
                    <li key={r.id} className="px-4 py-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-body-sm font-semibold">{passageText(r)}</p>
                          <p className="text-caption text-ink-muted">{r.date === DEMO_TODAY ? 'اليوم' : fmtDay(r.date)}{r.tajweed.length > 0 && ` · ${r.tajweed.join('، ')}`}</p>
                        </div>
                        <StatusBadge kind="grade" score={r.total} showScore />
                      </div>
                      <p className="tnum mt-1 text-caption text-ink-faint">{(Object.keys(skillNames) as (keyof typeof skillNames)[]).map((k) => `${skillNames[k]} ${num(r.scores[k])}/${num(GRADE_WEIGHTS[k])}`).join(' · ')}</p>
                      {r.errorNotes && <p className="mt-1 text-caption text-ink-muted">{r.errorNotes}</p>}
                    </li>
                  ))}
                </ul>
              ) : <EmptyState title="لم يُسجّل تسميع بعد" description="يبدأ السجل مع أول جلسة." />}
            </Panel>

            <Panel title="تطور الدرجة" hint="متوسط كل شهر">
              {s.gradeHistory.length
                ? <ColumnChart title="متوسط الدرجة الشهري" max={100} height={150} data={s.gradeHistory.map((v, i) => { const d = month(s.gradeHistory.length - 1 - i); return { key: d, label: fmtMonth(d), value: v }; })} />
                : <EmptyState title="لا تقييمات بعد" />}
            </Panel>
          </div>

          <div className="min-w-0 space-y-5">
            <Panel title="المهارات" hint="متوسط ما في سجل التسميع">
              {log.length ? (
                <div className="space-y-3">
                  {(Object.keys(skillNames) as (keyof typeof skillNames)[]).map((k) => (
                    <LinearSkillBar key={k} label={skillNames[k]} value={average(log.map((r) => (r.scores[k] / GRADE_WEIGHTS[k]) * 100))} />
                  ))}
                </div>
              ) : <p className="text-body-sm text-ink-muted">تظهر بعد أول تسميع.</p>}
              {topics.length > 0 && (
                <div className="mt-4 border-t border-line pt-3">
                  <p className="text-caption font-semibold text-ink-muted">أحكام تكررت ملاحظتها</p>
                  <ul className="mt-2 flex flex-wrap gap-2">{topics.map(([t, n]) => <li key={t} className="rounded-lg bg-gold-100 px-2.5 py-1 text-caption font-semibold text-gold-700">{t} · {num(n)}</li>)}</ul>
                </div>
              )}
            </Panel>

            <Panel title="الحضور" hint="آخر الجلسات، الأقدم على اليمين">
              <AttendanceDots records={attendance.filter((a) => a.studentId === s.id).slice(-12)} />
            </Panel>

            <Panel title="ملاحظاتي" action={<button type="button" className="btn-quiet btn-sm" onClick={() => setDialog('note')}>إضافة</button>} flush>
              {myNotes.length ? (
                <ul className="divide-y divide-line">
                  {myNotes.map((n) => (
                    <li key={n.id} className="px-4 py-3">
                      <p className="text-body-sm">{n.text}</p>
                      <p className="mt-1 text-caption text-ink-muted">{n.date === DEMO_TODAY ? 'اليوم' : fmtDay(n.date)}{n.forParent && ' · توصية لولي الأمر'}</p>
                    </li>
                  ))}
                </ul>
              ) : <p className="px-4 py-4 text-body-sm text-ink-muted">لا ملاحظات بعد.</p>}
            </Panel>

            <Panel title="الاختبارات" flush>
              {mine.length ? (
                <ul className="divide-y divide-line">
                  {mine.map((e) => <li key={e.id} className="flex justify-between gap-3 px-4 py-2.5 text-body-sm"><span>{e.title}</span><span className="shrink-0 text-ink-muted">{examState[e.status]}{e.score !== undefined && ` · ${num(e.score)}`}</span></li>)}
                </ul>
              ) : <p className="px-4 py-4 text-body-sm text-ink-muted">لا اختبارات لهذا الطالب.</p>}
            </Panel>
          </div>
        </div>
      </div>

      {dialog === 'note' && <NoteDialog studentId={s.id} onClose={() => setDialog(null)} />}
      {dialog === 'exam' && <ExamRequestDialog studentId={s.id} onClose={() => setDialog(null)} />}
    </>
  );
}
