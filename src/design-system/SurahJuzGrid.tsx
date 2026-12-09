import type { MemorizationState } from '@/types';
import { Check } from 'lucide-react';
import { num } from './format';

const styles: Record<MemorizationState, string> = {
  completed: 'bg-primary text-white border-primary hover:bg-primary-light',
  in_progress: 'bg-accent-soft text-accent-dark border-accent hover:bg-accent/20',
  pending: 'bg-surface text-ink-muted border-line hover:bg-gray-50',
};
export const stateLabel: Record<MemorizationState, string> = { completed: 'مكتمل', in_progress: 'قيد الحفظ', pending: 'لم يبدأ' };

interface CellProps {
  number: number;
  label?: string;
  state: MemorizationState;
  selected?: boolean;
  onSelect?: (n: number) => void;
}

export function SurahJuzCell({ number, label, state, selected, onSelect }: CellProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(number)}
      aria-pressed={selected}
      aria-label={`${label ?? `الجزء ${num(number)}`} - ${stateLabel[state]}`}
      className={`relative flex h-11 min-w-0 w-full flex-col items-center justify-center rounded-xl border text-sm font-bold transition ${styles[state]} ${selected ? 'ring-2 ring-accent ring-offset-2' : ''}`}
    >
      <span>{num(number)}</span>
      {label && <span className="mt-0.5 line-clamp-1 px-1 text-[10px] font-medium opacity-90">{label}</span>}
      {state === 'completed' && <Check size={12} className="absolute left-1 top-1 hidden sm:block" aria-hidden />}
      {state === 'in_progress' && <span className="absolute left-1.5 top-1.5 h-2 w-2 rounded-full bg-accent" />}
    </button>
  );
}

interface GridProps {
  items: { number: number; label?: string; state: MemorizationState }[];
  selected?: number | null;
  onSelect?: (n: number) => void;
  columns?: string;
  showLegend?: boolean;
}

export function SurahJuzGrid({ items, selected, onSelect, columns = 'grid-cols-5 sm:grid-cols-8 lg:grid-cols-10', showLegend = true }: GridProps) {
  return (
    <div>
      <div className={`grid gap-1.5 ${columns}`}>
        {items.map((i) => (
          <SurahJuzCell key={i.number} {...i} selected={selected === i.number} onSelect={onSelect} />
        ))}
      </div>
      {showLegend && (
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-muted">
          {(Object.keys(stateLabel) as MemorizationState[]).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className={`h-3 w-3 rounded border ${styles[s].split(' ').slice(0, 3).join(' ')}`} />
              {stateLabel[s]}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
