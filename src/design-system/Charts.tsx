import { useState } from 'react';
import { useInView } from '@/motion';
import { num } from './format';

export interface Datum { key: string; label: string; value: number; note?: string }

interface ColumnProps {
  data: Datum[];
  /** accessible name and table caption */
  title: string;
  unit?: string;
  /** top of the scale; defaults to a rounded value above the largest datum */
  max?: number;
  height?: number;
}

const niceMax = (v: number) => { const step = v <= 20 ? 5 : v <= 50 ? 10 : 20; return Math.ceil(v / step) * step; };

/**
 * Single-series columns from a zero baseline, read right to left.
 * Hover or focus shows the value; the same numbers are available as a table.
 */
export function ColumnChart({ data, title, unit = '', max, height = 180 }: ColumnProps) {
  const [table, setTable] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [ref, seen] = useInView<HTMLDivElement>({ margin: '0px' });
  const top = max ?? niceMax(Math.max(1, ...data.map((d) => d.value)));
  const last = data.length - 1;

  return (
    <div ref={ref}>
      {table ? (
        <table className="w-full text-body-sm">
          <caption className="sr-only">{title}</caption>
          <tbody>{data.map((d) => <tr key={d.key} className="border-b border-line last:border-0"><th scope="row" className="py-1.5 text-right font-normal text-ink-muted">{d.label}</th><td className="tnum py-1.5 text-left font-semibold">{num(d.value)}{unit}</td></tr>)}</tbody>
        </table>
      ) : (
        <div role="group" aria-label={title} className="flex gap-2">
          <div className="flex flex-col justify-between text-[11px] text-ink-faint tnum" style={{ height }} aria-hidden>
            <span className="-translate-y-1/2">{num(top)}</span><span>{num(top / 2)}</span><span className="translate-y-1/2">{num(0)}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="relative" style={{ height }}>
              <span aria-hidden className="absolute inset-x-0 top-0 border-t border-line" />
              <span aria-hidden className="absolute inset-x-0 top-1/2 border-t border-line" />
              <span aria-hidden className="absolute inset-x-0 bottom-0 border-t border-line-strong" />
              <div className="absolute inset-0 flex items-end gap-0.5">
                {data.map((d, i) => (
                  <button
                    key={d.key} type="button" aria-label={`${d.label}: ${num(d.value)}${unit}`}
                    onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}
                    className="relative flex h-full flex-1 cursor-default items-end justify-center"
                  >
                    <span
                      className={`w-full max-w-6 rounded-t-[4px] transition-colors ${active === i ? 'bg-primary-900' : 'bg-primary-600'}`}
                      style={{ height: `${seen ? Math.min(100, (d.value / top) * 100) : 0}%`, transitionProperty: 'height, background-color', transitionDuration: '700ms, 150ms' }}
                    />
                    {(active === i || (active === null && i === last)) && (
                      <span aria-hidden className={`pointer-events-none absolute z-10 mb-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-bold ${active === i ? 'bg-primary-900 text-white' : 'text-primary-800'}`} style={{ bottom: `${Math.min(100, (d.value / top) * 100)}%` }}>
                        {num(d.value)}{unit}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-1.5 flex gap-0.5 text-[11px] text-ink-muted" aria-hidden>
              {data.map((d, i) => <span key={d.key} className={`flex-1 truncate text-center ${data.length > 6 && (last - i) % 2 ? 'invisible sm:visible' : ''}`}>{d.label}</span>)}
            </div>
          </div>
        </div>
      )}
      <button type="button" className="mt-1 min-h-8 text-caption font-semibold text-primary-700 hover:underline" onClick={() => setTable(!table)}>{table ? 'عرض كرسم' : 'عرض كجدول'}</button>
    </div>
  );
}

/** Ranked horizontal bars with the value written beside each one. */
export function BarList({ data, title, unit = '', max }: { data: Datum[]; title: string; unit?: string; max?: number }) {
  const [ref, seen] = useInView<HTMLUListElement>({ margin: '0px' });
  const top = max ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <ul ref={ref} aria-label={title} className="space-y-3">
      {data.map((d) => (
        <li key={d.key}>
          <div className="flex items-baseline justify-between gap-3 text-body-sm">
            <span className="min-w-0 truncate font-medium">{d.label}</span>
            <span className="shrink-0 text-caption text-ink-muted"><b className="tnum text-body-sm text-ink">{num(d.value)}{unit}</b>{d.note && ` · ${d.note}`}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-primary-50" aria-hidden>
            <div className="h-full rounded-full bg-primary-600" style={{ width: `${seen ? Math.min(100, (d.value / top) * 100) : 0}%`, transition: 'width 800ms var(--ease-out)' }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
