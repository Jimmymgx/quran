/**
 * In-memory demo store. Changes survive navigation and reset on reload; nothing is sent anywhere.
 * Replace the actions with API calls when a backend exists.
 */
import { useSyncExternalStore } from 'react';
import type { AttendanceRecord, AttendanceStatus, EnrollmentRequest, Exam, Halaqa, Message, Passage, RecitationSession, Student, Teacher, TeacherNote } from '@/types';
import { DEMO_TIME, DEMO_TODAY } from './demoDate';
import * as seed from './mockData';
import { isGraded } from './selectors';

export type ActivityKind = 'application' | 'exam' | 'student' | 'teacher' | 'halaqa';
export interface ActivityEntry { id: string; kind: ActivityKind; text: string; date: string }

export interface Settings { capacity: number; passScore: number; notifyApplications: boolean; notifyExams: boolean }

/** The simulated live classroom, shared by the teacher's and the student's view. */
export interface Room {
  currentId: string;
  /** null follows the current reciter's assignment */
  passage: Passage | null;
  /** verses the teacher flagged for the current reciter */
  marks: number[];
  order: string[];
  hands: string[];
  sharing: boolean;
  hideText: boolean;
  teacherMuted: boolean;
  teacherCameraOff: boolean;
  mutedAll: boolean;
  ended: boolean;
}

export interface State {
  room: Room;
  students: Student[];
  teachers: Teacher[];
  halaqat: Halaqa[];
  applications: EnrollmentRequest[];
  exams: Exam[];
  recitations: RecitationSession[];
  attendance: AttendanceRecord[];
  notes: TeacherNote[];
  messages: Message[];
  /** the child the parent portal is currently showing */
  childId: string;
  /** ids of study-plan tasks and home recommendations that were ticked off */
  doneTasks: string[];
  /** "halaqaId|date" of single sessions that were cancelled */
  cancelled: string[];
  activity: ActivityEntry[];
  settings: Settings;
}

const initial = (): State => ({
  room: { currentId: '', passage: null, marks: [], order: [], hands: [], sharing: true, hideText: false, teacherMuted: false, teacherCameraOff: false, mutedAll: false, ended: false },
  students: seed.students,
  teachers: seed.teachers,
  halaqat: seed.halaqat,
  applications: seed.enrollmentRequests,
  exams: seed.exams,
  recitations: seed.recitations,
  attendance: seed.attendance,
  notes: seed.teacherNotes,
  messages: seed.messages,
  childId: seed.DEMO_STUDENT_ID,
  doneTasks: [],
  cancelled: [],
  activity: [
    { id: 'v1', kind: 'application', text: 'ورد طلب التحاق: زياد ماجد الحربي', date: '2026-12-05' },
    { id: 'v2', kind: 'exam', text: 'رفع الشيخ عبد الرحمن محمود طلب اختبار لأحمد محمد عبد الرحمن', date: '2026-12-03' },
    { id: 'v3', kind: 'exam', text: 'رُصدت درجة اختبار سارة محمد عبد الرحمن', date: '2026-12-03' },
    { id: 'v4', kind: 'application', text: 'حُدد موعد اختبار المستوى لرهف سعود القرني', date: '2026-12-03' },
    { id: 'v5', kind: 'exam', text: 'رُصدت درجة اختبار ليان عبدالله المطيري', date: '2026-12-01' },
  ],
  settings: { capacity: 10, passScore: 80, notifyApplications: true, notifyExams: true },
});

let state = initial();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const getState = () => state;
export const useStore = <T,>(select: (s: State) => T): T => useSyncExternalStore(subscribe, () => select(state));

let counter = 0;
const uid = (p: string) => `${p}-new${++counter}`;

function set(patch: Partial<State>, log?: [ActivityKind, string]) {
  const activity = log ? [{ id: uid('v'), kind: log[0], text: log[1], date: DEMO_TODAY }, ...state.activity] : state.activity;
  state = { ...state, activity, ...patch };
  emit();
}
const patchById = <T extends { id: string }>(list: T[], id: string, patch: Partial<T>) => list.map((x) => (x.id === id ? { ...x, ...patch } : x));
const nameOf = (id: string) => state.students.find((s) => s.id === id)?.name ?? '';

export const actions = {
  scheduleLevelTest(id: string, examDate: string) {
    const a = state.applications.find((x) => x.id === id)!;
    set({ applications: patchById(state.applications, id, { status: 'exam_scheduled', examDate }) }, ['application', `حُدد موعد اختبار المستوى لـ ${a.studentName}`]);
  },
  rejectApplication(id: string) {
    const a = state.applications.find((x) => x.id === id)!;
    set({ applications: patchById(state.applications, id, { status: 'rejected' }) }, ['application', `رُفض طلب ${a.studentName}`]);
  },
  /** Accepting creates the student in the chosen halaqa. */
  acceptApplication(id: string, halaqaId: string) {
    const a = state.applications.find((x) => x.id === id)!;
    const h = state.halaqat.find((x) => x.id === halaqaId)!;
    const sid = uid('s');
    const student: Student = {
      id: sid, name: a.studentName, age: a.age, section: h.section, levelId: h.levelId, halaqaId, teacherId: h.teacherId,
      parentId: `p-${sid}`, parentName: a.parentName, joinedAt: DEMO_TODAY, totalJuz: 0, avgGrade: 0, gradeHistory: [], attendanceRate: 100, status: 'active',
    };
    set({ applications: patchById(state.applications, id, { status: 'accepted' }), students: [...state.students, student] }, ['student', `انضم ${a.studentName} إلى ${h.title}`]);
  },
  moveStudent(studentId: string, halaqaId: string) {
    const h = state.halaqat.find((x) => x.id === halaqaId)!;
    set({ students: patchById(state.students, studentId, { halaqaId, teacherId: h.teacherId, levelId: h.levelId }) }, ['student', `نُقل ${nameOf(studentId)} إلى ${h.title}`]);
  },
  inviteTeacher(t: Pick<Teacher, 'name' | 'section' | 'specialty' | 'email'>) {
    set({ teachers: [...state.teachers, { ...t, id: uid('t'), status: 'invited', avatarColor: '#65716A' }] }, ['teacher', `أُعدّت دعوة: ${t.name}`]);
  },
  saveHalaqa(h: Omit<Halaqa, 'id'>, id?: string) {
    if (!id) {
      set({ halaqat: [...state.halaqat, { ...h, id: uid('h') }] }, ['halaqa', `أُنشئت ${h.title}`]);
      return;
    }
    set({
      halaqat: patchById(state.halaqat, id, h),
      students: state.students.map((s) => (s.halaqaId === id ? { ...s, teacherId: h.teacherId, levelId: h.levelId } : s)),
    }, ['halaqa', `عُدّلت ${h.title}`]);
  },
  toggleSession(halaqaId: string, date: string) {
    const key = `${halaqaId}|${date}`;
    const off = state.cancelled.includes(key);
    const title = state.halaqat.find((x) => x.id === halaqaId)!.title;
    set({ cancelled: off ? state.cancelled.filter((k) => k !== key) : [...state.cancelled, key] }, ['halaqa', `${off ? 'أُعيدت' : 'أُلغيت'} جلسة ${title}`]);
  },
  scheduleExam(id: string, date: string) {
    const e = state.exams.find((x) => x.id === id)!;
    set({ exams: patchById(state.exams, id, { status: 'scheduled', date }) }, ['exam', `حُدد موعد اختبار ${nameOf(e.studentId)}`]);
  },
  gradeExam(id: string, score: number) {
    const e = state.exams.find((x) => x.id === id)!;
    set({ exams: patchById(state.exams, id, { status: 'graded', score }) }, ['exam', `رُصدت درجة اختبار ${nameOf(e.studentId)}`]);
  },
  retryExam(id: string) {
    const e = state.exams.find((x) => x.id === id)!;
    set({ exams: patchById(state.exams, id, { status: 'requested', score: undefined, date: undefined }) }, ['exam', `أُعيد طلب اختبار ${nameOf(e.studentId)}`]);
  },
  /** Approves a passed exam; a promotion also moves the student to a halaqa of the new level. */
  approveExam(id: string, halaqaId?: string) {
    const e = state.exams.find((x) => x.id === id)!;
    const h = state.halaqat.find((x) => x.id === halaqaId);
    set({
      exams: patchById(state.exams, id, { status: 'approved' }),
      students: h ? patchById(state.students, e.studentId, { halaqaId: h.id, teacherId: h.teacherId, levelId: h.levelId }) : state.students,
    }, ['exam', h ? `اعتُمد انتقال ${nameOf(e.studentId)} إلى ${h.title}` : `اعتُمدت نتيجة ${nameOf(e.studentId)}`]);
  },
  /** The new total moves the running average by a quarter, and sets it for a first recitation. */
  logRecitation(r: Omit<RecitationSession, 'id' | 'date' | 'teacherId' | 'total'>) {
    const s = state.students.find((x) => x.id === r.studentId)!;
    const total = Object.values(r.scores).reduce((a, b) => a + b, 0);
    const avgGrade = isGraded(s) ? Math.round((s.avgGrade * 3 + total) / 4) : total;
    set({
      recitations: [{ ...r, id: uid('r'), date: DEMO_TODAY, teacherId: s.teacherId, total }, ...state.recitations],
      students: patchById(state.students, s.id, { avgGrade, gradeHistory: [...s.gradeHistory.slice(0, -1), avgGrade], status: seed.statusOf(avgGrade, s.attendanceRate) }),
    });
  },
  saveAttendance(halaqaId: string, date: string, marks: Record<string, AttendanceStatus>) {
    const attendance = [
      ...state.attendance.filter((a) => !(a.halaqaId === halaqaId && a.date === date && marks[a.studentId])),
      ...Object.entries(marks).map(([studentId, status]) => ({ studentId, halaqaId, date, status })),
    ].sort((a, b) => a.date.localeCompare(b.date));
    const students = state.students.map((s) => {
      if (!marks[s.id]) return s;
      const attendanceRate = seed.attendanceRateOf(attendance.filter((a) => a.studentId === s.id));
      return { ...s, attendanceRate, status: seed.statusOf(isGraded(s) ? s.avgGrade : 100, attendanceRate) };
    });
    const title = state.halaqat.find((x) => x.id === halaqaId)!.title;
    set({ attendance, students }, ['halaqa', `سُجّل حضور ${title}`]);
  },
  requestExam(studentId: string, scope: string, targetLevelId?: string) {
    const level = seed.levels.find((l) => l.id === targetLevelId);
    const exam: Exam = { id: uid('e'), studentId, scope, targetLevelId, status: 'requested', requestedAt: DEMO_TODAY, title: level ? `اختبار انتقال إلى ${level.name}` : 'اختبار تثبيت' };
    set({ exams: [exam, ...state.exams] }, ['exam', `رُفع طلب اختبار لـ ${nameOf(studentId)}`]);
  },
  withdrawExam(id: string) {
    const e = state.exams.find((x) => x.id === id)!;
    set({ exams: state.exams.filter((x) => x.id !== id) }, ['exam', `سُحب طلب اختبار ${nameOf(e.studentId)}`]);
  },
  addNote(studentId: string, text: string, forParent: boolean) {
    const teacherId = state.students.find((x) => x.id === studentId)!.teacherId;
    set({ notes: [{ id: uid('n'), studentId, teacherId, date: DEMO_TODAY, text, forParent }, ...state.notes] });
  },
  deleteNote(id: string) { set({ notes: state.notes.filter((n) => n.id !== id) }); },
  updateRoom(patch: Partial<Room>) { set({ room: { ...state.room, ...patch } }); },
  selectChild(childId: string) { if (childId !== state.childId) set({ childId }); },
  /** A message always goes to the teacher the student has now. */
  sendMessage(studentId: string, from: Message['from'], text: string) {
    const teacherId = state.students.find((x) => x.id === studentId)!.teacherId;
    set({ messages: [...state.messages, { id: uid('m'), studentId, teacherId, from, text, date: DEMO_TODAY, time: DEMO_TIME, read: false }] });
  },
  markMessagesRead(studentId: string, reader: Message['from']) {
    const unseen = (m: Message) => m.studentId === studentId && m.from !== reader && !m.read;
    if (state.messages.some(unseen)) set({ messages: state.messages.map((m) => (unseen(m) ? { ...m, read: true } : m)) });
  },
  toggleTask(id: string) {
    set({ doneTasks: state.doneTasks.includes(id) ? state.doneTasks.filter((x) => x !== id) : [...state.doneTasks, id] });
  },
  saveSettings(settings: Settings) { set({ settings }); },
  reset() { state = initial(); emit(); },
};
