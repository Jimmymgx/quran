import { useMemo, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { searchRecords, type SearchRecord } from '@/data/shellData';
import { flatNav, type Role } from '../navConfig';
import { usePopover } from './usePopover';

/** Arabic-insensitive matching: hamza forms, taa marbuta, alef maqsura and diacritics. */
const fold = (s: string) => s.replace(/[ً-ْٰـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();

export function HeaderSearch({ role, autoFocus }: { role: Role; autoFocus?: boolean }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const { open, setOpen, ref } = usePopover();
  const go = useNavigate();

  const all = useMemo<SearchRecord[]>(
    () => [...searchRecords(role), ...flatNav(role).map((n) => ({ label: n.label, kind: 'صفحة', to: n.to }))],
    [role],
  );
  const needle = fold(q);
  const results = needle ? all.filter((r) => fold(`${r.label} ${r.meta ?? ''}`).includes(needle)).slice(0, 7) : [];
  const show = open && !!needle;
  const listId = `search-results-${autoFocus ? 'm' : 'd'}`;

  const pick = (r: SearchRecord) => { setQ(''); setOpen(false); go(r.to); };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter' && show && results[active]) { e.preventDefault(); pick(results[active]); }
  };

  return (
    <div ref={ref} className="relative w-full">
      <Search size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden />
      <input
        value={q} autoFocus={autoFocus} onKeyDown={onKey}
        onChange={(e) => { setQ(e.target.value); setActive(0); setOpen(true); }}
        onFocus={() => setOpen(true)}
        role="combobox" aria-expanded={show} aria-controls={listId} aria-autocomplete="list"
        aria-activedescendant={show && results[active] ? `${listId}-${active}` : undefined}
        aria-label="بحث في المنصة" placeholder={role === 'admin' ? 'ابحث عن طالب أو معلم أو حلقة' : 'ابحث عن طالب أو حلقة'}
        className="input !py-2 pr-9"
      />
      {show && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 animate-pop rounded-xl border border-line bg-surface p-1.5 shadow-lift">
          {results.length ? (
            <ul id={listId} role="listbox" aria-label="نتائج البحث">
              {results.map((r, i) => (
                <li key={r.kind + r.label} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                  <button type="button" tabIndex={-1} onClick={() => pick(r)} onMouseEnter={() => setActive(i)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-right ${i === active ? 'bg-primary-50' : ''}`}>
                    <span className="flex-1 truncate text-body-sm font-medium">{r.label}{r.meta && <>{' '}<span className="mr-1 text-caption font-normal text-ink-muted">{r.meta}</span></>}</span>
                    <span className="shrink-0 text-caption text-ink-faint">{r.kind}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p id={listId} role="status" className="px-3 py-3 text-body-sm text-ink-muted">لا توجد نتائج لـ «{q.trim()}»</p>
          )}
        </div>
      )}
    </div>
  );
}
