import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { IslamicPatternBg, Logo } from '@/design-system';
import { footerLinks, navLinks } from '@/data/siteContent';

const sectionIds = ['about', 'journey', 'levels', 'teachers', 'faq']; // must match page order

function useScrollSpy(enabled: boolean) {
  const [active, setActive] = useState('home');
  useEffect(() => {
    if (!enabled) return;
    const onScroll = () => {
      let cur = 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < 140) cur = id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [enabled]);
  return active;
}

function FooterCol({ title, links }: { title: string; links: readonly (readonly [string, string])[] }) {
  return (
    <div>
      <p className="mb-3 text-body-sm font-semibold text-gold-300">{title}</p>
      <ul className="space-y-2 text-body-sm">
        {links.map(([l, to]) => <li key={l}><Link to={to} className="text-white/75 transition-colors hover:text-white">{l}</Link></li>)}
      </ul>
    </div>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeMenu = () => { if (closing) return; setClosing(true); setTimeout(() => { setOpen(false); setClosing(false); }, 220); };
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  const active = useScrollSpy(onHome);

  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 8);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">تخطَّ إلى المحتوى</a>
      <header className={`sticky top-0 z-40 border-b transition-all duration-200 ${scrolled ? 'border-line bg-canvas/95 shadow-raised backdrop-blur' : 'border-transparent bg-canvas'}`}>
        <div className={`mx-auto flex max-w-page items-center gap-4 px-4 transition-all duration-200 ${scrolled ? 'py-2' : 'py-3.5'}`}>
          <Link to="/" aria-label="المنارة - الرئيسية" className="shrink-0"><Logo variant="lockup" size={scrolled ? 38 : 44} /></Link>
          <nav className="mr-4 hidden items-center gap-1 xl:flex" aria-label="التنقل الرئيسي">
            {navLinks.map((l) => {
              const on = onHome && active === l.id;
              return (
                <Link key={l.id} to={l.to} aria-current={on ? 'true' : undefined}
                  className={`relative rounded-md px-3 py-2 text-body-sm font-medium transition-colors ${on ? 'text-primary-800' : 'text-ink-muted hover:text-primary-800'}`}>
                  {l.label}
                  <span className={`absolute inset-x-3 -bottom-0.5 h-0.5 rounded bg-gold-500 transition-transform duration-200 ${on ? 'scale-x-100' : 'scale-x-0'}`} />
                </Link>
              );
            })}
          </nav>
          <div className="mr-auto hidden items-center gap-2 xl:flex">
            <Link to="/login" className="btn-quiet">تسجيل الدخول</Link>
            <Link to="/apply" className="btn-primary">ابدأ رحلة الحفظ</Link>
          </div>
          <button type="button" className="btn-ghost mr-auto !p-2.5 xl:hidden" onClick={() => setOpen(true)} aria-label="فتح القائمة" aria-expanded={open}><Menu size={20} /></button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="القائمة">
          <button type="button" aria-label="إغلاق" className={`absolute inset-0 bg-primary-900/50 ${closing ? 'scrim-out' : 'animate-fade-in'}`} onClick={closeMenu} />
          <div className={`absolute inset-y-0 right-0 flex w-80 max-w-[88%] flex-col ${closing ? 'drawer-out' : 'animate-slide-in-r'} bg-canvas p-5 shadow-lift`}>
            <div className="flex items-center justify-between"><Logo variant="lockup" size={40} /><button type="button" className="btn-ghost !p-2" onClick={closeMenu} aria-label="إغلاق"><X size={18} /></button></div>
            <nav className="mt-6 flex-1 space-y-1" aria-label="القائمة الرئيسية">
              {navLinks.map((l) => <Link key={l.id} to={l.to} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 text-body font-medium transition-colors hover:bg-primary-100 hover:pr-4">{l.label}</Link>)}
            </nav>
            <div className="space-y-2 border-t border-line pt-4">
              <Link to="/apply" className="btn-primary btn-lg w-full">ابدأ رحلة الحفظ</Link>
              <Link to="/login" className="btn-ghost w-full">تسجيل الدخول</Link>
            </div>
          </div>
        </div>
      )}

      <main id="main">{children}</main>

      <footer className="on-dark relative mt-0 overflow-hidden bg-primary-900">
        <div aria-hidden className="h-px bg-gradient-to-l from-transparent via-gold-500/80 to-transparent" />
        <IslamicPatternBg opacity={0.05} />
        <img src="/brand/logo-mark-light.webp" alt="" aria-hidden width={797} height={1200} loading="lazy" className="pointer-events-none absolute -bottom-10 left-[-3rem] hidden h-[26rem] w-auto opacity-[.06] md:block" />
        <div className="relative mx-auto grid max-w-page gap-10 px-4 py-14 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo variant="full" tone="light" size={150} />
            <p className="mt-4 max-w-xs text-body-sm text-white/75">منصة لتعليم وتحفيظ القرآن الكريم وإتقان التجويد، بمتابعة منظّمة بين الطالب والمعلم وولي الأمر.</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-3 md:col-span-8">
            <FooterCol title="استكشف" links={footerLinks.explore} />
            <FooterCol title="التعلّم والإرشاد" links={footerLinks.learn} />
            <FooterCol title="الدخول والتسجيل" links={footerLinks.access} />
          </div>
        </div>
        <div className="relative border-t border-white/10">
          <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-3 px-4 py-4 text-caption text-white/60">
            <p>© ٢٠٢٦ المنارة لتعليم وتحفيظ القرآن. جميع الحقوق محفوظة.</p>
            <p>بيانات التواصل الرسمية والسياسات القانونية <span className="text-gold-300">(سياسة الخصوصية · الشروط)</span> تُضاف عند اعتمادها. المحتوى الحالي عرض تجريبي.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
