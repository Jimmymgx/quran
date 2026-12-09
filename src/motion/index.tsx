import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode, type RefObject } from 'react';

export * from './tokens';

const query = '(prefers-reduced-motion: reduce)';
export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.(query).matches;

/** One-shot visibility. Resolves immediately when IntersectionObserver is missing or motion is reduced. */
export function useInView<T extends Element>(opts: { margin?: string; threshold?: number } = {}): [RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) { setSeen(true); return; }
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } },
      { rootMargin: opts.margin ?? '0px 0px -8% 0px', threshold: opts.threshold ?? 0 },
    );
    io.observe(el);
    // printing or saving as PDF captures the whole page: show everything in its final state
    const reveal = () => setSeen(true);
    window.addEventListener('beforeprint', reveal);
    return () => { io.disconnect(); window.removeEventListener('beforeprint', reveal); };
  }, [opts.margin, opts.threshold]);
  return [ref, seen];
}

export type RevealVariant = 'up' | 'fade' | 'mask' | 'x';

interface RevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  as?: ElementType;
  style?: CSSProperties;
}

/**
 * Scroll reveal, plays once. `up` rises, `fade` only fades, `mask` wipes in (for images and panels),
 * `x` slides in from the reading-start side. Hidden state only exists when motion is allowed (see index.css).
 */
export function Reveal({ children, variant = 'up', delay = 0, className = '', as, style }: RevealProps) {
  const [ref, seen] = useInView<HTMLElement>();
  const Tag = (as ?? 'div') as ElementType;
  return (
    <Tag ref={ref} data-in={seen ? '' : undefined} className={`mv mv-${variant} ${className}`} style={{ '--mv-delay': `${delay}ms`, ...style } as CSSProperties}>
      {children}
    </Tag>
  );
}

/** Children enter one after another (80ms apart) once the group is visible. */
export function Stagger({ children, className = '', as, ...rest }: { children: ReactNode; className?: string; as?: ElementType } & React.HTMLAttributes<HTMLElement>) {
  const [ref, seen] = useInView<HTMLElement>();
  const Tag = (as ?? 'div') as ElementType;
  return <Tag ref={ref} data-in={seen ? '' : undefined} className={`mv-stagger ${className}`} {...rest}>{children}</Tag>;
}

/**
 * Very subtle vertical parallax for one large element. Writes a CSS variable (--py) from a single rAF-throttled
 * scroll listener; does nothing under reduced motion, on touch/small screens, or while off-screen.
 */
export function useParallax<T extends HTMLElement>(range = 24): RefObject<T> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches) return;
    let raf = 0;
    let visible = false;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1..1 around viewport centre
      el.style.setProperty('--py', `${Math.max(-1, Math.min(1, p)) * -range}px`);
    };
    const onScroll = () => { if (visible && !raf) raf = requestAnimationFrame(update); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) onScroll(); });
    io.observe(el);
    addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, [range]);
  return ref;
}
