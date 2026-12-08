export type Section = 'boys' | 'girls';
export type SessionType = 'individual' | 'group';
export type MemorizationState = 'completed' | 'in_progress' | 'pending';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';
export type HalaqaStatus = 'scheduled' | 'live' | 'completed' | 'cancelled';
export type ExamStatus = 'requested' | 'scheduled' | 'graded' | 'approved';
export type ApplicationStatus = 'new' | 'exam_scheduled' | 'accepted' | 'rejected';

export interface Level {
  id: string;
  name: string;
  description: string;
  juzFrom: number;
  juzTo: number;
  studentsCount: number;
}

export interface Teacher {
  id: string;
  name: string;
  section: Section;
  specialty: string;
  ijazah: string;
  studentsCount: number;
  rating: number;
  avatarColor: string;
}

export interface Parent {
  id: string;
  name: string;
  childrenIds: string[];
}

export interface Student {
  id: string;
  name: string;
  age: number;
  section: Section;
  levelId: string;
  teacherId: string;
  parentId: string;
  totalJuz: number;
  avgGrade: number;
  attendanceRate: number;
  status: 'active' | 'needs_followup' | 'absent';
}

export interface Halaqa {
  id: string;
  title: string;
  teacherId: string;
  levelId: string;
  section: Section;
  type: SessionType;
  day: string;
  startTime: string;
  endTime: string;
  status: HalaqaStatus;
  studentIds: string[];
}

export interface RecitationSession {
  id: string;
  studentId: string;
  teacherId: string;
  date: string;
  surah: string;
  fromAyah: number;
  toAyah: number;
  scores: { memorization: number; tajweed: number; makharij: number; commitment: number };
  total: number;
  errorNotes?: string;
  nextHomework?: string;
}

export interface Exam {
  id: string;
  studentId: string;
  title: string;
  scope: string;
  date?: string;
  score?: number;
  status: ExamStatus;
}

export interface EnrollmentRequest {
  id: string;
  studentName: string;
  age: number;
  section: Section;
  parentName: string;
  parentPhone: string;
  currentHifz: string;
  preferredSchedule: string;
  submittedAt: string;
  status: ApplicationStatus;
}

export interface SurahInfo {
  number: number;
  name: string;
  ayahCount: number;
  juz: number;
}
