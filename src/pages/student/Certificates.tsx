import { useState } from 'react';
import { Printer, ScrollText } from 'lucide-react';
import { EmptyState, Logo, gradeLabel, gradeTier, num } from '@/design-system';
import { PageHeader } from '@/layouts';
import { Panel } from '@/components/dashboard';
import { fmtDate } from '@/data/demoDate';
import { useMe } from './mine';

export default function Certificates() {
  const { student, exams } = useMe();
  const earned = exams.filter((e) => e.status === 'approved').sort((a, b) => b.date!.localeCompare(a.date!));
  const waiting = exams.filter((e) => e.status !== 'approved');
  const [id, setId] = useState<string | null>(null);
  const shown = earned.find((e) => e.id === id) ?? earned[0];

  return (
    <>
      <div className="print:hidden">
        <PageHeader title="الشهادات" summary="تصدر الشهادة بعد اعتماد الإدارة لنتيجة الاختبار."
          actions={shown && <button type="button" className="btn-primary" onClick={() => window.print()}><Printer size={16} aria-hidden />طباعة أو حفظ PDF</button>} />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[1.6fr_1fr]">
        {shown ? (
          <article className="card border-2 border-gold-500 p-2 print:border-gold-500" aria-label={`شهادة ${shown.title}`}>
            <div className="rounded-lg border border-gold-300 px-5 py-8 text-center sm:px-10 sm:py-12">
              <div className="flex justify-center"><Logo variant="lockup" size={52} /></div>
              <h2 className="mt-6 font-quran text-3xl text-primary-800 sm:text-4xl">شهادة اجتياز</h2>
              <p className="mt-6 text-body-sm text-ink-muted">تشهد منصة المنارة بأن الطالب</p>
              <p className="mt-2 text-h2">{student.name}</p>
              <p className="mt-4 text-body">قد اجتاز <b>{shown.title}</b></p>
              <p className="text-body-sm text-ink-muted">{shown.scope}</p>
              <p className="mt-4 text-body">بتقدير <b className="text-gold-700">{gradeLabel[gradeTier(shown.score!)]}</b> ({num(shown.score!)} من {num(100)})</p>
              <p className="mt-6 text-body-sm">{fmtDate(shown.date!)}</p>
              <p className="mt-6 border-t border-line pt-3 text-caption text-ink-muted">نموذج تجريبي لأغراض العرض، وليست وثيقة معتمدة.</p>
            </div>
          </article>
        ) : (
          <div className="card"><EmptyState icon={ScrollText} title="لا شهادات بعد" description="تظهر شهادتك هنا بعد اجتياز اختبار واعتماد نتيجته." /></div>
        )}

        <div className="min-w-0 space-y-5 print:hidden">
          {earned.length > 0 && (
            <Panel title="شهاداتي" flush>
              <ul className="divide-y divide-line">
                {earned.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => setId(e.id)} aria-pressed={e.id === shown?.id} className={`w-full px-4 py-3 text-right transition-colors hover:bg-primary-50 ${e.id === shown?.id ? 'bg-gold-100/50' : ''}`}>
                      <span className="block text-body-sm font-semibold">{e.title}</span>
                      <span className="block text-caption text-ink-muted">{fmtDate(e.date!)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          <Panel title="في الطريق" flush>
            {waiting.length ? (
              <ul className="divide-y divide-line">
                {waiting.map((e) => (
                  <li key={e.id} className="px-4 py-3">
                    <p className="text-body-sm font-semibold">{e.title}</p>
                    <p className="text-caption text-ink-muted">{e.status === 'requested' ? 'رفعه معلمك، بانتظار الموعد' : e.status === 'scheduled' ? `موعد الاختبار ${fmtDate(e.date!)}` : 'أُدخلت الدرجة، بانتظار اعتماد الإدارة'}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="px-4 py-4 text-body-sm text-ink-muted">لا اختبارات قادمة. يرفع معلمك الطلب عندما تكون جاهزًا.</p>}
          </Panel>
        </div>
      </div>
    </>
  );
}
