/** Pure derivations for the parent's view of one child. */
import type { AttendanceRecord, Message, RecitationSession, Student, TeacherNote } from '@/types';
import { addDays, DEMO_TODAY, fmtDay, fmtMonth } from './demoDate';
import { attendanceRateOf } from './mockData';
import { isGraded } from './selectors';

/** Months the demo has attendance for, oldest first, as "YYYY-MM". */
export const reportMonths = (() => {
  const [y, m] = DEMO_TODAY.split('-').map(Number);
  return [2, 1, 0].map((back) => new Date(Date.UTC(y, m - 1 - back, 1)).toISOString().slice(0, 7));
})();

const year = new Intl.NumberFormat('ar-EG', { useGrouping: false });
export const monthTitle = (month: string) => `${fmtMonth(`${month}-01`)} ${year.format(Number(month.slice(0, 4)))}`;

export function monthReport(student: Student, log: RecitationSession[], records: AttendanceRecord[], month: string) {
  const sessions = records.filter((r) => r.date.startsWith(month));
  const [y, m] = DEMO_TODAY.split('-').map(Number);
  const [ry, rm] = month.split('-').map(Number);
  // gradeHistory holds one monthly average per month, the current month last
  const grade = student.gradeHistory[student.gradeHistory.length - 1 - ((y - ry) * 12 + m - rm)];
  return {
    month,
    sessions,
    attended: sessions.filter((r) => r.status === 'present' || r.status === 'late').length,
    rate: sessions.length ? attendanceRateOf(sessions) : undefined,
    grade: student.joinedAt.slice(0, 7) <= month ? grade : undefined,
    recitations: log.filter((r) => r.date.startsWith(month)),
  };
}

/** "أعلى بـ٣ من أكتوبر" and the like. */
export function compare(now: number | undefined, before: number | undefined, beforeName: string, format: (n: number) => string) {
  if (now === undefined || before === undefined) return undefined;
  const d = now - before;
  return d === 0 ? `كما في ${beforeName}` : `${d > 0 ? 'أعلى' : 'أقل'} بـ${format(Math.abs(d))} من ${beforeName}`;
}

/** The demo log does not reach back to every month, so an empty one is no baseline. */
export const compareCount = (now: number, before: number | undefined, beforeName: string, format: (n: number) => string) =>
  (before ? compare(now, before, beforeName, format) : undefined);

/** Key under which a parent marks a recommendation as tried at home. */
export const homeKey = (noteId: string) => `home|${noteId}`;

export interface Attention { id: string; title: string; detail: string; to: string; urgent?: boolean }

export function attentionItems({ student, log, records, notes, messages, done }: {
  student: Student; log: RecitationSession[]; records: AttendanceRecord[]; notes: TeacherNote[]; messages: Message[]; done: string[];
}): Attention[] {
  const out: Attention[] = [];
  const unread = messages.filter((m) => m.from === 'teacher' && !m.read);
  if (unread.length) out.push({ id: 'message', title: 'رسالة من المعلم لم تُقرأ', detail: unread[unread.length - 1].text, to: '/parent/messages', urgent: true });

  const absences = records.filter((r) => r.status === 'absent' && r.date >= addDays(DEMO_TODAY, -14));
  if (absences.length) out.push({ id: 'absence', title: 'غياب خلال الأسبوعين الماضيين', detail: absences.map((r) => fmtDay(r.date)).join('، '), to: '/parent/attendance', urgent: true });

  if (isGraded(student) && student.avgGrade < 75) out.push({ id: 'grade', title: 'متوسط التسميع يحتاج دعمًا', detail: 'يحسن التواصل مع المعلم للاتفاق على خطة مراجعة.', to: '/parent/progress', urgent: true });

  const topics = log[0]?.tajweed ?? [];
  if (topics.length) out.push({ id: 'tajweed', title: 'موضع يحتاج تدريبًا', detail: `${topics.join('، ')}، من آخر تسميع`, to: '/parent/progress' });

  const note = notes.find((n) => !done.includes(homeKey(n.id)));
  if (note) out.push({ id: 'note', title: 'توصية لم تُطبَّق بعد', detail: note.text, to: '/parent/recommendations' });

  return out;
}
