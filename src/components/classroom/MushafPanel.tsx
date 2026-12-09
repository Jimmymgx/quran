import { useState, type ReactNode } from 'react';
import { EyeOff, Minus, Plus, RotateCcw } from 'lucide-react';
import { LoadingSkeleton, num } from '@/design-system';
import { juzOf, pageOf, surahName } from '@/data/quranMeta';
import { splitBasmala, useSurahText } from '@/data/quranText';
import type { Passage } from '@/types';

const sizes = ['text-2xl', 'text-3xl', 'text-4xl'];

/** The passage both sides of the classroom read from. With `onMark`, tapping a verse flags it. */
export function MushafPanel({ passage, marks = [], onMark, hidden, toolbar }: {
  passage: Passage; marks?: number[]; onMark?: (ayah: number) => void;
  /** the text is concealed so that the student recites from memory */
  hidden?: boolean; toolbar?: ReactNode;
}) {
  const { surah, fromAyah, toAyah } = passage;
  const { verses, failed, retry } = useSurahText(surah);
  const [size, setSize] = useState(1);
  const numbers = Array.from({ length: toAyah - fromAyah + 1 }, (_, i) => fromAyah + i);
  const pages = [...new Set([pageOf(surah, fromAyah), pageOf(surah, toAyah)])].map(num).join('–');
  const basmala = verses && !hidden ? splitBasmala(surah, fromAyah, verses[fromAyah - 1])[0] : '';

  return (
    <section className="card min-w-0 overflow-hidden" aria-label="المصحف المشترك">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
        <div>
          <h2 className="text-base font-bold">سورة {surahName(surah)} · {num(fromAyah)}–{num(toAyah)}</h2>
          <p className="text-caption text-ink-muted">الجزء {num(juzOf(surah, fromAyah))} · صفحة {pages} من مصحف المدينة</p>
        </div>
        <div className="flex items-center gap-1">
          {toolbar}
          <button type="button" className="btn-quiet !p-2" disabled={size === 0} onClick={() => setSize(size - 1)} aria-label="تصغير الخط"><Minus size={16} aria-hidden /></button>
          <button type="button" className="btn-quiet !p-2" disabled={size === sizes.length - 1} onClick={() => setSize(size + 1)} aria-label="تكبير الخط"><Plus size={16} aria-hidden /></button>
        </div>
      </div>

      <div className="max-h-[28rem] overflow-y-auto bg-[#FBF7EC] px-4 py-5 sm:px-8" tabIndex={0} aria-label="نص المقطع">
        {hidden ? (
          <p className="flex flex-col items-center gap-2 py-10 text-center text-body-sm text-ink-muted"><EyeOff size={24} aria-hidden />أخفى المعلم النص، فالتسميع الآن من الحفظ.</p>
        ) : failed ? (
          <div role="alert" className="py-8 text-center">
            <p className="text-body-sm text-danger">تعذّر تحميل نص السورة.</p>
            <button type="button" className="btn-ghost btn-sm mt-3" onClick={retry}><RotateCcw size={14} aria-hidden />إعادة المحاولة</button>
          </div>
        ) : !verses ? <LoadingSkeleton variant="card" rows={3} /> : (
          <div className={`font-mushaf ${sizes[size]} text-center text-ink`} style={{ lineHeight: 2.4 }}>
            {basmala && <p>{basmala}</p>}
            <p>
              {numbers.map((n) => {
                const text = splitBasmala(surah, n, verses[n - 1])[1];
                const end = <span className="mx-1 text-gold-700">{`۝${num(n)}`}</span>;
                if (!onMark) return <span key={n} className={marks.includes(n) ? 'rounded bg-gold-100' : ''}>{text} {end} </span>;
                return (
                  <span key={n}>
                    {/* a span, not a button: verses must wrap like running text */}
                    <span role="button" tabIndex={0} onClick={() => onMark(n)} aria-pressed={marks.includes(n)} title={marks.includes(n) ? 'إزالة العلامة' : 'تعليم الآية للمراجعة'}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onMark(n); } }}
                      className={`cursor-pointer rounded box-decoration-clone px-0.5 transition-colors ${marks.includes(n) ? 'bg-gold-300/60' : 'hover:bg-gold-100'}`}>{text}</span>
                    {' '}{end}{' '}
                  </span>
                );
              })}
            </p>
          </div>
        )}
      </div>
      <p className="border-t border-line px-4 py-2 text-[11px] text-ink-faint">
        النص العثماني من <a href="https://tanzil.net" target="_blank" rel="noreferrer" className="underline">مشروع تنزيل Tanzil.net</a> دون تغيير. العرض متصل، وليس صورة لصفحة المصحف.
      </p>
    </section>
  );
}
