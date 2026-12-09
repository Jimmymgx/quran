import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Plus } from 'lucide-react';
import { EmptyState, Modal, StatusBadge, num, toast } from '@/design-system';
import { PageHeader } from '@/layouts';
import { DEMO_TODAY, fmtDay } from '@/data/demoDate';
import { actions } from '@/data/store';
import type { Exam, ExamStatus } from '@/types';
import { ExamRequestDialog } from './dialogs';
import { useMine } from './mine';

const stages: { status: ExamStatus; title: string; empty: string }[] = [
  { status: 'requested', title: 'بانتظار تحديد الموعد', empty: 'لا طلبات معلّقة.' },
  { status: 'scheduled', title: 'مجدولة', empty: 'لا اختبارات مجدولة.' },
  { status: 'graded', title: 'بانتظار اعتماد الإدارة', empty: 'لا نتائج بانتظار الاعتماد.' },
  { status: 'approved', title: 'معتمدة', empty: 'لا نتائج معتمدة بعد.' },
];

export default function Exams() {
  const { exams, student } = useMine();
  const [adding, setAdding] = useState(false);
  const [withdrawing, setWithdrawing] = useState<Exam | null>(null);
  const day = (d: string) => (d === DEMO_TODAY ? 'اليوم' : fmtDay(d));

  return (
    <>
      <PageHeader title="طلبات الاختبار" summary="ترفع الطلب، وتحدد الإدارة الموعد وتعتمد النتيجة."
        actions={<button type="button" className="btn-primary" onClick={() => setAdding(true)}><Plus size={16} aria-hidden />طلب اختبار</button>} />

      {exams.length === 0 ? <div className="card"><EmptyState icon={ClipboardList} title="لا طلبات بعد" /></div> : (
        <div className="space-y-5">
          {stages.map((stage) => {
            const list = exams.filter((e) => e.status === stage.status);
            return (
              <section key={stage.status} aria-label={stage.title}>
                <h2 className="mb-2 text-base font-bold">{stage.title} <span className="tnum text-ink-faint">({num(list.length)})</span></h2>
                {list.length ? (
                  <ul className="card divide-y divide-line">
                    {list.map((e) => (
                      <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                        <div className="min-w-0">
                          <Link to={`/teacher/students/${e.studentId}`} className="text-body-sm font-semibold text-primary-800 hover:underline">{student(e.studentId)?.name}</Link>
                          <p className="text-caption text-ink-muted">{e.title} · {e.scope}</p>
                          <p className="text-caption text-ink-faint">رُفع {day(e.requestedAt)}{e.date && ` · موعد الاختبار ${day(e.date)}`}</p>
                        </div>
                        {e.status === 'requested' && <button type="button" className="btn-ghost btn-sm" onClick={() => setWithdrawing(e)}>سحب الطلب</button>}
                        {e.score !== undefined && <StatusBadge kind="grade" score={e.score} showScore />}
                      </li>
                    ))}
                  </ul>
                ) : <p className="card px-4 py-4 text-body-sm text-ink-muted">{stage.empty}</p>}
              </section>
            );
          })}
        </div>
      )}

      {adding && <ExamRequestDialog onClose={() => setAdding(false)} />}
      {withdrawing && (
        <Modal title="سحب طلب الاختبار" description={`${withdrawing.title} — ${student(withdrawing.studentId)?.name ?? ''}`} tone="danger" submitLabel="سحب الطلب"
          onClose={() => setWithdrawing(null)} onSubmit={() => { actions.withdrawExam(withdrawing.id); toast('سُحب الطلب (تغيير تجريبي)'); }} />
      )}
    </>
  );
}
