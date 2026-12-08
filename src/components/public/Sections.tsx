import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronDown, Clock, RefreshCcw, Repeat, Sparkles, ClipboardList, AudioLines, BookOpen, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { IslamicPatternBg, TeacherProfileCard, num } from '@/design-system';
import { Stagger, useInView } from '@/motion';
import { Photo } from './Photo';
import { articles, faqs, journeySteps, methodology, teacherProfiles, type ArticleCategory, type TeacherProfile } from '@/data/siteContent';

/* ---------- Teachers (profile opens a detail dialog) ---------- */
export function TeachersGrid() {
  const [sel, setSel] = useState<TeacherProfile | null>(null);
  const [closing, setClosing] = useState(false);
  const close = () => { if (closing) return; setClosing(true); setTimeout(() => { setSel(null); setClosing(false); }, 180); };
  useEffect(() => {
    if (!sel) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [sel, closing]);
  return (
    <>
      <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {teacherProfiles.map((t) => (
          <div key={t.id} className="flex flex-col">
            <TeacherProfileCard t={{ name: t.name, specialty: t.specialty, experience: t.experience, levels: t.levels, intro: t.intro, tone: t.tone }} />
            <button type="button" onClick={() => setSel(t)} className="btn-quiet btn-sm mt-1 self-start">عرض الملف التعريفي<ArrowLeft size={14} aria-hidden /></button>
          </div>
        ))}
      </Stagger>
      {sel && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="tp-title">
          <button type="button" aria-label="إغلاق" className={`absolute inset-0 bg-primary-900/50 ${closing ? 'scrim-out' : 'animate-fade-in'}`} onClick={close} tabIndex={-1} />
          <div className={`relative w-full max-w-lg rounded-xl bg-surface p-6 shadow-lift ${closing ? 'pop-out' : 'animate-pop'}`}>
            <button type="button" className="btn-ghost absolute left-4 top-4 !p-1.5" onClick={close} aria-label="إغلاق"><X size={16} /></button>
            <h3 id="tp-title" className="text-h3">{sel.name}</h3>
            <p className="text-body-sm text-gold-700">{sel.specialty}</p>
            <p className="mt-4 text-body-sm text-ink-muted">{sel.bio}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-body-sm"><div className="panel p-3"><dt className="text-caption text-ink-muted">الخبرة</dt><dd className="font-semibold">{sel.experience}</dd></div><div className="panel p-3"><dt className="text-caption text-ink-muted">المستويات</dt><dd className="font-semibold">{sel.levels.join('، ')}</dd></div></dl>
            <Link to="/apply" className="btn-primary mt-5 w-full">سجّل لدى هذا المعلم</Link>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------- Methodology diagram ---------- */
export function MethodDiagram() {
  const icons = [Sparkles, RefreshCcw, Repeat];
  const picons = [AudioLines, BookOpen];
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="card p-6 lg:col-span-7">
        <p className="eyebrow">دورة الحفظ اليومية</p>
        <ol className="mt-5 flex flex-col gap-3 md:flex-row md:items-stretch">
          {methodology.cycle.map((s, i) => {
            const I = icons[i];
            return (
              <li key={s.title} className="flex flex-1 items-stretch md:contents">
                <div className="relative flex-1 rounded-lg border border-line bg-warm p-4">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary-800 text-gold-300"><I size={17} aria-hidden /></span>
                  <h3 className="mt-3 text-base font-bold text-primary-800">{s.title}</h3>
                  <p className="mt-1 text-body-sm text-ink-muted">{s.text}</p>
                </div>
                {i < 2 && <span aria-hidden className="hidden items-center px-1 text-gold-500 md:flex"><ArrowLeft size={18} /></span>}
              </li>
            );
          })}
        </ol>
      </div>
      <div className="card p-6 lg:col-span-5">
        <p className="eyebrow">جودة الأداء</p>
        <ul className="mt-5 space-y-4">
          {methodology.performance.map((p, i) => {
            const I = picons[i];
            return <li key={p.title} className="flex gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gold-100 text-gold-700"><I size={17} aria-hidden /></span><div><h3 className="text-base font-bold text-primary-800">{p.title}</h3><p className="text-body-sm text-ink-muted">{p.text}</p></div></li>;
          })}
        </ul>
      </div>
      <div className="rounded-xl bg-primary-800 p-6 lg:col-span-12">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-white/10 text-gold-300"><ClipboardList size={18} aria-hidden /></span><div><h3 className="text-base font-bold !text-white">التقييم والمتابعة</h3><p className="text-body-sm text-white/70">درجة مرجّحة لكل تسميع</p></div></div>
          <div className="flex min-w-[260px] flex-1 overflow-hidden rounded-lg text-caption font-semibold" role="img" aria-label="أوزان التقييم: الحفظ ٥٠٪، التجويد ٢٥٪، المخارج ١٥٪، الالتزام ١٠٪">
            {methodology.weights.map((w, i) => (
              <div key={w.label} style={{ flex: w.value }} className={`px-3 py-2.5 text-center ${['bg-gold-500 text-primary-900', 'bg-gold-300 text-primary-900', 'bg-primary-600 text-white', 'bg-primary-700 text-white'][i]}`}>{w.label} {num(w.value)}٪</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Resources with category filter + inline expand ---------- */
const cats: ('الكل' | ArticleCategory)[] = ['الكل', 'نصائح الحفظ', 'مقالات التجويد', 'إرشاد الأسرة', 'إرشاد تعليمي', 'إعلانات المنصة'];
export function ResourcesGrid() {
  const [cat, setCat] = useState<(typeof cats)[number]>('الكل');
  const [open, setOpen] = useState<string | null>(null);
  const list = articles.filter((a) => cat === 'الكل' || a.category === cat);
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="تصفية حسب التصنيف">
        {cats.map((c) => <button key={c} type="button" aria-pressed={c === cat} onClick={() => setCat(c)} className={`rounded-full border px-3.5 py-1.5 text-body-sm transition-colors ${c === cat ? 'border-primary-800 bg-primary-800 text-white' : 'border-line-strong bg-surface text-ink-muted hover:text-primary-800'}`}>{c}</button>)}
      </div>
      <Stagger key={cat} className="mt-6 grid gap-x-10 md:grid-cols-2">
        {list.map((a) => {
          const on = open === a.id;
          return (
            <article key={a.id} className="group flex gap-4 border-b border-line py-5">
              <div className="w-28 shrink-0 sm:w-36"><ArticleThumb category={a.category} /></div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 text-caption text-ink-muted"><span className="font-semibold text-gold-700">{a.category}</span><span aria-hidden>·</span><span className="inline-flex items-center gap-1"><Clock size={12} aria-hidden />{a.readTime}</span></div>
                <h3 className="mt-1.5 text-base font-bold leading-snug transition-colors group-hover:text-primary-600 sm:text-h3">{a.title}</h3>
                <p className="mt-1 text-body-sm text-ink-muted">{a.summary}</p>
                <div aria-hidden={!on} className={`grid transition-[grid-template-rows] duration-300 ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}><div className="overflow-hidden"><p className="mt-3 rounded-lg bg-warm p-4 text-body-sm ring-1 ring-line">{a.body}</p></div></div>
                <div className="mt-1 flex items-center gap-3"><button type="button" className="btn-quiet btn-sm -mr-3" aria-expanded={on} onClick={() => setOpen(on ? null : a.id)}>{on ? 'إخفاء' : 'اقرأ المزيد'}</button><time dir="ltr" className="text-caption text-ink-faint">{a.date}</time></div>
              </div>
            </article>
          );
        })}
      </Stagger>
    </div>
  );
}

/* ---------- FAQ accordion (animated height, accessible) ---------- */
export function FaqAccordion() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-line rounded-xl border border-line bg-surface">
      {faqs.map((f, i) => {
        const on = open === i;
        return (
          <div key={f.q}>
            <h3>
              <button type="button" id={`faq-b-${i}`} aria-expanded={on} aria-controls={`faq-p-${i}`} onClick={() => setOpen(on ? null : i)} className="flex w-full items-center gap-3 px-5 py-4 text-right">
                <span className="hidden w-24 shrink-0 text-caption font-semibold text-gold-700 sm:block">{f.topic}</span>
                <span className="flex-1 text-body font-semibold text-ink">{f.q}</span>
                <ChevronDown size={18} className={`shrink-0 text-ink-muted transition-transform duration-200 ${on ? 'rotate-180' : ''}`} aria-hidden />
              </button>
            </h3>
            <div id={`faq-p-${i}`} role="region" aria-labelledby={`faq-b-${i}`} className={`grid transition-[grid-template-rows] duration-200 ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
              <div className="overflow-hidden"><p className="px-5 pb-5 text-body-sm text-ink-muted sm:pr-[8.75rem]">{f.a}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Educational journey: a connected path that draws itself, milestones follow ---------- */
export function Journey() {
  const [ref, seen] = useInView<HTMLOListElement>({ margin: '0px 0px -15% 0px' });
  return (
    <ol ref={ref} data-in={seen ? '' : undefined} className="jr relative mt-10 flex flex-col gap-8 lg:grid lg:grid-cols-6 lg:gap-4">
      {/* horizontal path (desktop) */}
      <span aria-hidden className="absolute inset-x-[8.33%] top-[22px] hidden h-0.5 bg-line-strong lg:block"><span className="jr-line block h-full bg-gold-500" /></span>
      {/* vertical path (mobile / tablet) */}
      <span aria-hidden className="absolute bottom-6 right-[21px] top-6 w-0.5 bg-line-strong lg:hidden"><span className="jr-line-v block h-full w-full bg-gold-500" /></span>
      {journeySteps.map((s, i) => (
        <li key={s.title} className="jr-node relative flex gap-4 lg:flex-col lg:items-center lg:text-center" style={{ ['--i' as string]: i }}>
          <span className="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-800 text-body font-bold text-gold-300 ring-4 ring-warm">{num(i + 1)}</span>
          <div className="lg:mt-4">
            <h3 className="text-h3 lg:text-base lg:font-bold"><span className="sr-only">الخطوة {num(i + 1)}: </span>{s.title}</h3>
            <p className="mt-1 text-body-sm text-ink-muted">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Resource thumbnails: photographs where they exist, a typographic cover elsewhere ---------- */
const thumbSrc: Partial<Record<ArticleCategory, { src: string; alt: string }>> = {
  'نصائح الحفظ': { src: 'resources/memorization', alt: 'مصحف مفتوح بجوار دفتر مراجعة على طاولة خشبية' },
  'مقالات التجويد': { src: 'resources/tajweed', alt: 'طالب يتابع آيات المصحف بإصبعه أثناء تعلم التجويد' },
  'إرشاد الأسرة': { src: 'resources/family', alt: 'أم تستمع لابنها وهو يراجع محفوظه في البيت' },
};
function ArticleThumb({ category }: { category: ArticleCategory }) {
  const t = thumbSrc[category];
  if (t) return <Photo src={t.src} alt={t.alt} ratio="aspect-[4/3]" className="rounded-lg zoom-on-hover" sizes="(min-width:768px) 10rem, 7rem" tone="light" />;
  return (
    <div aria-hidden className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-lg bg-gold-100">
      <IslamicPatternBg color="#A67C36" opacity={0.18} variant="lattice" size={40} />
      <span className="relative px-2 text-center text-caption font-bold text-gold-700">{category}</span>
    </div>
  );
}
export { ArticleThumb };
