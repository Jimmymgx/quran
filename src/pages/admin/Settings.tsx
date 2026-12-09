import { useState, type FormEvent } from 'react';
import { RotateCcw } from 'lucide-react';
import { BRAND, Modal, TextInput, num, toast } from '@/design-system';
import { PageHeader } from '@/layouts';
import { actions, useStore } from '@/data/store';
import { Panel } from '@/components/dashboard';

const roles = [
  ['المدير', 'كل السجلات، قبول الطلبات، اعتماد الترقيات، الإعدادات.'],
  ['المعلم', 'طلابه وحلقاته، التسميع والحضور، رفع طلبات الاختبار.'],
  ['الطالب', 'واجباته ودرجاته وشهاداته.'],
  ['ولي الأمر', 'أبناؤه فقط، ومراسلة معلميهم.'],
];

export default function Settings() {
  const saved = useStore((s) => s.settings);
  const [f, setF] = useState(saved);
  const [confirm, setConfirm] = useState(false);
  const dirty = JSON.stringify(f) !== JSON.stringify(saved);
  const submit = (e: FormEvent) => { e.preventDefault(); actions.saveSettings(f); toast('حُفظت الإعدادات لهذه الجلسة فقط'); };

  const toggle = (key: 'notifyApplications' | 'notifyExams', label: string) => (
    <label className="flex items-center justify-between gap-3 py-2 text-body-sm">
      {label}<input type="checkbox" role="switch" checked={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.checked })} className="h-5 w-5 accent-primary-800" />
    </label>
  );

  return (
    <>
      <PageHeader title="الإعدادات" summary="تُطبَّق على هذه الجلسة التجريبية فقط." />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <form onSubmit={submit} className="space-y-5">
          <Panel title="قواعد التشغيل">
            <div className="space-y-4">
              <TextInput label="سعة الحلقة الجماعية" type="number" min={1} max={30} required value={f.capacity || ''} onChange={(e) => setF({ ...f, capacity: Number(e.target.value) })} hint="تُستخدم عند قبول الطلاب ونقلهم." />
              <TextInput label="حد اجتياز اختبار الانتقال" type="number" min={50} max={100} required value={f.passScore || ''} onChange={(e) => setF({ ...f, passScore: Number(e.target.value) })} hint="من ١٠٠. يحدد النتائج القابلة للاعتماد." />
            </div>
          </Panel>
          <Panel title="الإشعارات" hint="ما يظهر في جرس الإدارة">
            <div className="divide-y divide-line">
              {toggle('notifyApplications', 'طلبات التحاق جديدة')}
              {toggle('notifyExams', 'اختبارات تنتظر إجراءً')}
            </div>
          </Panel>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary" disabled={!dirty}>حفظ الإعدادات</button>
            <button type="button" className="btn-ghost" disabled={!dirty} onClick={() => setF(saved)}>تراجع</button>
          </div>
        </form>

        <div className="space-y-5">
          <Panel title="بيانات المنصة">
            <dl className="space-y-2 text-body-sm">
              <div className="flex justify-between gap-3"><dt className="text-ink-muted">الاسم</dt><dd className="font-semibold">{BRAND.name}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-ink-muted">الوصف</dt><dd>{BRAND.tagline}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-ink-muted">أرقام التواصل والعنوان</dt><dd className="text-ink-faint">لم تُضف بعد</dd></div>
            </dl>
          </Panel>
          <Panel title="الأدوار والصلاحيات" hint="توصيف مرجعي؛ يُطبَّق فعليًا مع الخادم" flush>
            <dl className="divide-y divide-line">{roles.map(([r, d]) => <div key={r} className="px-4 py-2.5"><dt className="text-body-sm font-semibold">{r}</dt><dd className="text-caption text-ink-muted">{d}</dd></div>)}</dl>
          </Panel>
          <Panel title="البيانات التجريبية">
            <p className="text-body-sm text-ink-muted">تعيد كل ما غيّرته (الطلبات والطلاب والحلقات والاختبارات والإعدادات) إلى حالته الأولى.</p>
            <button type="button" className="btn-ghost mt-3" onClick={() => setConfirm(true)}><RotateCcw size={16} aria-hidden />إعادة ضبط البيانات</button>
          </Panel>
        </div>
      </div>

      {confirm && (
        <Modal title="إعادة ضبط البيانات؟" description={`ستُلغى تغييرات هذه الجلسة وتعود السعة إلى ${num(10)}.`} tone="danger" submitLabel="إعادة الضبط" onClose={() => setConfirm(false)}
          onSubmit={() => { actions.reset(); setF({ capacity: 10, passScore: 80, notifyApplications: true, notifyExams: true }); toast('أُعيدت البيانات التجريبية'); }} />
      )}
    </>
  );
}
