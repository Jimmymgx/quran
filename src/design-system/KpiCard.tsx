import type { LucideIcon } from 'lucide-react';
import { TrendingDown, TrendingUp } from 'lucide-react';

interface Props {
  icon: LucideIcon;
  label: string;
  value: string | number;
  /** Percent change; positive = up */
  delta?: number;
  subtitle?: string;
  tone?: 'primary' | 'accent' | 'info' | 'danger';
}

const tones = {
  primary: 'bg-primary-soft text-primary',
  accent: 'bg-accent-soft text-accent-dark',
  info: 'bg-info-soft text-info',
  danger: 'bg-danger-soft text-danger',
};

export function KpiCard({ icon: Icon, label, value, delta, subtitle, tone = 'primary' }: Props) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <span className={`grid h-11 w-11 place-items-center rounded-xl ${tones[tone]}`}>
          <Icon size={22} aria-hidden />
        </span>
        {delta !== undefined && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${up ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'}`}
            dir="ltr"
          >
            {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(delta)}%
          </span>
        )}
      </div>
      <p className="tnum mt-4 text-3xl font-bold text-primary-800">{value}</p>
      <p className="mt-1 text-sm font-medium text-ink">{label}</p>
      {subtitle && <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>}
    </div>
  );
}
