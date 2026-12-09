import { useSyncExternalStore } from 'react';
import { CheckCircle2 } from 'lucide-react';

let message = '';
let timer = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Brief confirmation after a demo action. */
export function toast(text: string) {
  message = text;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => { message = ''; emit(); }, 3500);
  emit();
}

export function Toaster() {
  const text = useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => message);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex justify-center px-4 md:bottom-6">
      {text && (
        <p key={text} className="flex animate-fade-up items-center gap-2 rounded-lg bg-primary-900 px-4 py-2.5 text-body-sm font-medium text-white shadow-lift">
          <CheckCircle2 size={17} className="shrink-0 text-gold-300" aria-hidden />{text}
        </p>
      )}
    </div>
  );
}
