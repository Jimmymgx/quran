import type {
  EnrollmentRequest, Exam, Halaqa, Level, Parent, RecitationSession, Student, SurahInfo, Teacher,
} from '@/types';

export const levels: Level[] = [
  { id: 'l1', name: 'التمهيدي', description: 'جزء عمّ وأساسيات التجويد', juzFrom: 30, juzTo: 30, studentsCount: 64 },
  { id: 'l2', name: 'المبتدئ', description: 'من الجزء 29 إلى 27', juzFrom: 27, juzTo: 29, studentsCount: 48 },
  { id: 'l3', name: 'المتوسط', description: 'من الجزء 26 إلى 21', juzFrom: 21, juzTo: 26, studentsCount: 37 },
  { id: 'l4', name: 'المتقدم', description: 'من الجزء 20 إلى 11', juzFrom: 11, juzTo: 20, studentsCount: 22 },
  { id: 'l5', name: 'الإتقان', description: 'ختم المصحف بالسند والإجازة', juzFrom: 1, juzTo: 10, studentsCount: 11 },
];

export const teachers: Teacher[] = [
  { id: 't1', name: 'الشيخ عبد الرحمن محمود', section: 'boys', specialty: 'التجويد وضبط الأداء', ijazah: 'إجازة بالسند المتصل - حفص', studentsCount: 18, rating: 4.9, avatarColor: '#0F4C3A' },
  { id: 't2', name: 'الأستاذة مريم السالم', section: 'girls', specialty: 'تحفيظ الناشئة', ijazah: 'إجازة في رواية حفص', studentsCount: 22, rating: 4.8, avatarColor: '#C69C53' },
  { id: 't3', name: 'الشيخ يوسف القحطاني', section: 'boys', specialty: 'مخارج الحروف وصفاتها', ijazah: 'إجازة بالسند المتصل - حفص', studentsCount: 15, rating: 4.7, avatarColor: '#1A6B54' },
  { id: 't4', name: 'الأستاذة هدى العتيبي', section: 'girls', specialty: 'المراجعة والتثبيت', ijazah: 'إجازة في رواية حفص', studentsCount: 20, rating: 4.9, avatarColor: '#9A7633' },
];

export const students: Student[] = [
  { id: 's1', name: 'أحمد محمد عبد الرحمن', age: 11, section: 'boys', levelId: 'l2', teacherId: 't1', parentId: 'p1', totalJuz: 2.5, avgGrade: 92, attendanceRate: 96, status: 'active' },
  { id: 's2', name: 'سارة محمد عبد الرحمن', age: 9, section: 'girls', levelId: 'l1', teacherId: 't2', parentId: 'p1', totalJuz: 1, avgGrade: 85, attendanceRate: 90, status: 'active' },
  { id: 's3', name: 'عمر خالد الشمري', age: 13, section: 'boys', levelId: 'l3', teacherId: 't3', parentId: 'p2', totalJuz: 6, avgGrade: 74, attendanceRate: 78, status: 'needs_followup' },
  { id: 's4', name: 'فاطمة يوسف الدوسري', age: 12, section: 'girls', levelId: 'l3', teacherId: 't4', parentId: 'p3', totalJuz: 7.5, avgGrade: 88, attendanceRate: 94, status: 'active' },
  { id: 's5', name: 'يوسف إبراهيم الغامدي', age: 10, section: 'boys', levelId: 'l1', teacherId: 't1', parentId: 'p4', totalJuz: 0.8, avgGrade: 66, attendanceRate: 60, status: 'absent' },
  { id: 's6', name: 'ليان عبدالله المطيري', age: 14, section: 'girls', levelId: 'l4', teacherId: 't2', parentId: 'p5', totalJuz: 12, avgGrade: 95, attendanceRate: 98, status: 'active' },
];

export const parents: Parent[] = [
  { id: 'p1', name: 'محمد عبد الرحمن', childrenIds: ['s1', 's2'] },
  { id: 'p2', name: 'خالد الشمري', childrenIds: ['s3'] },
  { id: 'p3', name: 'يوسف الدوسري', childrenIds: ['s4'] },
  { id: 'p4', name: 'إبراهيم الغامدي', childrenIds: ['s5'] },
  { id: 'p5', name: 'عبدالله المطيري', childrenIds: ['s6'] },
];

export const halaqat: Halaqa[] = [
  { id: 'h1', title: 'حلقة التمهيدي - بنين', teacherId: 't1', levelId: 'l1', section: 'boys', type: 'group', day: 'السبت', startTime: '16:00', endTime: '17:00', status: 'completed', studentIds: ['s5'] },
  { id: 'h2', title: 'حلقة براعم الإتقان', teacherId: 't1', levelId: 'l2', section: 'boys', type: 'individual', day: 'السبت', startTime: '17:30', endTime: '18:00', status: 'live', studentIds: ['s1'] },
  { id: 'h3', title: 'حلقة التمهيدي - بنات', teacherId: 't2', levelId: 'l1', section: 'girls', type: 'group', day: 'الأحد', startTime: '16:00', endTime: '17:00', status: 'scheduled', studentIds: ['s2'] },
  { id: 'h4', title: 'حلقة المتوسط - بنات', teacherId: 't4', levelId: 'l3', section: 'girls', type: 'group', day: 'الاثنين', startTime: '18:00', endTime: '19:00', status: 'scheduled', studentIds: ['s4'] },
];

export const recitations: RecitationSession[] = [
  { id: 'r1', studentId: 's1', teacherId: 't1', date: '2026-12-01', surah: 'النبأ', fromAyah: 1, toAyah: 20, scores: { memorization: 48, tajweed: 23, makharij: 13, commitment: 10 }, total: 94, errorNotes: 'إخفاء النون الساكنة في آية 6', nextHomework: 'النبأ 21-40' },
  { id: 'r2', studentId: 's1', teacherId: 't1', date: '2026-11-24', surah: 'المرسلات', fromAyah: 30, toAyah: 50, scores: { memorization: 42, tajweed: 20, makharij: 12, commitment: 9 }, total: 83, errorNotes: 'المدود المنفصلة' },
];

export const exams: Exam[] = [
  { id: 'e1', studentId: 's1', title: 'اختبار جزء عمّ', scope: 'الجزء 30 كاملاً', status: 'requested' },
  { id: 'e2', studentId: 's4', title: 'اختبار ترقية للمتوسط', scope: 'الأجزاء 26-24', date: '2026-12-14', status: 'scheduled' },
  { id: 'e3', studentId: 's6', title: 'اختبار الجزء 12', scope: 'الجزء 12', date: '2026-11-30', score: 96, status: 'graded' },
];

export const enrollmentRequests: EnrollmentRequest[] = [
  { id: 'a1', studentName: 'زياد ماجد الحربي', age: 10, section: 'boys', parentName: 'ماجد الحربي', parentPhone: '05XXXXXXXX', currentHifz: 'يحفظ جزء عمّ', preferredSchedule: 'السبت والاثنين مساءً', submittedAt: '2026-12-04', status: 'new' },
  { id: 'a2', studentName: 'رهف سعود القرني', age: 8, section: 'girls', parentName: 'سعود القرني', parentPhone: '05XXXXXXXX', currentHifz: 'مبتدئة', preferredSchedule: 'الأحد والثلاثاء', submittedAt: '2026-12-03', status: 'exam_scheduled' },
];

export const surahs: SurahInfo[] = [
  { number: 1, name: 'الفاتحة', ayahCount: 7, juz: 1 },
  { number: 2, name: 'البقرة', ayahCount: 286, juz: 1 },
  { number: 18, name: 'الكهف', ayahCount: 110, juz: 15 },
  { number: 36, name: 'يس', ayahCount: 83, juz: 22 },
  { number: 67, name: 'الملك', ayahCount: 30, juz: 29 },
  { number: 78, name: 'النبأ', ayahCount: 40, juz: 30 },
  { number: 87, name: 'الأعلى', ayahCount: 19, juz: 30 },
  { number: 93, name: 'الضحى', ayahCount: 11, juz: 30 },
  { number: 112, name: 'الإخلاص', ayahCount: 4, juz: 30 },
  { number: 113, name: 'الفلق', ayahCount: 5, juz: 30 },
  { number: 114, name: 'الناس', ayahCount: 6, juz: 30 },
];

export const tajweedRules = ['المدود', 'الإخفاء', 'الغنة', 'مخارج الحروف', 'القلقلة', 'الإدغام'];

export const juzStates: Record<number, 'completed' | 'in_progress' | 'pending'> = Object.fromEntries(
  Array.from({ length: 30 }, (_, i) => {
    const n = i + 1;
    return [n, n >= 29 ? 'completed' : n === 28 ? 'in_progress' : 'pending'];
  }),
) as Record<number, 'completed' | 'in_progress' | 'pending'>;
