import { useId } from 'react';

interface Props {
  opacity?: number;
  color?: string;
  size?: number;
  /** `star`: interlaced eight-point star (khatam). `lattice`: quieter diamond lattice. */
  variant?: 'star' | 'lattice';
  className?: string;
}

/** Subtle geometric watermark. Parent must be `relative` + `overflow-hidden`. Decorative only. */
export function IslamicPatternBg({ opacity = 0.06, color = '#FFFFFF', size = 72, variant = 'star', className = '' }: Props) {
  const id = useId();
  const s = size, c = s / 2;
  return (
    <svg aria-hidden="true" focusable="false" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} style={{ opacity }}>
      <defs>
        <pattern id={id} width={s} height={s} patternUnits="userSpaceOnUse">
          <g fill="none" stroke={color} strokeWidth="1" strokeLinejoin="round">
            {variant === 'star' ? (
              <>
                <rect x={s * 0.2} y={s * 0.2} width={s * 0.6} height={s * 0.6} />
                <rect x={s * 0.2} y={s * 0.2} width={s * 0.6} height={s * 0.6} transform={`rotate(45 ${c} ${c})`} />
                <circle cx={c} cy={c} r={s * 0.09} />
                <path d={`M0 ${c}H${s * 0.1}M${s} ${c}H${s * 0.9}M${c} 0V${s * 0.1}M${c} ${s}V${s * 0.9}`} />
              </>
            ) : (
              <path d={`M${c} 0L${s} ${c}L${c} ${s}L0 ${c}Z M${c} ${s * 0.25}L${s * 0.75} ${c}L${c} ${s * 0.75}L${s * 0.25} ${c}Z`} />
            )}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Thin gold ornamental divider with a small eight-point star at its centre. */
export function OrnamentDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`divider-ornament ${className}`} role="separator" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M8 0l1.6 3.4L13.2 2.8l-.6 3.6L16 8l-3.4 1.6.6 3.6-3.6-.6L8 16l-1.6-3.4-3.6.6.6-3.6L0 8l3.4-1.6-.6-3.6 3.6.6z" /></svg>
    </div>
  );
}
