import { useState } from 'react';
import type { AttendanceStatus } from '@/types';
import { CalendarCheck, Lightbulb, MessageCircle, ShieldCheck } from 'lucide-react';
import { LinearSkillBar, StatusBadge, num } from '@/design-system';

const children = [
  { id: 'a', name: 'أحمد', note: 'أداء متميز مع الحاجة لمراجعة أحكام الغنة. يُنصح بتخصيص خمس دقائق يوميًا لمراجعة المقطع بصوت مسموع.', skills: [90, 84, 84], week: ['present', 'present', 'present', 'present', 'absent', 'present'] as AttendanceStatus[], days: ['س', 'ن', 'ر', 'س', 'ن', 'ر'], attendance: 92, level: 'التأسيسي', thread: [['parent', 'هل يمكن إعادة مراجعة المدود هذا الأسبوع؟'], ['teacher', 'بإذن الله، سنراجعها في حلقة الاثنين.']] },
  { id: 'b', name: 'سارة', note: 'ثبات جيد في المراجعة القريبة. نوصي بالتركيز على مخارج الحروف المتقاربة هذا الشهر.', skills: [83, 84, 84], week: ['present', 'present', 'present', 'present', 'present', 'present'] as AttendanceStatus[], days: ['ح', 'ث', 'ح', 'ث', 'ح', 'ث'], attendance: 94, level: 'التمهيدي', thread: [['teacher', 'قرأت سارة سورة التين قراءة ثابتة اليوم، بارك الله فيها.']] },
];

/** Deliberately a different composition from the student preview: child switcher + insight rows + message thread. */
export function ParentPreview() {
  const [i, setI] = useState(0);
  const c = children[i];
  return (
    <div className="space-y-3" aria-label="معاينة بوابة ولي الأمر (بيانات تجريبية)">
      <div role="tablist" aria-label="اختيار الابن" className="flex gap-2">
        {children.map((ch, idx) => (
          <button key={ch.id} role="tab" type="button" aria-selected={idx === i} onClick={() => setI(idx)}
            className={`rounded-full border px-4 py-1.5 text-body-sm font-semibold transition-colors ${idx === i ? 'border-primary-800 bg-primary-800 text-white' : 'border-line-strong bg-surface text-ink-muted hover:text-primary-800'}`}>{ch.name}</button>
        ))}
        <span className="mr-auto self-center text-caption text-ink-faint">المستوى: {c.level}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="card p-4" key={c.id + 'att'}>
          <p className="flex items-center gap-1.5 text-body-sm font-semibold"><CalendarCheck size={15} className="text-primary-700" aria-hidden />آخر ست حلقات</p>
          <div className="mt-3 flex gap-1.5" role="list">
            {c.week.map((s, d) => (
              <div key={d} role="listitem" className="flex-1 text-center">
                <div className={`mx-auto grid h-8 w-full max-w-9 place-items-center rounded-md text-caption font-bold ${s === 'present' ? 'bg-success-soft text-success' : s === 'late' ? 'bg-warning-soft text-warning' : s === 'excused' ? 'bg-gray-100 text-ink-muted' : 'bg-danger-soft text-danger'}`}>{s === 'present' ? '✓' : s === 'late' ? '!' : s === 'excused' ? '–' : '×'}</div>
                <span className="mt-1 block text-[11px] text-ink-faint">{c.days[d]}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-caption text-ink-muted">نسبة الحضور <b className="text-primary-800">{num(c.attendance)}٪</b></p>
        </div>
        <div className="card space-y-3 p-4" key={c.id + 'sk'}>
          <p className="text-body-sm font-semibold">المهارات</p>
          <LinearSkillBar label="الحفظ" value={c.skills[0]} />
          <LinearSkillBar label="التجويد" value={c.skills[1]} tone="accent" />
          <LinearSkillBar label="مخارج الحروف" value={c.skills[2]} tone="info" />
        </div>
      </div>

      <div className="card-warm p-4" key={c.id + 'note'}>
        <p className="flex items-center gap-1.5 text-caption font-semibold text-gold-700"><Lightbulb size={14} aria-hidden />توصية المعلم لكم</p>
        <p className="mt-1.5 text-body-sm">{c.note}</p>
      </div>

      <div className="card p-4">
        <p className="flex items-center gap-1.5 text-body-sm font-semibold"><MessageCircle size={15} className="text-primary-700" aria-hidden />رسائل آمنة <ShieldCheck size={14} className="text-success" aria-hidden /></p>
        <div className="mt-3 space-y-2 text-body-sm" key={c.id + 'msg'}>
          {c.thread.map(([from, text]) => <p key={text} className={from === 'parent' ? 'max-w-[85%] rounded-lg rounded-tr-sm bg-primary-100 px-3 py-2' : 'mr-auto max-w-[85%] rounded-lg rounded-tl-sm bg-canvas px-3 py-2 ring-1 ring-line'}>{text}</p>)}
        </div>
        <p className="mt-2 text-caption text-ink-faint">لا تُعرض أرقام الهواتف الشخصية في المراسلة.</p>
      </div>
      <p className="text-caption text-ink-faint"><StatusBadge kind="custom" tone="neutral">بيانات تجريبية</StatusBadge></p>
    </div>
  );
}
