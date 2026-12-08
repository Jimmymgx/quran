import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, BellOff, Check, ChevronDown, LogOut } from 'lucide-react';
import { EmptyState, num } from '@/design-system';
import { noticesByRole, type Notice } from '@/data/shellData';
import { roleMeta, type Role } from '../navConfig';
import { usePopover } from './usePopover';

const panel = 'fixed inset-x-3 top-16 z-50 animate-pop rounded-xl border border-line bg-surface shadow-lift sm:absolute sm:inset-x-auto sm:left-0 sm:top-full sm:mt-2';

/** Read state lives for the browser session only (no server). */
const readIds = new Set<string>();

export function NotificationsMenu({ role }: { role: Role }) {
  const { open, setOpen, ref } = usePopover();
  const [, bump] = useState(0);
  const items = noticesByRole[role];
  const isUnread = (n: Notice) => n.unread && !readIds.has(n.id);
  const unread = items.filter(isUnread).length;
  const markRead = (ids: string[]) => { ids.forEach((id) => readIds.add(id)); bump((v) => v + 1); };

  return (
    <div ref={ref} className="sm:relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="true"
        aria-label={unread ? `الإشعارات، ${unread} غير مقروءة` : 'الإشعارات'} className="btn-quiet relative !p-2.5">
        <Bell size={19} aria-hidden />
        {unread > 0 && <span className="absolute left-0.5 top-0.5 min-w-4 rounded-full bg-danger px-1 text-[10px] font-bold leading-4 text-white">{num(unread)}</span>}
      </button>
      {open && (
        <section className={`${panel} sm:w-80`} aria-label="الإشعارات">
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5">
            <h2 className="text-body-sm font-bold">الإشعارات</h2>
            <button type="button" className="btn-quiet btn-sm" disabled={!unread} onClick={() => markRead(items.map((n) => n.id))}><Check size={14} aria-hidden />تعليم الكل كمقروء</button>
          </div>
          {items.length ? (
            <ul className="max-h-[60vh] divide-y divide-line overflow-y-auto">
              {items.map((n) => (
                <li key={n.id}>
                  <Link to={n.to} onClick={() => { markRead([n.id]); setOpen(false); }} className="flex gap-3 px-4 py-3 transition-colors hover:bg-primary-50">
                    <span aria-hidden className={`mt-2 h-2 w-2 shrink-0 rounded-full ${isUnread(n) ? 'bg-gold-500' : 'bg-transparent'}`} />
                    <span className="min-w-0 flex-1">
                      <span className={`block text-body-sm ${isUnread(n) ? 'font-bold' : 'font-medium'}`}>{n.title}{isUnread(n) && <span className="sr-only"> (غير مقروء)</span>}</span>
                      <span className="block text-caption text-ink-muted">{n.detail}</span>
                      <span className="block text-[11px] text-ink-faint">{n.when}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={BellOff} title="لا إشعارات" />}
          <p className="border-t border-line px-4 py-2 text-[11px] text-ink-faint">إشعارات تجريبية للعرض.</p>
        </section>
      )}
    </div>
  );
}

const initial = (name: string) => name.replace(/^(أ\.|الشيخ|الأستاذة|الأستاذ)\s*/, '')[0];

export function UserMenu({ role }: { role: Role }) {
  const { open, setOpen, ref } = usePopover();
  const meta = roleMeta[role];
  return (
    <div ref={ref} className="sm:relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="true" aria-label={`حساب ${meta.user}`}
        className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-primary-100">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-800 text-body-sm font-bold text-gold-300" aria-hidden>{initial(meta.user)}</span>
        <span className="hidden text-right leading-tight xl:block">
          <span className="block text-body-sm font-semibold">{meta.user}</span>
          <span className="block text-[11px] text-ink-muted">{meta.label} · {meta.sub}</span>
        </span>
        <ChevronDown size={14} className="hidden text-ink-muted sm:block" aria-hidden />
      </button>
      {open && (
        <div className={`${panel} sm:w-72`}>
          <div className="border-b border-line px-4 py-3">
            <p className="text-body-sm font-bold">{meta.user}</p>
            <p className="text-caption text-ink-muted">{meta.label} · {meta.sub}</p>
          </div>
          <div className="p-2">
            <p className="px-2 pb-1 text-[11px] font-semibold text-ink-faint">تبديل البوابة (للعرض التجريبي)</p>
            {(Object.keys(roleMeta) as Role[]).map((r) => (
              <Link key={r} to={roleMeta[r].home} onClick={() => setOpen(false)} aria-current={r === role ? 'true' : undefined}
                className={`flex items-center justify-between rounded-lg px-2 py-2 text-body-sm hover:bg-primary-50 ${r === role ? 'font-bold text-primary-800' : ''}`}>
                {roleMeta[r].portal}{r === role && <Check size={14} aria-hidden />}
              </Link>
            ))}
          </div>
          <div className="border-t border-line p-2">
            <Link to="/login" className="flex items-center gap-2 rounded-lg px-2 py-2 text-body-sm text-danger hover:bg-danger-soft"><LogOut size={15} aria-hidden />تسجيل الخروج</Link>
          </div>
        </div>
      )}
    </div>
  );
}
