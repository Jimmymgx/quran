import { useState } from 'react';
import { Link } from 'react-router-dom';
import { NotebookPen, Plus, Trash2 } from 'lucide-react';
import { EmptyState, Modal, StatusBadge, toast } from '@/design-system';
import { PageHeader } from '@/layouts';
import { DEMO_TODAY, fmtDay } from '@/data/demoDate';
import { actions } from '@/data/store';
import type { TeacherNote } from '@/types';
import { NoteDialog } from './dialogs';
import { useMine } from './mine';

export default function Notes() {
  const { notes, students, student } = useMine();
  const [filter, setFilter] = useState('');
  const [parentOnly, setParentOnly] = useState(false);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<TeacherNote | null>(null);
  const list = notes.filter((n) => (!filter || n.studentId === filter) && (!parentOnly || n.forParent));

  return (
    <>
      <PageHeader title="ملاحظاتي" summary="ملاحظاتك عن الطلاب وتوصياتك لأولياء الأمور."
        actions={<button type="button" className="btn-primary" onClick={() => setAdding(true)}><Plus size={16} aria-hidden />ملاحظة جديدة</button>} />

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <select aria-label="الطالب" className="input !w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">كل الطلاب</option>
          {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <label className="flex min-h-8 items-center gap-2 text-body-sm"><input type="checkbox" checked={parentOnly} onChange={(e) => setParentOnly(e.target.checked)} className="h-4 w-4 accent-primary-800" />توصيات ولي الأمر فقط</label>
      </div>

      {list.length ? (
        <ul className="card max-w-3xl divide-y divide-line">
          {list.map((n) => (
            <li key={n.id} className="flex items-start gap-3 px-4 py-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link to={`/teacher/students/${n.studentId}`} className="text-body-sm font-bold text-primary-800 hover:underline">{student(n.studentId)?.name}</Link>
                  {n.forParent && <StatusBadge kind="custom" tone="accent">لولي الأمر</StatusBadge>}
                  <span className="text-caption text-ink-faint">{n.date === DEMO_TODAY ? 'اليوم' : fmtDay(n.date)}</span>
                </div>
                <p className="mt-1 text-body-sm">{n.text}</p>
              </div>
              <button type="button" className="btn-quiet !p-2 text-ink-muted hover:text-danger" aria-label={`حذف ملاحظة ${student(n.studentId)?.name ?? ''}`} onClick={() => setDeleting(n)}><Trash2 size={16} aria-hidden /></button>
            </li>
          ))}
        </ul>
      ) : <div className="card max-w-3xl"><EmptyState icon={NotebookPen} title="لا ملاحظات مطابقة" description="أضف ملاحظة أو غيّر التصفية." /></div>}

      {adding && <NoteDialog studentId={filter || undefined} onClose={() => setAdding(false)} />}
      {deleting && (
        <Modal title="حذف الملاحظة" description={deleting.text} tone="danger" submitLabel="حذف"
          onClose={() => setDeleting(null)} onSubmit={() => { actions.deleteNote(deleting.id); toast('حُذفت الملاحظة (تغيير تجريبي)'); }} />
      )}
    </>
  );
}
