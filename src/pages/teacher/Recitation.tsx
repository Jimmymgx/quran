import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Save } from 'lucide-react';
import { EmptyState, GRADE_WEIGHTS, SelectInput, StatusBadge, TextArea, num, toast } from '@/design-system';
import { PageHeader } from '@/layouts';
import { attendanceLabel, passageText } from '@/components/dashboard';
import { DEMO_TODAY, fmtDay } from '@/data/demoDate';
import { PassageFields } from '@/components/classroom/PassageFields';
import { defaultPassage, suggestHomework } from '@/data/homework';
import { tajweedRules } from '@/data/mockData';
import { ayahCount, isValidRange } from '@/data/quranMeta';
import { actions } from '@/data/store';
import type { Passage, RecitationSession, Student } from '@/types';
import { currentSession, upcomingSessions, useMine } from './mine';

const criteria = [
  { key: 'memorization', label: 'الحفظ' },
  { key: 'tajweed', label: 'التجويد' },
  { key: 'makharij', label: 'مخارج الحروف' },
  { key: 'commitment', label: 'الالتزام' },
] as const;

export default function Recitation() {
  const { halaqat, students, recitations, attendance, cancelled } = useMine();
  const [params, setParams] = useSearchParams();
  const now = currentSession(upcomingSessions(halaqat, cancelled));
  const studentParam = students.find((s) => s.id === params.get('student'));
  const halaqaId = studentParam?.halaqaId ?? params.get('halaqa') ?? now?.halaqa.id ?? halaqat[0]?.id;
  const roster = students.filter((s) => s.halaqaId === halaqaId);

  const doneToday = new Map(recitations.filter((r) => r.date === DEMO_TODAY).map((r) => [r.studentId, r.total]));
  const todayMark = (id: string) => attendance.find((a) => a.studentId === id && a.date === DEMO_TODAY)?.status;
  const away = (id: string) => todayMark(id) === 'absent' || todayMark(id) === 'excused';
  const waiting = roster.filter((s) => !doneToday.has(s.id) && !away(s.id));
  const student = studentParam ?? waiting[0] ?? roster[0];
  const done = roster.filter((s) => doneToday.has(s.id)).length;
  const select = (id: string) => setParams({ student: id }, { replace: true });

  return (
    <>
      <PageHeader title="سجل التسميع" summary={`${waiting.length ? `${num(waiting.length)} بانتظار التسميع` : 'لا أحد بانتظار التسميع'} · ${done ? `سُمّع اليوم ${num(done)}` : 'لم يُسمّع أحد بعد'}`} />

      <div className="grid items-start gap-5 lg:grid-cols-[16rem_1fr]">
        <aside className="card min-w-0" aria-label="طلاب الحلقة">
          <div className="border-b border-line p-3">
            <SelectInput label="الحلقة" value={halaqaId} onChange={(e) => setParams({ halaqa: e.target.value }, { replace: true })}>
              {halaqat.map((h) => <option key={h.id} value={h.id}>{h.title}</option>)}
            </SelectInput>
          </div>
          {/* a horizontal strip on small screens, a column beside the form on desktop */}
          <ul className="flex gap-2 overflow-x-auto p-2 lg:block lg:space-y-1">
            {roster.map((s) => {
              const on = s.id === student?.id;
              const total = doneToday.get(s.id);
              return (
                <li key={s.id} className="shrink-0">
                  <button type="button" onClick={() => select(s.id)} aria-current={on || undefined}
                    className={`flex w-full items-center justify-between gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-right text-body-sm transition-colors lg:whitespace-normal ${on ? 'bg-primary-800 font-semibold text-white' : 'hover:bg-primary-50'}`}>
                    <span>{s.name}</span>
                    {total !== undefined
                      ? <span className={`tnum flex shrink-0 items-center gap-1 text-caption font-bold ${on ? 'text-gold-300' : 'text-success'}`}><Check size={13} aria-hidden /><span className="sr-only">سُمّع، الدرجة </span>{num(total)}</span>
                      : away(s.id) && <span className={`shrink-0 text-caption ${on ? 'text-gold-300' : 'text-ink-faint'}`}>{attendanceLabel[todayMark(s.id)!]}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {student ? (
          <Form
            key={student.id}
            student={student}
            last={recitations.find((r) => r.studentId === student.id)}
            onSaved={() => {
              const next = waiting.find((s) => s.id !== student.id);
              select(next?.id ?? student.id);
              window.scrollTo({ top: 0 });
            }}
          />
        ) : <div className="card"><EmptyState title="لا طلاب في هذه الحلقة" description="يُسند الطلاب إلى الحلقات من لوحة الإدارة." /></div>}
      </div>
    </>
  );
}

function Form({ student, last, onSaved }: { student: Student; last?: RecitationSession; onSaved: () => void }) {
  const [passage, setPassage] = useState<Passage>(() => defaultPassage(last));
  const [scores, setScores] = useState<RecitationSession['scores']>({ ...GRADE_WEIGHTS });
  const [topics, setTopics] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [withHomework, setWithHomework] = useState(true);
  const [custom, setCustom] = useState<Passage | null>(null);

  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  const passageOk = isValidRange(passage.surah, passage.fromAyah, passage.toAyah);

  const { suggested, finishedSurah } = suggestHomework(passage, total);
  const homework = custom ?? suggested;
  // after the last verse there is nothing to suggest, so no homework is set unless the teacher picks one
  const unpicked = finishedSurah && !custom;
  const assigned = withHomework && !unpicked;
  const homeworkOk = !assigned || isValidRange(homework.surah, homework.fromAyah, homework.toAyah);
  const again = last?.date === DEMO_TODAY;

  const save = () => {
    actions.logRecitation({ studentId: student.id, ...passage, scores, tajweed: topics, errorNotes: note.trim() || undefined, homework: assigned ? homework : undefined });
    toast(`سُجّل تسميع ${student.name} (تغيير تجريبي)`);
    onSaved();
  };

  return (
    <form className="card min-w-0" aria-label={`تسميع ${student.name}`} onSubmit={(e) => { e.preventDefault(); if (passageOk && homeworkOk) save(); }}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3">
        <div>
          <h2 className="text-h3">{student.name}</h2>
          <p className="text-caption text-ink-muted">
            {last ? <>آخر تسميع {again ? 'اليوم' : fmtDay(last.date)}: {passageText(last)} · {num(last.total)}</> : 'لا يوجد تسميع سابق'}
          </p>
          {last?.homework && <p className="text-caption font-medium text-gold-700">الواجب المطلوب: {passageText(last.homework)}</p>}
        </div>
        <Link to={`/teacher/students/${student.id}`} className="btn-quiet btn-sm">ملف الطالب</Link>
      </div>

      <div className="space-y-6 p-4">
        <fieldset>
          <legend className="mb-3 text-base font-bold text-primary-800">المقطع المسموع</legend>
          <PassageFields value={passage} onChange={(p) => { setPassage(p); setCustom(null); }} />
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-base font-bold text-primary-800">التقييم</legend>
          <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {criteria.map((c) => (
              <label key={c.key} className="block">
                <span className="flex justify-between text-body-sm"><span className="font-medium">{c.label}</span><span className="tnum text-ink-muted"><b className="text-primary-800">{num(scores[c.key])}</b> من {num(GRADE_WEIGHTS[c.key])}</span></span>
                <input type="range" min={0} max={GRADE_WEIGHTS[c.key]} value={scores[c.key]} aria-label={c.label} onChange={(e) => setScores({ ...scores, [c.key]: Number(e.target.value) })} className="mt-2 w-full" />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-base font-bold text-primary-800">ملاحظات التجويد</legend>
          <div className="flex flex-wrap gap-2">
            {tajweedRules.map((t) => {
              const on = topics.includes(t);
              return (
                <button key={t} type="button" aria-pressed={on} onClick={() => setTopics(on ? topics.filter((x) => x !== t) : [...topics, t])}
                  className={`rounded-lg border px-3 py-1.5 text-body-sm font-medium transition-colors ${on ? 'border-gold-500 bg-gold-100 text-gold-700' : 'border-line-strong text-ink-muted hover:border-primary-700 hover:text-primary-800'}`}>
                  {t}
                </button>
              );
            })}
          </div>
          <div className="mt-3"><TextArea label="ملاحظة للطالب (اختياري)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} rows={2} /></div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-base font-bold text-primary-800">الواجب القادم</legend>
          <label className="mb-3 flex min-h-8 items-center gap-2 text-body-sm"><input type="checkbox" checked={withHomework} onChange={(e) => setWithHomework(e.target.checked)} className="h-4 w-4 accent-primary-800" />تحديد واجب للحلقة القادمة</label>
          {withHomework && (unpicked ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gold-100/60 px-3 py-2.5">
              <p className="text-body-sm text-gold-700">اكتملت السورة، ولن يُسجَّل واجب ما لم تختر المقطع التالي.</p>
              <button type="button" className="btn-ghost btn-sm" onClick={() => { const surah = Math.min(114, passage.surah + 1); setCustom({ surah, fromAyah: 1, toAyah: Math.min(10, ayahCount(surah)) }); }}>اختيار المقطع</button>
            </div>
          ) : (
            <>
              <PassageFields value={homework} onChange={setCustom} />
              {!custom && <p className="mt-1 text-caption text-gold-700">{total < 70 ? 'مقترح: إعادة المقطع نفسه لأن الدرجة دون ٧٠.' : 'مقترح: متابعة الآيات التالية بالمقدار نفسه.'}</p>}
            </>
          ))}
        </fieldset>
        <p className="text-caption text-ink-faint">أسماء السور وأعداد الآيات وحدود الأجزاء والصفحات من بيانات مشروع Tanzil.net.</p>
      </div>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-b-xl border-t border-line bg-warm px-4 py-3">
        <p className="flex items-center gap-3">
          <span className="text-body-sm text-ink-muted">الدرجة</span>
          <span className="tnum text-2xl font-bold text-primary-800" data-testid="recitation-total">{num(total)}</span>
          <StatusBadge kind="grade" score={total} />
        </p>
        <button type="submit" className="btn-primary" disabled={!passageOk || !homeworkOk}><Save size={16} aria-hidden />{again ? 'حفظ تسميع إضافي' : 'حفظ التسميع'}</button>
      </div>
    </form>
  );
}
