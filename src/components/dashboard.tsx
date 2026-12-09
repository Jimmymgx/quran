import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { StatusBadge, time12, num } from '@/design-system';
import { levels } from '@/data/mockData';
import { useStore } from '@/data/store';
import { fmtDay, weekDays } from '@/data/demoDate';
import { surahName } from '@/data/quranMeta';
import type { AttendanceRecord, Halaqa, Passage, Section, Student } from '@/types';

export const levelName = (id: string) => levels.find((l) => l.id === id)?.name ?? '';
export const skillLabels = { memorization: 'الحفظ', tajweed: 'التجويد', makharij: 'مخارج الحروف', commitment: 'الالتزام' } as const;
export const skillKeys = Object.keys(skillLabels) as (keyof typeof skillLabels)[];
export const sectionName: Record<Section, string> = { boys: 'بنين', girls: 'بنات' };
export const daysText = (days: number[]) => days.map((d) => weekDays[d]).join('، ');
export const timeRange = (h: Pick<Halaqa, 'startTime' | 'endTime'>) => `${time12(h.startTime)} – ${time12(h.endTime)}`;

export const passageText = (p: Passage) => `سورة ${surahName(p.surah)} · الآيات ${num(p.fromAyah)}–${num(p.toAyah)}`;

const dot = { present: 'bg-primary-700', late: 'bg-warning', excused: 'bg-line-strong', absent: 'bg-danger' };
export const attendanceLabel = { present: 'حاضر', late: 'متأخر', excused: 'معذور', absent: 'غائب' };

/** One square per session with a counted legend. */
export function AttendanceDots({ records }: { records: AttendanceRecord[] }) {
  if (!records.length) return <p className="text-body-sm text-ink-muted">لا جلسات مسجلة بعد.</p>;
  return (
    <>
      <ul className="flex flex-wrap gap-2">
        {records.map((r) => <li key={r.date} title={`${fmtDay(r.date)}: ${attendanceLabel[r.status]}`} className={`h-5 w-5 rounded ${dot[r.status]}`}><span className="sr-only">{fmtDay(r.date)}: {attendanceLabel[r.status]}</span></li>)}
      </ul>
      <ul className="mt-3 flex flex-wrap gap-3 text-caption text-ink-muted">
        {(Object.keys(dot) as (keyof typeof dot)[]).map((k) => <li key={k} className="flex items-center gap-1.5"><span className={`h-3 w-3 rounded ${dot[k]}`} aria-hidden />{attendanceLabel[k]}{records.some((r) => r.status === k) && ` ${num(records.filter((r) => r.status === k).length)}`}</li>)}
      </ul>
    </>
  );
}

export function useLookups() {
  const teachers = useStore((s) => s.teachers);
  const halaqat = useStore((s) => s.halaqat);
  const students = useStore((s) => s.students);
  return {
    teachers, halaqat, students,
    teacherName: (id: string) => teachers.find((t) => t.id === id)?.name ?? '—',
    halaqaName: (id: string) => halaqat.find((h) => h.id === id)?.title ?? '—',
    student: (id: string) => students.find((s) => s.id === id),
    seats: (halaqaId: string) => students.filter((s) => s.halaqaId === halaqaId).length,
  };
}

const studentStatus = { active: ['منتظم', 'success'], needs_followup: ['يحتاج متابعة', 'warning'], absent: ['كثير الغياب', 'danger'] } as const;
export function StudentStatus({ status }: { status: Student['status'] }) {
  const [text, tone] = studentStatus[status];
  return <StatusBadge kind="custom" tone={tone}>{text}</StatusBadge>;
}

/** Titled surface; `flush` removes body padding for lists and tables. */
export function Panel({ title, hint, to, toLabel = 'عرض الكل', action, flush, className = '', children }: {
  title: string; hint?: string; to?: string; toLabel?: string; action?: ReactNode; flush?: boolean; className?: string; children: ReactNode;
}) {
  return (
    <section className={`card flex min-w-0 flex-col ${className}`} aria-label={title}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div><h2 className="text-base font-bold">{title}</h2>{hint && <p className="text-caption text-ink-muted">{hint}</p>}</div>
        {to && <Link to={to} className="btn-quiet btn-sm">{toLabel}<ArrowLeft size={14} aria-hidden /></Link>}
        {action}
      </div>
      <div className={flush ? '' : 'p-4'}>{children}</div>
    </section>
  );
}

/** Compact figures in one strip: lighter than a row of separate KPI cards. */
export function StatStrip({ items }: { items: { label: string; value: string; note?: string; to?: string }[] }) {
  return (
    <ul className="card grid grid-cols-2 gap-px overflow-hidden bg-line lg:grid-cols-4">
      {items.map((s) => {
        const body = (
          <>
            <span className="block text-caption font-medium text-ink-muted">{s.label}</span>
            <span className="tnum mt-0.5 block text-2xl font-bold text-primary-800">{s.value}</span>
            {s.note && <span className="block text-caption text-ink-muted">{s.note}</span>}
          </>
        );
        return (
          <li key={s.label} className="grid bg-surface">
            {s.to
              ? <Link to={s.to} className="px-4 py-3 transition-colors hover:bg-primary-50">{body}</Link>
              : <div className="px-4 py-3">{body}</div>}
          </li>
        );
      })}
    </ul>
  );
}

/** "٧ من ١٠" with a warning tint when full. */
export function Seats({ used, capacity }: { used: number; capacity: number }) {
  return <span className={`tnum ${used >= capacity ? 'font-bold text-warning' : ''}`}>{num(used)} من {num(capacity)}</span>;
}

/** Client-side CSV download; the BOM keeps Arabic readable in Excel. */
export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
