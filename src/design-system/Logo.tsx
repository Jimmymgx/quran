interface Props {
  /** `mark`: minaret + Quran emblem only. `full`: mark + wordmark + tagline (stacked). `lockup`: mark beside the name. */
  variant?: 'mark' | 'full' | 'lockup';
  /** `light` swaps the emerald parts for ivory so the logo reads on dark emerald. */
  tone?: 'default' | 'light';
  className?: string;
  /** height in px for mark/lockup, width for full */
  size?: number;
}

export const BRAND = { name: 'المنارة', tagline: 'لتعليم وتحفيظ القرآن' } as const;

export function Logo({ variant = 'lockup', tone = 'default', size, className = '' }: Props) {
  const light = tone === 'light';
  if (variant === 'full') {
    return (
      <img
        src={`/brand/logo-full${light ? '-light' : ''}.webp`} alt={`${BRAND.name} ${BRAND.tagline}`}
        className={`h-auto ${className}`} style={{ width: size ?? 220 }} width={797} height={1200} decoding="async"
      />
    );
  }
  const h = size ?? 40;
  const mark = (
    <img
      src={`/brand/logo-mark${light ? '-light' : ''}.webp`} alt={variant === 'mark' ? BRAND.name : ''} aria-hidden={variant !== 'mark'}
      className="w-auto shrink-0" style={{ height: h }} height={h} decoding="async"
    />
  );
  if (variant === 'mark') return <span className={className}>{mark}</span>;
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {mark}
      <span className="leading-tight">
        <span className={`block text-xl font-bold ${light ? 'text-white' : 'text-primary-800'}`}>{BRAND.name}</span>
        <span className={`block text-[11px] font-medium ${light ? 'text-gold-300' : 'text-gold-700'}`}>{BRAND.tagline}</span>
      </span>
    </span>
  );
}
