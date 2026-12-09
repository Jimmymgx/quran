import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CalendarCheck, ClipboardCheck, FileDown, GraduationCap, Inbox, MessageCircle, Trophy, UserPlus, Users } from 'lucide-react';
import {
  ActionRequiredPanel, ActivityFeed, ConfirmationDialog, DataTable, EditorialSplitSection, EducationalLevelTimeline, EmptyState,
  GRADE_WEIGHTS, IslamicPatternBg, KpiCard, LinearSkillBar, LoadingSkeleton, Logo, OrnamentDivider, ProgressJourney, QuranProgressRing,
  Reveal, ScheduleTimeline, SectionHeading, SelectInput, StatusBadge, SurahJuzGrid, Tabs, TeacherProfileCard, TextArea, TextInput,
  num, pct, time12, type Column,
} from '@/design-system';
import { juzStates, levels, students, teachers } from '@/data/mockData';
import { useTitle } from '@/components/useTitle';
import type { MemorizationState, Student } from '@/types';

const scale = (name: string, rows: [string, string][]) => ({ name, rows });
const palette = [
  scale('الزمردي · Primary', [['50', '#F0F7F2'], ['100', '#E4F0E9'], ['600', '#23775B'], ['700', '#176149'], ['800', '#0F4C3A'], ['900', '#083D30']]),
  scale('الذهبي · Gold', [['100', '#F7EFDF'], ['300', '#DDC69B'], ['500', '#C69C53'], ['700', '#84611F']]),
  scale('المحايدة · Neutral', [['canvas', '#F7F6F2'], ['warm', '#FCFBF8'], ['line', '#E3E7E1'], ['faint', '#646E68'], ['muted', '#59645D'], ['ink', '#202923']]),
  scale('الدلالية · Semantic', [['success', '#126E36'], ['warning', '#96520A'], ['danger', '#B91C1C'], ['info', '#02669A']]),
];

function Block({ id, title, note, children }: { id: string; title: string; note?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line py-10 first:border-0">
      <div className="mb-5"><h2 className="text-h2">{title}</h2>{note && <p className="mt-1 text-body-sm text-ink-muted">{note}</p>}</div>
      {children}
    </section>
  );
}

const nav = [['colors', 'الألوان'], ['type', 'الخطوط'], ['logo', 'الشعار'], ['actions', 'الأزرار والنماذج'], ['status', 'الحالات'], ['progress', 'التقدّم'], ['patterns', 'أنماط التركيب'], ['data', 'الجداول'], ['feedback', 'الحالات الفارغة']];

export default function DesignSystemPage() {
  useTitle('نظام التصميم');
  const [juz, setJuz] = useState<number | null>(28);
  const [section, setSection] = useState<'all' | 'boys' | 'girls'>('all');
  const [confirm, setConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const items = Array.from({ length: 30 }, (_, i) => ({ number: i + 1, state: juzStates[i + 1] as MemorizationState }));

  const columns: Column<Student>[] = [
    { key: 'name', header: 'الطالب', value: (s) => s.name, render: (s) => <span className="font-semibold">{s.name}</span> },
    { key: 'teacher', header: 'المعلم', value: (s) => teachers.find((t) => t.id === s.teacherId)?.name ?? '', render: (s) => teachers.find((t) => t.id === s.teacherId)?.name },
    { key: 'level', header: 'المستوى', value: (s) => levels.find((l) => l.id === s.levelId)?.name ?? '', render: (s) => levels.find((l) => l.id === s.levelId)?.name },
    { key: 'juz', header: 'المحفوظ (جزء)', value: (s) => s.totalJuz, render: (s) => <span className="tnum">{num(s.totalJuz)}</span> },
    { key: 'grade', header: 'التقدير', value: (s) => s.avgGrade, render: (s) => <StatusBadge kind="grade" score={s.avgGrade} showScore /> },
    { key: 'att', header: 'الحضور', render: (s) => <StatusBadge kind="attendance" status={s.status === 'absent' ? 'absent' : 'present'} /> },
  ];

  return (
    <main className="mx-auto max-w-page px-4 pb-24">
      <header className="relative mt-6 overflow-hidden on-dark rounded-xl bg-primary-800 px-6 py-10 md:px-10">
        <IslamicPatternBg />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-caption font-semibold text-gold-300">نظام التصميم · الإصدار ٢٫٠</p>
            <h1 className="mt-2 text-h1">هوية المنارة البصرية</h1>
            <p className="mt-2 text-ink-faint !text-white/75">ألوان وخطوط ومكوّنات مستمدة من شعار المنارة: زمرد عميق، ذهب هادئ، وتفاصيل هندسية مدروسة.</p>
            <Link to="/" className="btn-gold btn-sm mt-5">العودة للموقع</Link>
          </div>
          <Logo variant="mark" tone="light" size={120} />
        </div>
      </header>

      <nav aria-label="أقسام نظام التصميم" className="sticky top-0 z-10 -mx-4 mt-2 flex gap-5 overflow-x-auto border-b border-line bg-canvas/95 px-4 py-3 text-body-sm backdrop-blur">
        {nav.map(([id, l]) => <a key={id} href={`#${id}`} className="whitespace-nowrap font-medium text-ink-muted hover:text-primary-800">{l}</a>)}
      </nav>

      <Block id="colors" title="الألوان" note="الزمردي يحدد الهوية، والذهبي محجوز للإنجاز والتمييز. أغلب المحتوى على أسطح هادئة.">
        <div className="grid gap-5 md:grid-cols-2">
          {palette.map((g) => (
            <div key={g.name}>
              <p className="mb-2 text-body-sm font-semibold">{g.name}</p>
              <div className="flex overflow-hidden rounded-lg border border-line">
                {g.rows.map(([k, hex]) => (
                  <div key={k} className="flex-1"><div className="h-14" style={{ background: hex }} /><div className="bg-surface p-1.5 text-center text-[10px] leading-tight text-ink-muted" dir="ltr"><b className="block text-ink">{k}</b>{hex}</div></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Block>

      <Block id="type" title="الخطوط" note="IBM Plex Sans Arabic للواجهة، وأميري للآيات والأحاديث فقط. المقاييس مرنة وفق عرض الشاشة.">
        <div className="card divide-y divide-line">
          {([['display', 'text-display', 'رحلتك مع القرآن تبدأ بخطوة'], ['h1', 'text-h1', 'عنوان الصفحة'], ['h2', 'text-h2', 'عنوان القسم'], ['h3', 'text-h3', 'عنوان البطاقة'], ['body', 'text-body', 'نص المحتوى الأساسي يُقرأ براحة على جميع الأحجام.'], ['body-sm', 'text-body-sm', 'نص ثانوي ووصف مختصر'], ['caption', 'text-caption', 'ملاحظة صغيرة أو تاريخ']] as const).map(([n, c, t]) => (
            <div key={n} className="flex items-baseline gap-4 px-5 py-3"><code className="w-20 shrink-0 text-caption text-ink-faint" dir="ltr">{n}</code><p className={`${c} ${n.startsWith('h') || n === 'display' ? 'font-bold text-primary-800' : ''}`}>{t}</p></div>
          ))}
          <div className="px-5 py-4"><p className="quran-text rounded-lg bg-gold-100/70 p-4 text-3xl text-primary-800">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p><p className="mt-2 text-caption text-ink-muted">خط أميري · للنص القرآني فقط</p></div>
          <div className="px-5 py-4 text-body-sm"><b>الأرقام:</b> <span className="tnum">{num(92)} · {pct(92)} · {num(1240)} · {time12('17:30')}</span></div>
        </div>
      </Block>

      <Block id="logo" title="الشعار" note="النسخة الأصلية على الخلفيات الفاتحة، ونسخة الأيفوري على الزمردي. لا يُعاد رسم الشعار.">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card grid place-items-center p-8"><Logo variant="full" size={150} /></div>
          <div className="grid place-items-center rounded-xl bg-primary-800 p-8"><Logo variant="full" tone="light" size={150} /></div>
          <div className="card flex flex-col items-start justify-center gap-5 p-8"><Logo variant="lockup" size={44} /><Logo variant="lockup" size={32} /><Logo variant="mark" size={28} /></div>
        </div>
      </Block>

      <Block id="actions" title="الأزرار والنماذج">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card flex flex-wrap items-center gap-3 p-6">
            <button type="button" className="btn-primary btn-lg">ابدأ رحلة الحفظ</button>
            <button type="button" className="btn-gold">سجّل طالبًا</button>
            <button type="button" className="btn-ghost">استكشف المستويات</button>
            <button type="button" className="btn-quiet">رابط هادئ</button>
            <button type="button" className="btn-danger btn-sm">حذف</button>
            <button type="button" className="btn-primary" disabled>معطّل</button>
          </div>
          <form className="card grid gap-4 p-6 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
            <TextInput label="اسم الطالب" placeholder="مثال: أحمد محمد" />
            <SelectInput label="القسم"><option>بنين</option><option>بنات</option></SelectInput>
            <TextInput label="رقم الجوال" hint="لن يُعرض للمعلمين" dir="ltr" />
            <TextInput label="البريد" error="صيغة البريد غير صحيحة" defaultValue="abc@" dir="ltr" />
            <div className="sm:col-span-2"><TextArea label="ملاحظات المعلم" placeholder="اكتب ملاحظتك هنا" /></div>
          </form>
        </div>
      </Block>

      <Block id="status" title="الشارات ومؤشرات الأداء">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard icon={Users} label="الطلاب النشطون" value={num(182)} delta={8} subtitle="بيانات تجريبية" />
          <KpiCard icon={GraduationCap} label="المعلمون" value={num(24)} delta={4} tone="accent" subtitle="بيانات تجريبية" />
          <KpiCard icon={BookOpen} label="جلسات التسميع" value={num(640)} delta={12} tone="info" subtitle="آخر ٣٠ يومًا" />
          <KpiCard icon={CalendarCheck} label="نسبة الغياب" value={pct(6)} delta={-2} tone="danger" subtitle="مقارنة بالشهر الماضي" />
        </div>
        <div className="card mt-4 flex flex-wrap items-center gap-3 p-5">
          {[95, 85, 75, 60].map((s) => <StatusBadge key={s} kind="grade" score={s} showScore />)}
          <span className="mx-1 h-5 w-px bg-line" />
          {(['present', 'absent', 'late', 'excused'] as const).map((s) => <StatusBadge key={s} kind="attendance" status={s} />)}
          <span className="mx-1 h-5 w-px bg-line" />
          {(['live', 'scheduled', 'completed', 'cancelled'] as const).map((s) => <StatusBadge key={s} kind="halaqa" status={s} />)}
        </div>
      </Block>

      <Block id="progress" title="مؤشرات التقدّم والخريطة">
        <div className="grid gap-4 lg:grid-cols-[auto_1fr_1.4fr]">
          <div className="card flex items-center justify-center gap-5 p-6"><QuranProgressRing value={72} label="إنجاز المستوى" /><QuranProgressRing value={30} size={80} stroke={8} /></div>
          <div className="card space-y-4 p-6">
            <LinearSkillBar label="الحفظ" weight={GRADE_WEIGHTS.memorization} value={92} />
            <LinearSkillBar label="التجويد" weight={GRADE_WEIGHTS.tajweed} value={85} tone="accent" />
            <LinearSkillBar label="مخارج الحروف" weight={GRADE_WEIGHTS.makharij} value={78} tone="info" />
            <LinearSkillBar label="الالتزام" weight={GRADE_WEIGHTS.commitment} value={96} tone="warning" />
          </div>
          <div className="card p-5"><SurahJuzGrid items={items} selected={juz} onSelect={setJuz} columns="grid-cols-6 sm:grid-cols-10" /><p className="mt-3 text-body-sm text-ink-muted">الجزء المحدد: <b className="text-primary-800">{juz ? num(juz) : '—'}</b></p></div>
        </div>
      </Block>

      <Block id="patterns" title="أنماط التركيب" note="مكوّنات بنيوية متنوعة بدل تكرار البطاقات نفسها. تُستخدم في الموقع ولوحات التحكم.">
        <Reveal><SectionHeading eyebrow="SectionHeading" title="عنوان قسم بتمهيد ذهبي" lead="عنوان متوازن مع نص تمهيدي بعرض مريح للقراءة، ويدعم زر إجراء جانبيًا." action={<button type="button" className="btn-ghost btn-sm">عرض الكل</button>} /></Reveal>
        <div className="my-8"><Tabs variant="pill" items={[{ id: 'a', label: 'نظرة عامة', content: <p className="text-body-sm text-ink-muted">محتوى التبويب الأول.</p> }, { id: 'b', label: 'سجل التسميع', count: 4, content: <p className="text-body-sm text-ink-muted">محتوى التبويب الثاني.</p> }]} /></div>
        <EditorialSplitSection
          eyebrow="EditorialSplitSection" title="تعليم القرآن بمنهجية واضحة ومتابعة تصنع الفارق"
          visual={<div className="relative grid h-56 place-items-center overflow-hidden rounded-xl bg-primary-800"><IslamicPatternBg /><Logo variant="mark" tone="light" size={150} /></div>}
          actions={<button type="button" className="btn-primary">اعرف المزيد</button>}
        >
          <p>تخطيط غير متماثل: نص بعرض ٥ أعمدة ومشهد بصري بعرض ٧، بدل شبكة ثلاثية متكررة.</p>
        </EditorialSplitSection>
        <OrnamentDivider className="my-10" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="card p-5"><h3 className="mb-4 text-h3">ProgressJourney</h3>
            <ProgressJourney current={2} steps={[{ title: 'التسجيل وتحديد المستوى', description: 'تعبئة بيانات الطالب والحفظ الحالي.' }, { title: 'التقييم والمسار', description: 'اختبار قصير لتحديد المسار المناسب.' }, { title: 'الانضمام إلى الحلقة', description: 'إسناد الطالب لمعلم وموعد ثابت.' }, { title: 'الحفظ والمراجعة', description: 'تسميع منتظم مع واجب يومي.' }]} /></div>
          <div className="card p-5"><h3 className="mb-4 text-h3">ScheduleTimeline</h3>
            <ScheduleTimeline events={[{ time: time12('16:00'), title: 'حلقة نور البيان', meta: 'التأسيسي · ١٢ طالبًا', state: 'done' }, { time: time12('17:30'), title: 'حلقة براعم الإتقان', meta: 'جارية الآن', state: 'now' }, { time: time12('19:00'), title: 'تسميع فردي', meta: '٣ طلاب بالانتظار', state: 'next' }]} /></div>
          <div className="card p-5"><h3 className="mb-1 text-h3">ActivityFeed</h3>
            <ActivityFeed items={[{ icon: ClipboardCheck, text: 'سُجّل تسميع سورة النبأ للطالب أحمد', when: 'قبل ١٠ د', tone: 'primary' }, { icon: UserPlus, text: 'طلب تسجيل جديد بانتظار المراجعة', when: 'قبل ساعة', tone: 'gold' }, { icon: MessageCircle, text: 'رسالة جديدة من ولي أمر', when: 'أمس', tone: 'info' }, { icon: Trophy, text: 'أتمّ الطالب جزء عمّ', when: 'أمس', tone: 'gold' }]} /></div>
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <ActionRequiredPanel items={[{ label: 'طلبات تسجيل جديدة', count: 3, icon: Inbox }, { label: 'اعتماد انتقال مستوى', count: 2, icon: Trophy }, { label: 'غياب متكرر', count: 4, icon: CalendarCheck, urgent: true }]} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TeacherProfileCard t={{ name: 'الشيخ عبد الرحمن محمود', specialty: 'التجويد والقراءات', experience: 'بيانات تجريبية', levels: ['التأسيسي', 'البناء'], intro: 'ملف تعريفي تجريبي يوضح تخصص المعلم وأسلوبه في المتابعة.', to: '/design-system' }} />
            <TeacherProfileCard t={{ name: 'الأستاذة مريم السالم', specialty: 'تحفيظ الناشئة', experience: 'بيانات تجريبية', levels: ['التمهيدي'], intro: 'ملف تعريفي تجريبي. الصور تُستخدم عند توفر مواد معتمدة.', tone: '#A67C36' }} />
          </div>
        </div>
        <div className="mt-6"><EducationalLevelTimeline stages={[{ name: 'التمهيدي', objective: 'بناء علاقة سليمة مع المصحف وإتقان القراءة الصحيحة.', readiness: 'يقرأ الحروف ويميّز أصواتها', criteria: 'اجتياز تقييم النطق وحفظ قصار السور', outcomes: ['قصار السور', 'مخارج الحروف الأساسية'], to: '/design-system' }]} /></div>
      </Block>

      <Block id="data" title="جدول البيانات">
        <DataTable
          columns={columns} rows={students.filter((s) => section === 'all' || s.section === section)} rowKey={(s) => s.id} pageSize={4}
          searchPlaceholder="ابحث باسم الطالب أو المعلم..."
          filters={<div className="flex gap-1 rounded-lg bg-primary-100 p-1 text-caption font-semibold">{([['all', 'الكل'], ['boys', 'بنين'], ['girls', 'بنات']] as const).map(([k, l]) => <button key={k} type="button" onClick={() => setSection(k)} className={`rounded-md px-3 py-1.5 ${section === k ? 'bg-surface text-primary-800 shadow-raised' : 'text-primary-700'}`}>{l}</button>)}</div>}
          actions={<><button type="button" className="btn-ghost btn-sm"><FileDown size={14} />Excel</button><button type="button" className="btn-primary btn-sm"><FileDown size={14} />PDF</button></>}
        />
      </Block>

      <Block id="feedback" title="الحالات الفارغة والتحميل والتأكيد">
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="card"><EmptyState title="لا توجد طلبات جديدة" description="ستظهر هنا طلبات التسجيل فور وصولها." action={<button type="button" className="btn-ghost btn-sm">تحديث</button>} /></div>
          <div className="card p-5"><div className="mb-3 flex justify-between"><h3 className="text-h3">LoadingSkeleton</h3><button type="button" className="btn-quiet btn-sm" onClick={() => setLoading(!loading)}>{loading ? 'إيقاف' : 'تشغيل'}</button></div>{loading ? <LoadingSkeleton rows={3} /> : <p className="text-body-sm text-ink-muted">اضغط «تشغيل» لمعاينة حالة التحميل.</p>}</div>
          <div className="card grid place-items-center p-5"><button type="button" className="btn-danger" onClick={() => setConfirm(true)}>معاينة نافذة التأكيد</button></div>
        </div>
        <ConfirmationDialog open={confirm} tone="danger" title="تأكيد نقل الطالب" description="سيُنقل الطالب إلى حلقة أخرى مع الاحتفاظ بسجله كاملًا. (عرض تجريبي)" confirmLabel="نقل الطالب" onConfirm={() => setConfirm(false)} onCancel={() => setConfirm(false)} />
      </Block>
    </main>
  );
}
