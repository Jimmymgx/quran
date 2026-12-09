import { SelectInput, TextInput, num } from '@/design-system';
import { ayahCount, isValidRange, juzOf, pageOf, surahList } from '@/data/quranMeta';
import type { Passage } from '@/types';

export function PassageFields({ value, onChange }: { value: Passage; onChange: (p: Passage) => void }) {
  const count = ayahCount(value.surah);
  const valid = isValidRange(value.surah, value.fromAyah, value.toAyah);
  const range = (a: number, b: number) => (a === b ? num(a) : `${num(a)}–${num(b)}`);
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_7rem_7rem]">
        <div className="col-span-2 sm:col-span-1">
          <SelectInput label="السورة" value={value.surah} onChange={(e) => { const surah = Number(e.target.value); onChange({ surah, fromAyah: 1, toAyah: Math.min(10, ayahCount(surah)) }); }}>
            {surahList.map((s) => <option key={s.number} value={s.number}>{num(s.number)}. {s.name}</option>)}
          </SelectInput>
        </div>
        <TextInput label="من الآية" type="number" inputMode="numeric" min={1} max={count} value={value.fromAyah || ''} onChange={(e) => onChange({ ...value, fromAyah: Number(e.target.value) })} />
        <TextInput label="إلى الآية" type="number" inputMode="numeric" min={1} max={count} value={value.toAyah || ''} onChange={(e) => onChange({ ...value, toAyah: Number(e.target.value) })} />
      </div>
      {valid ? (
        <p className="mt-1.5 text-caption text-ink-muted">
          الجزء {range(juzOf(value.surah, value.fromAyah), juzOf(value.surah, value.toAyah))} · صفحة {range(pageOf(value.surah, value.fromAyah), pageOf(value.surah, value.toAyah))} من مصحف المدينة
        </p>
      ) : <p role="alert" className="mt-1.5 text-caption text-danger">نطاق غير صحيح: آيات هذه السورة من ١ إلى {num(count)}.</p>}
    </div>
  );
}
