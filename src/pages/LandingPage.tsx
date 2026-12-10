import { Link } from 'react-router-dom';
import { ArrowLeft, BookCheck, CalendarDays, FileBarChart, GraduationCap, MessageSquareLock, Trophy, UsersRound } from 'lucide-react';
import { PublicLayout } from '@/layouts';
import { EditorialSplitSection, IslamicPatternBg, LinearSkillBar, Logo, SectionHeading, StatusBadge } from '@/design-system';
import { Reveal, Stagger } from '@/motion';
import { Photo } from '@/components/public/Photo';
import { HeroVisual } from '@/components/public/HeroVisual';
import { StudentPreview } from '@/components/public/StudentPreview';
import { ParentPreview } from '@/components/public/ParentPreview';
import { LevelExplorer } from '@/components/public/LevelExplorer';
import { FaqAccordion, Journey, MethodDiagram, ResourcesGrid, TeachersGrid } from '@/components/public/Sections';
import { trustItems } from '@/data/siteContent';

const trustIcons = { progress: BookCheck, teacher: GraduationCap, report: FileBarChart, halaqa: UsersRound } as const;

function Section({ id, className = '', children }: { id?: string; className?: string; children: React.ReactNode }) {
  return <section id={id} className={`scroll-mt-20 py-16 md:py-20 ${className}`}><div className="mx-auto max-w-page px-4">{children}</div></section>;
}

export default function LandingPage() {
  return (
    <PublicLayout>
      {/* 1 · HERO */}
      <section className="relative overflow-hidden border-b border-line">
        <IslamicPatternBg color="#0F4C3A" opacity={0.045} variant="lattice" size={56} />
        <div className="relative mx-auto grid max-w-page items-center gap-10 px-4 pb-12 pt-4 sm:pt-10 lg:grid-cols-12 lg:pb-20 lg:pt-16">
          <div className="lg:col-span-7">
            <p className="eyebrow hero-in">التسجيل مفتوح للفصل القادم</p>
            <h1 className="hero-in mt-4 text-display [--d:120ms]">رحلتك مع القرآن تبدأ بخطوة، <span className="text-gold-700">وتستمر بإتقان</span></h1>
            <p className="hero-in mt-5 max-w-xl text-body text-ink-muted [--d:260ms] md:text-lg">منظومة تعليمية متكاملة تجمع بين الحفظ المتقن، والمتابعة المستمرة، والتواصل الفعّال بين الطالب والمعلم وولي الأمر، في بيئة تعليمية منظمة ومحفزة.</p>
            <div className="hero-in mt-8 flex flex-wrap gap-3 [--d:400ms]">
              <Link to="/apply" className="btn-primary btn-lg">سجّل طالبًا جديدًا</Link>
              <Link to="/#levels" className="btn-ghost btn-lg">استكشف المستويات<ArrowLeft size={16} aria-hidden /></Link>
            </div>
            <ul className="hero-in mt-8 flex flex-wrap gap-x-6 gap-y-2 text-body-sm text-ink-muted [--d:560ms]">
              {['حلقات فردية وجماعية', 'أقسام منفصلة للبنين والبنات', 'متابعة لولي الأمر'].map((t) => <li key={t} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-gold-500" />{t}</li>)}
            </ul>
          </div>
          <div className="order-first lg:order-none lg:col-span-5"><HeroVisual /></div>
        </div>
      </section>

      {/* 2 · TRUST STRIP */}
      <section aria-labelledby="trust-h" className="border-b border-line bg-warm">
        <h2 id="trust-h" className="sr-only">ما يميّز المنصة</h2>
        <Stagger as="ul" className="mx-auto grid max-w-page divide-y divide-line px-4 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-x-reverse">
          {trustItems.map((t) => {
            const I = trustIcons[t.icon];
            return <li key={t.title} className="flex gap-3 py-5 lg:px-5 lg:first:pr-0"><I size={22} className="mt-0.5 shrink-0 text-gold-700" aria-hidden /><div><h3 className="text-base font-bold">{t.title}</h3><p className="mt-0.5 text-body-sm text-ink-muted">{t.text}</p></div></li>;
          })}
        </Stagger>
      </section>

      {/* 3 · ABOUT */}
      <Section id="about">
        <Reveal>
          <EditorialSplitSection
            eyebrow="عن المنصة" title="تعليم القرآن بمنهجية واضحة ومتابعة تصنع الفارق"
            actions={<Link to="/#journey" className="btn-ghost">كيف نعمل<ArrowLeft size={16} aria-hidden /></Link>}
            visual={
              <div className="relative pb-6 sm:mx-auto sm:max-w-[34rem] sm:pb-0">
                <Photo src="home/about" alt="معلّم يصحّح تلاوة طالب بهدوء أمام مصحف مفتوح في بيئة تعليمية دافئة" ratio="aspect-[4/5] sm:aspect-square lg:aspect-[4/5]" className="rounded-xl shadow-lift" position="object-[50%_70%] lg:object-center" parallax sizes="(min-width:1024px) 34rem, 92vw" />
                <Reveal delay={450} className="card relative -mt-10 mx-3 p-4 shadow-lift sm:absolute sm:-bottom-8 sm:-left-3 sm:mx-0 sm:mt-0 sm:w-72">
                  <div className="flex items-start justify-between gap-3">
                    <div><p className="text-caption font-semibold text-gold-700">سجل التسميع · نموذج توضيحي</p><h3 className="mt-0.5 text-base font-bold">أحمد محمد عبد الرحمن</h3><p className="text-caption text-ink-muted">آخر تسميع: النبأ ١–٢٠</p></div>
                    <StatusBadge kind="grade" score={92} showScore />
                  </div>
                  <div className="mt-3"><LinearSkillBar label="الحفظ" weight={50} value={92} /></div>
                </Reveal>
              </div>
            }
          >
            <p>نجمع بين روح الحلقة القرآنية التقليدية وبين إدارة تقدّم رقمية منظمة، فلا يضيع تسميع ولا ملاحظة.</p>
            <p>يسجّل المعلم كل تسميع بدرجة مرجّحة لأربع مهارات، فيرى الطالب موضع قوته وما يحتاج مراجعته، ويطّلع ولي الأمر على الصورة كاملة دون عناء.</p>
            <p className="text-body-sm font-semibold text-primary-800">يراها الطالب وولي الأمر والمعلم، كلٌّ من بوابته.</p>
          </EditorialSplitSection>
        </Reveal>
      </Section>

      {/* 4 · JOURNEY */}
      <Section id="journey" className="border-y border-line bg-warm">
        <SectionHeading eyebrow="كيف نعمل" title="رحلة الطالب في ست محطات" lead="من لحظة التسجيل إلى الانتقال بين المستويات، مسار واضح يعرفه الطالب ووليّ أمره." />
        <Journey />
      </Section>

      {/* 5 · LEVELS */}
      <Section id="levels">
        <SectionHeading eyebrow="المستويات التعليمية" title="خمسة مستويات، لكل مستوى هدف ومعيار انتقال" lead="اختر مستوى لتعرف هدفه والجاهزية المطلوبة ومخرجات التعلم." />
        <div className="mt-8"><LevelExplorer /></div>
      </Section>

      {/* 6 · STUDENT EXPERIENCE (the single dark band) */}
      <section id="student" className="on-dark relative scroll-mt-20 overflow-hidden bg-primary-800 py-16 md:py-20">
        <IslamicPatternBg opacity={0.05} />
        <div className="relative mx-auto grid max-w-page items-center gap-10 px-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow !text-gold-300 before:!bg-gold-300">تجربة الطالب</p>
            <h2 className="mt-2 text-h2">كل ما يحتاجه الطالب في مكان واحد</h2>
            <Stagger as="ul" className="mt-6 space-y-4">
              {[[BookCheck, 'واجب يومي واضح', 'حفظ جديد ومراجعة قريبة وبعيدة في بطاقة واحدة.'], [CalendarDays, 'الحلقة القادمة', 'موعد الحلقة وعدّ تنازلي ورابط الدخول.'], [Trophy, 'إنجازات وتقييمات', 'درجات كل تسميع وأوسمة تحفّز على الاستمرار.']].map(([I, t, d]) => {
                const Icon = I as typeof Trophy;
                return <li key={t as string} className="flex gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10 text-gold-300"><Icon size={17} aria-hidden /></span><div><p className="font-semibold">{t as string}</p><p className="text-body-sm text-white/70">{d as string}</p></div></li>;
              })}
            </Stagger>
            <p className="mt-6 text-body-sm text-white/70">وخريطة تفاعلية للأجزاء الثلاثين تُظهر المكتمل وقيد الحفظ وما لم يبدأ.</p>
            <Link to="/login" className="btn-gold mt-6">جرّب بوابة الطالب</Link>
          </div>
          <Reveal variant="x" className="lg:col-span-7"><StudentPreview /></Reveal>
        </div>
      </section>

      {/* 7 · PARENT EXPERIENCE */}
      <Section id="parents">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:order-2 lg:col-span-5 lg:pt-4">
            <Reveal>
              <p className="eyebrow">لأولياء الأمور</p>
              <h2 className="mt-2 text-h2">اطمئن على تقدّم أبنائك، خطوة بخطوة</h2>
              <p className="mt-4 text-ink-muted">حساب واحد يجمع أبناءك جميعًا. بدّل بينهم لترى حضور كل ابن وتقدّمه وتوصيات معلمه.</p>
            </Reveal>
            <Stagger as="dl" className="mt-6 divide-y divide-line border-y border-line text-body-sm">
              {[['متابعة عدة أبناء', 'تنقّل سريع بين الأبناء من أعلى الصفحة.'], ['سجل الحضور', 'حاضر ومتأخر وغائب ومعذور بوضوح.'], ['تقرير شهري', 'نقاط القوة وما يحتاج تحسينًا ومهارات الشهر.'], ['مراسلة المعلم', 'تواصل داخل المنصة دون تبادل أرقام هواتف.']].map(([t, d]) => (
                <div key={t} className="flex gap-4 py-3"><dt className="w-32 shrink-0 font-semibold text-primary-800">{t}</dt><dd className="text-ink-muted">{d}</dd></div>
              ))}
            </Stagger>
            <p className="mt-5 flex items-center gap-2 text-body-sm text-ink-muted"><MessageSquareLock size={16} className="text-success" aria-hidden />تواصل داخل المنصة فقط.</p>
            <Link to="/login" className="btn-primary mt-6">جرّب بوابة ولي الأمر</Link>
          </div>
          <div className="lg:order-1 lg:col-span-7">
            <Photo src="home/parent" alt="أمّ تجلس بجوار ابنتها وتصغي لمراجعتها من المصحف في غرفة معيشة مضاءة بنور النهار" ratio="aspect-[16/10]" className="rounded-xl" position="object-[50%_30%]" sizes="(min-width:1024px) 44rem, 94vw" />
            <Reveal variant="up" delay={250} className="relative z-10 -mt-12 mx-2 rounded-xl bg-canvas p-3 shadow-lift ring-1 ring-line sm:mx-6 lg:-mt-24 lg:mr-10 lg:ml-0"><ParentPreview /></Reveal>
          </div>
        </div>
      </Section>

      {/* 8 · TEACHERS */}
      <Section id="teachers" className="border-y border-line bg-warm">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <Photo src="home/halaqat" alt="حلقة قرآنية يجلس فيها معلّم مع عدد من الطلاب حول مصاحفهم" ratio="aspect-[16/10] lg:aspect-[4/3]" className="rounded-xl lg:col-span-6" position="object-[50%_45%]" sizes="(min-width:1024px) 36rem, 94vw" />
          <div className="lg:col-span-6">
            <SectionHeading eyebrow="الحلقات والمعلمون" title="حلقات فردية وجماعية، ومعلمون يتابعون كل طالب بعناية" lead="يختار الطالب ما يناسبه من حلقات بنين وبنات بحسب مستواه، ويتابع معلّمه كل تسميع ويكتب ملاحظاته بعده." />
            <p className="mt-4 text-body-sm text-ink-muted">الملفات التالية تجريبية للعرض، وتُستبدل بملفات المعلمين المعتمدة عند الإطلاق.</p>
          </div>
        </div>
        <div className="mt-12"><TeachersGrid /></div>
      </Section>

      {/* 9 · METHODOLOGY */}
      <Section id="method">
        <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6"><SectionHeading eyebrow="المنهجية" title="منهج يوازن بين الحفظ الجديد والمراجعة وجودة الأداء" lead="ثلاث حركات يومية تُبقي المحفوظ ثابتًا، وتقييم مرجّح يُبقي الأداء متقنًا." /></div>
          <Photo src="home/methodology" alt="مصحف مغلق على حامل خشبي بجوار دفتر ملاحظات وقلم على طاولة" ratio="aspect-[16/9]" className="rounded-xl lg:col-span-6" sizes="(min-width:1024px) 36rem, 94vw" />
        </div>
        <div className="mt-10"><MethodDiagram /></div>
      </Section>

      {/* 10 · RESOURCES */}
      <Section id="resources" className="border-t border-line bg-warm">
        <SectionHeading eyebrow="الإرشاد والأخبار" title="مقالات وإرشادات تعينك في رحلتك" lead="محتوى تجريبي منظّم بتصنيفات، جاهز للربط بنظام إدارة محتوى." />
        <div className="mt-8"><ResourcesGrid /></div>
      </Section>

      {/* 11 · FAQ */}
      <Section id="faq">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4"><SectionHeading eyebrow="الأسئلة الشائعة" title="ما يسأل عنه الأهل عادةً" lead="لم تجد إجابتك؟ ستجد بيانات التواصل الرسمية هنا عند اعتمادها." /></div>
          <div className="lg:col-span-8"><FaqAccordion /></div>
        </div>
      </Section>

      {/* 12 · FINAL CTA */}
      <section className="px-4 pb-16 md:pb-20">
        <div className="on-dark relative mx-auto max-w-page overflow-hidden rounded-xl bg-primary-900">
          <Photo src="home/cta-background" alt="" entrance="none" ratio="" tone="dark" className="!absolute inset-0" parallax sizes="76rem" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-l from-primary-900/90 via-primary-900/65 to-primary-900/10" />
          <div className="relative grid items-center gap-8 px-6 py-14 md:px-12 md:py-20 lg:grid-cols-12">
            <Reveal className="lg:col-span-8">
              <Logo variant="mark" tone="light" size={56} className="block" />
              <h2 className="mt-4 max-w-2xl text-h1">كل آية تُحفظ اليوم، هي إنجاز يبقى أثره</h2>
              <p className="mt-4 max-w-xl text-white/80">ابدأ بتقديم طلب التحاق لطفلك أو لنفسك. نراجع الطلب ونحدّد موعد اختبار المستوى، ثم تبدأ الرحلة بحلقة مناسبة.</p>
            </Reveal>
            <Reveal delay={150} className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end"><Link to="/apply" className="btn-gold btn-lg">سجّل طالبًا جديدًا</Link><Link to="/login" className="btn btn-lg border border-white/40 text-white hover:bg-white/10">لدي حساب</Link></Reveal>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
