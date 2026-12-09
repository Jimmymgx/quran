import { Award, Lock } from 'lucide-react';
import { num } from '@/design-system';
import { PageHeader } from '@/layouts';
import { AttendanceDots, Panel } from '@/components/dashboard';
import { fmtDate } from '@/data/demoDate';
import { achievements, attendanceStreak } from '@/data/student';
import { streakText, useMe } from './mine';

export default function Achievements() {
  const { student, log, records, exams } = useMe();
  const all = achievements(student, log, records, exams);
  const earned = all.filter((a) => a.earned);
  const ahead = all.filter((a) => !a.earned);
  const streak = attendanceStreak(records);

  return (
    <>
      <PageHeader title="إنجازاتي" summary="محطات تُحتسب من سجلك الفعلي في التسميع والحضور والاختبارات." />
      <div className="grid items-start gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Panel title="ما بلغته" hint={earned.length ? `${num(earned.length)} من ${num(all.length)}` : undefined}>
          {earned.length ? (
            <ol className="relative space-y-5 border-r-2 border-gold-300 pr-6">
              {earned.map((a) => (
                <li key={a.id} className="relative">
                  <span className="absolute -right-[2.35rem] top-0 grid h-7 w-7 place-items-center rounded-full bg-gold-500 text-primary-900 ring-4 ring-surface" aria-hidden><Award size={15} /></span>
                  <p className="font-bold text-primary-800">{a.title}</p>
                  <p className="text-body-sm text-ink-muted">{a.detail}</p>
                  {a.date && <p className="text-caption text-gold-700">{fmtDate(a.date)}</p>}
                </li>
              ))}
            </ol>
          ) : <p className="text-body-sm text-ink-muted">أول إنجاز بعد أول تسميع.</p>}
        </Panel>

        <div className="min-w-0 space-y-5">
          <Panel title="المواظبة" hint={streak ? streakText(streak) : 'تبدأ السلسلة من حلقتك القادمة'}>
            <AttendanceDots records={records.slice(-16)} />
          </Panel>
          <Panel title="المحطات القادمة" flush>
            {ahead.length ? (
              <ul className="divide-y divide-line">
                {ahead.map((a) => (
                  <li key={a.id} className="flex gap-3 px-4 py-3">
                    <Lock size={16} className="mt-1 shrink-0 text-ink-faint" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="text-body-sm font-semibold">{a.title}</p>
                      <p className="text-caption text-ink-muted">{a.detail}</p>
                      {a.progress && (
                        <div className="mt-2 flex items-center gap-2">
                          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-primary-50" aria-hidden><span className="block h-full rounded-full bg-primary-600" style={{ width: `${(a.progress[0] / a.progress[1]) * 100}%` }} /></span>
                          <span className="tnum shrink-0 text-caption text-ink-muted">{num(a.progress[0])} من {num(a.progress[1])}</span>
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="px-4 py-4 text-body-sm text-ink-muted">بلغت كل المحطات المتاحة.</p>}
          </Panel>
        </div>
      </div>
    </>
  );
}
