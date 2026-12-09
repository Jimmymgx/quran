/** DEMONSTRATION records for the dashboard shell: notifications and global search. */
/** notifications are built live from the store, see layouts/shell/Menus */
import type { Role } from '@/layouts/navConfig';
import { weekDays } from './demoDate';
import { DEMO_TEACHER_ID } from './mockData';
import { getState } from './store';

export interface Notice { id: string; title: string; detail: string; when: string; to: string; unread: boolean }

export interface SearchRecord { label: string; kind: string; meta?: string; to: string }

/** Records each role is allowed to find. Students and parents only search their own pages. */
export function searchRecords(role: Role): SearchRecord[] {
  const { students, teachers, halaqat, applications, exams } = getState();
  if (role === 'admin') {
    return [
      ...students.map((s) => ({ label: s.name, kind: 'طالب', to: `/admin/students/${s.id}` })),
      ...teachers.map((t) => ({ label: t.name, kind: 'معلم', meta: t.specialty, to: '/admin/teachers' })),
      ...halaqat.map((h) => ({ label: h.title, kind: 'حلقة', meta: h.days.map((d) => weekDays[d]).join('، '), to: '/admin/schedule' })),
      ...applications.map((r) => ({ label: r.studentName, kind: 'طلب تسجيل', to: '/admin/applications' })),
      ...exams.map((e) => ({ label: e.title, kind: 'اختبار', to: '/admin/exams' })),
    ];
  }
  if (role === 'teacher') {
    const mine = students.filter((s) => s.teacherId === DEMO_TEACHER_ID);
    return [
      ...mine.map((s) => ({ label: s.name, kind: 'طالب', to: `/teacher/students/${s.id}` })),
      ...halaqat.filter((h) => h.teacherId === DEMO_TEACHER_ID).map((h) => ({ label: h.title, kind: 'حلقة', meta: h.days.map((d) => weekDays[d]).join('، '), to: `/teacher/attendance?halaqa=${h.id}` })),
    ];
  }
  return [];
}
