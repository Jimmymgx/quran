import { Link, useSearchParams } from 'react-router-dom';
import { DataTable, num, pct, type Column } from '@/design-system';
import { PageHeader } from '@/layouts';
import { StudentStatus, levelName, passageText } from '@/components/dashboard';
import type { Student } from '@/types';
import { useMine } from './mine';
import { isGraded } from '@/data/selectors';

export default function Students() {
  const { students, halaqat, recitations, halaqaName } = useMine();
  const [params, setParams] = useSearchParams();
  const halaqa = params.get('halaqa') ?? '';
  const rows = students.filter((s) => !halaqa || s.halaqaId === halaqa);
  const latest = (id: string) => recitations.find((r) => r.studentId === id);

  const columns: Column<Student>[] = [
    { key: 'name', header: 'الطالب', value: (s) => s.name, render: (s) => <Link to={`/teacher/students/${s.id}`} className="font-semibold text-primary-800 hover:underline">{s.name}</Link> },
    { key: 'halaqa', header: 'الحلقة', className: 'hidden md:table-cell', value: (s) => halaqaName(s.halaqaId), render: (s) => <>{halaqaName(s.halaqaId)}<span className="block text-caption text-ink-muted">{levelName(s.levelId)}</span></> },
    { key: 'last', header: 'آخر تسميع', className: 'hidden xl:table-cell', render: (s) => { const r = latest(s.id); return r ? <span className="text-caption">{passageText(r)}</span> : <span className="text-ink-faint">—</span>; } },
    { key: 'grade', header: 'المتوسط', value: (s) => s.avgGrade, render: (s) => <span className="tnum font-semibold">{isGraded(s) ? num(s.avgGrade) : '—'}</span> },
    { key: 'attendance', header: 'الحضور', className: 'hidden sm:table-cell', value: (s) => s.attendanceRate, render: (s) => <span className="tnum">{pct(s.attendanceRate)}</span> },
    { key: 'status', header: 'الحالة', render: (s) => <StudentStatus status={s.status} /> },
  ];

  return (
    <>
      <PageHeader title="قائمة الطلاب" summary={`${num(students.length)} طالبًا في ${num(halaqat.length)} حلقات`} />
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(s) => s.id}
        pageSize={10}
        searchPlaceholder="ابحث باسم الطالب أو الحلقة"
        filters={
          <select aria-label="الحلقة" className="input !w-auto" value={halaqa} onChange={(e) => setParams(e.target.value ? { halaqa: e.target.value } : {}, { replace: true })}>
            <option value="">كل الحلقات</option>
            {halaqat.map((h) => <option key={h.id} value={h.id}>{h.title}</option>)}
          </select>
        }
      />
    </>
  );
}
