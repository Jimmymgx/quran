import { Link } from 'react-router-dom';
import { num, pct } from '@/design-system';
import { PageHeader } from '@/layouts';
import { Panel, daysText, levelName, timeRange } from '@/components/dashboard';
import { fmtDate } from '@/data/demoDate';
import { levels } from '@/data/mockData';
import { useMe } from './mine';

function Facts({ items }: { items: [string, string][] }) {
  return (
    <dl className="divide-y divide-line">
      {items.map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-4 py-2.5 text-body-sm"><dt className="shrink-0 text-ink-muted">{k}</dt><dd className="text-left font-semibold">{v}</dd></div>)}
    </dl>
  );
}

export default function Profile() {
  const { student, halaqa, teacherName } = useMe();
  const at = levels.findIndex((l) => l.id === student.levelId);

  return (
    <>
      <PageHeader title="ملفي" summary="لتعديل بياناتك يتواصل ولي أمرك مع الإدارة." />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Panel title="بياناتي" flush>
          <Facts items={[['الاسم', student.name], ['العمر', `${num(student.age)} سنة`], ['ولي الأمر', student.parentName], ['تاريخ الانضمام', fmtDate(student.joinedAt)], ['نسبة الحضور', pct(student.attendanceRate)]]} />
        </Panel>
        <Panel title="حلقتي" flush>
          <Facts items={[['الحلقة', halaqa.title], ['المعلم', teacherName(halaqa.teacherId)], ['الأيام', daysText(halaqa.days)], ['الوقت', timeRange(halaqa)], ['النوع', halaqa.type === 'group' ? 'جماعية' : 'فردية']]} />
        </Panel>
        <Panel title="مساري التعليمي" hint={`أنت في مرحلة ${levelName(student.levelId)}`} className="lg:col-span-2" flush>
          <ol className="divide-y divide-line">
            {levels.map((l, i) => (
              <li key={l.id} aria-current={i === at ? 'step' : undefined} className={`flex gap-4 px-4 py-3 ${i === at ? 'bg-gold-100/50' : ''}`}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-body-sm font-bold ${i < at ? 'bg-primary-800 text-white' : i === at ? 'bg-gold-500 text-primary-900' : 'border border-line-strong text-ink-muted'}`}>{num(i + 1)}</span>
                <div>
                  <p className="flex flex-wrap items-baseline gap-x-3 font-bold text-primary-800">{l.name}<span className="text-caption font-semibold text-ink-muted">{i < at ? 'اجتزتها' : i === at ? 'مرحلتك الآن' : ''}</span></p>
                  <p className="text-body-sm text-ink-muted">{l.objective}</p>
                  {i === at && <p className="mt-1 text-caption text-gold-700">للانتقال: {l.criteria}</p>}
                </div>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
      <p className="mt-5 text-body-sm text-ink-muted">تريد مراجعة أدائك؟ <Link to="/student/grades" className="font-semibold text-primary-700 hover:underline">افتح درجاتي</Link></p>
    </>
  );
}
