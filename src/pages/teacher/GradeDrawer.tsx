import { useEffect, useRef, useState } from 'react';
import { Save, X } from 'lucide-react';
import { GRADE_WEIGHTS, StatusBadge, TextArea, num, toast } from '@/design-system';
import { PassageFields } from '@/components/classroom/PassageFields';
import { passageText, skillKeys, skillLabels } from '@/components/dashboard';
import { suggestHomework } from '@/data/homework';
import { tajweedRules } from '@/data/mockData';
import { isValidRange } from '@/data/quranMeta';
import { actions } from '@/data/store';
import type { Passage, RecitationSession, Student } from '@/types';

/** Side sheet that leaves the Mushaf usable, so verses can still be flagged while grading. */
export function GradeDrawer({ student, passage, marks, onClose, onSaved }: {
  student: Student; passage: Passage; marks: number[]; onClose: () => void; onSaved: () => void;
}) {
  const [scores, setScores] = useState<RecitationSession['scores']>({ ...GRADE_WEIGHTS });
  const [topics, setTopics] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [withHomework, setWithHomework] = useState(true);
  const [custom, setCustom] = useState<Passage | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  const { suggested, finishedSurah } = suggestHomework(passage, total);
  const homework = custom ?? suggested;
  const assigned = withHomework && (!finishedSurah || !!custom);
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
        <div className="space-y-3">
          {skillKeys.map((k) => (
            <label key={k} className="block">
              <span className="flex justify-between text-body-sm"><span className="font-medium">{skillLabels[k]}</span><span className="tnum text-ink-muted"><b className="text-primary-800">{num(scores[k])}</b> من {num(GRADE_WEIGHTS[k])}</span></span>
              <input type="range" min={0} max={GRADE_WEIGHTS[k]} value={scores[k]} aria-label={skillLabels[k]} onChange={(e) => setScores({ ...scores, [k]: Number(e.target.value) })} className="mt-1 w-full" />
            </label>
          ))}
        </div>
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
          {withHomework && (finishedSurah && !custom
            ? <p className="text-caption text-gold-700">اكتملت السورة. حدد الواجب التالي من «سجل التسميع» إن شئت.</p>
            : <PassageFields value={homework} onChange={setCustom} />)}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line bg-warm px-4 py-3">
        <p className="flex items-center gap-2"><span className="tnum text-2xl font-bold text-primary-800">{num(total)}</span><StatusBadge kind="grade" score={total} /></p>
        <button type="button" className="btn-primary" disabled={!valid} onClick={save}><Save size={16} aria-hidden />حفظ التقييم</button>
      </div>
    </aside>
  );
}
