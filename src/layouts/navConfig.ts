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
  /** what the page will contain once its phase is built */
  planned: string[];
  /** which pending-items counter to show, read live from the store */
  badge?: 'applications' | 'exams';
  end?: boolean;
}
export interface NavGroup { label: string; items: NavItem[] }

export const roleMeta: Record<Role, { label: string; portal: string; user: string; sub: string; home: string; phase: string }> = {
  admin: { label: 'المدير', portal: 'لوحة الإدارة', user: 'أ. فهد الراشد', sub: 'مدير المنصة', home: '/admin', phase: 'R5' },
  teacher: { label: 'المعلم', portal: 'بوابة المعلم', user: 'الشيخ عبد الرحمن محمود', sub: 'قسم البنين', home: '/teacher', phase: 'R6' },
  student: { label: 'الطالب', portal: 'بوابة الطالب', user: 'أحمد محمد عبد الرحمن', sub: 'المستوى: التأسيسي', home: '/student', phase: 'R7' },
  parent: { label: 'ولي الأمر', portal: 'بوابة ولي الأمر', user: 'محمد عبد الرحمن', sub: 'ابنان مسجّلان', home: '/parent', phase: 'R8' },
};

export const navByRole: Record<Role, NavGroup[]> = {
  admin: [
    { label: 'اليوم', items: [
      { to: '/admin', end: true, label: 'نظرة عامة', icon: LayoutDashboard, summary: 'ما يجري اليوم وما يحتاج قرارك.', planned: ['ملخص الالتحاق والحضور', 'حلقات اليوم', 'طلبات تنتظر المراجعة', 'اتجاهات التسجيل وأعباء المعلمين'] },
    ] },
    { label: 'التعليم', items: [
      { to: '/admin/students', label: 'الطلاب', icon: Users, summary: 'سجلات الطلاب ومستوياتهم ومعلموهم.', planned: ['جدول الطلاب بالبحث والتصفية', 'ملف الطالب', 'النقل بين المعلمين'] },
      { to: '/admin/teachers', label: 'المعلمون', icon: GraduationCap, summary: 'المعلمون وتخصصاتهم وأعباؤهم.', planned: ['قائمة المعلمين', 'ملف المعلم', 'إضافة معلم بدعوة'] },
      { to: '/admin/schedule', label: 'جدول الحلقات', icon: CalendarDays, summary: 'الجدول الأسبوعي للحلقات.', planned: ['عرض الأسبوع والتنقل بين الأسابيع', 'إنشاء حلقة وتعديلها', 'تنبيه التعارض'] },
      { to: '/admin/levels', label: 'المستويات والتقييم', icon: Layers, summary: 'المسار التعليمي ومعايير الدرجة.', planned: ['المستويات الخمسة', 'أوزان التقييم', 'معايير الانتقال'] },
    ] },
    { label: 'المتابعة', items: [
      { to: '/admin/applications', label: 'طلبات التسجيل', icon: Inbox, badge: 'applications', summary: 'طلبات الالتحاق الواردة.', planned: ['مراجعة الطلب', 'تحديد موعد اختبار المستوى', 'القبول والإسناد'] },
      { to: '/admin/exams', label: 'الاختبارات والترقيات', icon: ClipboardList, badge: 'exams', summary: 'طلبات الاختبار واعتماد الانتقال.', planned: ['طلبات المعلمين', 'جدولة الاختبارات', 'اعتماد الترقية'] },
      { to: '/admin/reports', label: 'التقارير', icon: FileBarChart, summary: 'تقارير الأداء والحضور.', planned: ['تقرير شهري', 'مقارنة المستويات', 'تصدير'] },
    ] },
    { label: 'النظام', items: [
      { to: '/admin/settings', label: 'الإعدادات', icon: Settings, summary: 'إعدادات المنصة.', planned: ['بيانات المنصة', 'الأدوار', 'تفضيلات الإشعارات'] },
    ] },
  ],
  teacher: [
    { label: 'اليوم', items: [
      { to: '/teacher', end: true, label: 'الرئيسية', icon: Home, summary: 'حلقتك القادمة ومن ينتظر التسميع.', planned: ['الحلقة القادمة', 'جدول اليوم', 'طلاب بانتظار التسميع', 'طلاب يحتاجون متابعة'] },
      { to: '/teacher/recitation', label: 'سجل التسميع', icon: BookOpen, summary: 'تسجيل التسميع وحساب الدرجة.', planned: ['اختيار الطالب والمقطع', 'درجة مرجّحة فورية', 'ملاحظات التجويد والواجب القادم'] },
      { to: '/teacher/live', label: 'الحلقة المباشرة', icon: Video, summary: 'غرفة الصف (واجهة تجريبية).', planned: ['مشهد الفيديو التجريبي', 'قائمة التسميع', 'التقييم السريع'] },
    ] },
    { label: 'طلابي', items: [
      { to: '/teacher/students', label: 'قائمة الطلاب', icon: Users, summary: 'الطلاب المسندون إليك.', planned: ['قائمة الطلاب', 'الملف الشامل للطالب'] },
      { to: '/teacher/attendance', label: 'الحضور', icon: CalendarCheck, summary: 'تسجيل حضور الحلقات.', planned: ['تسجيل الحضور', 'سجل الغياب'] },
      { to: '/teacher/grades', label: 'الدرجات', icon: TrendingUp, summary: 'تطور أداء طلابك.', planned: ['درجات التسميع', 'التغيّر خلال الشهر'] },
    ] },
    { label: 'المتابعة', items: [
      { to: '/teacher/exams', label: 'طلبات الاختبار', icon: ClipboardList, badge: 'exams', summary: 'رفع طلبات الاختبار ومتابعتها.', planned: ['طلب اختبار جديد', 'حالة الطلبات'] },
      { to: '/teacher/messages', label: 'رسائل أولياء الأمور', icon: MessageCircle, summary: 'محادثات أولياء أمور طلابك.', planned: ['المحادثات', 'الرد'] },
      { to: '/teacher/notes', label: 'ملاحظاتي', icon: NotebookPen, summary: 'ملاحظاتك عن الطلاب.', planned: ['ملاحظات التجويد', 'توصيات لولي الأمر'] },
    ] },
  ],
  student: [
    { label: 'رحلتي', items: [
      { to: '/student', end: true, label: 'الرئيسية', icon: Home, summary: 'واجب اليوم وحلقتك القادمة.', planned: ['واجب اليوم', 'الحلقة القادمة', 'خطة الأسبوع', 'آخر تقييم'] },
      { to: '/student/assignments', label: 'واجباتي', icon: ListTodo, summary: 'الحفظ الجديد والمراجعة.', planned: ['الحفظ الجديد', 'المراجعة القريبة والبعيدة', 'ما أُنجز'] },
      { to: '/student/live', label: 'الحلقة المباشرة', icon: Video, summary: 'غرفة صفك (واجهة تجريبية).', planned: ['المشهد', 'المصحف المشترك'] },
      { to: '/student/map', label: 'خريطة الحفظ', icon: Map, summary: 'تقدمك في الأجزاء والسور.', planned: ['خريطة الأجزاء', 'تفاصيل الجزء'] },
    ] },
    { label: 'إنجازي', items: [
      { to: '/student/grades', label: 'درجاتي', icon: Trophy, summary: 'تقييمات التسميع.', planned: ['سجل التقييمات', 'المهارات الأربع'] },
      { to: '/student/achievements', label: 'إنجازاتي', icon: Award, summary: 'المحطات التي بلغتها.', planned: ['الأوسمة', 'سلسلة الأيام'] },
      { to: '/student/certificates', label: 'الشهادات', icon: ScrollText, summary: 'شهادات إتمام المستويات.', planned: ['معاينة الشهادة', 'تنزيلها'] },
      { to: '/student/profile', label: 'ملفي', icon: User, summary: 'بياناتك في المنصة.', planned: ['البيانات الأساسية', 'المعلم والحلقة'] },
    ] },
  ],
  parent: [
    { label: 'أبنائي', items: [
      { to: '/parent', end: true, label: 'الرئيسية', icon: Home, summary: 'نظرة مطمئنة على تقدم أبنائك.', planned: ['التبديل بين الأبناء', 'ملخص التقدم', 'ما يحتاج انتباهك', 'الحلقات القادمة'] },
      { to: '/parent/progress', label: 'التقدم', icon: TrendingUp, summary: 'تقدم الحفظ والمهارات.', planned: ['تقدم الأجزاء', 'مقارنة شهرية'] },
      { to: '/parent/attendance', label: 'الحضور', icon: CalendarCheck, summary: 'سجل الحضور والغياب.', planned: ['تقويم الحضور', 'نسبة الشهر'] },
    ] },
    { label: 'التواصل', items: [
      { to: '/parent/reports', label: 'التقارير', icon: FileBarChart, summary: 'التقارير الشهرية.', planned: ['تقرير الشهر', 'الأشهر السابقة'] },
      { to: '/parent/recommendations', label: 'توصيات المعلم', icon: Lightbulb, summary: 'ما يوصي به المعلم في البيت.', planned: ['توصيات حديثة', 'متابعة تنفيذها'] },
      { to: '/parent/messages', label: 'الرسائل', icon: MessageCircle, summary: 'مراسلة آمنة مع المعلم.', planned: ['المحادثات', 'إرسال رسالة'] },
    ] },
  ],
};

export const flatNav = (role: Role) => navByRole[role].flatMap((g) => g.items.map((item) => ({ ...item, group: g.label })));

/** Persistent mobile tab bar: four destinations, then "المزيد" opens the drawer. */
export const bottomNav: Partial<Record<Role, string[]>> = {
  student: ['/student', '/student/assignments', '/student/map', '/student/grades'],
  parent: ['/parent', '/parent/progress', '/parent/reports', '/parent/messages'],
};
