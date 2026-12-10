import {
  Award, BookOpen, CalendarCheck, CalendarDays, ClipboardList, FileBarChart, GraduationCap, Home, Inbox, Layers,
  LayoutDashboard, Lightbulb, ListTodo, Map, MessageCircle, NotebookPen, ScrollText, Settings, TrendingUp, Trophy, User,
  Users, Video, type LucideIcon,
} from 'lucide-react';

export type Role = 'admin' | 'teacher' | 'student' | 'parent';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** one line shown under the page title */
  summary: string;
  /** which pending-items counter to show, read live from the store */
  badge?: 'applications' | 'exams';
  end?: boolean;
}
export interface NavGroup { label: string; items: NavItem[] }

export const roleMeta: Record<Role, { label: string; portal: string; user: string; sub: string; home: string }> = {
  admin: { label: 'المدير', portal: 'لوحة الإدارة', user: 'أ. فهد الراشد', sub: 'مدير المنصة', home: '/admin' },
  teacher: { label: 'المعلم', portal: 'بوابة المعلم', user: 'الشيخ عبد الرحمن محمود', sub: 'قسم البنين', home: '/teacher' },
  student: { label: 'الطالب', portal: 'بوابة الطالب', user: 'أحمد محمد عبد الرحمن', sub: 'المستوى: التأسيسي', home: '/student' },
  parent: { label: 'ولي الأمر', portal: 'بوابة ولي الأمر', user: 'محمد عبد الرحمن', sub: 'ابنان مسجّلان', home: '/parent' },
};

export const navByRole: Record<Role, NavGroup[]> = {
  admin: [
    { label: 'اليوم', items: [
      { to: '/admin', end: true, label: 'نظرة عامة', icon: LayoutDashboard, summary: 'ما يجري اليوم وما يحتاج قرارك.' },
    ] },
    { label: 'التعليم', items: [
      { to: '/admin/students', label: 'الطلاب', icon: Users, summary: 'سجلات الطلاب ومستوياتهم ومعلموهم.' },
      { to: '/admin/teachers', label: 'المعلمون', icon: GraduationCap, summary: 'المعلمون وتخصصاتهم وأعباؤهم.' },
      { to: '/admin/schedule', label: 'جدول الحلقات', icon: CalendarDays, summary: 'الجدول الأسبوعي للحلقات.' },
      { to: '/admin/levels', label: 'المستويات والتقييم', icon: Layers, summary: 'المسار التعليمي ومعايير الدرجة.' },
    ] },
    { label: 'المتابعة', items: [
      { to: '/admin/applications', label: 'طلبات التسجيل', icon: Inbox, badge: 'applications', summary: 'طلبات الالتحاق الواردة.' },
      { to: '/admin/exams', label: 'الاختبارات والترقيات', icon: ClipboardList, badge: 'exams', summary: 'طلبات الاختبار واعتماد الانتقال.' },
      { to: '/admin/reports', label: 'التقارير', icon: FileBarChart, summary: 'تقارير الأداء والحضور.' },
    ] },
    { label: 'النظام', items: [
      { to: '/admin/settings', label: 'الإعدادات', icon: Settings, summary: 'إعدادات المنصة.' },
    ] },
  ],
  teacher: [
    { label: 'اليوم', items: [
      { to: '/teacher', end: true, label: 'الرئيسية', icon: Home, summary: 'حلقتك القادمة ومن ينتظر التسميع.' },
      { to: '/teacher/recitation', label: 'سجل التسميع', icon: BookOpen, summary: 'تسجيل التسميع وحساب الدرجة.' },
      { to: '/teacher/live', label: 'الحلقة المباشرة', icon: Video, summary: 'غرفة الصف (واجهة تجريبية).' },
    ] },
    { label: 'طلابي', items: [
      { to: '/teacher/students', label: 'قائمة الطلاب', icon: Users, summary: 'الطلاب المسندون إليك.' },
      { to: '/teacher/attendance', label: 'الحضور', icon: CalendarCheck, summary: 'تسجيل حضور الحلقات.' },
      { to: '/teacher/grades', label: 'الدرجات', icon: TrendingUp, summary: 'تطور أداء طلابك.' },
    ] },
    { label: 'المتابعة', items: [
      { to: '/teacher/exams', label: 'طلبات الاختبار', icon: ClipboardList, badge: 'exams', summary: 'رفع طلبات الاختبار ومتابعتها.' },
      { to: '/teacher/messages', label: 'رسائل أولياء الأمور', icon: MessageCircle, summary: 'محادثات أولياء أمور طلابك.' },
      { to: '/teacher/notes', label: 'ملاحظاتي', icon: NotebookPen, summary: 'ملاحظاتك عن الطلاب.' },
    ] },
  ],
  student: [
    { label: 'رحلتي', items: [
      { to: '/student', end: true, label: 'الرئيسية', icon: Home, summary: 'واجب اليوم وحلقتك القادمة.' },
      { to: '/student/assignments', label: 'واجباتي', icon: ListTodo, summary: 'الحفظ الجديد والمراجعة.' },
      { to: '/student/live', label: 'الحلقة المباشرة', icon: Video, summary: 'غرفة صفك (واجهة تجريبية).' },
      { to: '/student/map', label: 'خريطة الحفظ', icon: Map, summary: 'تقدمك في الأجزاء والسور.' },
    ] },
    { label: 'إنجازي', items: [
      { to: '/student/grades', label: 'درجاتي', icon: Trophy, summary: 'تقييمات التسميع.' },
      { to: '/student/achievements', label: 'إنجازاتي', icon: Award, summary: 'المحطات التي بلغتها.' },
      { to: '/student/certificates', label: 'الشهادات', icon: ScrollText, summary: 'شهادات إتمام المستويات.' },
      { to: '/student/profile', label: 'ملفي', icon: User, summary: 'بياناتك في المنصة.' },
    ] },
  ],
  parent: [
    { label: 'أبنائي', items: [
      { to: '/parent', end: true, label: 'الرئيسية', icon: Home, summary: 'نظرة مطمئنة على تقدم أبنائك.' },
      { to: '/parent/progress', label: 'التقدم', icon: TrendingUp, summary: 'تقدم الحفظ والمهارات.' },
      { to: '/parent/attendance', label: 'الحضور', icon: CalendarCheck, summary: 'سجل الحضور والغياب.' },
    ] },
    { label: 'التواصل', items: [
      { to: '/parent/reports', label: 'التقارير', icon: FileBarChart, summary: 'التقارير الشهرية.' },
      { to: '/parent/recommendations', label: 'توصيات المعلم', icon: Lightbulb, summary: 'ما يوصي به المعلم في البيت.' },
      { to: '/parent/messages', label: 'الرسائل', icon: MessageCircle, summary: 'مراسلة آمنة مع المعلم.' },
    ] },
  ],
};

export const flatNav = (role: Role) => navByRole[role].flatMap((g) => g.items.map((item) => ({ ...item, group: g.label })));

/** Persistent mobile tab bar: four destinations, then "المزيد" opens the drawer. */
export const bottomNav: Partial<Record<Role, string[]>> = {
  student: ['/student', '/student/assignments', '/student/map', '/student/grades'],
  parent: ['/parent', '/parent/progress', '/parent/reports', '/parent/messages'],
};
