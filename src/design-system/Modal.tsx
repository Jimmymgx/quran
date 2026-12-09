import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface Props {
  title: string;
  description?: string;
  onClose: () => void;
  /** when given, the body is a form and the submit button runs this */
  onSubmit?: () => void;
  submitLabel?: string;
  submitDisabled?: boolean;
  tone?: 'primary' | 'danger';
  children?: ReactNode;
}

const focusable = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled])';

/** Dialog with focus trap, Escape, scroll lock and an exit animation. Mount it to open it. */
export function Modal({ title, description, onClose, onSubmit, submitLabel = 'حفظ', submitDisabled, tone = 'primary', children }: Props) {
  const [closing, setClosing] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const close = useCallback(() => { setClosing(true); window.setTimeout(() => closeRef.current(), 180); }, []);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const el = box.current!;
    (el.querySelector<HTMLElement>('input,select,textarea') ?? el.querySelector<HTMLElement>('[data-autofocus]') ?? el).focus();
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab') return;
      const list = [...el.querySelectorAll<HTMLElement>(focusable)];
      const first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', key); opener?.focus(); };
  }, [close]);

  const submit = (e: FormEvent) => { e.preventDefault(); onSubmit?.(); close(); };

  return createPortal(
    <div className="fixed inset-0 z-50 grid items-end justify-items-center sm:place-items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <button type="button" aria-label="إغلاق" tabIndex={-1} onClick={close} className={`absolute inset-0 bg-primary-900/50 ${closing ? 'scrim-out' : 'animate-fade-in'}`} />
      <div ref={box} tabIndex={-1} className={`relative flex max-h-[90vh] w-full max-w-lg flex-col rounded-t-xl bg-surface shadow-lift focus:outline-none sm:rounded-xl ${closing ? 'pop-out' : 'animate-pop'}`}>
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div><h2 id={titleId} className="text-h3">{title}</h2>{description && <p className="mt-0.5 text-body-sm text-ink-muted">{description}</p>}</div>
          <button type="button" onClick={close} aria-label="إغلاق" className="btn-quiet !p-2"><X size={18} aria-hidden /></button>
        </div>
        <form onSubmit={submit} className="flex min-h-0 flex-col">
          {children && <div className="space-y-4 overflow-y-auto px-5 py-4">{children}</div>}
          <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
            <button type="button" className="btn-ghost" onClick={close}>{onSubmit ? 'إلغاء' : 'إغلاق'}</button>
            {onSubmit && <button type="submit" data-autofocus disabled={submitDisabled} className={tone === 'danger' ? 'btn-danger' : 'btn-primary'}>{submitLabel}</button>}
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
