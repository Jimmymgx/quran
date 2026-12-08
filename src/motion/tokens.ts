/** Motion design tokens. Mirrored as CSS variables in index.css (--ease-out, --d-*). */
export const ease = { out: 'cubic-bezier(0.22, 1, 0.36, 1)', inOut: 'cubic-bezier(0.65, 0, 0.35, 1)' } as const;
export const duration = { micro: 180, component: 320, reveal: 560, hero: 850 } as const;
/** Gap between staggered siblings, in ms. */
export const stagger = 80;
