/** Pure derivations for the student's own view. Nothing here is typed in: it all follows from the records. */
import type { AttendanceRecord, Exam, MemorizationState, Passage, RecitationSession, Student } from '@/types';
import { addDays, DEMO_TODAY } from './demoDate';
import { juzOf } from './quranMeta';

/** Memorization is assumed to start at juz 30 and move towards juz 1. */
export function juzState(juz: number, totalJuz: number): MemorizationState {
  const done = Math.floor(totalJuz);
  if (juz > 30 - done) return 'completed';
  return juz === 30 - done && totalJuz > done ? 'in_progress' : 'pending';
}

const memorized = (p: Passage, totalJuz: number) => juzState(juzOf(p.surah, p.fromAyah), totalJuz) === 'completed';
export const homeworkKind = (p: Passage, totalJuz: number) => (memorized(p, totalJuz) ? 'تثبيت' : 'حفظ جديد');

const overlap = (a: Passage, b: Passage) => a.surah === b.surah && a.fromAyah <= b.toAyah && b.fromAyah <= a.toAyah;

export type TaskKind = 'homework' | 'near' | 'far';
export interface Task { id: string; kind: TaskKind; label: string; passage: Passage }
export interface PlanDay { date: string; hasHalaqa: boolean; tasks: Task[] }

/**
 * Suggested plan for the next seven days. `log` is newest first.
 * Current assignment every day, last recited passage as near revision, older passages every other day.
 */
export function weekPlan(student: Student, log: RecitationSession[], halaqaDates: string[]): PlanDay[] {
  const homework = log[0]?.homework;
  const near: Passage | undefined = log[0];
  const far = log.slice(1).filter((r) => !(near && overlap(r, near)) && !(homework && overlap(r, homework)));

  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(DEMO_TODAY, i);
    const tasks: Task[] = [];
    const add = (kind: TaskKind, label: string, p: Passage) =>
      tasks.push({ id: `${student.id}|${date}|${kind}|${p.surah}:${p.fromAyah}`, kind, label, passage: { surah: p.surah, fromAyah: p.fromAyah, toAyah: p.toAyah } });
    if (homework) add('homework', homeworkKind(homework, student.totalJuz), homework);
    if (near) add('near', 'مراجعة قريبة', near);
    if (far.length && i % 2 === 0) add('far', 'مراجعة بعيدة', far[(i / 2) % far.length]);
    return { date, hasHalaqa: halaqaDates.includes(date), tasks };
  });
}

/** What happened to each past assignment: the next overlapping recitation, if any. `log` is newest first. */
export function assignmentHistory(log: RecitationSession[]) {
  return log.flatMap((r, i) => {
    if (!r.homework) return [];
    const result = log.slice(0, i).reverse().find((x) => overlap(x, r.homework!));
    return [{ id: r.id, setOn: r.date, passage: r.homework, result }];
  });
}

/** Sessions attended in a row up to now; an excused absence neither counts nor breaks the run. `records` is oldest first. */
export function attendanceStreak(records: AttendanceRecord[]) {
  let run = 0;
  for (let i = records.length - 1; i >= 0; i--) {
    const { status } = records[i];
    if (status === 'absent') break;
    if (status !== 'excused') run++;
  }
  return run;
}

export interface Achievement { id: string; title: string; detail: string; earned: boolean; date?: string; progress?: [number, number] }

export function achievements(student: Student, log: RecitationSession[], records: AttendanceRecord[], exams: Exam[]): Achievement[] {
  const streak = attendanceStreak(records);
  const first = log[log.length - 1];
  const excellent = [...log].reverse().find((r) => r.total >= 90);
  const passed = exams.filter((e) => e.status === 'approved').sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''))[0];
  const juz = Math.floor(student.totalJuz);
  const count = (id: string, title: string, detail: string, have: number, need: number): Achievement =>
    ({ id, title, detail, earned: have >= need, progress: have >= need ? undefined : [have, need] });

  const list: Achievement[] = [
    { id: 'first', title: 'أول تسميع', detail: 'بداية سجلك مع معلمك.', earned: !!first, date: first?.date },
    { id: 'excellent', title: 'تقدير ممتاز', detail: 'تسميع بدرجة ٩٠ فأكثر.', earned: !!excellent, date: excellent?.date },
    count('juz1', 'إتمام جزء', 'حفظ أول جزء كامل.', juz, 1),
    count('streak5', 'مواظبة', 'خمس حلقات متتالية دون غياب.', streak, 5),
    { id: 'exam', title: 'اجتياز اختبار', detail: 'نتيجة معتمدة من الإدارة.', earned: !!passed, date: passed?.date },
    count('streak12', 'مواظبة راسخة', 'اثنتا عشرة حلقة متتالية دون غياب.', streak, 12),
    count('juz5', 'خمسة أجزاء', 'حفظ خمسة أجزاء.', juz, 5),
  ];
  // undated milestones first, then oldest to newest
  return list.sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''));
}
