import { ChevronDown } from 'lucide-react';
import { StatusBadge, num } from '@/design-system';
import { PageHeader } from '@/layouts';
import { Panel, passageText } from '@/components/dashboard';
import { DEMO_TODAY, fmtDay } from '@/data/demoDate';
import { assignmentHistory } from '@/data/student';
import { TaskList, dayLabel, useMe } from './mine';

export default function Assignments() {
  const { log, plan, doneTasks } = useMe();
  const history = assignmentHistory(log);
  const all = plan.flatMap((d) => d.tasks);
  const done = all.filter((t) => doneTasks.includes(t.id)).length;

  return (
    <>
      <PageHeader title="واجباتي" summary="خطة مقترحة للأيام السبعة القادمة من واجب معلمك وما سمّعته سابقًا. العلامات لمتابعتك أنت ولا تُحتسب درجة." />
      <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0 space-y-4">
          {all.length === 0 && <Panel title="خطة الأسبوع"><p className="text-body-sm text-ink-muted">لا مهام بعد. يحدد معلمك الواجب عند أول تسميع.</p></Panel>}
          {all.length > 0 && (
            <>
              <p className="text-body-sm text-ink-muted" role="status">{done ? `أنجزت ${num(done)} من ${num(all.length)} مهمة` : `${num(all.length)} مهمة هذا الأسبوع`}</p>
              {plan.map((d) => {
                const ticked = d.tasks.filter((t) => doneTasks.includes(t.id)).length;
                const today = d.date === DEMO_TODAY;
                return (
                  <section key={d.date} className={`card overflow-hidden ${today ? 'border-gold-500' : ''}`} aria-label={dayLabel(d.date)}>
                    <details className="group" open={today}>
                      <summary className={`flex cursor-pointer list-none items-center gap-3 px-4 py-2.5 [&::-webkit-details-marker]:hidden ${today ? 'bg-gold-100/60' : 'bg-warm hover:bg-primary-50'}`}>
                        <h2 className="text-body-sm font-bold">{dayLabel(d.date)}</h2>
                        {d.hasHalaqa && <span className="rounded-md bg-primary-100 px-2 py-0.5 text-caption font-semibold text-primary-800">يوم حلقة</span>}
                        <span className="mr-auto text-caption text-ink-muted">{ticked ? `${num(ticked)} من ${num(d.tasks.length)}` : d.tasks.length === 2 ? 'مهمتان' : d.tasks.length === 1 ? 'مهمة واحدة' : `${num(d.tasks.length)} مهام`}</span>
                        <ChevronDown size={16} className="shrink-0 text-ink-faint transition-transform group-open:rotate-180" aria-hidden />
                      </summary>
                      <div className="border-t border-line"><TaskList tasks={d.tasks} done={doneTasks} /></div>
                    </details>
                  </section>
                );
              })}
            </>
          )}
        </div>

        <Panel title="واجبات سابقة" hint="وما حدث لها في الحلقة" flush>
          {history.length ? (
            <ul className="divide-y divide-line">
              {history.map((h) => (
                <li key={h.id} className="px-4 py-3">
                  <p className="text-body-sm font-semibold">{passageText(h.passage)}</p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-caption text-ink-muted">
                    <span>حُدد في {fmtDay(h.setOn)}</span>
                    {h.result ? <StatusBadge kind="grade" score={h.result.total} showScore /> : <span className="font-semibold text-gold-700">لم يُسمّع بعد</span>}
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="px-4 py-6 text-center text-body-sm text-ink-muted">لا واجبات سابقة.</p>}
        </Panel>
      </div>
    </>
  );
}
