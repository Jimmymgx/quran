import { useEffect, useRef, useState } from 'react';
import { Save, X } from 'lucide-react';
import { TextArea, num, toast } from '@/design-system';
import { PassageFields } from '@/components/classroom/PassageFields';
import { ScoreFields, ScoreTotal, useScores } from '@/components/classroom/ScoreFields';
import { passageText } from '@/components/dashboard';
import { suggestHomework } from '@/data/homework';
import { tajweedRules } from '@/data/mockData';
import { isValidRange } from '@/data/quranMeta';
import { actions } from '@/data/store';
import type { Passage, Student } from '@/types';

/** Side sheet that leaves the Mushaf usable, so verses can still be flagged while grading. */
export function GradeDrawer({ student, passage, marks, onClose, onSaved }: {
  student: Student; passage: Passage; marks: number[]; onClose: () => void; onSaved: () => void;
}) {
  const rating = useScores();
  const [topics, setTopics] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [withHomework, setWithHomework] = useState(true);
  const [custom, setCustom] = useState<Passage | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const suggestion = rating.total === undefined ? undefined : suggestHomework(passage, rating.total);
  const homework = custom ?? suggestion?.suggested;
  const unpicked = !!suggestion?.finishedSurah && !custom;
  const assigned = withHomework && !unpicked && !!homework;
  const valid = !assigned || isValidRange(homework.surah, homework.fromAyah, homework.toAyah);
  const flagged = marks.length ? `آيات للمراجعة: ${[...marks].sort((a, b) => a - b).map(num).join('، ')}` : '';

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('keydown', key); opener?.focus(); };
  }, [onClose]);

  const save = () => {
    const scores = rating.submit();
    if (!scores) return;
    actions.logRecitation({ studentId: student.id, ...passage, scores, tajweed: topics, errorNotes: [flagged, note.trim()].filter(Boolean).join('. ') || undefined, homework: assigned ? homework : undefined });
    toast(`سُجّل تسميع ${student.name} (تغيير تجريبي)`);
    onSaved();
  };

  return (
    <aside role="dialog" aria-label={`تقييم ${student.name}`}
      className="fixed inset-x-0 bottom-0 z-40 flex max-h-[65vh] animate-fade-up flex-col rounded-t-xl border border-line bg-surface shadow-lift md:inset-y-0 md:left-0 md:right-auto md:max-h-none md:w-96 md:rounded-none">
      <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
        <div className="min-w-0"><h2 className="truncate text-base font-bold">{student.name}</h2><p className="text-caption text-ink-muted">{passageText(passage)}</p></div>
        <button ref={closeRef} type="button" onClick={onClose} className="btn-quiet !p-2" aria-label="إغلاق التقييم"><X size={18} aria-hidden /></button>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4">
        <ScoreFields state={rating} />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="ملاحظات التجويد">
          {tajweedRules.map((t) => {
            const on = topics.includes(t);
            return <button key={t} type="button" aria-pressed={on} onClick={() => setTopics(on ? topics.filter((x) => x !== t) : [...topics, t])} className={`rounded-lg border px-2.5 py-1 text-caption font-semibold ${on ? 'border-gold-500 bg-gold-100 text-gold-700' : 'border-line-strong text-ink-muted'}`}>{t}</button>;
          })}
        </div>
        <p className="rounded-lg bg-primary-50 px-3 py-2 text-caption">{flagged || 'اضغط على آية في المصحف لتعليمها للمراجعة.'}</p>
        <TextArea label="ملاحظة للطالب (اختياري)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} rows={2} />
        <div>
          <label className="mb-2 flex min-h-8 items-center gap-2 text-body-sm font-semibold"><input type="checkbox" checked={withHomework} onChange={(e) => setWithHomework(e.target.checked)} className="h-4 w-4 accent-primary-800" />واجب للحلقة القادمة</label>
          {withHomework && (unpicked
            ? <p className="text-caption text-gold-700">اكتملت السورة. حدد الواجب التالي من «سجل التسميع» إن شئت.</p>
            : homework
              ? <PassageFields value={homework} onChange={setCustom} />
              : <p className="text-caption text-ink-muted">يظهر الواجب المقترح بعد تقييم جميع المعايير.</p>)}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line bg-warm px-4 py-3">
        <ScoreTotal state={rating} />
        <button type="button" className="btn-primary" disabled={!valid} onClick={save}><Save size={16} aria-hidden />حفظ التقييم</button>
      </div>
    </aside>
  );
}
