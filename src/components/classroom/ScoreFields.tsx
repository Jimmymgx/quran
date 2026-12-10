import { useId, useState } from 'react';
import { GRADE_WEIGHTS, StatusBadge, num } from '@/design-system';
import { skillKeys, skillLabels } from '@/components/dashboard';
import type { RecitationSession } from '@/types';

type Scores = RecitationSession['scores'];
type Key = keyof Scores;
/** A criterion that is absent has not been assessed; 0 is a score the teacher gave. */
type Draft = Partial<Scores>;

/** Digits typed on an Arabic or Persian keyboard, as Western digits. */
const westernDigits = (s: string) => s.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 0xf));

export function useScores() {
  const [draft, setDraft] = useState<Draft>({});
  const [tried, setTried] = useState(false);
  const prefix = useId();
  const missing = skillKeys.filter((k) => draft[k] === undefined);
  const scores = missing.length ? undefined : (draft as Scores);
  const total = scores && skillKeys.reduce((n, k) => n + scores[k], 0);

  /** The complete scores, or undefined after pointing the teacher at what is missing. */
  const submit = () => {
    if (scores) return scores;
    setTried(true);
    document.getElementById(`${prefix}-${missing[0]}`)?.focus();
    return undefined;
  };
  const set = (key: Key, value?: number) => setDraft((d) => ({ ...d, [key]: value }));

  return { draft, set, prefix, tried, missing, scores, total, submit };
}
type State = ReturnType<typeof useScores>;

export function ScoreFields({ state, className = 'space-y-3' }: { state: State; className?: string }) {
  return (
    <div className={className}>
      {skillKeys.map((k) => <Criterion key={k} name={k} state={state} />)}
    </div>
  );
}

function Criterion({ name, state }: { name: Key; state: State }) {
  const max = GRADE_WEIGHTS[name];
  const value = state.draft[name];
  /** text that is not a valid score, kept on screen so the teacher can correct it */
  const [rejected, setRejected] = useState('');
  const id = `${state.prefix}-${name}`;
  const error = rejected ? `أدخل عددًا صحيحًا من ${num(0)} إلى ${num(max)}.`
    : state.tried && value === undefined ? `قيّم «${skillLabels[name]}» قبل الحفظ.` : '';

  const type = (text: string) => {
    const digits = westernDigits(text.trim());
    const ok = /^\d+$/.test(digits) && Number(digits) <= max;
    setRejected(digits && !ok ? text : '');
    state.set(name, ok ? Number(digits) : undefined);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-body-sm">
        <label htmlFor={id} className="font-medium">{skillLabels[name]}</label>
        <span className="flex items-center gap-1.5 text-ink-muted">
          {value === undefined && <span className="text-caption font-semibold text-gold-700">لم يُقيَّم</span>}
          <input id={id} type="text" inputMode="numeric" autoComplete="off" maxLength={3} placeholder="—"
            value={rejected || (value === undefined ? '' : num(value))} onChange={(e) => type(e.target.value)}
            aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined}
            className={`input tnum !w-14 !px-1 !py-1 text-center font-bold !text-primary-800 ${error ? '!border-danger' : ''}`} />
          <span className="tnum">من {num(max)}</span>
        </span>
      </div>
      <input type="range" min={0} max={max} value={value ?? 0} aria-label={`شريط ${skillLabels[name]}`}
        aria-valuetext={value === undefined ? 'لم يُقيَّم' : `${num(value)} من ${num(max)}`}
        onChange={(e) => { setRejected(''); state.set(name, Number(e.target.value)); }}
        className={`mt-1 w-full ${value === undefined ? 'opacity-40' : ''}`} />
      {error && <p id={`${id}-error`} role="alert" className="text-caption font-medium text-danger">{error}</p>}
    </div>
  );
}

/** The weighted total, shown only once every criterion has a score. */
export function ScoreTotal({ state }: { state: State }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1" role="status">
      <span className="text-body-sm text-ink-muted">الدرجة</span>
      <span className="tnum text-2xl font-bold text-primary-800" data-testid="recitation-total">{state.total === undefined ? '—' : num(state.total)}</span>
      {state.total === undefined
        ? <span className="text-caption text-ink-muted">قُيِّم {num(skillKeys.length - state.missing.length)} من {num(skillKeys.length)}</span>
        : <StatusBadge kind="grade" score={state.total} />}
    </p>
  );
}
