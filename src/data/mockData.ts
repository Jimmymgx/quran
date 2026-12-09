/**
 * DEMONSTRATION data. Every person and figure here is fictional.
 * All counts, rates and charts in the app are derived from these records, so views always agree.
 */
import type {
  AttendanceRecord, AttendanceStatus, EnrollmentRequest, Exam, Halaqa, Level, Message, Parent, RecitationSession, Section, Student, Teacher, TeacherNote,
} from '@/types';
import { addDays, DEMO_TODAY } from './demoDate';
import { ayahCount } from './quranMeta';
import { levelDetails } from './siteContent';

export const levels: Level[] = levelDetails.map(({ id, name, objective, criteria }) => ({ id, name, objective, criteria }));

export const teachers: Teacher[] = [
  { id: 't1', name: 'الشيخ عبد الرحمن محمود', section: 'boys', specialty: 'التجويد وضبط الأداء', status: 'active', avatarColor: '#0F4C3A' },
  { id: 't2', name: 'الأستاذة مريم السالم', section: 'girls', specialty: 'تحفيظ الناشئة', status: 'active', avatarColor: '#A67C36' },
  { id: 't3', name: 'الشيخ يوسف القحطاني', section: 'boys', specialty: 'مخارج الحروف وصفاتها', status: 'active', avatarColor: '#176149' },
  { id: 't4', name: 'الأستاذة هدى العتيبي', section: 'girls', specialty: 'المراجعة والتثبيت', status: 'active', avatarColor: '#7A5A22' },
  { id: 't5', name: 'الشيخ خالد العمري', section: 'boys', specialty: 'تأسيس القراءة', status: 'active', avatarColor: '#23775B' },
  { id: 't6', name: 'الأستاذة أسماء الزهراني', section: 'girls', specialty: 'أحكام التجويد', status: 'active', avatarColor: '#083D30' },
];

const h = (id: string, title: string, teacherId: string, levelId: string, section: Section, days: number[], startTime: string, endTime: string, type: Halaqa['type'] = 'group'): Halaqa =>
  ({ id, title, teacherId, levelId, section, type, days, startTime, endTime });

export const halaqat: Halaqa[] = [
  h('h1', 'حلقة براعم الإتقان', 't1', 'found', 'boys', [0, 2, 4], '17:30', '18:15'),
  h('h2', 'حلقة نور البيان', 't3', 'found', 'boys', [0, 2, 4], '17:30', '18:15'),
  h('h3', 'حلقة رياض القرآن', 't1', 'build', 'boys', [1, 3], '16:00', '17:00'),
  h('h4', 'حلقة إتقان التلاوة', 't1', 'mastery', 'boys', [5], '18:00', '19:00'),
  h('h5', 'حلقة زهرات الفرقان', 't2', 'prep', 'girls', [1, 3], '16:00', '16:45'),
  h('h6', 'حلقة غراس الهدى', 't2', 'found', 'girls', [0, 2], '17:00', '18:00'),
  h('h7', 'حلقة بذور الخير', 't5', 'prep', 'boys', [0, 3], '16:00', '16:45'),
  h('h8', 'حلقة مدارج الحفظ', 't3', 'build', 'boys', [1, 3], '18:00', '19:00'),
  h('h9', 'حلقة الأترجّة', 't6', 'build', 'girls', [0, 4], '18:30', '19:30'),
  h('h10', 'حلقة السرد والتثبيت', 't4', 'review', 'girls', [1, 5], '17:00', '18:00'),
  h('h11', 'حلقة تاج الوقار', 't4', 'mastery', 'girls', [0, 2], '19:00', '20:00'),
  h('h12', 'حلقة المخارج الفردية', 't5', 'found', 'boys', [2], '19:00', '19:30', 'individual'),
];

/* ---------- students ---------- */

/** Small seeded generator: the same data on every load. */
let seed = 20261205;
const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const between = (a: number, b: number) => Math.round(a + rnd() * (b - a));

const juzRange: Record<string, [number, number]> = { prep: [0.5, 1], found: [1, 3], build: [3, 8], mastery: [8, 18], review: [15, 30] };

const boys = ['عبد الله', 'سلمان', 'ريان', 'معاذ', 'إياد', 'تميم', 'البراء', 'أنس', 'حمزة', 'مشعل', 'نواف', 'زيد', 'قصي', 'أوس', 'عاصم', 'ياسر', 'مهند', 'بدر', 'صهيب', 'وليد', 'جاسم', 'راكان', 'يزن', 'فراس', 'مالك', 'سيف', 'عدي', 'نايف', 'رامي', 'لؤي', 'شادي', 'غسان'];
const girls = ['جود', 'لمار', 'رغد', 'تالا', 'دانة', 'شهد', 'ريماس', 'وجدان', 'غلا', 'ميار', 'رنيم', 'أروى', 'لجين', 'بيان', 'سديم', 'ملك', 'جنى', 'روان', 'هيا', 'ديمة', 'لانا', 'وعد'];
const fathers = ['سعد', 'ناصر', 'فيصل', 'طارق', 'حسن', 'ماهر', 'سامي', 'عادل', 'منصور', 'هاني', 'وائل', 'رائد'];
const families = ['الشهري', 'البقمي', 'السبيعي', 'الزهراني', 'العنزي', 'الرشيدي', 'الجهني', 'المالكي', 'الحارثي', 'السلمي', 'الثبيتي'];

type Seed = { id: string; name: string; age: number; halaqaId: string; parentId: string; parentName: string; joinedAt: string; totalJuz: number; avgGrade: number; absence: number };

const named: Seed[] = [
  { id: 's1', name: 'أحمد محمد عبد الرحمن', age: 11, halaqaId: 'h1', parentId: 'p1', parentName: 'محمد عبد الرحمن', joinedAt: '2025-09-13', totalJuz: 2.5, avgGrade: 92, absence: 0.08 },
  { id: 's2', name: 'سارة محمد عبد الرحمن', age: 9, halaqaId: 'h5', parentId: 'p1', parentName: 'محمد عبد الرحمن', joinedAt: '2026-02-08', totalJuz: 1, avgGrade: 85, absence: 0.06 },
  { id: 's3', name: 'عمر خالد الشمري', age: 13, halaqaId: 'h8', parentId: 'p2', parentName: 'خالد الشمري', joinedAt: '2025-10-04', totalJuz: 6, avgGrade: 72, absence: 0.2 },
  { id: 's4', name: 'فاطمة يوسف الدوسري', age: 12, halaqaId: 'h9', parentId: 'p3', parentName: 'يوسف الدوسري', joinedAt: '2025-09-20', totalJuz: 7.5, avgGrade: 91, absence: 0.06 },
  { id: 's5', name: 'يوسف إبراهيم الغامدي', age: 10, halaqaId: 'h7', parentId: 'p4', parentName: 'إبراهيم الغامدي', joinedAt: '2026-03-07', totalJuz: 0.5, avgGrade: 66, absence: 0.4 },
  { id: 's6', name: 'ليان عبدالله المطيري', age: 14, halaqaId: 'h11', parentId: 'p5', parentName: 'عبدالله المطيري', joinedAt: '2025-09-06', totalJuz: 12, avgGrade: 95, absence: 0.02 },
];

/** how many generated students each halaqa receives */
const fill: Record<string, number> = { h1: 7, h2: 9, h3: 5, h4: 3, h5: 6, h6: 6, h7: 6, h8: 5, h9: 4, h10: 4, h11: 3, h12: 1 };

const generated: Seed[] = [];
let bi = 0, gi = 0;
for (const hl of halaqat) {
  for (let i = 0; i < (fill[hl.id] ?? 0); i++) {
    const girl = hl.section === 'girls';
    const first = girl ? girls[gi++ % girls.length] : boys[bi++ % boys.length];
    const n = named.length + generated.length + 1;
    const parentName = `${fathers[n % fathers.length]} ${families[(n * 3) % families.length]}`;
    const [lo, hi] = juzRange[hl.levelId];
    const age = hl.levelId === 'prep' ? between(6, 9) : hl.levelId === 'found' ? between(8, 12) : between(10, 16);
    // roughly one student in eight struggles, so the follow-up lists have real content
    const weak = rnd() < 0.12;
    // enrolment spread from September 2025 to November 2026
    const m = between(0, 14);
    const joinedAt = `${m < 4 ? 2025 : 2026}-${String(m < 4 ? 9 + m : m - 3).padStart(2, '0')}-${String(between(1, 26)).padStart(2, '0')}`;
    generated.push({
      id: `s${n}`, name: `${first} ${parentName}`, age, halaqaId: hl.id, parentId: `p${n}`, parentName, joinedAt,
      totalJuz: Math.round((lo + rnd() * (hi - lo)) * 2) / 2,
      avgGrade: weak ? between(62, 74) : between(78, 97),
      absence: weak ? 0.25 + rnd() * 0.15 : rnd() * 0.12,
    });
  }
}

/* ---------- attendance: eight weeks of sessions up to yesterday ---------- */

const firstDay = addDays(DEMO_TODAY, -56); // a Saturday
export const attendance: AttendanceRecord[] = [];
for (const s of [...named, ...generated]) {
  const hl = halaqat.find((x) => x.id === s.halaqaId)!;
  let debt = rnd(); // spreads absences evenly through the period
  for (let d = 0; d < 56; d++) {
    const date = addDays(firstDay, d);
    if (!hl.days.includes(d % 7) || date < s.joinedAt) continue;
    debt += s.absence;
    let status: AttendanceStatus = 'present';
    if (debt >= 1) { debt -= 1; status = rnd() < 0.3 ? 'excused' : 'absent'; }
    else if (rnd() < 0.05) status = 'late';
    attendance.push({ studentId: s.id, halaqaId: hl.id, date, status });
  }
}

for (const r of attendance) {
  if (r.studentId === 's1' && ['2026-11-18', '2026-11-25', '2026-12-02'].includes(r.date)) r.status = 'present';
  if (r.studentId === 's2' && ['2026-11-24', '2026-11-29', '2026-12-01'].includes(r.date)) r.status = 'present';
}

export const attendanceRateOf = (records: AttendanceRecord[]) =>
  records.length ? Math.round((records.filter((r) => r.status === 'present' || r.status === 'late').length / records.length) * 100) : 100;

export const statusOf = (avgGrade: number, attendanceRate: number): Student['status'] =>
  attendanceRate < 70 ? 'absent' : avgGrade < 75 || attendanceRate < 80 ? 'needs_followup' : 'active';

export const students: Student[] = [...named, ...generated].map(({ absence: _absence, ...s }) => {
  const hl = halaqat.find((x) => x.id === s.halaqaId)!;
  const rate = attendanceRateOf(attendance.filter((a) => a.studentId === s.id));
  const drift = s.avgGrade < 75 ? 3 : -2; // struggling students are slipping, the rest improving
  const gradeHistory = [3, 2, 1, 0].map((back) => Math.max(55, Math.min(100, s.avgGrade + drift * back)));
  // أحمد's November figure has to agree with the two recitations logged that month
  if (s.id === 's1') gradeHistory[2] = 87;
  return { ...s, section: hl.section, levelId: hl.levelId, teacherId: hl.teacherId, gradeHistory, attendanceRate: rate, status: statusOf(s.avgGrade, rate) };
});

export const parents: Parent[] = [...new Set(students.map((s) => s.parentId))].map((id) => {
  const kids = students.filter((s) => s.parentId === id);
  return { id, name: kids[0].parentName, childrenIds: kids.map((k) => k.id) };
});

export const tajweedRules = ['المدود', 'الإخفاء', 'الغنة', 'مخارج الحروف', 'القلقلة', 'الإدغام'];

/** The signed-in teacher of the demo. */
export const DEMO_TEACHER_ID = 't1';
/** The signed-in student of the demo. */
export const DEMO_STUDENT_ID = 's1';
/** The signed-in parent of the demo (أحمد and سارة). */
export const DEMO_PARENT_ID = 'p1';

const split = (total: number) => {
  const tajweed = Math.round(total * 0.25);
  const makharij = Math.round(total * 0.15);
  const commitment = Math.min(10, Math.round(total * 0.1));
  return { memorization: total - tajweed - makharij - commitment, tajweed, makharij, commitment };
};
const rec = (id: string, studentId: string, date: string, surah: number, fromAyah: number, toAyah: number, total: number, extra: Partial<RecitationSession> = {}): RecitationSession =>
  ({ id, studentId, teacherId: DEMO_TEACHER_ID, date, surah, fromAyah, toAyah, scores: split(total), total, tajweed: [], ...extra });

/** surahs a student of each level is plausibly working on */
const levelSurahs: Record<string, number[]> = {
  found: [78, 79, 80, 81, 82, 83, 85, 88, 89],
  build: [67, 68, 69, 70, 72, 73, 74, 75, 76],
  mastery: [36, 37, 38, 39, 40, 41],
};

// أحمد's log is written by hand; the teacher's other students get their last three attended sessions
const generatedRecitations: RecitationSession[] = students
  .filter((s) => s.teacherId === DEMO_TEACHER_ID && s.id !== 's1')
  .flatMap((s) => {
    const dates = attendance.filter((a) => a.studentId === s.id && (a.status === 'present' || a.status === 'late')).slice(-3).map((a) => a.date);
    const pool = levelSurahs[s.levelId];
    const surah = pool[between(0, pool.length - 1)];
    const size = Math.min(12, Math.floor(ayahCount(surah) / 4));
    return dates.map((date, i) => {
      const latest = i === dates.length - 1;
      const total = Math.max(55, Math.min(100, s.gradeHistory[1 + i] + between(-3, 3)));
      const topic = total < 80 ? [tajweedRules[between(0, tajweedRules.length - 1)]] : [];
      return rec(`r-${s.id}-${i}`, s.id, date, surah, i * size + 1, (i + 1) * size, total, {
        tajweed: topic,
        homework: latest ? { surah, fromAyah: (i + 1) * size + 1, toAyah: (i + 2) * size } : undefined,
      });
    });
  });

export const recitations: RecitationSession[] = [
  rec('r1', 's1', '2026-12-02', 78, 1, 20, 92, { scores: { memorization: 47, tajweed: 22, makharij: 13, commitment: 10 }, tajweed: ['الغنة'], errorNotes: 'أداء متميز مع الحاجة لمراجعة أحكام الغنة', homework: { surah: 78, fromAyah: 21, toAyah: 40 } }),
  rec('r2', 's1', '2026-11-25', 77, 30, 50, 84, { scores: { memorization: 43, tajweed: 20, makharij: 12, commitment: 9 }, tajweed: ['المدود'], errorNotes: 'المدود المنفصلة', homework: { surah: 78, fromAyah: 1, toAyah: 20 } }),
  rec('r3', 's1', '2026-11-18', 77, 1, 29, 89, { scores: { memorization: 45, tajweed: 21, makharij: 13, commitment: 10 }, homework: { surah: 77, fromAyah: 30, toAyah: 50 } }),
  rec('r4', 's2', '2026-12-01', 95, 1, 8, 85, { teacherId: 't2', tajweed: ['مخارج الحروف'], errorNotes: 'حفظ ثابت، مع التنبه لمخارج الحروف المتقاربة', homework: { surah: 96, fromAyah: 1, toAyah: 8 } }),
  rec('r5', 's2', '2026-11-29', 94, 1, 8, 84, { teacherId: 't2', homework: { surah: 95, fromAyah: 1, toAyah: 8 } }),
  rec('r6', 's2', '2026-11-24', 93, 1, 11, 82, { teacherId: 't2', homework: { surah: 94, fromAyah: 1, toAyah: 8 } }),
  ...generatedRecitations,
].sort((a, b) => b.date.localeCompare(a.date));

export const teacherNotes: TeacherNote[] = [
  { id: 'n1', studentId: 's1', teacherId: DEMO_TEACHER_ID, date: '2026-12-02', text: 'يُنصح بتخصيص خمس دقائق يوميًا لمراجعة المقطع بصوت مسموع مع الانتباه للغنة.', forParent: true },
  { id: 'n2', studentId: 's7', teacherId: DEMO_TEACHER_ID, date: '2026-11-30', text: 'جاهز لاختبار الانتقال، ثباته في المراجعة القريبة جيد.', forParent: false },
  { id: 'n3', studentId: 's25', teacherId: DEMO_TEACHER_ID, date: '2026-11-26', text: 'يحتاج مراجعة المحفوظ القديم قبل الزيادة في الحفظ الجديد.', forParent: false },
];

teacherNotes.push({ id: 'n4', studentId: 's2', teacherId: 't2', date: '2026-11-29', text: 'ثبات جيد في المراجعة القريبة. نوصي بالتركيز على مخارج الحروف المتقاربة هذا الشهر.', forParent: true });

const msg = (id: string, studentId: string, teacherId: string, from: Message['from'], date: string, time: string, text: string, read = true): Message =>
  ({ id, studentId, teacherId, from, date, time, text, read });
export const messages: Message[] = [
  msg('m1', 's1', DEMO_TEACHER_ID, 'parent', '2026-12-03', '19:10', 'هل يمكن إعادة مراجعة المدود هذا الأسبوع؟'),
  msg('m2', 's1', DEMO_TEACHER_ID, 'teacher', '2026-12-03', '20:05', 'بإذن الله، سنراجعها في حلقة الاثنين.', false),
  msg('m3', 's2', 't2', 'teacher', '2026-12-01', '17:00', 'قرأت سارة سورة التين قراءة ثابتة اليوم، بارك الله فيها.'),
];

export const exams: Exam[] = [
  { id: 'e1', studentId: 's1', title: 'اختبار جزء عمّ', scope: 'الجزء الثلاثون كاملًا', status: 'requested', requestedAt: '2026-12-03' },
  { id: 'e2', studentId: 's4', title: 'اختبار انتقال إلى الإتقان', scope: 'محفوظ مرحلة البناء', status: 'requested', requestedAt: '2026-12-02', targetLevelId: 'mastery' },
  { id: 'e3', studentId: 's7', title: 'اختبار انتقال إلى البناء', scope: 'محفوظ مرحلة التأسيس', status: 'requested', requestedAt: '2026-11-30', targetLevelId: 'build' },
  { id: 'e4', studentId: 's6', title: 'اختبار انتقال إلى التثبيت', scope: 'محفوظ مرحلة الإتقان', status: 'graded', score: 96, date: '2026-12-01', requestedAt: '2026-11-20', targetLevelId: 'review' },
  { id: 'e5', studentId: 's2', title: 'اختبار انتقال إلى التأسيس', scope: 'قصار السور وأحكام القراءة', status: 'graded', score: 87, date: '2026-12-03', requestedAt: '2026-11-22', targetLevelId: 'found' },
  { id: 'e6', studentId: 's3', title: 'اختبار تثبيت', scope: 'محفوظ الفصل الحالي', status: 'graded', score: 68, date: '2026-11-29', requestedAt: '2026-11-18' },
  { id: 'e7', studentId: 's13', title: 'اختبار تثبيت', scope: 'محفوظ الفصل الحالي', status: 'scheduled', date: '2026-12-08', requestedAt: '2026-11-26' },
  { id: 'e8', studentId: 's25', title: 'اختبار تثبيت', scope: 'محفوظ الفصل الحالي', status: 'scheduled', date: '2026-12-10', requestedAt: '2026-11-28' },
  { id: 'e9', studentId: 's1', title: 'اختبار انتقال إلى التأسيس', scope: 'قصار السور وأحكام القراءة', status: 'approved', score: 91, date: '2026-02-14', requestedAt: '2026-02-01', targetLevelId: 'found' },
];

const req = (id: string, studentName: string, age: number, section: Section, parentName: string, currentHifz: string, preferredSchedule: string, submittedAt: string, status: EnrollmentRequest['status'], examDate?: string): EnrollmentRequest =>
  ({ id, studentName, age, section, parentName, parentPhone: '05XXXXXXXX', currentHifz, preferredSchedule, submittedAt, status, examDate });

export const enrollmentRequests: EnrollmentRequest[] = [
  req('a1', 'زياد ماجد الحربي', 10, 'boys', 'ماجد الحربي', 'يحفظ جزء عمّ', 'السبت والاثنين مساءً', '2026-12-05', 'new'),
  req('a2', 'رهف سعود القرني', 8, 'girls', 'سعود القرني', 'لم يبدأ الحفظ', 'الأحد والثلاثاء', '2026-12-03', 'exam_scheduled', '2026-12-07'),
  req('a3', 'عبد العزيز فهد الدوسري', 12, 'boys', 'فهد الدوسري', 'يحفظ أكثر من جزء', 'الأحد والثلاثاء مساءً', '2026-12-04', 'new'),
  req('a4', 'مريم أحمد الشهراني', 7, 'girls', 'أحمد الشهراني', 'يحفظ سورًا قصيرة', 'السبت والاثنين', '2026-12-04', 'new'),
  req('a5', 'هشام علي البارقي', 9, 'boys', 'علي البارقي', 'يحفظ سورًا قصيرة', 'السبت والثلاثاء', '2026-12-02', 'new'),
  req('a6', 'نورة سلطان العصيمي', 11, 'girls', 'سلطان العصيمي', 'يحفظ جزء عمّ', 'السبت والأربعاء مساءً', '2026-12-01', 'exam_scheduled', '2026-12-06'),
  req('a7', 'فارس مبارك اليامي', 6, 'boys', 'مبارك اليامي', 'لم يبدأ الحفظ', 'السبت', '2026-11-24', 'rejected'),
];

export const juzStates: Record<number, 'completed' | 'in_progress' | 'pending'> = Object.fromEntries(
  Array.from({ length: 30 }, (_, i) => {
    const n = i + 1;
    return [n, n >= 29 ? 'completed' : n === 28 ? 'in_progress' : 'pending'];
  }),
) as Record<number, 'completed' | 'in_progress' | 'pending'>;
