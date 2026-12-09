import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Hand, LogOut, Mic, MicOff, Video, VideoOff } from 'lucide-react';
import { EmptyState, StatusBadge, num } from '@/design-system';
import { PageHeader } from '@/layouts';
import { MushafPanel } from '@/components/classroom/MushafPanel';
import { Stage, type Tile } from '@/components/classroom/Stage';
import { useRoom } from '@/components/classroom/useRoom';
import { timeRange } from '@/components/dashboard';
import { actions } from '@/data/store';
import { dayLabel, useMe } from './mine';

const first = (name: string) => name.split(' ').slice(0, name.startsWith('عبد ') ? 2 : 1).join(' ');

export default function Live() {
  const { student, halaqa, next } = useMe();
  const { room, roster, present, waiting, current, passage, teacher, live } = useRoom(halaqa);
  const [muted, setMuted] = useState(true);
  const [cameraOff, setCameraOff] = useState(false);

  if (!live || room.ended) {
    return (
      <>
        <PageHeader title="الحلقة المباشرة" summary={halaqa.title} />
        <div className="card">
          <EmptyState icon={Video} title={room.ended && live ? 'انتهت الحلقة' : 'لا حلقة جارية الآن'}
            description={room.ended && live ? 'بارك الله فيك. تجد تقييمك في «درجاتي».' : next ? `القادمة: ${dayLabel(next.date)} · ${timeRange(halaqa)}` : 'لا جلسات خلال الأيام القادمة.'}
            action={<Link to={room.ended && live ? '/student/grades' : '/student'} className="btn-primary">{room.ended && live ? 'درجاتي' : 'العودة إلى الرئيسية'}</Link>} />
        </div>
      </>
    );
  }

  const mine = current?.id === student.id;
  const place = waiting.filter((s) => s.id !== current?.id).findIndex((s) => s.id === student.id);
  const hand = room.hands.includes(student.id);
  const forcedMute = room.mutedAll && !mine;
  const micOff = forcedMute || muted;
  const turn = !present(student.id) ? 'سُجّلت غائبًا عن هذه الحلقة.'
    : mine ? 'دورك الآن، ابدأ التسميع.'
    : place === 0 ? 'استعد، دورك التالي.'
    : place > 0 ? `أمامك ${num(place)} قبل دورك.`
    : 'أتممت تسميعك اليوم.';

  const tiles: Tile[] = roster.filter((s) => present(s.id)).map((s) => ({
    id: s.id, name: s.id === student.id ? 'أنت' : first(s.name),
    muted: s.id === student.id ? micOff : room.mutedAll && s.id !== current?.id,
    cameraOff: s.id === student.id && cameraOff,
    hand: room.hands.includes(s.id), speaking: s.id === current?.id,
    caption: s.id === current?.id ? 'يسمّع الآن' : undefined,
  }));

  return (
    <>
      <PageHeader title={halaqa.title} summary={`مع ${teacher.name} · ${timeRange(halaqa)}`}
        actions={<><StatusBadge kind="custom" tone="accent">مباشرة الآن</StatusBadge><StatusBadge kind="custom" tone="neutral">غرفة تجريبية</StatusBadge></>} />

      <p role="status" className={`mb-4 rounded-xl border px-4 py-3 text-body-sm font-bold ${mine ? 'border-gold-500 bg-gold-100 text-gold-700' : 'border-line bg-surface text-primary-800'}`}>{turn}</p>

      <div role="toolbar" aria-label="أدواتك" className="mb-4 flex flex-wrap gap-2">
        <button type="button" className={`btn-sm ${micOff ? 'btn-ghost' : 'btn-primary'}`} aria-pressed={!micOff} disabled={forcedMute} onClick={() => setMuted(!muted)}>
          {micOff ? <MicOff size={16} aria-hidden /> : <Mic size={16} aria-hidden />}{forcedMute ? 'كتم المعلم الأصوات' : micOff ? 'الميكروفون مغلق' : 'الميكروفون يعمل'}
        </button>
        <button type="button" className={`btn-sm ${cameraOff ? 'btn-ghost' : 'btn-primary'}`} aria-pressed={!cameraOff} onClick={() => setCameraOff(!cameraOff)}>
          {cameraOff ? <VideoOff size={16} aria-hidden /> : <Video size={16} aria-hidden />}{cameraOff ? 'الكاميرا مغلقة' : 'الكاميرا تعمل'}
        </button>
        <button type="button" className={`btn-sm ${hand ? 'btn-primary' : 'btn-ghost'}`} aria-pressed={hand} onClick={() => actions.updateRoom({ hands: hand ? room.hands.filter((h) => h !== student.id) : [...room.hands, student.id] })}>
          <Hand size={16} aria-hidden />{hand ? 'خفض اليد' : 'رفع اليد'}
        </button>
        <Link to="/student" className="btn-quiet btn-sm ms-auto"><LogOut size={16} aria-hidden />مغادرة</Link>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Stage main={{ id: teacher.id, name: teacher.name, caption: 'المعلم', muted: room.teacherMuted, cameraOff: room.teacherCameraOff }} others={tiles} />
        {room.sharing
          ? <MushafPanel passage={passage} hidden={room.hideText} marks={mine ? room.marks : []} />
          : <div className="card"><EmptyState title="المصحف غير مشارَك الآن" description="يظهر هنا حين يشاركه المعلم." /></div>}
      </div>
    </>
  );
}
