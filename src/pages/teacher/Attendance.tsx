import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCheck, Save } from 'lucide-react';
import { EmptyState, SelectInput, num, pct, toast } from '@/design-system';
import { PageHeader } from '@/layouts';
import { Panel, attendanceLabel } from '@/components/dashboard';
import { DEMO_TODAY, dayIndex, fmtDay, weekDays } from '@/data/demoDate';
import { actions } from '@/data/store';
import type { AttendanceStatus, Halaqa, Student } from '@/types';
import { currentSession, pastSessionDates, upcomingSessions, useMine } from './mine';

const options: AttendanceStatus[] = ['present', 'late', 'excused', 'absent'];
const chosen: Record<AttendanceStatus, string> = {
  present: 'peer-checked:border-primary-800 peer-checked:bg-primary-800 peer-checked:text-white',
  late: 'peer-checked:border-warning peer-checked:bg-warning peer-checked:text-white',
  excused: 'peer-checked:border-ink-muted peer-checked:bg-ink-muted peer-checked:text-white',
  absent: 'peer-checked:border-danger peer-checked:bg-danger peer-checked:text-white',
};
const dateLabel = (d: string) => `${d === DEMO_TODAY ? 'اليوم' : weekDays[dayIndex(d)]}، ${fmtDay(d)}`;

export default function Attendance() {
  const { halaqat, students, attendance, cancelled } = useMine();
  const [params, setParams] = useSearchParams();
  const now = currentSession(upcomingSessions(halaqat, cancelled));
  const halaqa = halaqat.find((h) => h.id === params.get('halaqa')) ?? now?.halaqa ?? halaqat[0];
  if (!halaqa) return <div className="card"><EmptyState title="لا حلقات مسندة إليك" /></div>;

  const dates = pastSessionDates(halaqa, cancelled);
  const date = dates.includes(params.get('date') ?? '') ? params.get('date')! : dates[0];
  const roster = students.filter((s) => s.halaqaId === halaqa.id);

  return (
    <>
      <PageHeader title="الحضور" summary="سجّل حضور الجلسة أو صحّح جلسة سابقة." />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:max-w-xl">
        <SelectInput label="الحلقة" value={halaqa.id} onChange={(e) => setParams({ halaqa: e.target.value }, { replace: true })}>
          {halaqat.map((h) => <option key={h.id} value={h.id}>{h.title}</option>)}
        </SelectInput>
        <SelectInput label="الجلسة" value={date ?? ''} onChange={(e) => setParams({ halaqa: halaqa.id, date: e.target.value }, { replace: true })}>
          {dates.map((d) => <option key={d} value={d}>{dateLabel(d)}</option>)}
        </SelectInput>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[1.5fr_1fr]">
        {date && roster.length ? (
          <Register key={`${halaqa.id}-${date}`} halaqa={halaqa} date={date} roster={roster}
            saved={Object.fromEntries(attendance.filter((a) => a.halaqaId === halaqa.id && a.date === date).map((a) => [a.studentId, a.status]))} />
        ) : <div className="card"><EmptyState title="لا جلسات لتسجيلها" description={roster.length ? 'لم تبدأ أي جلسة لهذه الحلقة بعد.' : 'لا طلاب في هذه الحلقة.'} /></div>}

        <Panel title="سجل الغياب" hint="خلال آخر ثمانية أسابيع" flush>
          <ul className="divide-y divide-line">
            {[...roster].sort((a, b) => a.attendanceRate - b.attendanceRate).map((s) => {
              const records = attendance.filter((a) => a.studentId === s.id);
              const count = (k: AttendanceStatus) => records.filter((a) => a.status === k).length;
              return (
                <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <span className="min-w-0">
                    <Link to={`/teacher/students/${s.id}`} className="block truncate text-body-sm font-semibold hover:text-primary-700">{s.name}</Link>
                    <span className="block text-caption text-ink-muted">{([['absent', 'غياب'], ['excused', 'بعذر'], ['late', 'تأخر']] as const).filter(([k]) => count(k)).map(([k, label]) => `${label} ${num(count(k))}`).join(' · ') || 'حضور كامل'}</span>
                  </span>
                  <span className={`tnum shrink-0 text-body-sm font-bold ${s.attendanceRate < 80 ? 'text-danger' : 'text-primary-800'}`}>{pct(s.attendanceRate)}</span>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </>
  );
}

function Register({ halaqa, date, roster, saved }: { halaqa: Halaqa; date: string; roster: Student[]; saved: Record<string, AttendanceStatus> }) {
  const [marks, setMarks] = useState(saved);
  const marked = roster.filter((s) => marks[s.id]).length;
  const dirty = roster.some((s) => marks[s.id] !== saved[s.id]);
  const recorded = Object.keys(saved).length > 0;

  return (
    <form className="card min-w-0" onSubmit={(e) => {
      e.preventDefault();
      actions.saveAttendance(halaqa.id, date, Object.fromEntries(roster.map((s) => [s.id, marks[s.id]])));
      toast('حُفظ الحضور (تغيير تجريبي)');
    }}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div>
          <h2 className="text-base font-bold">{halaqa.title}</h2>
          <p className="text-caption text-ink-muted">{dateLabel(date)} · {recorded ? 'مسجّل' : 'لم يُسجّل بعد'}</p>
        </div>
        <button type="button" className="btn-ghost btn-sm" onClick={() => setMarks(Object.fromEntries(roster.map((s) => [s.id, 'present' as const])))}><CheckCheck size={14} aria-hidden />الكل حاضر</button>
      </div>
      <ul className="divide-y divide-line">
        {roster.map((s) => (
          <li key={s.id}>
            <fieldset className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
              <legend className="sr-only">{s.name}</legend>
              <span className="text-body-sm font-semibold" aria-hidden>{s.name}</span>
              <span className="flex gap-1">
                {options.map((o) => (
                  <label key={o} className="cursor-pointer">
                    <input type="radio" name={s.id} value={o} checked={marks[s.id] === o} onChange={() => setMarks({ ...marks, [s.id]: o })} className="peer sr-only" />
                    <span className={`block rounded-lg border border-line-strong px-3 py-1.5 text-caption font-semibold text-ink-muted transition-colors peer-focus-visible:shadow-ring ${chosen[o]}`}>{attendanceLabel[o]}</span>
                  </label>
                ))}
              </span>
            </fieldset>
          </li>
        ))}
      </ul>
      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-b-xl border-t border-line bg-warm px-4 py-3">
        <p className="text-body-sm text-ink-muted" role="status">{marked ? `حُدد ${num(marked)} من ${num(roster.length)}` : 'حدد حالة كل طالب'}</p>
        <button type="submit" className="btn-primary" disabled={marked < roster.length || !dirty}><Save size={16} aria-hidden />حفظ الحضور</button>
      </div>
    </form>
  );
}
