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
  objective: string;
  criteria: string;
}

export interface Teacher {
  id: string;
  name: string;
  section: Section;
  specialty: string;
  status: 'active' | 'invited';
  email?: string;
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
  halaqaId: string;
  teacherId: string;
  parentId: string;
  parentName: string;
  joinedAt: string;
  totalJuz: number;
  avgGrade: number;
  /** monthly average grade, oldest first */
  gradeHistory: number[];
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
  /** 0 = Saturday … 5 = Thursday */
  days: number[];
  startTime: string;
  endTime: string;
}

export interface AttendanceRecord {
  studentId: string;
  halaqaId: string;
  date: string;
  status: AttendanceStatus;
}

/** A verse range inside one surah. */
export interface Passage {
  surah: number;
  fromAyah: number;
  toAyah: number;
}

export interface RecitationSession extends Passage {
  id: string;
  studentId: string;
  teacherId: string;
  date: string;
  /** points out of each criterion's weight (50 / 25 / 15 / 10) */
  scores: { memorization: number; tajweed: number; makharij: number; commitment: number };
  total: number;
  /** tajweed topics that need work */
  tajweed: string[];
  errorNotes?: string;
  homework?: Passage;
}

export interface TeacherNote {
  id: string;
  studentId: string;
  teacherId: string;
  date: string;
  text: string;
  /** written as a recommendation for the parent */
  forParent: boolean;
}

/** One message in the thread between a student's parent and that student's teacher. */
export interface Message {
  id: string;
  studentId: string;
  teacherId: string;
  from: 'parent' | 'teacher';
  text: string;
  date: string;
  time: string;
  /** seen by the side that did not write it */
  read: boolean;
}

export interface Exam {
  id: string;
  studentId: string;
  title: string;
  scope: string;
  date?: string;
  score?: number;
  status: ExamStatus;
  requestedAt: string;
  /** set when passing the exam moves the student to another level */
  targetLevelId?: string;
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
  examDate?: string;
}
