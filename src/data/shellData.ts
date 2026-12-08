/** DEMONSTRATION records for the dashboard shell: notifications and global search. */
import type { Role } from '@/layouts/navConfig';
import { enrollmentRequests, exams, halaqat, students, teachers } from './mockData';

export interface Notice { id: string; title: string; detail: string; when: string; to: string; unread: boolean }

export const noticesByRole: Record<Role, Notice[]> = {
  admin: [
    { id: 'an1', title: 'طلب التحاق جديد', detail: 'زياد ماجد الحربي — قسم البنين', when: 'قبل ساعتين', to: '/admin/applications', unread: true },
    { id: 'an2', title: 'طلب اختبار ينتظر الجدولة', detail: 'أحمد محمد عبد الرحمن — جزء عمّ', when: 'اليوم', to: '/admin/exams', unread: true },
    { id: 'an3', title: 'اختبار مستوى مجدول', detail: 'رهف سعود القرني', when: 'أمس', to: '/admin/applications', unread: false },
  ],
  teacher: [
    { id: 'tn1', title: 'حلقتك القادمة', detail: 'براعم الإتقان — السبت ٥:٣٠ م', when: 'اليوم', to: '/teacher', unread: true },
    { id: 'tn2', title: 'طالب يحتاج متابعة', detail: 'يوسف إبراهيم الغامدي — تكرر الغياب', when: 'أمس', to: '/teacher/students', unread: true },
  ],
  student: [
    { id: 'sn1', title: 'واجب جديد', detail: 'حفظ: النبأ ٢١–٤٠', when: 'قبل ساعة', to: '/student/assignments', unread: true },
    { id: 'sn2', title: 'تم تقييم تسميعك', detail: 'النبأ ١–٢٠', when: 'أمس', to: '/student/grades', unread: false },
  ],
  parent: [
    { id: 'pn1', title: 'رسالة من معلم أحمد', detail: 'أضفت مراجعة المدود إلى واجب الأحد.', when: 'قبل ٣ ساعات', to: '/parent/messages', unread: true },
    { id: 'pn2', title: 'توصية جديدة لسارة', detail: 'التركيز على مخارج الحروف المتقاربة.', when: 'أمس', to: '/parent/recommendations', unread: true },
    { id: 'pn3', title: 'التقرير الشهري جاهز', detail: 'تقرير شهر نوفمبر', when: 'قبل ٥ أيام', to: '/parent/reports', unread: false },
  ],
};

export interface SearchRecord { label: string; kind: string; meta?: string; to: string }

/** Records each role is allowed to find. Students and parents only search their own pages. */
export function searchRecords(role: Role): SearchRecord[] {
  if (role === 'admin') {
    return [
      ...students.map((s) => ({ label: s.name, kind: 'طالب', to: '/admin/students' })),
      ...teachers.map((t) => ({ label: t.name, kind: 'معلم', meta: t.specialty, to: '/admin/teachers' })),
      ...halaqat.map((h) => ({ label: h.title, kind: 'حلقة', meta: h.day, to: '/admin/schedule' })),
      ...enrollmentRequests.map((r) => ({ label: r.studentName, kind: 'طلب تسجيل', to: '/admin/applications' })),
      ...exams.map((e) => ({ label: e.title, kind: 'اختبار', to: '/admin/exams' })),
    ];
  }
  if (role === 'teacher') {
    const mine = students.filter((s) => s.teacherId === 't1');
    return [
      ...mine.map((s) => ({ label: s.name, kind: 'طالب', to: '/teacher/students' })),
      ...halaqat.filter((h) => h.teacherId === 't1').map((h) => ({ label: h.title, kind: 'حلقة', meta: h.day, to: '/teacher' })),
    ];
  }
  return [];
}
