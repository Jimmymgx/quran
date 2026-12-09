import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { fold, num } from './format';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  /** text used for search & sorting */
  value?: (row: T) => string | number;
  className?: string;
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  pageSize?: number;
  searchPlaceholder?: string;
  /** filter slot (e.g. section pills) rendered beside search */
  filters?: ReactNode;
  /** export action slot (PDF / Excel buttons) */
  actions?: ReactNode;
  emptyText?: string;
  onRowClick?: (row: T) => void;
}

export function DataTable<T>({
  columns, rows, rowKey, pageSize = 5, searchPlaceholder = 'بحث...', filters, actions, emptyText = 'لا توجد نتائج', onRowClick,
}: Props<T>) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);

  const filtered = useMemo(() => {
    const needle = fold(q);
    let out = needle
      ? rows.filter((r) => columns.some((c) => fold(String(c.value?.(r) ?? '')).includes(needle)))
      : rows;
    if (sort) {
      const col = columns.find((c) => c.key === sort.key);
      if (col?.value) out = [...out].sort((a, b) => (col.value!(a) > col.value!(b) ? 1 : -1) * sort.dir);
    }
    return out;
  }, [rows, q, sort, columns]);

  // a new filter set starts again from the first page
  useEffect(() => setPage(0), [rows.length]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const cur = Math.min(page, pages - 1);
  const slice = filtered.slice(cur * pageSize, cur * pageSize + pageSize);

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(0); }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full rounded-lg border border-line bg-canvas py-2 pl-3 pr-9 text-sm placeholder:text-ink-muted"
          />
        </div>
        {filters}
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-canvas text-ink-muted">
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" aria-sort={sort?.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined} className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${c.className ?? ''}`}>
                  {c.value ? (
                    <button type="button" onClick={() => setSort((s) => (s?.key === c.key ? { key: c.key, dir: (s.dir * -1) as 1 | -1 } : { key: c.key, dir: 1 }))} className="-my-2 py-2 hover:text-primary">
                      {c.header}{sort?.key === c.key ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''}
                    </button>
                  ) : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slice.length === 0 && (
              <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-ink-muted">{emptyText}</td></tr>
            )}
            {slice.map((r) => (
              <tr
                key={rowKey(r)}
                onClick={onRowClick ? () => onRowClick(r) : undefined}
                className={`border-t border-line transition-colors hover:bg-primary-soft/50 ${onRowClick ? 'cursor-pointer' : ''}`}
              >
                {columns.map((c) => (
                  <td key={c.key} className={`px-4 py-3 ${c.className ?? ''}`}>{c.render(r)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-ink-muted">
        <span role="status">{num(filtered.length)} نتيجة</span>
        <div className="flex items-center gap-2">
          <button type="button" className="btn-ghost !p-2" disabled={cur === 0} onClick={() => setPage(cur - 1)} aria-label="الصفحة السابقة"><ChevronRight size={16} /></button>
          <span>{num(cur + 1)} / {num(pages)}</span>
          <button type="button" className="btn-ghost !p-2" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)} aria-label="الصفحة التالية"><ChevronLeft size={16} /></button>
        </div>
      </div>
    </div>
  );
}
