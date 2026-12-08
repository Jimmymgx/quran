import { useInView } from '@/motion';
import { num } from './format';

interface RingProps {
  value: number; // 0-100
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: string;
}

export function QuranProgressRing({ value, size = 120, stroke = 10, label, sublabel }: RingProps) {
  const v = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const [ref, seen] = useInView<HTMLDivElement>({ margin: '0px' });
  return (
    <div ref={ref} className="relative inline-grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label ?? 'التقدم'} ${v}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E8F3EF" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#0F4C3A" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ * (1 - (seen ? v : 0) / 100)} style={{ transition: 'stroke-dashoffset 1200ms var(--ease-out)' }}
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-2xl font-bold text-primary">{num(Math.round(v))}٪</p>
        {label && <p className="text-xs text-ink-muted">{label}</p>}
        {sublabel && <p className="text-[10px] text-accent-dark">{sublabel}</p>}
      </div>
    </div>
  );
}

interface BarProps { label: string; value: number; weight?: number; tone?: 'primary' | 'accent' | 'info' | 'warning' }
const barTone = { primary: 'bg-primary', accent: 'bg-accent', info: 'bg-info', warning: 'bg-warning' };

export function LinearSkillBar({ label, value, weight, tone = 'primary' }: BarProps) {
  const v = Math.max(0, Math.min(100, value));
  const [ref, seen] = useInView<HTMLDivElement>({ margin: '0px' });
  return (
    <div ref={ref}>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-medium text-ink">
          {label}
          {weight !== undefined && <span className="mr-1 text-xs text-ink-muted">({num(weight)}٪)</span>}
        </span>
        <span className="font-semibold text-ink">{num(v)}٪</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-gray-100" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className={`h-full rounded-full ${barTone[tone]}`} style={{ width: `${seen ? v : 0}%`, transition: 'width 1000ms var(--ease-out)' }} />
      </div>
    </div>
  );
}
