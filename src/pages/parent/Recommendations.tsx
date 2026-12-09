import { Link } from 'react-router-dom';
import { Check, Lightbulb, MessageCircle } from 'lucide-react';
import { EmptyState, num } from '@/design-system';
import { PageHeader } from '@/layouts';
import { Panel } from '@/components/dashboard';
import { fmtDate } from '@/data/demoDate';
import { homeKey } from '@/data/parent';
import { actions } from '@/data/store';
import { useChild } from './mine';

export default function Recommendations() {
  const { name, teacherWord, teacherName, log, notes, done } = useChild();
  const tried = notes.filter((n) => done.includes(homeKey(n.id))).length;
  const topics = new Map<string, number>();
  log.forEach((r) => r.tajweed.forEach((t) => topics.set(t, (topics.get(t) ?? 0) + 1)));

  return (
    <>
      <PageHeader title="توصيات المعلم" summary={`ما يقترحه ${teacherWord} لمساعدة ${name} في البيت.`} />
      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="التوصيات" hint={notes.length ? `طُبِّق ${num(tried)} من ${num(notes.length)}` : undefined} flush>
          {notes.length ? (
            <ul className="divide-y divide-line">
              {notes.map((n) => {
                const checked = done.includes(homeKey(n.id));
                return (
                  <li key={n.id} className="flex gap-3 px-4 py-4">
                    <Lightbulb size={19} className="mt-1 shrink-0 text-gold-700" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="text-body-sm">{n.text}</p>
                      <p className="mt-1 text-caption text-ink-muted">{teacherName(n.teacherId)} · {fmtDate(n.date)}</p>
                      <button type="button" aria-pressed={checked} onClick={() => actions.toggleTask(homeKey(n.id))} className={`btn-sm mt-2.5 ${checked ? 'btn-primary' : 'btn-ghost'}`}>
                        <Check size={14} aria-hidden />{checked ? 'طبّقناها' : 'علِّموها عند التطبيق'}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : <EmptyState icon={Lightbulb} title="لا توصيات بعد" description={`تظهر هنا حين يكتبها ${teacherWord} لكم.`} />}
        </Panel>

        <div className="min-w-0 space-y-5">
          <Panel title="مواضع تكررت في التسميع" hint="من ملاحظات التجويد المسجلة">
            {topics.size ? (
              <ul className="flex flex-wrap gap-2">
                {[...topics].map(([t, n]) => <li key={t} className="rounded-lg border border-gold-300 bg-gold-100/60 px-3 py-1.5 text-body-sm font-semibold">{t}{n > 1 && ` · ${num(n)} مرات`}</li>)}
              </ul>
            ) : <p className="text-body-sm text-ink-muted">لا ملاحظات تجويد في السجل.</p>}
          </Panel>
          <Link to="/parent/messages" className="card flex items-center gap-3 p-4 transition-colors hover:bg-primary-50">
            <MessageCircle size={20} className="shrink-0 text-primary-700" aria-hidden />
            <span><span className="block text-body-sm font-bold">عندكم سؤال عن توصية؟</span><span className="block text-caption text-ink-muted">راسلوا {teacherWord} داخل المنصة.</span></span>
          </Link>
        </div>
      </div>
    </>
  );
}
