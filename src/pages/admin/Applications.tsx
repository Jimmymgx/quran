import { useState } from 'react';
import { Inbox } from 'lucide-react';
import { EmptyState, Modal, SelectInput, StatusBadge, TextInput, num, toast } from '@/design-system';
import { PageHeader } from '@/layouts';
import { actions, useStore } from '@/data/store';
import { DEMO_TODAY, addDays, fmtDate, fmtDay } from '@/data/demoDate';
import type { ApplicationStatus, EnrollmentRequest } from '@/types';
import { daysText, levelName, sectionName, timeRange, useLookups } from '@/components/dashboard';

const status = { new: ['جديد', 'info'], exam_scheduled: ['اختبار محدد', 'warning'], accepted: ['مقبول', 'success'], rejected: ['مرفوض', 'neutral'] } as const;
const tabs: ['' | ApplicationStatus, string][] = [['new', 'جديدة'], ['exam_scheduled', 'بانتظار الاختبار'], ['accepted', 'مقبولة'], ['rejected', 'مرفوضة'], ['', 'الكل']];

type Dialog = { kind: 'schedule' | 'accept' | 'reject'; app: EnrollmentRequest };

export default function Applications() {
  const applications = useStore((s) => s.applications);
  const capacity = useStore((s) => s.settings.capacity);
  const { halaqat, teacherName, seats } = useLookups();
  const [tab, setTab] = useState<'' | ApplicationStatus>('new');
  const [selected, setSelected] = useState('');
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [date, setDate] = useState('');
  const [halaqa, setHalaqa] = useState('');

  const list = applications.filter((a) => !tab || a.status === tab).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  const current = list.find((a) => a.id === selected) ?? list[0];
  const open = (kind: Dialog['kind'], app: EnrollmentRequest) => {
    setDate(app.examDate ?? addDays(DEMO_TODAY, 2));
    setHalaqa(options(app)[0]?.id ?? '');
    setDialog({ kind, app });
  };
  const options = (a: EnrollmentRequest) => halaqat.filter((h) => h.section === a.section && h.type === 'group' && seats(h.id) < capacity);
  const done = (message: string) => { toast(message); setSelected(''); };

  return (
    <>
      <PageHeader title="طلبات التسجيل" summary="راجع الطلب، حدّد اختبار المستوى، ثم أسنِد الطالب إلى حلقة." />
      <div role="group" aria-label="حالة الطلب" className="mb-4 flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map(([v, l]) => (
          <button key={v} type="button" aria-pressed={tab === v} onClick={() => { setTab(v); setSelected(''); }} className={`-mb-px whitespace-nowrap border-b-2 px-3 pb-2.5 text-body-sm font-semibold ${tab === v ? 'border-gold-500 text-primary-800' : 'border-transparent text-ink-muted'}`}>
            {l} <span className="tnum text-caption">({num(applications.filter((a) => !v || a.status === v).length)})</span>
          </button>
        ))}
      </div>

      {!current ? (
        <div className="card"><EmptyState icon={Inbox} title="لا طلبات هنا" description="عند ورود طلب جديد يظهر في هذه القائمة." /></div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,22rem)_1fr]">
          <ul className="card divide-y divide-line overflow-hidden">
            {list.map((a) => (
              <li key={a.id}>
                <button type="button" aria-current={a.id === current.id} onClick={() => setSelected(a.id)} className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-right transition-colors ${a.id === current.id ? 'bg-primary-50' : 'hover:bg-primary-50/50'}`}>
                  <span className="min-w-0"><span className="block truncate text-body-sm font-semibold">{a.studentName}</span><span className="block text-caption text-ink-muted">{num(a.age)} سنوات · {sectionName[a.section]} · {fmtDay(a.submittedAt)}</span></span>
                  <StatusBadge kind="custom" tone={status[a.status][1]}>{status[a.status][0]}</StatusBadge>
                </button>
              </li>
            ))}
          </ul>

          <article key={current.id} className="card animate-fade-in p-5" aria-label={`طلب ${current.studentName}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-h3">{current.studentName}</h2>
              <StatusBadge kind="custom" tone={status[current.status][1]}>{status[current.status][0]}</StatusBadge>
            </div>
            <dl className="mt-4 grid gap-4 text-body-sm sm:grid-cols-2">
              {[
                ['العمر', `${num(current.age)} سنوات`], ['القسم', sectionName[current.section]],
                ['ولي الأمر', current.parentName], ['الجوال', current.parentPhone],
                ['الحفظ الحالي', current.currentHifz], ['الموعد المفضل', current.preferredSchedule],
                ['تاريخ الطلب', fmtDate(current.submittedAt)], ['اختبار المستوى', current.examDate ? fmtDate(current.examDate) : 'لم يُحدد'],
              ].map(([k, v]) => <div key={k}><dt className="text-caption text-ink-muted">{k}</dt><dd className="font-medium">{v}</dd></div>)}
            </dl>
            {(current.status === 'new' || current.status === 'exam_scheduled') && (
              <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                {current.status === 'new'
                  ? <button type="button" className="btn-primary" onClick={() => open('schedule', current)}>تحديد موعد الاختبار</button>
                  : <><button type="button" className="btn-primary" onClick={() => open('accept', current)}>قبول وإسناد إلى حلقة</button><button type="button" className="btn-ghost" onClick={() => open('schedule', current)}>تغيير الموعد</button></>}
                <button type="button" className="btn-quiet !text-danger" onClick={() => open('reject', current)}>رفض الطلب</button>
              </div>
            )}
          </article>
        </div>
      )}

      {dialog?.kind === 'schedule' && (
        <Modal title="موعد اختبار المستوى" description={dialog.app.studentName} onClose={() => setDialog(null)} submitLabel="تأكيد الموعد"
          onSubmit={() => { actions.scheduleLevelTest(dialog.app.id, date); done('حُدد الموعد (لم تُرسل رسالة لولي الأمر)'); }}>
          <TextInput label="التاريخ" type="date" required min={DEMO_TODAY} value={date} onChange={(e) => setDate(e.target.value)} />
        </Modal>
      )}
      {dialog?.kind === 'accept' && (
        <Modal title="قبول الطالب" description={`${dialog.app.studentName} · الأوقات المفضلة: ${dialog.app.preferredSchedule}`} onClose={() => setDialog(null)} submitLabel="قبول وإضافة" submitDisabled={!halaqa}
          onSubmit={() => { actions.acceptApplication(dialog.app.id, halaqa); done('أُضيف الطالب إلى قائمة الطلاب (تغيير تجريبي)'); }}>
          {options(dialog.app).length ? (
            <SelectInput label="الحلقة" value={halaqa} onChange={(e) => setHalaqa(e.target.value)} hint="حلقات القسم الجماعية التي بها مقاعد شاغرة. المستوى يتبع الحلقة.">
              {options(dialog.app).map((h) => <option key={h.id} value={h.id}>{h.title} — {levelName(h.levelId)} — {daysText(h.days)} {timeRange(h)} — {teacherName(h.teacherId)}</option>)}
            </SelectInput>
          ) : <p className="text-body-sm text-ink-muted">لا توجد حلقة بها مقاعد. أنشئ حلقة أو ارفع السعة من الإعدادات.</p>}
        </Modal>
      )}
      {dialog?.kind === 'reject' && (
        <Modal title="رفض الطلب؟" description={`سيُنقل طلب ${dialog.app.studentName} إلى المرفوضة.`} tone="danger" submitLabel="رفض الطلب" onClose={() => setDialog(null)}
          onSubmit={() => { actions.rejectApplication(dialog.app.id); done('رُفض الطلب (تغيير تجريبي)'); }} />
      )}
    </>
  );
}
