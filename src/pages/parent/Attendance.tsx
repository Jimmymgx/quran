import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { num, pct } from '@/design-system';
import { PageHeader } from '@/layouts';
import { Panel, attendanceLabel, daysText, timeRange } from '@/components/dashboard';
import { addDays, DEMO_TODAY, dayIndex, fmtDate, fmtDay, weekDays } from '@/data/demoDate';
import { attendanceRateOf } from '@/data/mockData';
import { monthReport, monthTitle, reportMonths } from '@/data/parent';
import { useStore } from '@/data/store';
import type { AttendanceStatus } from '@/types';
import { useChild } from './mine';

const tone: Record<AttendanceStatus, string> = {
  present: 'bg-primary-700 text-white', late: 'bg-warning text-white', excused: 'bg-line-strong text-ink', absent: 'bg-danger text-white',
};
const columns = [...weekDays, 'الجمعة'];

export default function Attendance() {
  const { child, name, halaqa, teacherWord, log, records } = useChild();
  const cancelled = useStore((s) => s.cancelled);
  const [index, setIndex] = useState(reportMonths.length - 2);
  const month = reportMonths[index];
  const report = monthReport(child, log, records, month);
  const first = `${month}-01`;
  const days: string[] = [];
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) days.push(d);
  const planned = (d: string) => halaqa.days.includes(dayIndex(d)) && !cancelled.includes(`${halaqa.id}|${d}`);
  const missed = report.sessions.filter((r) => r.status === 'absent' || r.status === 'excused');

  return (
    <>
      <PageHeader title={`حضور ${name}`} summary={`${halaqa.title}: ${daysText(halaqa.days)} · ${timeRange(halaqa)}`} />
      <div className="grid items-start gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Panel title={monthTitle(month)}
          action={(
            <div className="flex gap-1">
              <button type="button" className="btn-quiet !p-2" disabled={index === 0} onClick={() => setIndex(index - 1)} aria-label="الشهر السابق"><ChevronRight size={18} aria-hidden /></button>
              <button type="button" className="btn-quiet !p-2" disabled={index === reportMonths.length - 1} onClick={() => setIndex(index + 1)} aria-label="الشهر التالي"><ChevronLeft size={18} aria-hidden /></button>
            </div>
          )}>
          <div className="grid grid-cols-7 gap-1 text-center">
            {columns.map((c) => <span key={c} className="truncate pb-1 text-[11px] text-ink-faint">{c.replace(/^ال/, '')}</span>)}
            {Array.from({ length: dayIndex(first) }, (_, i) => <span key={`gap${i}`} />)}
            {days.map((d) => {
              const record = records.find((r) => r.date === d);
              const upcoming = !record && d >= DEMO_TODAY && planned(d);
              const label = record ? attendanceLabel[record.status] : upcoming ? 'حلقة قادمة' : '';
              return (
                <span key={d} title={label ? `${fmtDay(d)}: ${label}` : undefined}
                  className={`tnum grid aspect-square max-h-14 w-full place-items-center rounded-lg text-body-sm ${record ? `${tone[record.status]} font-bold` : upcoming ? 'border-2 border-dashed border-gold-500 font-bold text-gold-700' : 'text-ink-faint'} ${d === DEMO_TODAY ? 'ring-2 ring-primary-800 ring-offset-1' : ''}`}>
                  {num(Number(d.slice(8)))}{label && <span className="sr-only"> {label}</span>}
                </span>
              );
            })}
          </div>
          <ul className="mt-4 flex flex-wrap gap-3 text-caption text-ink-muted">
            {(Object.keys(tone) as AttendanceStatus[]).map((k) => <li key={k} className="flex items-center gap-1.5"><span className={`h-3 w-3 rounded ${tone[k].split(' ')[0]}`} aria-hidden />{attendanceLabel[k]}</li>)}
            <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border-2 border-dashed border-gold-500" aria-hidden />حلقة قادمة</li>
          </ul>
        </Panel>

        <div className="min-w-0 space-y-5">
          <Panel title="خلاصة الشهر">
            {report.sessions.length ? (
              <>
                <p className="tnum text-3xl font-bold text-primary-800">{pct(report.rate!)}</p>
                <p className="mt-1 text-body-sm text-ink-muted">{num(report.attended)} من {num(report.sessions.length)} حلقة مسجلة</p>
              </>
            ) : <p className="text-body-sm text-ink-muted">لا حلقات مسجلة في هذا الشهر بعد.</p>}
            <p className="mt-3 border-t border-line pt-3 text-body-sm">خلال الأسابيع الثمانية الماضية: <b>{pct(attendanceRateOf(records))}</b></p>
            {index === 0 && <p className="mt-2 text-caption text-ink-muted">سجل العرض التجريبي يبدأ من {fmtDay(addDays(DEMO_TODAY, -56))}.</p>}
          </Panel>

          <Panel title="الغياب والأعذار" flush>
            {missed.length ? (
              <ul className="divide-y divide-line">
                {missed.map((r) => <li key={r.date} className="flex justify-between gap-3 px-4 py-2.5 text-body-sm"><span>{weekDays[dayIndex(r.date)]}، {fmtDate(r.date)}</span><b className={r.status === 'absent' ? 'text-danger' : 'text-ink-muted'}>{attendanceLabel[r.status]}</b></li>)}
              </ul>
            ) : <p className="px-4 py-4 text-body-sm text-ink-muted">لا غياب في هذا الشهر.</p>}
            <p className="border-t border-line px-4 py-3 text-body-sm">لديكم عذر لحلقة قادمة؟ <Link to="/parent/messages" className="font-semibold text-primary-700 hover:underline">راسلوا {teacherWord}</Link></p>
          </Panel>
        </div>
      </div>
    </>
  );
}
