/** The signed-in student's slice of the demo data, plus the pieces several student pages share. */
import { Check } from 'lucide-react';
import { passageText } from '@/components/dashboard';
import { num } from '@/design-system';
import { addDays, DEMO_TODAY, dayIndex, fmtDay, weekDays } from '@/data/demoDate';
import { DEMO_STUDENT_ID } from '@/data/mockData';
import { currentSession, upcomingSessions } from '@/data/selectors';
import { weekPlan, type Task } from '@/data/student';
import { actions, useStore } from '@/data/store';

export function useMe() {
  const student = useStore((s) => s.students.find((x) => x.id === DEMO_STUDENT_ID))!;
  const halaqat = useStore((s) => s.halaqat);
  const teachers = useStore((s) => s.teachers);
  const recitations = useStore((s) => s.recitations);
  const attendance = useStore((s) => s.attendance);
  const exams = useStore((s) => s.exams);
  const cancelled = useStore((s) => s.cancelled);
  const doneTasks = useStore((s) => s.doneTasks);

  const halaqa = halaqat.find((h) => h.id === student.halaqaId)!;
  const sessions = upcomingSessions([halaqa], cancelled);
  const log = recitations.filter((r) => r.studentId === student.id);

  return {
    student,
    halaqa,
    log,
    doneTasks,
    teacherName: (id: string) => teachers.find((t) => t.id === id)?.name ?? '—',
    records: attendance.filter((a) => a.studentId === student.id),
    exams: exams.filter((e) => e.studentId === student.id),
    next: currentSession(sessions),
    plan: weekPlan(student, log, sessions.filter((s) => s.status !== 'cancelled').map((s) => s.date)),
  };
}

export const dayName = (date: string) => (date === DEMO_TODAY ? 'اليوم' : date === addDays(DEMO_TODAY, 1) ? 'غدًا' : weekDays[dayIndex(date)] ?? 'الجمعة');
export const dayLabel = (date: string) => `${dayName(date)}، ${fmtDay(date)}`;

export const streakText = (n: number) =>
  n === 1 ? 'حضرت آخر حلقة' : n === 2 ? 'حلقتان متتاليتان دون غياب' : `${num(n)} ${n <= 10 ? 'حلقات متتالية' : 'حلقة متتالية'} دون غياب`;

/** Tickable study tasks. A tick is the student's own reminder, not a grade. */
export function TaskList({ tasks, done }: { tasks: Task[]; done: string[] }) {
  return (
    <ul className="divide-y divide-line">
      {tasks.map((t) => {
        const checked = done.includes(t.id);
        return (
          <li key={t.id}>
            <label className="flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-primary-50">
              <input type="checkbox" className="peer sr-only" checked={checked} onChange={() => actions.toggleTask(t.id)} />
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 transition-colors peer-focus-visible:shadow-ring ${checked ? 'border-primary-800 bg-primary-800 text-white' : 'border-line-strong text-transparent'}`} aria-hidden><Check size={15} strokeWidth={3} /></span>
              <span className="min-w-0">
                <span className={`block text-caption font-semibold ${t.kind === 'homework' ? 'text-gold-700' : 'text-ink-muted'}`}>{t.label}</span>
                <span className={`block text-body-sm font-semibold ${checked ? 'text-ink-faint line-through' : ''}`}>{passageText(t.passage)}</span>
              </span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}
