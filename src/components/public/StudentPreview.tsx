import { useState } from 'react';
import { BookMarked, Flame, Star } from 'lucide-react';
import { LinearSkillBar, QuranProgressRing, ScheduleTimeline, StatusBadge, SurahJuzGrid, num, stateLabel } from '@/design-system';
import type { MemorizationState } from '@/types';

const juz = Array.from({ length: 30 }, (_, i) => ({ number: i + 1, state: (i + 1 >= 29 ? 'completed' : i + 1 === 28 ? 'in_progress' : 'pending') as MemorizationState }));

/** Mirrors the real Student Portal using the same design-system components. Sample data. */
export function StudentPreview() {
  const [selected, setSelected] = useState(28);
  return (
    <div className="overflow-hidden rounded-xl border border-white/15 bg-canvas text-ink shadow-lift [--heading:#0F4C3A]" aria-label="معاينة بوابة الطالب (بيانات تجريبية)">
      <div className="flex items-center gap-1.5 border-b border-line bg-warm px-4 py-2.5" aria-hidden>
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" /><span className="h-2.5 w-2.5 rounded-full bg-line-strong" /><span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="mr-3 rounded bg-canvas px-3 py-0.5 text-[11px] text-ink-faint" dir="ltr">almanara/student</span>
      </div>
      <div className="grid gap-4 p-4 md:grid-cols-5">
        <div className="space-y-4 md:col-span-3">
          <div className="flex items-center justify-between">
            <div><p className="text-caption text-ink-muted">السلام عليكم</p><h3 className="text-h3">أحمد محمد عبد الرحمن</h3></div>
            <span className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-2.5 py-1 text-caption font-semibold text-gold-700"><Flame size={13} aria-hidden />٢٫٥ جزء محفوظ</span>
          </div>
          <div className="rounded-lg border border-gold-300/60 bg-gold-100/60 p-4">
            <p className="flex items-center gap-1.5 text-caption font-semibold text-gold-700"><BookMarked size={14} aria-hidden />واجب اليوم</p>
            <ul className="mt-2 space-y-1.5 text-body-sm">
              <li><b>تثبيت:</b> النبأ ٢١–٤٠</li><li><b>مراجعة قريبة:</b> النبأ ١–٢٠</li><li><b>مراجعة بعيدة:</b> المرسلات ٣٠–٥٠</li>
            </ul>
          </div>
          <div className="rounded-lg border border-line bg-surface p-4">
            <p className="mb-2 text-body-sm font-semibold">خريطة الأجزاء</p>
            <SurahJuzGrid items={juz} selected={selected} onSelect={setSelected} columns="grid-cols-6 sm:grid-cols-10" showLegend={false} />
            <p role="status" className="mt-2 text-caption text-ink-muted">الجزء {num(selected)}: {stateLabel[juz[selected - 1].state]}</p>
          </div>
        </div>
        <div className="space-y-4 md:col-span-2">
          <div className="flex items-center gap-4 rounded-lg border border-line bg-surface p-4">
            <QuranProgressRing value={8} size={84} stroke={8} />
            <div><p className="text-body-sm font-semibold">من القرآن الكريم</p><p className="text-caption text-ink-muted">المستوى: التأسيسي</p></div>
          </div>
          <div className="rounded-lg border border-line bg-surface p-4">
            <div className="mb-3 flex items-center justify-between"><p className="text-body-sm font-semibold">آخر تقييم</p><StatusBadge kind="grade" score={92} showScore /></div>
            <div className="space-y-3"><LinearSkillBar label="الحفظ" value={94} /><LinearSkillBar label="التجويد" value={88} tone="accent" /></div>
          </div>
          <div className="rounded-lg border border-line bg-surface p-4">
            <p className="mb-3 text-body-sm font-semibold">الحلقة القادمة</p>
            <ScheduleTimeline events={[{ time: '٥:٣٠ م', title: 'حلقة براعم الإتقان', meta: 'السبت', state: 'now' }]} />
            <p className="mt-3 flex items-center gap-1.5 text-caption text-gold-700"><Star size={13} className="fill-gold-500 text-gold-500" aria-hidden />إنجاز: «تقدير ممتاز»</p>
          </div>
        </div>
      </div>
    </div>
  );
}
