import { useState } from 'react';
import { Modal, SelectInput, TextArea, TextInput, toast } from '@/design-system';
import { levels } from '@/data/mockData';
import { actions } from '@/data/store';
import { useMine } from './mine';

/** Ask the administration for an exam. One open request per student. */
export function ExamRequestDialog({ studentId, onClose }: { studentId?: string; onClose: () => void }) {
  const { students, exams } = useMine();
  const open = new Set(exams.filter((e) => e.status !== 'approved').map((e) => e.studentId));
  const eligible = students.filter((s) => !open.has(s.id));
  const [id, setId] = useState(studentId ?? eligible[0]?.id ?? '');
  const [kind, setKind] = useState<'consolidation' | 'promotion'>('consolidation');
  const [scope, setScope] = useState('محفوظ الفصل الحالي');
  const student = eligible.find((s) => s.id === id);
  const next = student && levels[levels.findIndex((l) => l.id === student.levelId) + 1];

  return (
    <Modal
      title="طلب اختبار"
      description="يصل الطلب إلى الإدارة لتحديد الموعد ورصد النتيجة."
      onClose={onClose}
      submitLabel="رفع الطلب"
      submitDisabled={!student || !scope.trim()}
      onSubmit={() => {
        actions.requestExam(id, scope.trim(), kind === 'promotion' ? next?.id : undefined);
        toast('رُفع طلب الاختبار (تغيير تجريبي)');
      }}
    >
      {eligible.length ? (
        <>
          <SelectInput label="الطالب" value={id} onChange={(e) => setId(e.target.value)} hint="لا يظهر من لديه طلب قيد المعالجة.">
            {eligible.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </SelectInput>
          <SelectInput label="نوع الاختبار" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            <option value="consolidation">اختبار تثبيت</option>
            {next && <option value="promotion">اختبار انتقال إلى {next.name}</option>}
          </SelectInput>
          <TextInput label="نطاق الاختبار" value={scope} onChange={(e) => setScope(e.target.value)} />
        </>
      ) : <p className="text-body-sm text-ink-muted">لكل طلابك طلب اختبار قيد المعالجة.</p>}
    </Modal>
  );
}

export function NoteDialog({ studentId, onClose }: { studentId?: string; onClose: () => void }) {
  const { students } = useMine();
  const [id, setId] = useState(studentId ?? students[0]?.id ?? '');
  const [text, setText] = useState('');
  const [forParent, setForParent] = useState(false);

  return (
    <Modal
      title="ملاحظة جديدة"
      onClose={onClose}
      submitLabel="حفظ الملاحظة"
      submitDisabled={!id || !text.trim()}
      onSubmit={() => { actions.addNote(id, text.trim(), forParent); toast('حُفظت الملاحظة (تغيير تجريبي)'); }}
    >
      {!studentId && (
        <SelectInput label="الطالب" value={id} onChange={(e) => setId(e.target.value)}>
          {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </SelectInput>
      )}
      <TextArea label="نص الملاحظة" value={text} onChange={(e) => setText(e.target.value)} maxLength={400} />
      <label className="flex items-start gap-2 text-body-sm">
        <input type="checkbox" checked={forParent} onChange={(e) => setForParent(e.target.checked)} className="mt-1 h-4 w-4 accent-primary-800" />
        <span>توصية لولي الأمر<span className="block text-caption text-ink-muted">تُعلَّم للعرض في بوابة ولي الأمر، ولا تُرسل أي رسالة في النسخة التجريبية.</span></span>
      </label>
    </Modal>
  );
}
