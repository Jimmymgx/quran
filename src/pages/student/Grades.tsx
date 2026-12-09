import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { ColumnChart, EmptyState, GRADE_WEIGHTS, LinearSkillBar, StatusBadge, num } from '@/design-system';
import { PageHeader } from '@/layouts';
import { Panel, passageText, skillKeys as keys, skillLabels as skills } from '@/components/dashboard';
import { DEMO_TODAY, fmtDay, fmtMonth } from '@/data/demoDate';
import { average } from '@/data/selectors';
import { useMe } from './mine';

const examState = { requested: 'بانتظار الموعد', scheduled: 'مجدول', graded: 'بانتظار الاعتماد', approved: 'معتمد' };
const month = (back: number) => {
  const [y, m] = DEMO_TODAY.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 - back, 1)).toISOString().slice(0, 10);
};

export default function Grades() {
  const { student, log, exams, teacherName } = useMe();
  const [open, setOpen] = useState<string | null>(log[0]?.id ?? null);

  return (
    <>
      <PageHeader title="درجاتي" summary="تقييمات التسميع: الحفظ ٥٠، التجويد ٢٥، المخارج ١٥، الالتزام ١٠." />
      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="سجل التقييمات" hint="اضغط على تقييم لترى تفاصيله" flush>
          {log.length ? (
            <ul className="divide-y divide-line">
              {log.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => setOpen(open === r.id ? null : r.id)} aria-expanded={open === r.id} className="flex w-full items-center gap-3 px-4 py-3 text-right transition-colors hover:bg-primary-50">
                    <span className="min-w-0 flex-1">
                      <span className="block text-body-sm font-semibold">{passageText(r)}</span>
                      <span className="block text-caption text-ink-muted">{r.date === DEMO_TODAY ? 'اليوم' : fmtDay(r.date)} · {teacherName(r.teacherId)}</span>
                    </span>
                    <StatusBadge kind="grade" score={r.total} showScore />
                    <ChevronDown size={16} className={`shrink-0 text-ink-faint transition-transform ${open === r.id ? 'rotate-180' : ''}`} aria-hidden />
                  </button>
                  {open === r.id && (
                    <div className="animate-fade-in bg-warm px-4 py-3">
                      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {keys.map((k) => <div key={k}><dt className="text-caption text-ink-muted">{skills[k]}</dt><dd className="tnum font-bold text-primary-800">{num(r.scores[k])} <span className="text-caption font-normal text-ink-muted">من {num(GRADE_WEIGHTS[k])}</span></dd></div>)}
                      </dl>
                      {r.tajweed.length > 0 && <p className="mt-3 text-body-sm">يحتاج تدريبًا: <b>{r.tajweed.join('، ')}</b></p>}
                      {r.errorNotes && <p className="mt-1 text-body-sm text-ink-muted">ملاحظة المعلم: {r.errorNotes}</p>}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : <EmptyState title="لا تقييمات بعد" description="تظهر هنا بعد أول تسميع مع معلمك." />}
        </Panel>

        <div className="min-w-0 space-y-5">
          <Panel title="مهاراتي" hint="متوسط ما في السجل">
            {log.length ? <div className="space-y-3">{keys.map((k) => <LinearSkillBar key={k} label={skills[k]} value={average(log.map((r) => (r.scores[k] / GRADE_WEIGHTS[k]) * 100))} />)}</div>
              : <p className="text-body-sm text-ink-muted">تظهر بعد أول تسميع.</p>}
          </Panel>
          <Panel title="تطور درجتي" hint="متوسط كل شهر">
            {student.gradeHistory.length
              ? <ColumnChart title="متوسط الدرجة الشهري" max={100} height={150} data={student.gradeHistory.map((v, i) => { const d = month(student.gradeHistory.length - 1 - i); return { key: d, label: fmtMonth(d), value: v }; })} />
              : <EmptyState title="لا تقييمات بعد" />}
          </Panel>
          <Panel title="اختباراتي" flush>
            {exams.length ? (
              <ul className="divide-y divide-line">
                {exams.map((e) => (
                  <li key={e.id} className="flex items-start justify-between gap-3 px-4 py-2.5">
                    <span><span className="block text-body-sm font-semibold">{e.title}</span><span className="block text-caption text-ink-muted">{e.scope}</span></span>
                    {/* a score is only final once the administration approves it */}
                    <span className="shrink-0 text-caption font-semibold text-gold-700">{e.status === 'approved' ? `${num(e.score!)} · معتمد` : examState[e.status]}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="px-4 py-4 text-body-sm text-ink-muted">لا اختبارات بعد.</p>}
          </Panel>
        </div>
      </div>
    </>
  );
}
