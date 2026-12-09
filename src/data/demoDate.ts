/** The demo runs on a fixed "now" so every screen tells the same story: Saturday 5 December 2026, 17:35. */
export const DEMO_TODAY = '2026-12-05';
export const DEMO_TIME = '17:35';

export const weekDays = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];

const parse = (iso: string) => new Date(`${iso}T00:00:00Z`);
export const addDays = (iso: string, n: number) => {
  const d = parse(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
/** 0 = Saturday … 6 = Friday */
export const dayIndex = (iso: string) => (parse(iso).getUTCDay() + 1) % 7;
export const weekStart = (iso: string) => addDays(iso, -dayIndex(iso));

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('ar-EG', { timeZone: 'UTC', ...o });
const dayMonth = fmt({ day: 'numeric', month: 'long' });
const full = fmt({ day: 'numeric', month: 'long', year: 'numeric' });
const month = fmt({ month: 'long' });
export const fmtDay = (iso: string) => dayMonth.format(parse(iso));
export const fmtDate = (iso: string) => full.format(parse(iso));
export const fmtMonth = (iso: string) => month.format(parse(iso));
