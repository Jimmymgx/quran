import type { ReactNode } from 'react';
import { num } from './format';
import { gradeLabel, gradeTier, type GradeTier } from './grade';

type Tone = 'success' | 'info' | 'warning' | 'danger' | 'neutral' | 'accent';

const toneClass: Record<Tone, string> = {
  success: 'bg-success-soft text-success',
  info: 'bg-info-soft text-info',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-gray-100 text-ink-muted',
  accent: 'bg-accent-soft text-accent-dark',
};

const tierTone: Record<GradeTier, Tone> = { excellent: 'success', very_good: 'info', good: 'warning', retry: 'danger' };

const attendance = {
  present: ['حاضر', 'success'], absent: ['غائب', 'danger'], late: ['متأخر', 'warning'], excused: ['معذور', 'neutral'],
} as const;

const halaqa = {
  scheduled: ['مجدولة', 'info'], live: ['مباشرة الآن', 'danger'], completed: ['منتهية', 'success'], cancelled: ['ملغاة', 'neutral'],
} as const;

type Props =
  | { kind: 'grade'; score: number; showScore?: boolean }
  | { kind: 'attendance'; status: keyof typeof attendance }
  | { kind: 'halaqa'; status: keyof typeof halaqa }
  | { kind: 'custom'; tone: Tone; children: ReactNode };

export function StatusBadge(props: Props) {
  let tone: Tone;
  let content: ReactNode;
  let dot = false;
  if (props.kind === 'grade') {
    const t = gradeTier(props.score);
    tone = tierTone[t];
    content = <>{gradeLabel[t]}{props.showScore && <span className="opacity-70"> · {num(props.score)}</span>}</>;
  } else if (props.kind === 'attendance') {
    [content, tone] = attendance[props.status];
  } else if (props.kind === 'halaqa') {
    [content, tone] = halaqa[props.status];
    dot = props.status === 'live';
  } else {
    tone = props.tone;
    content = props.children;
  }
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${toneClass[tone]}`}>
      {dot && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
      {content}
    </span>
  );
}
