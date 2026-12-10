import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, CalendarPlus, ChevronLeft, ChevronRight } from 'lucide-react';
import { Modal, SelectInput, StatusBadge, TextInput, num, time12, toast } from '@/design-system';
import { PageHeader } from '@/layouts';
import { levels } from '@/data/mockData';
import { actions, useStore } from '@/data/store';
import { DEMO_TODAY, addDays, dayIndex, fmtDate, fmtDay, weekDays, weekStart } from '@/data/demoDate';
import { overlaps, sessionsOn, type Session } from '@/data/selectors';
import type { Halaqa, Section } from '@/types';
import { Seats, daysText, levelName, sectionName, timeRange, useLookups } from '@/components/dashboard';

type Draft = Omit<Halaqa, 'id'>;
const blank: Draft = { title: '', teacherId: 't1', levelId: 'prep', section: 'boys', type: 'group', days: [], startTime: '16:00', endTime: '17:00' };

function HalaqaForm({ id, onClose }: { id?: string; onClose: () => void }) {
  const { halaqat, teachers } = useLookups();
  const existing = halaqat.find((h) => h.id === id);
  const [f, setF] = useState<Draft>(() => existing ?? blank);
  const set = (p: Partial<Draft>) => setF((x) => ({ ...x, ...p }));
  const eligible = teachers.filter((t) => t.section === f.section);
  const clash = halaqat.find((h) => h.id !== id && h.teacherId === f.teacherId && overlaps(h, f));
  const badTime = f.endTime <= f.startTime;
  const problem = badTime ? 'وقت النهاية يجب أن يكون بعد البداية.' : clash ? `تعارض: المعلم لديه «${clash.title}» (${daysText(clash.days)} · ${timeRange(clash)}).` : '';

  return (
    <Modal title={existing ? 'تعديل الحلقة' : 'حلقة جديدة'} onClose={onClose} submitLabel={existing ? 'حفظ التعديل' : 'إنشاء الحلقة'}
      submitDisabled={!!problem || !f.days.length || !f.title.trim()}
      onSubmit={() => { actions.saveHalaqa({ ...f, title: f.title.trim() }, id); toast(existing ? 'حُفظ التعديل (تغيير تجريبي)' : 'أُنشئت الحلقة (تغيير تجريبي)'); }}>
      <TextInput label="اسم الحلقة" required value={f.title} onChange={(e) => set({ title: e.target.value })} />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectInput label="القسم" value={f.section} disabled={!!existing} onChange={(e) => { const section = e.target.value as Section; set({ section, teacherId: teachers.find((t) => t.section === section)!.id }); }}>
          <option value="boys">بنين</option><option value="girls">بنات</option>
        </SelectInput>
        <SelectInput label="المعلم" value={f.teacherId} onChange={(e) => set({ teacherId: e.target.value })}>{eligible.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</SelectInput>
        <SelectInput label="المستوى" value={f.levelId} onChange={(e) => set({ levelId: e.target.value })}>{levels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</SelectInput>
        <SelectInput label="النوع" value={f.type} onChange={(e) => set({ type: e.target.value as Halaqa['type'] })}><option value="group">جماعية</option><option value="individual">فردية</option></SelectInput>
      </div>
      <fieldset>
        <legend className="label">أيام الأسبوع</legend>
        <div className="flex flex-wrap gap-2">
          {weekDays.map((d, i) => {
            const on = f.days.includes(i);
            return <button key={d} type="button" aria-pressed={on} onClick={() => set({ days: on ? f.days.filter((x) => x !== i) : [...f.days, i].sort() })} className={`rounded-lg border px-3 py-1.5 text-body-sm font-medium ${on ? 'border-primary-800 bg-primary-800 text-white' : 'border-line-strong text-ink-muted'}`}>{d}</button>;
          })}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-4">
        <TextInput label="من" type="time" required value={f.startTime} onChange={(e) => set({ startTime: e.target.value })} />
        <TextInput label="إلى" type="time" required value={f.endTime} onChange={(e) => set({ endTime: e.target.value })} />
      </div>
      {problem && <p role="alert" className="flex gap-2 rounded-lg bg-warning-soft p-3 text-body-sm text-ink"><AlertTriangle size={16} className="mt-1 shrink-0 text-warning" aria-hidden />{problem}</p>}
    </Modal>
  );
}

export default function Schedule() {
  const { halaqat, teachers, teacherName, seats } = useLookups();
  const cancelled = useStore((s) => s.cancelled);
  const capacity = useStore((s) => s.settings.capacity);
  const [params, setParams] = useSearchParams();
  const [week, setWeek] = useState(weekStart(DEMO_TODAY));
  const [teacher, setTeacher] = useState('');
  const [open, setOpen] = useState<Session | null>(null);
  const [editing, setEditing] = useState<string | undefined>();
  const [form, setForm] = useState(false);
  const creating = params.has('new');
  const shown = halaqat.filter((h) => !teacher || h.teacherId === teacher);
  const thisWeek = week === weekStart(DEMO_TODAY);
  const days = weekDays.map((name, i) => ({ name, date: addDays(week, i) }));
  const closeForm = () => { setForm(false); setEditing(undefined); setParams({}, { replace: true }); };

  return (
    <>
      <PageHeader title="جدول الحلقات" summary={`من ${fmtDay(week)} إلى ${fmtDate(addDays(week, 5))}`}
        actions={<button type="button" className="btn-primary" onClick={() => setForm(true)}><CalendarPlus size={16} aria-hidden />حلقة جديدة</button>} />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <button type="button" className="btn-ghost !p-2" aria-label="الأسبوع السابق" onClick={() => setWeek(addDays(week, -7))}><ChevronRight size={18} aria-hidden /></button>
          <button type="button" className="btn-ghost" disabled={thisWeek} onClick={() => setWeek(weekStart(DEMO_TODAY))}>هذا الأسبوع</button>
          <button type="button" className="btn-ghost !p-2" aria-label="الأسبوع التالي" onClick={() => setWeek(addDays(week, 7))}><ChevronLeft size={18} aria-hidden /></button>
        </div>
        <select aria-label="المعلم" className="input !w-auto !py-2" value={teacher} onChange={(e) => setTeacher(e.target.value)}>
          <option value="">كل المعلمين</option>
          {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {days.map(({ name, date }) => {
          const list = sessionsOn(shown, cancelled, date);
          const today = date === DEMO_TODAY;
          return (
            <section key={date} aria-label={`${name} ${fmtDay(date)}`} className={`rounded-xl border bg-warm ${today ? 'border-gold-500' : 'border-line'}`}>
              <h2 className={`flex items-baseline justify-between rounded-t-xl border-b border-line px-3 py-2 text-body-sm font-bold ${today ? 'bg-gold-100' : ''}`}>
                {name}<span className="text-caption font-normal text-ink-muted">{today ? 'اليوم' : fmtDay(date)}</span>
              </h2>
              <ul className="space-y-2 p-2">
                {list.map((s) => (
                  <li key={s.halaqa.id}>
                    <button type="button" onClick={() => setOpen(s)} className={`w-full rounded-lg border bg-surface p-2.5 text-right transition-colors hover:border-primary-700 ${s.status === 'live' ? 'border-gold-500' : 'border-line'} ${s.status === 'cancelled' ? 'opacity-60' : ''}`}>
                      <span className="tnum block text-caption font-semibold text-gold-700">{time12(s.halaqa.startTime)}</span>
                      <span className={`block text-body-sm font-semibold ${s.status === 'cancelled' ? 'line-through' : ''}`}>{s.halaqa.title}</span>
                      <span className="block text-caption text-ink-muted">{teacherName(s.halaqa.teacherId)}</span>
                      {(s.status === 'live' || s.status === 'cancelled') && <span className="mt-1 block"><StatusBadge kind="halaqa" status={s.status} /></span>}
                    </button>
                  </li>
                ))}
                {!list.length && <li className="px-2 py-4 text-center text-caption text-ink-faint">لا حلقات</li>}
              </ul>
            </section>
          );
        })}
      </div>

      {open && !form && (
        <Modal title={open.halaqa.title} description={`${weekDays[dayIndex(open.date)]} ${fmtDay(open.date)} · ${timeRange(open.halaqa)}`} onClose={() => setOpen(null)}>
          <dl className="space-y-2 text-body-sm">
            {[
              ['المعلم', teacherName(open.halaqa.teacherId)],
              ['المستوى', levelName(open.halaqa.levelId)],
              ['القسم', sectionName[open.halaqa.section]],
              ['الأيام', daysText(open.halaqa.days)],
            ].map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-ink-muted">{k}</dt><dd>{v}</dd></div>)}
            <div className="flex justify-between gap-3"><dt className="text-ink-muted">المقاعد</dt><dd>{open.halaqa.type === 'individual' ? 'فردية' : <Seats used={seats(open.halaqa.id)} capacity={capacity} />}</dd></div>
          </dl>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-ghost btn-sm" onClick={() => { setEditing(open.halaqa.id); setForm(true); setOpen(null); }}>تعديل الحلقة</button>
            {open.status !== 'completed' && (
              <button type="button" className="btn-quiet btn-sm" onClick={() => { actions.toggleSession(open.halaqa.id, open.date); toast(open.status === 'cancelled' ? 'أُعيدت الجلسة (تغيير تجريبي)' : 'أُلغيت هذه الجلسة فقط (تغيير تجريبي)'); setOpen(null); }}>
                {open.status === 'cancelled' ? 'إعادة هذه الجلسة' : 'إلغاء هذه الجلسة'}
              </button>
            )}
          </div>
          <p className="text-caption text-ink-faint">{num(seats(open.halaqa.id))} طلاب مسجلون في الحلقة.</p>
        </Modal>
      )}

      {(form || creating) && <HalaqaForm id={editing} onClose={closeForm} />}
    </>
  );
}
