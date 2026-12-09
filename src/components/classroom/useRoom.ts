/** Everything about today's session of one halaqa, derived from the shared store. */
import { DEMO_TODAY } from '@/data/demoDate';
import { defaultPassage } from '@/data/homework';
import { sessionsOn } from '@/data/selectors';
import { useStore } from '@/data/store';
import type { AttendanceStatus, Halaqa } from '@/types';

export function useRoom(halaqa: Halaqa) {
  const room = useStore((s) => s.room);
  const students = useStore((s) => s.students);
  const teachers = useStore((s) => s.teachers);
  const recitations = useStore((s) => s.recitations);
  const attendance = useStore((s) => s.attendance);
  const cancelled = useStore((s) => s.cancelled);

  const rank = (id: string) => { const i = room.order.indexOf(id); return i < 0 ? room.order.length : i; };
  const roster = students.filter((s) => s.halaqaId === halaqa.id).sort((a, b) => rank(a.id) - rank(b.id));
  const saved: Record<string, AttendanceStatus> = Object.fromEntries(
    attendance.filter((a) => a.halaqaId === halaqa.id && a.date === DEMO_TODAY).map((a) => [a.studentId, a.status]),
  );
  const present = (id: string) => saved[id] !== 'absent' && saved[id] !== 'excused';
  const done = new Map(recitations.filter((r) => r.date === DEMO_TODAY).map((r) => [r.studentId, r.total]));
  const waiting = roster.filter((s) => present(s.id) && !done.has(s.id));
  const current = roster.find((s) => s.id === room.currentId && present(s.id)) ?? waiting[0];
  const passage = room.passage ?? defaultPassage(recitations.find((r) => r.studentId === current?.id));

  return {
    room, roster, saved, present, done, waiting, current, passage,
    teacher: teachers.find((t) => t.id === halaqa.teacherId)!,
    live: sessionsOn([halaqa], cancelled, DEMO_TODAY)[0]?.status === 'live',
  };
}
