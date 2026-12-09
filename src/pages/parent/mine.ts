/** The demo parent's children, and everything about the one currently selected. */
import { DEMO_PARENT_ID } from '@/data/mockData';
import { currentSession, upcomingSessions } from '@/data/selectors';
import { useStore } from '@/data/store';

export function useChildren() {
  const students = useStore((s) => s.students);
  const childId = useStore((s) => s.childId);
  const children = students.filter((s) => s.parentId === DEMO_PARENT_ID);
  return { children, child: children.find((c) => c.id === childId) ?? children[0] };
}

/** First name, keeping compound names such as عبد الله together. */
export const firstName = (name: string) => name.split(' ').slice(0, name.startsWith('عبد ') ? 2 : 1).join(' ');

export function useChild() {
  const { child } = useChildren();
  const halaqat = useStore((s) => s.halaqat);
  const teachers = useStore((s) => s.teachers);
  const recitations = useStore((s) => s.recitations);
  const attendance = useStore((s) => s.attendance);
  const notes = useStore((s) => s.notes);
  const messages = useStore((s) => s.messages);
  const exams = useStore((s) => s.exams);
  const cancelled = useStore((s) => s.cancelled);
  const done = useStore((s) => s.doneTasks);

  const halaqa = halaqat.find((h) => h.id === child.halaqaId)!;
  const teacher = teachers.find((t) => t.id === child.teacherId)!;
  const sessions = upcomingSessions([halaqa], cancelled);

  return {
    child,
    name: firstName(child.name),
    halaqa,
    teacher,
    teacherWord: teacher.section === 'girls' ? 'المعلمة' : 'المعلم',
    teacherName: (id: string) => teachers.find((t) => t.id === id)?.name ?? '—',
    next: currentSession(sessions),
    log: recitations.filter((r) => r.studentId === child.id),
    records: attendance.filter((a) => a.studentId === child.id),
    /** recommendations written for the parent; the teacher's private notes never reach this portal */
    notes: notes.filter((n) => n.studentId === child.id && n.forParent).sort((a, b) => b.date.localeCompare(a.date)),
    messages: messages.filter((m) => m.studentId === child.id && m.teacherId === child.teacherId),
    exams: exams.filter((e) => e.studentId === child.id),
    done,
  };
}
