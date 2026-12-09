import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronLeft, Menu, MoreHorizontal, Search, X } from 'lucide-react';
import { useTitle } from '@/components/useTitle';
import { bottomNav, flatNav, roleMeta, type Role } from './navConfig';
import { HeaderSearch } from './shell/HeaderSearch';
import { NotificationsMenu, UserMenu } from './shell/Menus';
import { Sidebar } from './shell/Sidebar';

function Drawer({ role, onClosed }: { role: Role; onClosed: () => void }) {
  const [closing, setClosing] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => { setClosing(true); window.setTimeout(onClosed, 220); }, [onClosed]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', key);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', key); opener?.focus(); };
  }, [close]);

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="قائمة التنقل">
      <button type="button" aria-label="إغلاق القائمة" tabIndex={-1} className={`absolute inset-0 bg-primary-900/50 ${closing ? 'scrim-out' : 'animate-fade-in'}`} onClick={close} />
      <div className={`absolute inset-y-0 right-0 w-72 max-w-[85%] ${closing ? 'drawer-out' : 'animate-slide-in-r'}`}>
        <Sidebar role={role} onNavigate={close} />
        <button ref={closeRef} type="button" onClick={close} aria-label="إغلاق" className="on-dark absolute left-3 top-4 rounded-lg p-2 hover:bg-white/10"><X size={18} aria-hidden /></button>
      </div>
    </div>
  );
}

export function DashboardLayout({ role, detail, children }: { role: Role; /** record name on a detail page, shown after the section in the breadcrumbs */ detail?: string; children: ReactNode }) {
  const [drawer, setDrawer] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const closeDrawer = useCallback(() => setDrawer(false), []);
  const { pathname } = useLocation();
  const meta = roleMeta[role];
  const items = flatNav(role);
  const path = pathname.replace(/\/+$/, '');
  const current = items.find((i) => i.to === path);
  const parent = detail ? items.find((i) => !i.end && path.startsWith(`${i.to}/`)) : undefined;
  const title = detail ?? current?.label ?? 'الصفحة غير موجودة';
  const tabs = bottomNav[role]?.map((to) => items.find((i) => i.to === to)!);
  const searchable = role === 'admin' || role === 'teacher';

  useEffect(() => { setMobileSearch(false); }, [pathname]);
  useTitle(`${title} · ${meta.portal}`);

  return (
    <div className="min-h-screen">
      <a href="#content" className="btn-primary sr-only focus:not-sr-only focus:fixed focus:right-3 focus:top-3 focus:z-[60]">تخطَّ إلى المحتوى</a>
      <aside className="fixed inset-y-0 right-0 z-30 hidden w-60 lg:block print:hidden"><Sidebar role={role} /></aside>
      {drawer && <Drawer role={role} onClosed={closeDrawer} />}

      <div className="lg:mr-60 print:mr-0">
        <header className="sticky top-0 z-30 border-b border-line bg-warm/95 backdrop-blur print:hidden">
          <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-2 px-3 sm:px-6 lg:px-8">
            <button type="button" className="btn-quiet !p-2.5 lg:hidden" onClick={() => setDrawer(true)} aria-label="فتح القائمة" aria-expanded={drawer}><Menu size={20} aria-hidden /></button>
            <nav aria-label="مسار التنقل" className="min-w-0 flex-1">
              <ol className="flex items-center gap-1.5 text-body-sm">
                <li className="hidden shrink-0 sm:block"><Link to={meta.home} className="text-ink-muted hover:text-primary-800">{meta.portal}</Link></li>
                <li className="hidden shrink-0 sm:block" aria-hidden><ChevronLeft size={14} className="text-ink-faint" /></li>
                {parent && (
                  <>
                    <li className="shrink-0"><Link to={parent.to} className="text-ink-muted hover:text-primary-800">{parent.label}</Link></li>
                    <li className="shrink-0" aria-hidden><ChevronLeft size={14} className="text-ink-faint" /></li>
                  </>
                )}
                <li className="truncate font-semibold text-primary-800" aria-current="page">{title}</li>
              </ol>
            </nav>
            {searchable && (
              <>
                <div className="hidden w-72 md:block xl:w-96"><HeaderSearch role={role} /></div>
                <button type="button" className="btn-quiet !p-2.5 md:hidden" onClick={() => setMobileSearch(!mobileSearch)} aria-label="بحث" aria-expanded={mobileSearch}><Search size={19} aria-hidden /></button>
              </>
            )}
            <NotificationsMenu key={role} role={role} />
            <UserMenu role={role} />
          </div>
          {searchable && mobileSearch && <div className="border-t border-line px-3 py-2 md:hidden"><HeaderSearch role={role} autoFocus /></div>}
        </header>

        <main id="content" className={`mx-auto max-w-[90rem] p-4 sm:p-6 lg:p-8 ${tabs ? 'pb-24 md:pb-6' : ''}`}>{children}</main>
      </div>

      {tabs && (
        <nav aria-label="التنقل السفلي" className="print:hidden fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
          {tabs.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${isActive ? 'text-primary-800 before:absolute before:top-0 before:h-[3px] before:w-8 before:rounded-full before:bg-gold-500' : 'text-ink-muted'}`}>
              <Icon size={20} aria-hidden />{label}
            </NavLink>
          ))}
          <button type="button" onClick={() => setDrawer(true)} className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-ink-muted"><MoreHorizontal size={20} aria-hidden />المزيد</button>
        </nav>
      )}
    </div>
  );
}
