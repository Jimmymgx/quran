/** The signed-in teacher's slice of the demo data. */
import { addDays, DEMO_TODAY } from '@/data/demoDate';
import { DEMO_TEACHER_ID } from '@/data/mockData';
import { currentSession, sessionsOn, upcomingSessions } from '@/data/selectors';
import { useStore } from '@/data/store';
import type { Halaqa } from '@/types';

export function useMine() {
  const allHalaqat = useStore((s) => s.halaqat);
  const allStudents = useStore((s) => s.students);
  const allExams = useStore((s) => s.exams);
  const allRecitations = useStore((s) => s.recitations);
  const allNotes = useStore((s) => s.notes);
  const attendance = useStore((s) => s.attendance);
  const cancelled = useStore((s) => s.cancelled);

  const halaqat = allHalaqat.filter((h) => h.teacherId === DEMO_TEACHER_ID);
  const students = allStudents.filter((s) => s.teacherId === DEMO_TEACHER_ID);
  const ids = new Set(students.map((s) => s.id));

  return {
    halaqat,
    students,
    attendance,
    cancelled,
    exams: allExams.filter((e) => ids.has(e.studentId)),
    recitations: allRecitations.filter((r) => ids.has(r.studentId)),
    notes: allNotes.filter((n) => ids.has(n.studentId)),
    student: (id: string) => students.find((s) => s.id === id),
    halaqaName: (id: string) => allHalaqat.find((h) => h.id === id)?.title ?? '—',
  };
}

export { currentSession, upcomingSessions };

/** Dates of a halaqa's sessions that already started, newest first. */
export function pastSessionDates(halaqa: Halaqa, cancelled: string[], count = 8) {
  const dates: string[] = [];
  for (let i = 0; dates.length < count && i < 70; i++) {
    const date = addDays(DEMO_TODAY, -i);
    const session = sessionsOn([halaqa], cancelled, date)[0];
    if (session && (session.status === 'live' || session.status === 'completed')) dates.push(date);
  }
  return dates;
}
