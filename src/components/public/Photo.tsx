import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { IslamicPatternBg, Logo } from '@/design-system';
import { Reveal, useParallax } from '@/motion';

interface PhotoProps {
  /** Path under /images, e.g. "home/hero" → /images/home/hero.webp (+ optional -{w}.webp variants). */
  src: string;
  /** Meaningful Arabic alt text. */
  alt: string;
  /** Tailwind aspect classes; per-breakpoint crops are allowed, e.g. "aspect-[4/5] md:aspect-[16/10]". */
  ratio?: string;
  className?: string;
  /** Tailwind object-position class for the mobile/desktop crop, e.g. "object-[60%_40%]". */
  position?: string;
  /** Above-the-fold image: eager + high fetch priority. */
  priority?: boolean;
  sizes?: string;
  /** Exported widths available as {src}-{w}.webp, enabling srcset. */
  widths?: number[];
  /** Intrinsic size of the master file, to reserve space before decode. */
  width?: number;
  height?: number;
  /** Scroll-triggered wipe (default) or the on-mount hero wipe with its delay in ms. */
  entrance?: 'scroll' | 'hero' | 'none';
  delay?: number;
  /** Subtle scroll parallax (desktop, fine pointer, motion allowed only). */
  parallax?: boolean;
  /** Colour of the fallback panel shown while the asset is missing or loading (light is the quiet default). */
  tone?: 'dark' | 'light';
  children?: ReactNode;
}

/**
 * Local, optimised photograph with an honest fallback: if /images/{src}.webp does not exist (the asset is
 * still pending, see docs/visual-assets.md) a plain brand panel is shown instead. Nothing is fetched remotely.
 */
export function Photo({ src, alt, ratio = 'aspect-[4/3]', className = '', position = '', priority, sizes, widths, width, height, entrance = 'scroll', delay = 0, parallax, tone = 'light', children }: PhotoProps) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const imgRef = useRef<HTMLImageElement>(null);
  const prx = useParallax<HTMLDivElement>(22);
  const base = `/images/${src}`;

  useEffect(() => {
    const el = imgRef.current;
    if (el?.complete) setState(el.naturalWidth > 0 ? 'ok' : 'error');
  }, []);

  const frameCls = `relative overflow-hidden ${ratio} ${className}`;
  const inner = (
    <>
      {state !== 'ok' && (
        <div aria-hidden className={`absolute inset-0 ${tone === 'dark' ? 'bg-primary-800' : 'bg-gold-100'}`}>
          <IslamicPatternBg color={tone === 'dark' ? '#FFFFFF' : '#A67C36'} opacity={tone === 'dark' ? 0.06 : 0.14} variant="lattice" size={56} />
          <div className="absolute inset-0 grid place-items-center opacity-[.16]"><Logo variant="mark" tone={tone === 'dark' ? 'light' : undefined} size={96} /></div>
        </div>
      )}
      {state !== 'error' && (
        <div ref={prx} className={`ph-img absolute inset-0 ${parallax ? 'ph-parallax' : ''}`}>
          <img
            ref={imgRef} src={`${base}.webp`} alt={alt} width={width} height={height} sizes={sizes}
            srcSet={widths ? [...widths.map((w) => `${base}-${w}.webp ${w}w`), width ? `${base}.webp ${width}w` : ''].filter(Boolean).join(', ') : undefined}
            loading={priority ? 'eager' : 'lazy'} decoding={priority ? 'sync' : 'async'} {...(priority ? ({ fetchpriority: 'high' } as Record<string, string>) : {})}
            onLoad={() => setState('ok')} onError={() => setState('error')}
            className={`h-full w-full object-cover transition-opacity duration-500 ${state === 'ok' ? 'opacity-100' : 'opacity-0'} ${position}`}
          />
        </div>
      )}
      {children}
    </>
  );

  if (entrance === 'scroll') return <Reveal variant="mask" delay={delay} className={frameCls}>{inner}</Reveal>;
  const style: CSSProperties | undefined = entrance === 'hero' ? ({ '--d': `${delay}ms` } as CSSProperties) : undefined;
  return <div className={`${frameCls} ${entrance === 'hero' ? 'hero-wipe' : ''}`} style={style}>{inner}</div>;
}
