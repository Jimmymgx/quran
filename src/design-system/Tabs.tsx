import { useState, type ReactNode } from 'react';

export interface TabItem { id: string; label: string; count?: number; content: ReactNode }

export function Tabs({ items, initial, variant = 'underline' }: { items: TabItem[]; initial?: string; variant?: 'underline' | 'pill' }) {
  const [cur, setCur] = useState(initial ?? items[0].id);
  const active = items.find((i) => i.id === cur) ?? items[0];
  return (
    <div>
      <div role="tablist" className={variant === 'underline' ? 'flex gap-6 overflow-x-auto border-b border-line' : 'inline-flex gap-1 rounded-lg bg-primary-100 p-1'}>
        {items.map((t) => {
          const on = t.id === active.id;
          const cls = variant === 'underline'
            ? `-mb-px whitespace-nowrap border-b-2 pb-3 text-body-sm font-semibold transition-colors ${on ? 'border-gold-500 text-primary-800' : 'border-transparent text-ink-muted hover:text-primary-800'}`
            : `whitespace-nowrap rounded-md px-4 py-1.5 text-body-sm font-semibold transition-colors ${on ? 'bg-surface text-primary-800 shadow-raised' : 'text-primary-700 hover:bg-white/50'}`;
          return (
            <button key={t.id} id={`tab-${t.id}`} role="tab" type="button" aria-selected={on} aria-controls={`panel-${t.id}`} onClick={() => setCur(t.id)} className={cls}>
              {t.label}{t.count !== undefined && <span className="mr-1.5 rounded-full bg-gold-100 px-1.5 text-caption text-gold-700">{t.count}</span>}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`panel-${active.id}`} aria-labelledby={`tab-${active.id}`} className="mt-5 animate-fade-in" key={active.id}>{active.content}</div>
    </div>
  );
}
