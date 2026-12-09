import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { GRADE_WEIGHTS, StatusBadge, gradeLabel, num, pct, weightedScore } from '@/design-system';
import { PageHeader } from '@/layouts';
import { levels } from '@/data/mockData';
import { average, graded } from '@/data/selectors';
import { useStore } from '@/data/store';
import { Panel, useLookups } from '@/components/dashboard';

const skills = [['memorization', 'الحفظ'], ['tajweed', 'التجويد'], ['makharij', 'مخارج الحروف'], ['commitment', 'الالتزام']] as const;

export default function Levels() {
  const { students, halaqat } = useLookups();
  const passScore = useStore((s) => s.settings.passScore);
  const [v, setV] = useState({ memorization: 90, tajweed: 80, makharij: 85, commitment: 100 });
  const total = weightedScore(v);

  return (
    <>
      <PageHeader title="المستويات والتقييم" summary="المسار التعليمي بترتيبه، ومعيار الدرجة المعتمد لكل تسميع." />
      <div className="grid items-start gap-5 xl:grid-cols-[1.5fr_1fr]">
        <ol className="card divide-y divide-line">
          {levels.map((l, i) => {
            const list = students.filter((s) => s.levelId === l.id);
            const grade = average(graded(list).map((s) => s.avgGrade));
            return (
              <li key={l.id} className="flex gap-4 p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-800 text-body-sm font-bold text-gold-300">{num(i + 1)}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold">{l.name}</h2>
                  <p className="text-body-sm text-ink-muted">{l.objective}</p>
                  <p className="mt-1.5 text-caption"><b className="text-primary-800">معيار الانتقال:</b> {l.criteria}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-ink-muted">
                    <span>{num(list.length)} طالبًا</span><span>{num(halaqat.filter((h) => h.levelId === l.id).length)} حلقات</span>
                    {grade > 0 && <span>متوسط الدرجة {pct(grade)}</span>}
                    <Link to={`/admin/students?level=${l.id}`} className="inline-flex min-h-8 items-center gap-1 font-semibold text-primary-700 hover:underline">طلاب المستوى<ArrowLeft size={13} aria-hidden /></Link>
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="space-y-5">
          <Panel title="حاسبة الدرجة" hint="جرّب أوزان التقييم المعتمدة">
            <div className="space-y-4">
              {skills.map(([k, label]) => (
                <label key={k} className="block">
                  <span className="flex justify-between text-body-sm"><span className="font-medium">{label} <span className="text-caption text-ink-muted">(وزن {pct(GRADE_WEIGHTS[k])})</span></span><b className="tnum">{pct(v[k])}</b></span>
                  <input type="range" min={0} max={100} step={5} value={v[k]} onChange={(e) => setV({ ...v, [k]: Number(e.target.value) })} className="mt-1 w-full" />
                </label>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-lg bg-primary-50 px-4 py-3">
              <span className="text-body-sm font-semibold">الدرجة المرجّحة</span>
              <span className="flex items-center gap-2"><b className="tnum text-2xl text-primary-800" data-testid="total">{num(total)}</b><StatusBadge kind="grade" score={total} /></span>
            </div>
            <p className="mt-2 text-caption text-ink-muted">{total >= passScore ? 'تبلغ حد اجتياز اختبار الانتقال' : 'دون حد اجتياز اختبار الانتقال'} ({num(passScore)}).</p>
          </Panel>
          <Panel title="التقديرات" flush>
            <dl className="divide-y divide-line text-body-sm">
              {[[gradeLabel.excellent, '٩٠ فأعلى'], [gradeLabel.very_good, '٨٠ – ٨٩'], [gradeLabel.good, '٧٠ – ٧٩'], [gradeLabel.retry, 'أقل من ٧٠']].map(([k, r]) => (
                <div key={k} className="flex justify-between px-4 py-2.5"><dt className="font-medium">{k}</dt><dd className="text-ink-muted">{r}</dd></div>
              ))}
            </dl>
          </Panel>
        </div>
      </div>
    </>
  );
}
