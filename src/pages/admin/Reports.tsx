import { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { BarList, ColumnChart, gradeLabel, gradeTier, num, pct, type GradeTier } from '@/design-system';
import { PageHeader } from '@/layouts';
import { levels } from '@/data/mockData';
import { useStore } from '@/data/store';
import { average, graded, weeklyAttendance, gradeAverage } from '@/data/selectors';
import { DEMO_TODAY, fmtDate } from '@/data/demoDate';
import type { Section } from '@/types';
import { Panel, StatStrip, downloadCsv, useLookups } from '@/components/dashboard';

export default function Reports() {
  const { students, halaqat } = useLookups();
  const [section, setSection] = useState<'' | Section>('');
  const list = students.filter((s) => !section || s.section === section);
  const ids = new Set(list.map((s) => s.id));
  const attendance = useStore((s) => s.attendance);
  const weeks = weeklyAttendance(attendance.filter((a) => ids.has(a.studentId)));
  const scored = graded(list);

  const byLevel = levels.map((l) => {
    const of = list.filter((s) => s.levelId === l.id);
    return { id: l.id, name: l.name, count: of.length, grade: gradeAverage(of), attendance: average(of.map((s) => s.attendanceRate)), followup: of.filter((s) => s.status !== 'active').length };
  }).filter((r) => r.count);

  const tiers = (['excellent', 'very_good', 'good', 'retry'] as GradeTier[]).map((t) => {
    const n = scored.filter((s) => gradeTier(s.avgGrade) === t).length;
    return { key: t, label: gradeLabel[t], value: n, note: pct((n / (scored.length || 1)) * 100) };
  });

  const exportCsv = () => downloadCsv('level-report-demo.csv', [
    ['المستوى', 'الطلاب', 'متوسط الدرجة', 'متوسط الحضور %', 'يحتاجون متابعة'],
    ...byLevel.map((r) => [r.name, r.count, r.grade ?? '', r.attendance, r.followup]),
  ]);

  return (
    <>
      <PageHeader title="التقارير" summary={`حتى ${fmtDate(DEMO_TODAY)} · بيانات تجريبية`}
        actions={<div className="flex gap-2 print:hidden"><button type="button" className="btn-ghost" onClick={exportCsv}><Download size={16} aria-hidden />تصدير CSV</button><button type="button" className="btn-ghost" onClick={() => window.print()}><Printer size={16} aria-hidden />طباعة أو PDF</button></div>} />

      <select aria-label="القسم" value={section} onChange={(e) => setSection(e.target.value as '' | Section)} className="input mb-4 !w-auto !py-2 print:hidden">
        <option value="">كل الأقسام</option><option value="boys">قسم البنين</option><option value="girls">قسم البنات</option>
      </select>

      <div className="space-y-5">
        <StatStrip items={[
          { label: 'الطلاب', value: num(list.length), note: `${num(halaqat.filter((h) => !section || h.section === section).length)} حلقة` },
          { label: 'متوسط الدرجة', value: pct(average(scored.map((s) => s.avgGrade))) },
          { label: 'متوسط الحضور', value: pct(average(list.map((s) => s.attendanceRate))), note: 'آخر ثمانية أسابيع' },
          { label: 'يحتاجون متابعة', value: num(list.filter((s) => s.status !== 'active').length) },
        ]} />

        <Panel title="مقارنة المستويات" flush>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="جدول مقارنة المستويات">
            <table className="w-full text-body-sm">
              <thead className="bg-canvas text-ink-muted"><tr>{['المستوى', 'الطلاب', 'متوسط الدرجة', 'الحضور', 'يحتاجون متابعة'].map((h) => <th key={h} scope="col" className="whitespace-nowrap px-4 py-2.5 text-right font-semibold">{h}</th>)}</tr></thead>
              <tbody>
                {byLevel.map((r) => (
                  <tr key={r.id} className="border-t border-line">
                    <th scope="row" className="px-4 py-2.5 text-right font-semibold">{r.name}</th>
                    <td className="tnum px-4 py-2.5">{num(r.count)}</td><td className="tnum px-4 py-2.5">{r.grade === undefined ? '—' : pct(r.grade)}</td>
                    <td className="tnum px-4 py-2.5">{pct(r.attendance)}</td><td className="tnum px-4 py-2.5">{num(r.followup)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.2fr]">
          <Panel title="توزيع التقديرات" hint="حسب متوسط درجة كل طالب">
            <BarList title="توزيع التقديرات" data={tiers} />
          </Panel>
          <Panel title="الحضور الأسبوعي" hint="آخر ثمانية أسابيع (٪)">
            <ColumnChart key={section} title="نسبة الحضور الأسبوعية" data={weeks} unit="٪" max={100} />
          </Panel>
        </div>
      </div>
    </>
  );
}
