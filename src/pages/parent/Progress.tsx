import { useState } from 'react';
import { ColumnChart, EmptyState, GRADE_WEIGHTS, LinearSkillBar, StatusBadge, SurahJuzGrid, num, stateLabel } from '@/design-system';
import { PageHeader } from '@/layouts';
import { Panel, passageText, skillKeys, skillLabels } from '@/components/dashboard';
import { DEMO_TODAY, fmtDay, fmtMonth } from '@/data/demoDate';
import { juzOf, juzSegments, surahName } from '@/data/quranMeta';
import { average } from '@/data/selectors';
import { juzState } from '@/data/student';
import { useChild } from './mine';

const monthBack = (back: number) => {
  const [y, m] = DEMO_TODAY.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 - back, 1)).toISOString().slice(0, 10);
};
const examState = { requested: 'بانتظار الموعد', scheduled: 'مجدول', graded: 'بانتظار الاعتماد', approved: 'معتمد' };

export default function Progress() {
  const { child, name, teacherWord, log, exams } = useChild();
  const [selected, setSelected] = useState(log[0] ? juzOf(log[0].surah, log[0].fromAyah) : 30);
  const juz = Array.from({ length: 30 }, (_, i) => ({ number: i + 1, state: juzState(i + 1, child.totalJuz) }));

  return (
    <>
      <PageHeader title={`تقدم ${name}`} summary={`المحفوظ ${num(child.totalJuz)} من ${num(30)} جزءًا.`} />
      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0 space-y-5">
          <Panel title="خريطة الأجزاء" hint="تُعرض الأجزاء على أن الحفظ يبدأ من الجزء الثلاثين. اختر جزءًا لترى سوره.">
            <SurahJuzGrid items={juz} selected={selected} onSelect={setSelected} columns="grid-cols-6 sm:grid-cols-10" />
            <div className="mt-4 rounded-lg bg-primary-50 px-3 py-2.5" aria-live="polite">
              <p className="text-body-sm font-bold text-primary-800">الجزء {num(selected)} · {stateLabel[juz[selected - 1].state]}</p>
              <p className="mt-1 text-body-sm text-ink-muted">{juzSegments(selected).map((s) => surahName(s.surah)).join('، ')}</p>
            </div>
          </Panel>

          <Panel title="آخر التسميعات" flush>
            {log.length ? (
              <ul className="divide-y divide-line">
                {log.slice(0, 6).map((r) => (
                  <li key={r.id} className="flex items-start gap-3 px-4 py-3">
                    <span className="min-w-0 flex-1">
                      <span className="block text-body-sm font-semibold">{passageText(r)}</span>
                      <span className="block text-caption text-ink-muted">{r.date === DEMO_TODAY ? 'اليوم' : fmtDay(r.date)}{r.errorNotes && ` · ملاحظة ${teacherWord}: ${r.errorNotes}`}</span>
                    </span>
                    <StatusBadge kind="grade" score={r.total} showScore />
                  </li>
                ))}
              </ul>
            ) : <EmptyState title="لا تقييمات بعد" description="تظهر هنا بعد أول تسميع." />}
          </Panel>
        </div>

        <div className="min-w-0 space-y-5">
          <Panel title="المهارات" hint="متوسط ما في السجل">
            {log.length ? <div className="space-y-3">{skillKeys.map((k) => <LinearSkillBar key={k} label={skillLabels[k]} value={average(log.map((r) => (r.scores[k] / GRADE_WEIGHTS[k]) * 100))} />)}</div>
              : <p className="text-body-sm text-ink-muted">تظهر بعد أول تسميع.</p>}
          </Panel>
          <Panel title="المقارنة الشهرية" hint="متوسط درجة التسميع">
            {child.gradeHistory.length
              ? <ColumnChart title="متوسط الدرجة الشهري" max={100} height={150} data={child.gradeHistory.map((v, i) => { const d = monthBack(child.gradeHistory.length - 1 - i); return { key: d, label: fmtMonth(d), value: v }; })} />
              : <EmptyState title="لا تقييمات بعد" />}
          </Panel>
          <Panel title="الاختبارات" flush>
            {exams.length ? (
              <ul className="divide-y divide-line">
                {exams.map((e) => (
                  <li key={e.id} className="flex items-start justify-between gap-3 px-4 py-2.5">
                    <span><span className="block text-body-sm font-semibold">{e.title}</span><span className="block text-caption text-ink-muted">{e.scope}</span></span>
                    {/* a score is only final once the administration approves it */}
                    <span className="shrink-0 text-caption font-semibold text-gold-700">{e.status === 'approved' ? `${num(e.score!)} · معتمد` : examState[e.status]}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="px-4 py-4 text-body-sm text-ink-muted">لا اختبارات بعد.</p>}
          </Panel>
        </div>
      </div>
    </>
  );
}
