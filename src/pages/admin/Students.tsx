import { useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Download } from 'lucide-react';
import { DataTable, StatusBadge, num, pct, type Column } from '@/design-system';
import { PageHeader } from '@/layouts';
import { levels } from '@/data/mockData';
import type { Student } from '@/types';
import { StudentStatus, downloadCsv, levelName, sectionName, useLookups } from '@/components/dashboard';
import { isGraded } from '@/data/selectors';

const statusLabel: Record<Student['status'], string> = { active: 'منتظم', needs_followup: 'يحتاج متابعة', absent: 'كثير الغياب' };

export default function Students() {
  const { students, teachers, teacherName, halaqaName } = useLookups();
  const [params, setParams] = useSearchParams();
  const go = useNavigate();
  const filters = ['section', 'level', 'teacher', 'status'] as const;
  const get = (k: (typeof filters)[number]) => params.get(k) ?? '';
  const setFilter = (k: string, v: string) => setParams((p) => { if (v) p.set(k, v); else p.delete(k); return p; }, { replace: true });

  const rows = students.filter((s) =>
    (!get('section') || s.section === get('section')) && (!get('level') || s.levelId === get('level')) &&
    (!get('teacher') || s.teacherId === get('teacher')) && (!get('status') || s.status === get('status')));

  const columns = useMemo<Column<Student>[]>(() => [
    {
      key: 'name', header: 'الطالب', value: (s) => `${s.name} ${s.parentName}`,
      render: (s) => (
        <>
          <Link to={`/admin/students/${s.id}`} onClick={(e) => e.stopPropagation()} className="font-semibold text-primary-800 hover:underline">{s.name}</Link>
          <span className="block text-caption text-ink-muted">{num(s.age)} سنة · {sectionName[s.section]}</span>
        </>
      ),
    },
    { key: 'level', header: 'المستوى', value: (s) => levels.findIndex((l) => l.id === s.levelId), render: (s) => levelName(s.levelId) },
    { key: 'halaqa', header: 'الحلقة', className: 'hidden lg:table-cell', value: (s) => `${halaqaName(s.halaqaId)} ${teacherName(s.teacherId)}`, render: (s) => <>{halaqaName(s.halaqaId)}<span className="block text-caption text-ink-muted">{teacherName(s.teacherId)}</span></> },
    { key: 'grade', header: 'متوسط الدرجة', value: (s) => s.avgGrade, render: (s) => (isGraded(s) ? <StatusBadge kind="grade" score={s.avgGrade} showScore /> : <span className="text-caption text-ink-faint">لم يُقيَّم</span>) },
    { key: 'attendance', header: 'الحضور', className: 'hidden md:table-cell', value: (s) => s.attendanceRate, render: (s) => <span className="tnum">{pct(s.attendanceRate)}</span> },
    { key: 'status', header: 'الحالة', className: 'hidden sm:table-cell', render: (s) => <StudentStatus status={s.status} /> },
  ], [halaqaName, teacherName]);

  const exportCsv = () => downloadCsv('students-demo.csv', [
    ['الطالب', 'العمر', 'القسم', 'المستوى', 'الحلقة', 'المعلم', 'متوسط الدرجة', 'الحضور %', 'الحالة'],
    ...rows.map((s) => [s.name, s.age, sectionName[s.section], levelName(s.levelId), halaqaName(s.halaqaId), teacherName(s.teacherId), isGraded(s) ? s.avgGrade : '', s.attendanceRate, statusLabel[s.status]]),
  ]);

  const select = (k: (typeof filters)[number], label: string, options: [string, string][]) => (
    <select aria-label={label} value={get(k)} onChange={(e) => setFilter(k, e.target.value)} className="input !w-auto !py-2">
      <option value="">{label}: الكل</option>
      {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
    </select>
  );

  return (
    <>
      <PageHeader title="الطلاب" summary={`${num(students.length)} طالبًا وطالبة · بيانات تجريبية`}
        actions={<button type="button" className="btn-ghost" onClick={exportCsv}><Download size={16} aria-hidden />تصدير CSV</button>} />
      <DataTable
        columns={columns} rows={rows} rowKey={(s) => s.id} pageSize={10} onRowClick={(s) => go(`/admin/students/${s.id}`)}
        searchPlaceholder="ابحث باسم الطالب أو ولي الأمر أو الحلقة" emptyText="لا طلاب يطابقون هذه التصفية"
        filters={
          <div className="flex flex-wrap items-center gap-2">
            {select('section', 'القسم', [['boys', 'بنين'], ['girls', 'بنات']])}
            {select('level', 'المستوى', levels.map((l) => [l.id, l.name]))}
            {select('teacher', 'المعلم', teachers.map((t) => [t.id, t.name]))}
            {select('status', 'الحالة', Object.entries(statusLabel))}
            {filters.some((k) => get(k)) && <button type="button" className="btn-quiet btn-sm" onClick={() => setParams({}, { replace: true })}>إزالة التصفية</button>}
          </div>
        }
      />
    </>
  );
}
