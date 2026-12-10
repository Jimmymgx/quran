import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ClipboardCheck } from 'lucide-react';
import { EmptyState, Modal, SelectInput, StatusBadge, TextInput, num, toast } from '@/design-system';
import { PageHeader } from '@/layouts';
import { actions, useStore } from '@/data/store';
import { DEMO_TODAY, addDays, fmtDay } from '@/data/demoDate';
import type { Exam, ExamStatus } from '@/types';
import { daysText, levelName, timeRange, useLookups } from '@/components/dashboard';

const tabs: [ExamStatus, string][] = [['requested', 'بانتظار الموعد'], ['scheduled', 'مجدولة'], ['graded', 'بانتظار الاعتماد'], ['approved', 'معتمدة']];
type Dialog = { kind: 'schedule' | 'grade' | 'approve'; exam: Exam };

export default function Exams() {
  const exams = useStore((s) => s.exams);
  const { passScore, capacity } = useStore((s) => s.settings);
  const { student, halaqat, teacherName, seats } = useLookups();
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as ExamStatus | null) ?? 'requested';
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [value, setValue] = useState('');
  const list = exams.filter((e) => e.status === tab);

  const targets = (e: Exam) => {
    const s = student(e.studentId);
    return halaqat.filter((h) => h.section === s?.section && h.levelId === e.targetLevelId && h.type === 'group' && seats(h.id) < capacity);
  };
  const open = (kind: Dialog['kind'], exam: Exam) => {
    setValue(kind === 'schedule' ? exam.date ?? addDays(DEMO_TODAY, 3) : kind === 'approve' ? targets(exam)[0]?.id ?? '' : '');
    setDialog({ kind, exam });
  };

  return (
    <>
      <PageHeader title="الاختبارات والترقيات" summary={`حد الاجتياز ${num(passScore)} من ١٠٠. اعتماد الانتقال ينقل الطالب إلى حلقة في المستوى الجديد.`} />
      <div role="group" aria-label="مرحلة الاختبار" className="mb-4 flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map(([v, l]) => (
          <button key={v} type="button" aria-pressed={tab === v} onClick={() => setParams({ tab: v }, { replace: true })} className={`-mb-px whitespace-nowrap border-b-2 px-3 pb-2.5 text-body-sm font-semibold ${tab === v ? 'border-gold-500 text-primary-800' : 'border-transparent text-ink-muted'}`}>
            {l} <span className="tnum text-caption">({num(exams.filter((e) => e.status === v).length)})</span>
          </button>
        ))}
      </div>

      {list.length ? (
        <ul className="card divide-y divide-line">
          {list.map((e) => {
            const s = student(e.studentId)!;
            const passed = (e.score ?? 0) >= passScore;
            return (
              <li key={e.id} className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
                <div className="min-w-0 flex-1">
                  <p className="text-body-sm font-bold"><Link to={`/admin/students/${s.id}`} className="text-primary-800 underline decoration-gold-500 underline-offset-4">{s.name}</Link> · {e.title}</p>
                  <p className="text-caption text-ink-muted">{e.scope} · {teacherName(s.teacherId)} · طُلب {fmtDay(e.requestedAt)}{e.date && ` · الموعد ${fmtDay(e.date)}`}</p>
                  {e.targetLevelId && <p className="text-caption text-gold-700">انتقال: {levelName(s.levelId)}{tab !== 'approved' && ` ← ${levelName(e.targetLevelId)}`}</p>}
                </div>
                {e.score !== undefined && <StatusBadge kind="grade" score={e.score} showScore />}
                <div className="flex flex-wrap gap-2">
                  {e.status === 'requested' && <button type="button" className="btn-primary btn-sm" onClick={() => open('schedule', e)}>تحديد موعد</button>}
                  {e.status === 'scheduled' && <><button type="button" className="btn-primary btn-sm" onClick={() => open('grade', e)}>رصد الدرجة</button><button type="button" className="btn-ghost btn-sm" onClick={() => open('schedule', e)}>تغيير الموعد</button></>}
                  {e.status === 'graded' && (passed
                    ? <button type="button" className="btn-primary btn-sm" onClick={() => open('approve', e)}>{e.targetLevelId ? 'اعتماد الانتقال' : 'اعتماد النتيجة'}</button>
                    : <button type="button" className="btn-ghost btn-sm" onClick={() => { actions.retryExam(e.id); toast('أُعيد الاختبار إلى قائمة الانتظار (تغيير تجريبي)'); }}>إعادة الاختبار</button>)}
                </div>
              </li>
            );
          })}
        </ul>
      ) : <div className="card"><EmptyState icon={ClipboardCheck} title="لا اختبارات في هذه المرحلة" /></div>}

      {dialog?.kind === 'schedule' && (
        <Modal title="موعد الاختبار" description={`${student(dialog.exam.studentId)?.name} · ${dialog.exam.title}`} onClose={() => setDialog(null)} submitLabel="تأكيد الموعد"
          onSubmit={() => { actions.scheduleExam(dialog.exam.id, value); toast('حُدد موعد الاختبار (تغيير تجريبي)'); }}>
          <TextInput label="التاريخ" type="date" required min={DEMO_TODAY} value={value} onChange={(e) => setValue(e.target.value)} />
        </Modal>
      )}
      {dialog?.kind === 'grade' && (
        <Modal title="رصد درجة الاختبار" description={student(dialog.exam.studentId)?.name} onClose={() => setDialog(null)} submitLabel="رصد"
          onSubmit={() => { actions.gradeExam(dialog.exam.id, Number(value)); toast('رُصدت الدرجة وهي بانتظار الاعتماد (تغيير تجريبي)'); }}>
          <TextInput label="الدرجة من ١٠٠" type="number" required min={0} max={100} step={1} inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} />
        </Modal>
      )}
      {dialog?.kind === 'approve' && (
        <Modal title={dialog.exam.targetLevelId ? 'اعتماد الانتقال' : 'اعتماد النتيجة'} description={`${student(dialog.exam.studentId)?.name} · الدرجة ${num(dialog.exam.score!)}`} onClose={() => setDialog(null)} submitLabel="اعتماد"
          submitDisabled={!!dialog.exam.targetLevelId && !value}
          onSubmit={() => { actions.approveExam(dialog.exam.id, dialog.exam.targetLevelId ? value : undefined); toast('تم الاعتماد (تغيير تجريبي)'); }}>
          {dialog.exam.targetLevelId && (targets(dialog.exam).length ? (
            <SelectInput label={`حلقة مستوى ${levelName(dialog.exam.targetLevelId)}`} value={value} onChange={(e) => setValue(e.target.value)}>
              {targets(dialog.exam).map((h) => <option key={h.id} value={h.id}>{h.title} — {daysText(h.days)} {timeRange(h)} — {teacherName(h.teacherId)}</option>)}
            </SelectInput>
          ) : <p className="text-body-sm text-ink-muted">لا توجد حلقة بمقاعد شاغرة في مستوى {levelName(dialog.exam.targetLevelId)} لهذا القسم. أنشئ حلقة من الجدول أولًا.</p>)}
        </Modal>
      )}
    </>
  );
}
