import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, BookOpen, BookX, CheckCheck, Eye, EyeOff, Hand, Mic, MicOff, PhoneOff, Save, Video, VideoOff, VolumeX } from 'lucide-react';
import { EmptyState, Modal, StatusBadge, num, toast } from '@/design-system';
import { PageHeader } from '@/layouts';
import { MushafPanel } from '@/components/classroom/MushafPanel';
import { PassageFields } from '@/components/classroom/PassageFields';
import { Stage, type Tile } from '@/components/classroom/Stage';
import { useRoom } from '@/components/classroom/useRoom';
import { attendanceLabel, timeRange } from '@/components/dashboard';
import { DEMO_TODAY, dayIndex, fmtDay, weekDays } from '@/data/demoDate';
import { isValidRange } from '@/data/quranMeta';
import { actions } from '@/data/store';
import type { AttendanceStatus, Halaqa, Passage } from '@/types';
import { currentSession, upcomingSessions, useMine } from './mine';
import { GradeDrawer } from './GradeDrawer';

const marksList: AttendanceStatus[] = ['present', 'late', 'excused', 'absent'];

export default function Live() {
  const { halaqat, cancelled } = useMine();
  const next = currentSession(upcomingSessions(halaqat, cancelled));

  if (next?.status !== 'live') {
    return (
      <>
        <PageHeader title="الحلقة المباشرة" summary="غرفة الصف (واجهة تجريبية)." />
        <div className="card">
          <EmptyState icon={Video} title="لا حلقة جارية الآن"
            description={next ? `القادمة: ${next.halaqa.title}، ${next.date === DEMO_TODAY ? 'اليوم' : `${weekDays[dayIndex(next.date)]} ${fmtDay(next.date)}`} · ${timeRange(next.halaqa)}` : 'لا جلسات خلال الأيام القادمة.'}
            action={<Link to="/teacher/recitation" className="btn-primary">سجل التسميع</Link>} />
        </div>
      </>
    );
  }
  return <Classroom halaqa={next.halaqa} />;
}

function Classroom({ halaqa }: { halaqa: Halaqa }) {
  const { room, roster, saved, present, done, waiting, current, passage, teacher } = useRoom(halaqa);
  const [tab, setTab] = useState<'queue' | 'attendance'>('queue');
  const [grading, setGrading] = useState('');
  const [picking, setPicking] = useState<Passage | null>(null);
  const [ending, setEnding] = useState(false);
  const [draft, setDraft] = useState(saved);
  const closeDrawer = useCallback(() => setGrading(''), []);

  const marked = roster.filter((s) => draft[s.id]).length;
  const dirty = roster.some((s) => draft[s.id] !== saved[s.id]);
  const attendanceSaved = roster.length > 0 && roster.every((s) => saved[s.id]);
  const reciter = roster.find((s) => s.id === grading);

  const start = (id: string) => {
    setGrading('');
    setPicking(null);
    actions.updateRoom({ currentId: id, passage: null, marks: [], hideText: false, hands: room.hands.filter((h) => h !== id) });
  };
  const move = (id: string, step: -1 | 1) => {
    const ids = roster.map((s) => s.id);
    const queue = waiting.map((s) => s.id);
    const swap = queue[queue.indexOf(id) + step];
    const a = ids.indexOf(id), b = ids.indexOf(swap);
    [ids[a], ids[b]] = [ids[b], ids[a]];
    // pin the reciter, so reordering the queue never changes who is reciting
    actions.updateRoom({ order: ids, currentId: current?.id ?? '' });
  };

  const control = (on: boolean, label: string, Icon: typeof Mic, onClick: () => void) => (
    <button type="button" aria-pressed={on} onClick={onClick} className={`btn btn-sm border ${on ? 'border-primary-800 bg-primary-800 text-white' : 'border-line-strong bg-surface text-ink hover:border-primary-700'}`}>
      <Icon size={16} aria-hidden /><span className="max-sm:sr-only">{label}</span>
    </button>
  );

  if (room.ended) {
    const totals = roster.flatMap((s) => (done.has(s.id) ? [done.get(s.id)!] : []));
    return (
      <>
        <PageHeader title="انتهت الحلقة" summary={halaqa.title} />
        <div className="card mx-auto max-w-2xl p-5">
          <dl className="grid grid-cols-3 gap-3 text-center">
            {[
              ['الحضور المسجل', attendanceSaved ? `${num(roster.filter((s) => present(s.id)).length)} من ${num(roster.length)}` : 'لم يُسجّل'],
              ['سُمّع اليوم', num(totals.length)],
              ['متوسط الدرجات', totals.length ? num(Math.round(totals.reduce((a, b) => a + b, 0) / totals.length)) : '—'],
            ].map(([label, value]) => <div key={label}><dt className="text-caption text-ink-muted">{label}</dt><dd className="tnum text-xl font-bold text-primary-800">{value}</dd></div>)}
          </dl>
          <div className="mt-5 flex flex-wrap justify-center gap-2 border-t border-line pt-4">
            {!attendanceSaved && <Link to={`/teacher/attendance?halaqa=${halaqa.id}`} className="btn-primary">سجل الحضور</Link>}
            <Link to="/teacher" className="btn-ghost">العودة إلى الرئيسية</Link>
            <button type="button" className="btn-quiet" onClick={() => actions.updateRoom({ ended: false })}>إعادة فتح الغرفة (للعرض)</button>
          </div>
        </div>
      </>
    );
  }

  const tiles: Tile[] = roster.filter((s) => present(s.id)).map((s) => ({
    id: s.id, name: s.name.split(' ').slice(0, s.name.startsWith('عبد ') ? 2 : 1).join(' '),
    muted: room.mutedAll && s.id !== current?.id, hand: room.hands.includes(s.id), speaking: s.id === current?.id,
    caption: s.id === current?.id ? 'يسمّع الآن' : undefined,
  }));

  return (
    <>
      <PageHeader title={halaqa.title} summary={`${timeRange(halaqa)} · ${num(tiles.length)} من ${num(roster.length)} في الغرفة`}
        actions={<><StatusBadge kind="custom" tone="accent">مباشرة الآن</StatusBadge><StatusBadge kind="custom" tone="neutral">غرفة تجريبية</StatusBadge></>} />

      <div role="toolbar" aria-label="أدوات المعلم" className="mb-4 flex flex-wrap gap-2">
        {control(!room.teacherMuted, room.teacherMuted ? 'الميكروفون مغلق' : 'الميكروفون يعمل', room.teacherMuted ? MicOff : Mic, () => actions.updateRoom({ teacherMuted: !room.teacherMuted }))}
        {control(!room.teacherCameraOff, room.teacherCameraOff ? 'الكاميرا مغلقة' : 'الكاميرا تعمل', room.teacherCameraOff ? VideoOff : Video, () => actions.updateRoom({ teacherCameraOff: !room.teacherCameraOff }))}
        {control(room.sharing, room.sharing ? 'المصحف مشارَك' : 'مشاركة المصحف', room.sharing ? BookOpen : BookX, () => actions.updateRoom({ sharing: !room.sharing }))}
        {control(room.hideText, room.hideText ? 'النص مخفي عن الطلاب' : 'إخفاء النص عن الطلاب', room.hideText ? EyeOff : Eye, () => actions.updateRoom({ hideText: !room.hideText }))}
        {control(room.mutedAll, room.mutedAll ? 'الطلاب مكتومون' : 'كتم الطلاب', VolumeX, () => actions.updateRoom({ mutedAll: !room.mutedAll }))}
        <button type="button" className="btn-danger btn-sm ms-auto" onClick={() => setEnding(true)}><PhoneOff size={16} aria-hidden />إنهاء الحلقة</button>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_21rem]">
        <div className="min-w-0 space-y-4">
          <Stage compact main={{ id: teacher.id, name: 'أنت', caption: 'المعلم', muted: room.teacherMuted, cameraOff: room.teacherCameraOff }} others={tiles} />
          <MushafPanel passage={passage} marks={room.marks}
            onMark={current ? (n) => actions.updateRoom({ marks: room.marks.includes(n) ? room.marks.filter((x) => x !== n) : [...room.marks, n] }) : undefined}
            toolbar={<button type="button" className="btn-quiet btn-sm" aria-expanded={!!picking} onClick={() => setPicking(picking ? null : passage)}>تغيير المقطع</button>} />
          {picking && (
            <form className="card p-4" aria-label="تغيير المقطع المشترك" onSubmit={(e) => { e.preventDefault(); actions.updateRoom({ passage: picking, marks: [] }); setPicking(null); }}>
              <PassageFields value={picking} onChange={setPicking} />
              <button type="submit" className="btn-primary btn-sm mt-3" disabled={!isValidRange(picking.surah, picking.fromAyah, picking.toAyah)}>عرض في المصحف</button>
            </form>
          )}
        </div>

        <section className="card min-w-0" aria-label="إدارة الحلقة">
          <div role="group" aria-label="القائمة" className="flex gap-1 border-b border-line p-2">
            {([['queue', `دور التسميع (${num(waiting.length)})`], ['attendance', 'الحضور']] as const).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={`flex-1 rounded-lg px-3 py-1.5 text-body-sm font-semibold ${tab === id ? 'bg-primary-100 text-primary-800' : 'text-ink-muted hover:bg-primary-50'}`}>{label}</button>
            ))}
          </div>

          {/* both stay mounted so an unsaved attendance draft survives switching */}
          <ul className={`divide-y divide-line ${tab === 'queue' ? '' : 'hidden'}`} aria-label="دور التسميع">
            {roster.filter((s) => present(s.id)).map((s) => {
              const on = s.id === current?.id;
              const place = waiting.findIndex((w) => w.id === s.id);
              return (
                <li key={s.id} className={`px-3 py-2.5 ${on ? 'bg-gold-100/60' : ''}`}>
                  <div className="flex items-center gap-2">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body-sm font-semibold">{s.name}</span>
                      <span className="block text-caption text-ink-muted">{done.has(s.id) ? `سُمّع · ${num(done.get(s.id)!)}` : on ? 'يسمّع الآن' : 'ينتظر'}</span>
                    </span>
                    {room.hands.includes(s.id) && (
                      <button type="button" className="btn-quiet !p-1.5 text-gold-700" onClick={() => actions.updateRoom({ hands: room.hands.filter((h) => h !== s.id) })} aria-label={`خفض يد ${s.name}`}><Hand size={16} aria-hidden /></button>
                    )}
                    {place >= 0 && !on && (
                      <span className="flex">
                        <button type="button" className="btn-quiet !p-1.5" disabled={place === 0 || waiting[place - 1].id === current?.id} onClick={() => move(s.id, -1)} aria-label={`تقديم ${s.name}`}><ArrowUp size={14} aria-hidden /></button>
                        <button type="button" className="btn-quiet !p-1.5" disabled={place === waiting.length - 1} onClick={() => move(s.id, 1)} aria-label={`تأخير ${s.name}`}><ArrowDown size={14} aria-hidden /></button>
                      </span>
                    )}
                    {on ? <button type="button" className="btn-primary btn-sm" onClick={() => setGrading(s.id)}>قيّم</button>
                      : <button type="button" className="btn-ghost btn-sm" onClick={() => start(s.id)}>{done.has(s.id) ? 'إعادة' : 'ابدأ'}</button>}
                  </div>
                </li>
              );
            })}
          </ul>

          <form className={tab === 'attendance' ? '' : 'hidden'} aria-label="حضور الحلقة" onSubmit={(e) => {
            e.preventDefault();
            actions.saveAttendance(halaqa.id, DEMO_TODAY, Object.fromEntries(roster.map((s) => [s.id, draft[s.id]])));
            toast('حُفظ الحضور (تغيير تجريبي)');
          }}>
            <div className="flex justify-end border-b border-line px-3 py-2">
              <button type="button" className="btn-ghost btn-sm" onClick={() => setDraft(Object.fromEntries(roster.map((s) => [s.id, 'present' as const])))}><CheckCheck size={14} aria-hidden />الكل حاضر</button>
            </div>
            <ul className="divide-y divide-line">
              {roster.map((s) => (
                <li key={s.id}>
                  <fieldset className="px-3 py-2">
                    <legend className="sr-only">{s.name}</legend>
                    <span className="block text-body-sm font-semibold" aria-hidden>{s.name}</span>
                    <span className="mt-1.5 grid grid-cols-4 gap-1">
                      {marksList.map((m) => (
                        <label key={m} className="cursor-pointer">
                          <input type="radio" name={`live-${s.id}`} checked={draft[s.id] === m} onChange={() => setDraft({ ...draft, [s.id]: m })} className="peer sr-only" />
                          <span className="block rounded-md border border-line-strong py-1 text-center text-caption font-semibold text-ink-muted peer-checked:border-primary-800 peer-checked:bg-primary-800 peer-checked:text-white peer-focus-visible:shadow-ring">{attendanceLabel[m]}</span>
                        </label>
                      ))}
                    </span>
                  </fieldset>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between gap-2 border-t border-line bg-warm px-3 py-2.5">
              <p className="text-caption text-ink-muted" role="status">{dirty ? `حُدد ${num(marked)} من ${num(roster.length)}` : attendanceSaved ? 'الحضور محفوظ' : 'لم يُسجّل بعد'}</p>
              <button type="submit" className="btn-primary btn-sm" disabled={marked < roster.length || !dirty}><Save size={14} aria-hidden />حفظ الحضور</button>
            </div>
          </form>
        </section>
      </div>

      {reciter && (
        <GradeDrawer key={reciter.id} student={reciter} passage={passage} marks={room.marks} onClose={closeDrawer}
          onSaved={() => start(waiting.find((s) => s.id !== reciter.id)?.id ?? '')} />
      )}
      {ending && (
        <Modal title="إنهاء الحلقة؟" tone="danger" submitLabel="إنهاء" onClose={() => setEnding(false)} onSubmit={() => { setGrading(''); actions.updateRoom({ ended: true, hands: [] }); }}
          description={[waiting.length ? `ما زال ${num(waiting.length)} بانتظار التسميع.` : '', attendanceSaved && !dirty ? '' : 'الحضور لم يُحفظ بعد.'].filter(Boolean).join(' ') || 'أُنجز الحضور والتسميع.'} />
      )}
    </>
  );
}
