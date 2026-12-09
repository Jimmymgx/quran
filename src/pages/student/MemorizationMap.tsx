import { useSearchParams } from 'react-router-dom';
import { StatusBadge, SurahJuzGrid, num, stateLabel } from '@/design-system';
import { PageHeader } from '@/layouts';
import { Panel, StatStrip } from '@/components/dashboard';
import { fmtDay } from '@/data/demoDate';
import { juzOf, juzSegments, pageOf, surahName } from '@/data/quranMeta';
import { juzState } from '@/data/student';
import { useMe } from './mine';

export default function MemorizationMap() {
  const { student, log } = useMe();
  const [params, setParams] = useSearchParams();
  const items = Array.from({ length: 30 }, (_, i) => ({ number: i + 1, state: juzState(i + 1, student.totalJuz) }));
  const asked = Number(params.get('juz'));
  const current = log[0] ? juzOf(log[0].surah, log[0].fromAyah) : 30;
  const selected = Number.isInteger(asked) && asked >= 1 && asked <= 30 ? asked : current;
  const segments = juzSegments(selected);
  const first = segments[0];
  const last = segments[segments.length - 1];
  const completed = items.filter((i) => i.state === 'completed').length;

  return (
    <>
      <PageHeader title="خريطة الحفظ" summary="اختر جزءًا لترى سوره ومواضع تسميعك فيه." />
      <div className="space-y-5">
        <StatStrip items={[
          { label: 'المحفوظ', value: `${num(student.totalJuz)} جزء`, note: 'حسب سجل المعلم' },
          { label: 'أجزاء مكتملة', value: num(completed) },
          { label: 'المتبقي', value: `${num(30 - student.totalJuz)} جزء` },
          { label: 'جلسات التسميع', value: num(log.length), note: 'المسجلة هنا' },
        ]} />

        <div className="grid items-start gap-5 xl:grid-cols-[1.2fr_1fr]">
          <Panel title="الأجزاء الثلاثون" hint="تُعرض الأجزاء على أن الحفظ يبدأ من الجزء الثلاثين">
            <SurahJuzGrid items={items} selected={selected} onSelect={(n) => setParams({ juz: String(n) }, { replace: true })} columns="grid-cols-5 sm:grid-cols-6" />
          </Panel>

          <Panel title={`الجزء ${num(selected)}`} hint={`${stateLabel[items[selected - 1].state]} · الصفحات ${num(pageOf(first.surah, first.fromAyah))}–${num(pageOf(last.surah, last.toAyah))}`} flush>
            <ul tabIndex={0} aria-label={`سور الجزء ${num(selected)}`} className="max-h-[32rem] divide-y divide-line overflow-y-auto">
              {segments.map((s) => {
                const heard = log.find((r) => r.surah === s.surah && r.fromAyah <= s.toAyah && r.toAyah >= s.fromAyah);
                return (
                  <li key={s.surah} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <span className="min-w-0">
                      <span className="block text-body-sm font-semibold">سورة {surahName(s.surah)}</span>
                      <span className="block text-caption text-ink-muted">الآيات {num(s.fromAyah)}–{num(s.toAyah)}{heard && ` · آخر تسميع ${fmtDay(heard.date)}`}</span>
                    </span>
                    {heard && <StatusBadge kind="grade" score={heard.total} showScore />}
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
