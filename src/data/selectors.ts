/** Pure derivations shared by dashboard views. */
import type { AttendanceRecord, Halaqa, HalaqaStatus, Student } from '@/types';
import { addDays, DEMO_TIME, DEMO_TODAY, dayIndex, fmtDay, fmtMonth, weekStart } from './demoDate';
import { attendanceRateOf } from './mockData';

export interface Session { halaqa: Halaqa; date: string; status: HalaqaStatus }

export function sessionsOn(halaqat: Halaqa[], cancelled: string[], date: string): Session[] {
  const d = dayIndex(date);
  return halaqat
    .filter((h) => h.days.includes(d))
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
    .map((halaqa) => {
      let status: HalaqaStatus = date < DEMO_TODAY ? 'completed' : date > DEMO_TODAY ? 'scheduled'
        : halaqa.endTime <= DEMO_TIME ? 'completed' : halaqa.startTime <= DEMO_TIME ? 'live' : 'scheduled';
      if (cancelled.includes(`${halaqa.id}|${date}`)) status = 'cancelled';
      return { halaqa, date, status };
    });
}

/** Sessions from today through the next seven days. */
export const upcomingSessions = (halaqat: Halaqa[], cancelled: string[]): Session[] =>
  Array.from({ length: 8 }, (_, i) => sessionsOn(halaqat, cancelled, addDays(DEMO_TODAY, i))).flat();

/** The session running now, otherwise the next one that has not started. */
export const currentSession = (sessions: Session[]) =>
  sessions.find((s) => s.status === 'live') ?? sessions.find((s) => s.status === 'scheduled');

/** Attendance rate for each of the last `weeks` complete weeks, oldest first. */
export function weeklyAttendance(records: AttendanceRecord[], weeks = 8) {
  const current = weekStart(DEMO_TODAY);
  return Array.from({ length: weeks }, (_, i) => {
    const from = addDays(current, -7 * (weeks - i));
    const to = addDays(from, 7);
    return { key: from, label: fmtDay(from), value: attendanceRateOf(records.filter((r) => r.date >= from && r.date < to)) };
  });
}

/** Enrolled students at the end of each of the last `months` months. */
export function enrollmentSeries(students: Student[], months = 8) {
  const [y, m] = DEMO_TODAY.split('-').map(Number);
  return Array.from({ length: months }, (_, i) => {
    const first = new Date(Date.UTC(y, m - months + i, 1)).toISOString().slice(0, 10);
    const next = new Date(Date.UTC(y, m - months + i + 1, 1)).toISOString().slice(0, 10);
    return { key: first, label: fmtMonth(first), value: students.filter((s) => s.joinedAt < next).length };
  });
}

export const average = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);
/** Whether a student has any graded recitation; their average can legitimately be 0. */
export const isGraded = (s: Student) => s.gradeHistory.length > 0;
export const graded = (students: Student[]) => students.filter(isGraded);
/** Mean of the assessed students' averages, or undefined when nobody has been assessed. */
export const gradeAverage = (students: Student[]) => {
  const list = graded(students);
  return list.length ? average(list.map((s) => s.avgGrade)) : undefined;
};

export function teacherLoad(teacherId: string, halaqat: Halaqa[], students: Student[]) {
  const mine = halaqat.filter((h) => h.teacherId === teacherId);
  return {
    halaqat: mine,
    students: students.filter((s) => s.teacherId === teacherId),
    weeklySessions: mine.reduce((n, h) => n + h.days.length, 0),
  };
}

export const overlaps = (a: Pick<Halaqa, 'days' | 'startTime' | 'endTime'>, b: Pick<Halaqa, 'days' | 'startTime' | 'endTime'>) =>
  a.days.some((d) => b.days.includes(d)) && a.startTime < b.endTime && b.startTime < a.endTime;
