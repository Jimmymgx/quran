import { useState } from 'react';
import { Printer } from 'lucide-react';
import { Logo, StatusBadge, num, pct } from '@/design-system';
import { PageHeader } from '@/layouts';
import { levelName, passageText } from '@/components/dashboard';
import { DEMO_TODAY, fmtDay, fmtMonth } from '@/data/demoDate';
import { compare, compareCount, monthReport, monthTitle, reportMonths } from '@/data/parent';
import { useChild } from './mine';

const current = DEMO_TODAY.slice(0, 7);

export default function Reports() {
  const { child, halaqa, teacher, log, records, notes, exams } = useChild();
  // the latest finished month is the one a parent wants first
  const [month, setMonth] = useState(reportMonths[reportMonths.length - 2]);
  const report = monthReport(child, log, records, month);
  const previousKey = reportMonths[reportMonths.indexOf(month) - 1];
  const previous = previousKey ? monthReport(child, log, records, previousKey) : undefined;
  const previousName = previousKey ? fmtMonth(`${previousKey}-01`) : '';
  const monthNotes = notes.filter((n) => n.date.startsWith(month));
  const monthExams = exams.filter((e) => e.status === 'approved' && e.date?.startsWith(month));

  const figures = [
    ['متوسط التسميع', report.grade === undefined ? '—' : `${num(report.grade)} من ${num(100)}`, compare(report.grade, previous?.grade, previousName, num)],
    ['نسبة الحضور', report.rate === undefined ? '—' : pct(report.rate), compare(report.rate, previous?.rate, previousName, pct)],
    ['الحلقات المحضورة', `${num(report.attended)} من ${num(report.sessions.length)}`, undefined],
    ['تسميعات مسجلة', num(report.recitations.length), compareCount(report.recitations.length, previous?.recitations.length, previousName, num)],
  ] as const;

  return (
    <>
      <div className="print:hidden">
        <PageHeader title="التقارير الشهرية" summary="خلاصة كل شهر من سجل الحضور والتسميع."
          actions={<button type="button" className="btn-primary" onClick={() => window.print()}><Printer size={16} aria-hidden />طباعة أو حفظ PDF</button>} />
        <div role="group" aria-label="الشهر" className="mb-4 inline-flex gap-1 rounded-lg bg-primary-100 p-1">
          {reportMonths.map((m) => (
            <button key={m} type="button" aria-pressed={m === month} onClick={() => setMonth(m)}
              className={`rounded-md px-4 py-1.5 text-body-sm font-semibold transition-colors ${m === month ? 'bg-surface text-primary-800 shadow-raised' : 'text-primary-700 hover:bg-white/50'}`}>{fmtMonth(`${m}-01`)}</button>
          ))}
        </div>
      </div>

      <article className="card mx-auto max-w-3xl overflow-hidden print:border-0 print:shadow-none" aria-label={`تقرير ${monthTitle(month)}`}>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-gold-500 p-5">
          <div>
            <h2 className="text-h3">تقرير متابعة · {monthTitle(month)}</h2>
            <p className="mt-1 text-body-sm text-ink-muted">{child.name} · المستوى: {levelName(child.levelId)} · {halaqa.title} · {teacher.name}</p>
            {month === current && <p className="mt-1.5"><StatusBadge kind="custom" tone="warning">الشهر لم ينتهِ بعد</StatusBadge></p>}
          </div>
          <Logo />
        </header>

        <dl className="grid grid-cols-2 gap-px border-b border-line bg-line sm:grid-cols-4">
          {figures.map(([label, value, note]) => (
            <div key={label} className="bg-surface px-4 py-3">
              <dt className="text-caption text-ink-muted">{label}</dt>
              <dd className="tnum text-lg font-bold text-primary-800">{value}</dd>
              <dd className="text-caption text-ink-muted">{note}</dd>
            </div>
          ))}
        </dl>

        <div className="space-y-5 p-5">
          <section>
            <h3 className="text-base font-bold">ما سُمِّع هذا الشهر</h3>
            {report.recitations.length ? (
              <ul className="mt-2 divide-y divide-line">
                {report.recitations.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="min-w-0"><span className="block text-body-sm font-semibold">{passageText(r)}</span><span className="block text-caption text-ink-muted">{fmtDay(r.date)}{r.errorNotes && ` · ${r.errorNotes}`}</span></span>
                    <StatusBadge kind="grade" score={r.total} showScore />
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-body-sm text-ink-muted">لا تسميعات مسجلة في بيانات العرض لهذا الشهر.</p>}
          </section>
          <section>
            <h3 className="text-base font-bold">توصيات للبيت</h3>
            {monthNotes.length ? <ul className="mt-2 space-y-2">{monthNotes.map((n) => <li key={n.id} className="rounded-lg bg-primary-50 px-3 py-2 text-body-sm">{n.text}</li>)}</ul>
              : <p className="mt-2 text-body-sm text-ink-muted">لا توصيات في هذا الشهر.</p>}
          </section>
          {monthExams.length > 0 && (
            <section>
              <h3 className="text-base font-bold">اختبارات معتمدة</h3>
              <ul className="mt-2">{monthExams.map((e) => <li key={e.id} className="text-body-sm">{e.title}: <b>{num(e.score!)} من {num(100)}</b></li>)}</ul>
            </section>
          )}
          <p className="border-t border-line pt-3 text-caption text-ink-faint">تقرير تجريبي لأغراض العرض، مبني على بيانات غير حقيقية.</p>
        </div>
      </article>
    </>
  );
}
