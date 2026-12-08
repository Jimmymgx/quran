import type { LucideIcon } from 'lucide-react';
import { ArrowLeft, Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

/* ---------- SectionHeading ---------- */
export function SectionHeading({ eyebrow, title, lead, align = 'start', action }: { eyebrow?: string; title: string; lead?: string; align?: 'start' | 'center'; action?: ReactNode }) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-4 ${align === 'center' ? 'justify-center text-center' : ''}`}>
      <div className={align === 'center' ? 'mx-auto max-w-prose' : 'max-w-prose'}>
        {eyebrow && <p className={`eyebrow ${align === 'center' ? 'justify-center' : ''}`}>{eyebrow}</p>}
        <h2 className="mt-2 text-h2">{title}</h2>
        {lead && <p className="mt-3 text-ink-muted">{lead}</p>}
      </div>
      {action}
    </div>
  );
}

/* ---------- EditorialSplitSection: asymmetric 5/7 text + visual ---------- */
export function EditorialSplitSection({ eyebrow, title, children, visual, reverse = false, actions }: { eyebrow?: string; title: string; children: ReactNode; visual: ReactNode; reverse?: boolean; actions?: ReactNode }) {
  return (
    <div className={`grid items-center gap-8 lg:grid-cols-12 lg:gap-14 ${reverse ? '[direction:ltr] *:[direction:rtl]' : ''}`}>
      <div className="lg:col-span-5">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-2 text-h2">{title}</h2>
        <div className="mt-4 space-y-3 text-ink-muted">{children}</div>
        {actions && <div className="mt-6 flex flex-wrap gap-3">{actions}</div>}
      </div>
      <div className="lg:col-span-7">{visual}</div>
    </div>
  );
}

/* ---------- ProgressJourney: vertical numbered path with connecting line ---------- */
export interface JourneyStep { title: string; description: string; icon?: LucideIcon }
export function ProgressJourney({ steps, current }: { steps: JourneyStep[]; current?: number }) {
  return (
    <ol className="relative space-y-0">
      {steps.map((s, i) => {
        const done = current !== undefined && i < current;
        const on = current === i;
        return (
          <li key={s.title} className="relative flex gap-4 pb-8 last:pb-0">
            {i < steps.length - 1 && <span aria-hidden className={`absolute right-[17px] top-9 h-[calc(100%-2.25rem)] w-px ${done ? 'bg-primary-700' : 'bg-line-strong'}`} />}
            <span className={`relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border text-sm font-bold ${done ? 'border-primary-800 bg-primary-800 text-white' : on ? 'border-gold-500 bg-gold-100 text-gold-700' : 'border-line-strong bg-surface text-ink-muted'}`}>
              {done ? <Check size={16} aria-hidden /> : i + 1}
            </span>
            <div className="pt-1">
              <h3 className="text-h3 !text-base">{s.title}</h3>
              <p className="mt-0.5 text-body-sm text-ink-muted">{s.description}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- EducationalLevelTimeline ---------- */
export interface LevelStage { name: string; objective: string; readiness: string; outcomes: string[]; criteria: string; to?: string }
export function EducationalLevelTimeline({ stages }: { stages: LevelStage[] }) {
  return (
    <ol className="space-y-4">
      {stages.map((s, i) => (
        <li key={s.name} className="card grid gap-4 p-5 md:grid-cols-[auto_1fr_auto] md:items-start">
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary-800 text-lg font-bold text-gold-300">{i + 1}</span>
          <div>
            <h3 className="text-h3">{s.name}</h3>
            <p className="mt-1 text-body-sm text-ink-muted">{s.objective}</p>
            <dl className="mt-3 grid gap-3 text-body-sm sm:grid-cols-2">
              <div><dt className="font-semibold text-primary-800">الجاهزية المطلوبة</dt><dd className="text-ink-muted">{s.readiness}</dd></div>
              <div><dt className="font-semibold text-primary-800">معيار الانتقال</dt><dd className="text-ink-muted">{s.criteria}</dd></div>
            </dl>
            <ul className="mt-3 flex flex-wrap gap-2">{s.outcomes.map((o) => <li key={o} className="rounded-full bg-primary-50 px-3 py-1 text-caption text-primary-700">{o}</li>)}</ul>
          </div>
          {s.to && <Link to={s.to} className="btn-quiet btn-sm self-start">استكشف<ArrowLeft size={14} aria-hidden /></Link>}
        </li>
      ))}
    </ol>
  );
}

/* ---------- TeacherProfileCard ---------- */
export interface TeacherCardData { name: string; specialty: string; experience: string; levels: string[]; intro: string; initial?: string; tone?: string; to?: string }
export function TeacherProfileCard({ t }: { t: TeacherCardData }) {
  return (
    <article className="card flex h-full flex-col p-5">
      <div className="flex items-center gap-3">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full text-xl font-bold text-white ring-2 ring-gold-300 ring-offset-2" style={{ background: t.tone ?? '#0F4C3A' }} aria-hidden>{t.initial ?? t.name.replace(/^(الشيخ|الأستاذة|الأستاذ)\s*/, '')[0]}</span>
        <div><h3 className="text-base font-bold text-primary-800">{t.name}</h3><p className="text-caption text-gold-700">{t.specialty}</p></div>
      </div>
      <p className="mt-3 flex-1 text-body-sm text-ink-muted">{t.intro}</p>
      <dl className="mt-4 space-y-1.5 border-t border-line pt-3 text-caption">
        <div className="flex justify-between gap-2"><dt className="text-ink-muted">الخبرة</dt><dd className="font-medium">{t.experience}</dd></div>
        <div className="flex justify-between gap-2"><dt className="text-ink-muted">المستويات</dt><dd className="font-medium">{t.levels.join('، ')}</dd></div>
      </dl>
      {t.to && <Link to={t.to} className="btn-ghost btn-sm mt-4">عرض الملف<ArrowLeft size={14} aria-hidden /></Link>}
    </article>
  );
}

/* ---------- ScheduleTimeline: vertical day agenda ---------- */
export interface TimelineEvent { time: string; title: string; meta?: string; state?: 'done' | 'now' | 'next' }
export function ScheduleTimeline({ events }: { events: TimelineEvent[] }) {
  const dot = { done: 'bg-primary-700', now: 'bg-gold-500 ring-4 ring-gold-300/50', next: 'bg-surface border-2 border-line-strong' } as const;
  return (
    <ol className="relative">
      {events.map((e, i) => (
        <li key={e.time + e.title} className="relative flex gap-4 pb-5 last:pb-0">
          <span className="w-16 shrink-0 pt-0.5 text-caption font-semibold text-ink-muted tnum">{e.time}</span>
          <span className="relative flex flex-col items-center">
            <span className={`mt-1.5 h-3 w-3 rounded-full ${dot[e.state ?? 'next']}`} />
            {i < events.length - 1 && <span aria-hidden className="mt-1 w-px flex-1 bg-line-strong" />}
          </span>
          <div className={`flex-1 rounded-lg px-3 py-2 ${e.state === 'now' ? 'bg-gold-100/70' : ''}`}><p className="text-body-sm font-semibold">{e.title}</p>{e.meta && <p className="text-caption text-ink-muted">{e.meta}</p>}</div>
        </li>
      ))}
    </ol>
  );
}

/* ---------- ActivityFeed ---------- */
export interface Activity { icon: LucideIcon; text: ReactNode; when: string; tone?: 'primary' | 'gold' | 'info' | 'danger' }
const feedTone = { primary: 'bg-primary-100 text-primary-700', gold: 'bg-gold-100 text-gold-700', info: 'bg-info-soft text-info', danger: 'bg-danger-soft text-danger' };
export function ActivityFeed({ items }: { items: Activity[] }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((a, i) => (
        <li key={i} className="flex items-start gap-3 py-3">
          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${feedTone[a.tone ?? 'primary']}`}><a.icon size={15} aria-hidden /></span>
          <p className="flex-1 text-body-sm">{a.text}</p>
          <time className="shrink-0 text-caption text-ink-faint">{a.when}</time>
        </li>
      ))}
    </ul>
  );
}

/* ---------- ActionRequiredPanel ---------- */
export interface ActionItem { label: string; count: number; icon: LucideIcon; onClick?: () => void; urgent?: boolean }
export function ActionRequiredPanel({ title = 'بانتظار قرارك', items }: { title?: string; items: ActionItem[] }) {
  return (
    <section className="card overflow-hidden" aria-label={title}>
      <h3 className="border-b border-line bg-gold-100/60 px-4 py-3 text-base font-bold text-gold-700">{title}</h3>
      <ul className="divide-y divide-line">
        {items.map((it) => (
          <li key={it.label}>
            <button type="button" onClick={it.onClick} className="flex w-full items-center gap-3 px-4 py-3 text-right transition-colors hover:bg-primary-50">
              <it.icon size={18} className={it.urgent ? 'text-danger' : 'text-primary-700'} aria-hidden />
              <span className="flex-1 text-body-sm font-medium">{it.label}</span>
              <span className={`min-w-7 rounded-full px-2 py-0.5 text-center text-caption font-bold tnum ${it.urgent ? 'bg-danger text-white' : 'bg-primary-100 text-primary-800'}`}>{it.count}</span>
              <ArrowLeft size={14} className="text-ink-faint" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
