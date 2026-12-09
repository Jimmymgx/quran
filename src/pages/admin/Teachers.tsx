import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { Modal, SelectInput, StatusBadge, TextInput, num, pct, toast } from '@/design-system';
import { PageHeader } from '@/layouts';
import { actions } from '@/data/store';
import { average, graded, teacherLoad } from '@/data/selectors';
import type { Section, Teacher } from '@/types';
import { daysText, levelName, sectionName, timeRange, useLookups } from '@/components/dashboard';

const initial = (name: string) => name.replace(/^(الشيخ|الأستاذة|الأستاذ)\s*/, '')[0];
const blank = { name: '', email: '', section: 'boys' as Section, specialty: '' };

export default function Teachers() {
  const { teachers, halaqat, students, seats } = useLookups();
  const [params, setParams] = useSearchParams();
  const inviting = params.has('invite');
  const [form, setForm] = useState(blank);
  const [open, setOpen] = useState<Teacher | null>(null);
  const [section, setSection] = useState<'' | Section>('');
  const shown = teachers.filter((t) => !section || t.section === section);
  const closeInvite = () => { setForm(blank); setParams({}, { replace: true }); };

  return (
    <>
      <PageHeader title="المعلمون" summary="الأعباء الحالية محسوبة من الحلقات والطلاب · بيانات تجريبية"
        actions={<button type="button" className="btn-primary" onClick={() => setParams({ invite: '1' })}><UserPlus size={16} aria-hidden />دعوة معلم</button>} />

      <div role="group" aria-label="القسم" className="mb-4 inline-flex gap-1 rounded-lg bg-primary-100 p-1">
        {([['', 'الكل'], ['boys', 'بنين'], ['girls', 'بنات']] as const).map(([v, l]) => (
          <button key={v} type="button" aria-pressed={section === v} onClick={() => setSection(v)} className={`rounded-md px-4 py-1.5 text-body-sm font-semibold ${section === v ? 'bg-surface text-primary-800 shadow-raised' : 'text-primary-700'}`}>{l}</button>
        ))}
      </div>

      <ul className="card divide-y divide-line">
        {shown.map((t) => {
          const load = teacherLoad(t.id, halaqat, students);
          const grade = average(graded(load.students).map((s) => s.avgGrade));
          const taught = [...new Set(load.halaqat.map((h) => levelName(h.levelId)))];
          return (
            <li key={t.id} className="grid gap-3 px-4 py-4 sm:grid-cols-[1fr_auto] lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto_auto] lg:items-center lg:gap-6">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg font-bold text-white" style={{ background: t.avatarColor }} aria-hidden>{initial(t.name)}</span>
                <div className="min-w-0">
                  <p className="text-body-sm font-bold text-primary-800">{t.name}</p>
                  <p className="text-caption text-ink-muted">{t.specialty} · {sectionName[t.section]}</p>
                </div>
              </div>
              <p className="text-caption text-ink-muted">{t.status === 'invited' ? <StatusBadge kind="custom" tone="warning">دعوة لم تُقبل بعد</StatusBadge> : taught.length ? `المستويات: ${taught.join('، ')}` : 'لا حلقات مسندة'}</p>
              <dl className="flex gap-6 text-center">
                {[['الطلاب', num(load.students.length)], ['الحلقات', num(load.halaqat.length)], ['متوسط الدرجة', grade ? pct(grade) : '—']].map(([k, v]) => (
                  <div key={k}><dd className="tnum text-lg font-bold text-ink">{v}</dd><dt className="text-[11px] text-ink-muted">{k}</dt></div>
                ))}
              </dl>
              <button type="button" className="btn-ghost btn-sm justify-self-start lg:justify-self-end" onClick={() => setOpen(t)}>الجدول والتفاصيل</button>
            </li>
          );
        })}
      </ul>

      {open && (() => {
        const load = teacherLoad(open.id, halaqat, students);
        return (
          <Modal title={open.name} description={`${open.specialty} · قسم ال${sectionName[open.section]}`} onClose={() => setOpen(null)}>
            {open.email && <p className="text-body-sm text-ink-muted" dir="ltr">{open.email}</p>}
            {load.halaqat.length ? (
              <ul className="divide-y divide-line rounded-lg border border-line">
                {load.halaqat.map((h) => <li key={h.id} className="px-3 py-2.5"><p className="text-body-sm font-semibold">{h.title}</p><p className="text-caption text-ink-muted">{daysText(h.days)} · {timeRange(h)} · {num(seats(h.id))} طلاب</p></li>)}
              </ul>
            ) : <p className="text-body-sm text-ink-muted">لا حلقات مسندة بعد. أسنِد حلقة من جدول الحلقات.</p>}
            {load.students.length > 0 && <Link to={`/admin/students?teacher=${open.id}`} className="link text-body-sm">عرض طلاب المعلم ({num(load.students.length)})</Link>}
          </Modal>
        );
      })()}

      {inviting && (
        <Modal title="دعوة معلم" description="حسابات المعلمين تُنشأ بدعوة من الإدارة. لن يُرسل أي بريد في النسخة التجريبية." onClose={closeInvite} submitLabel="إعداد الدعوة"
          onSubmit={() => { actions.inviteTeacher({ ...form, name: form.name.trim() }); toast('أُضيف المعلم بحالة «دعوة معلّقة» (لم يُرسل بريد)'); }}>
          <TextInput label="الاسم" required pattern=".*\S+\s+\S+.*" title="الاسم الثنائي على الأقل" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextInput label="البريد الإلكتروني" type="email" required dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <SelectInput label="القسم" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value as Section })}><option value="boys">بنين</option><option value="girls">بنات</option></SelectInput>
          <TextInput label="التخصص" required value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} />
        </Modal>
      )}
    </>
  );
}
