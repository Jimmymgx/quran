import { useEffect, useRef, type ReactNode } from 'react';
import { AlertTriangle, type LucideIcon, Inbox } from 'lucide-react';

export function EmptyState({ icon: Icon = Inbox, title, description, action, heading: Heading = 'h3' }: { icon?: LucideIcon; title: string; description?: string; action?: ReactNode; /** use h1 when this is the whole page */ heading?: 'h1' | 'h3' }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-primary-100 text-primary-700"><Icon size={22} aria-hidden /></span>
      <Heading className="mt-4 text-h3">{title}</Heading>
      {description && <p className="mt-1 max-w-sm text-body-sm text-ink-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`relative overflow-hidden rounded-md bg-primary-100/70 ${className}`}><span className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-l from-transparent via-white/60 to-transparent [animation-direction:reverse]" /></div>;
}

/** Row/card placeholder used while mock data "loads". */
export function LoadingSkeleton({ rows = 4, variant = 'list' }: { rows?: number; variant?: 'list' | 'card' }) {
  return (
    <div role="status" aria-label="جارٍ التحميل" className={variant === 'card' ? 'grid gap-4 sm:grid-cols-2' : 'space-y-3'}>
      {Array.from({ length: rows }, (_, i) => variant === 'card' ? (
        <div key={i} className="card space-y-3 p-5"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-8 w-1/2" /><Skeleton className="h-3 w-2/3" /></div>
      ) : (
        <div key={i} className="flex items-center gap-3"><Skeleton className="h-10 w-10 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-1/3" /><Skeleton className="h-3 w-2/3" /></div></div>
      ))}
      <span className="sr-only">جارٍ التحميل…</span>
    </div>
  );
}

interface DialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmationDialog({ open, title, description, confirmLabel = 'تأكيد', cancelLabel = 'إلغاء', tone = 'primary', onConfirm, onCancel }: DialogProps) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title">
      <button type="button" aria-label="إغلاق" className="absolute inset-0 animate-fade-in bg-primary-900/50" onClick={onCancel} tabIndex={-1} />
      <div className="relative w-full max-w-md animate-pop rounded-xl bg-surface p-6 shadow-lift">
        <span className={`grid h-10 w-10 place-items-center rounded-full ${tone === 'danger' ? 'bg-danger-soft text-danger' : 'bg-gold-100 text-gold-700'}`}><AlertTriangle size={20} aria-hidden /></span>
        <h2 id="dlg-title" className="mt-3 text-h3">{title}</h2>
        {description && <p className="mt-1.5 text-body-sm text-ink-muted">{description}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onCancel}>{cancelLabel}</button>
          <button ref={ref} type="button" className={tone === 'danger' ? 'btn-danger' : 'btn-primary'} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
