import { Hand, MicOff, VideoOff } from 'lucide-react';
import { IslamicPatternBg } from '@/design-system';

export interface Tile { id: string; name: string; caption?: string; muted?: boolean; cameraOff?: boolean; hand?: boolean; speaking?: boolean }

const initial = (name: string) => name.replace(/^(أ\.|الشيخ|الأستاذة|الأستاذ)\s*/, '')[0];

function Person({ tile, large }: { tile: Tile; large?: boolean }) {
  return (
    <div className={`relative flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-lg bg-white/[0.07] p-2 text-center ${large ? 'min-h-28' : 'min-h-20'} ${tile.speaking ? 'ring-2 ring-gold-300' : ''}`}>
      <span aria-hidden className={`grid place-items-center rounded-full font-bold ${large ? 'h-14 w-14 text-2xl' : 'h-9 w-9 text-base'} ${tile.cameraOff ? 'bg-white/10 text-white/60' : 'bg-gold-300 text-primary-900'}`}>{initial(tile.name)}</span>
      <span className="w-full truncate text-caption font-semibold text-white">{tile.name}</span>
      {tile.caption && <span className="text-[11px] text-gold-300">{tile.caption}</span>}
      <span className="absolute left-1.5 top-1.5 flex gap-1 text-white/80">
        {tile.muted && <MicOff size={14} aria-label="الصوت مكتوم" />}
        {tile.cameraOff && <VideoOff size={14} aria-label="الكاميرا مغلقة" />}
        {tile.hand && <Hand size={14} className="text-gold-300" aria-label="يرفع يده" />}
      </span>
    </div>
  );
}

/** Stand-in for the video area: initials instead of pictures, and no audio or video connection. */
export function Stage({ main, others, compact }: { main: Tile; others: Tile[];
  /** everyone in one grid, leaving room for the Mushaf underneath */
  compact?: boolean;
}) {
  return (
    <section className="on-dark relative overflow-hidden rounded-xl bg-primary-900 p-3" aria-label="مشهد الحلقة">
      <IslamicPatternBg />
      <div className="relative space-y-2">
        {!compact && <Person tile={main} large />}
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-6">
          {(compact ? [main, ...others] : others).map((t) => <li key={t.id} className="min-w-0"><Person tile={t} /></li>)}
        </ul>
        <p className="pt-1 text-center text-[11px] text-primary-100">محاكاة للعرض: لا يوجد اتصال صوتي أو مرئي فعلي.</p>
      </div>
    </section>
  );
}
