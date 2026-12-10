import { Link } from 'react-router-dom';
import { BarList, DataTable, StatusBadge, gradeLabel, gradeTier, num, type Column, type GradeTier } from '@/design-system';
import { PageHeader } from '@/layouts';
import { Panel, StatStrip, passageText } from '@/components/dashboard';
import { DEMO_TODAY, addDays, fmtDay } from '@/data/demoDate';
import { average, graded, isGraded } from '@/data/selectors';
import type { Student } from '@/types';
import { useMine } from './mine';

const previous = (s: Student) => (s.gradeHistory.length > 1 ? s.gradeHistory[s.gradeHistory.length - 2] : s.avgGrade);

export default function Grades() {
  const { students, recitations, student } = useMine();
  const scored = graded(students);
  const week = recitations.filter((r) => r.date > addDays(DEMO_TODAY, -7));
  const improved = scored.filter((s) => s.avgGrade > previous(s)).length;
  const declined = scored.filter((s) => s.avgGrade < previous(s)).length;

  const columns: Column<Student>[] = [
    { key: 'name', header: 'الطالب', value: (s) => s.name, render: (s) => <Link to={`/teacher/students/${s.id}`} className="font-semibold text-primary-800 hover:underline">{s.name}</Link> },
    { key: 'history', header: 'آخر أربعة أشهر', className: 'hidden md:table-cell', render: (s) => <span className="tnum text-ink-muted">{s.gradeHistory.map(num).join(' ← ') || '—'}</span> },
    { key: 'avg', header: 'المتوسط', value: (s) => s.avgGrade, render: (s) => (isGraded(s) ? <StatusBadge kind="grade" score={s.avgGrade} showScore /> : <span className="text-ink-faint">—</span>) },
    {
      key: 'delta', header: 'التغيّر', value: (s) => s.avgGrade - previous(s),
      render: (s) => { const d = s.avgGrade - previous(s); return <span className={`tnum font-bold ${d > 0 ? 'text-success' : d < 0 ? 'text-danger' : 'text-ink-faint'}`}>{d === 0 ? '—' : `${d > 0 ? 'ارتفع' : 'انخفض'} ${num(Math.abs(d))}`}</span>; },
    },
  ];

  return (
    <>
      <PageHeader title="الدرجات" summary="تطور أداء طلابك. الدرجة: الحفظ ٥٠، التجويد ٢٥، المخارج ١٥، الالتزام ١٠." />
      <div className="space-y-5">
        <StatStrip items={[
          { label: 'متوسط طلابك', value: num(average(scored.map((s) => s.avgGrade))) },
          { label: 'تسميعات آخر ٧ أيام', value: num(week.length), to: '/teacher/recitation' },
          { label: 'تحسّن أداؤهم', value: num(improved), note: 'عن الشهر السابق' },
          { label: 'تراجع أداؤهم', value: num(declined), note: 'عن الشهر السابق' },
        ]} />

        <DataTable columns={columns} rows={students} rowKey={(s) => s.id} pageSize={8} searchPlaceholder="ابحث باسم الطالب" />

        <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.4fr]">
          <Panel title="توزيع التقديرات" hint="عدد الطلاب حسب متوسطهم">
            <BarList title="عدد الطلاب في كل تقدير" data={(Object.keys(gradeLabel) as GradeTier[]).map((t) => ({ key: t, label: gradeLabel[t], value: scored.filter((s) => gradeTier(s.avgGrade) === t).length }))} />
          </Panel>
          <Panel title="أحدث التسميعات" flush>
            <ul className="divide-y divide-line">
              {recitations.slice(0, 8).map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <span className="min-w-0">
                    <span className="block truncate text-body-sm font-semibold">{student(r.studentId)?.name}</span>
                    <span className="block truncate text-caption text-ink-muted">{r.date === DEMO_TODAY ? 'اليوم' : fmtDay(r.date)} · {passageText(r)}</span>
                  </span>
                  <StatusBadge kind="grade" score={r.total} showScore />
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
