const arDigits = new Intl.NumberFormat('ar-EG', { useGrouping: true });

/** Arabic-Indic digits (٠١٢…) for display copy: ٩٢، ١٬٢٤٠ */
export const num = (n: number) => arDigits.format(n);
export const pct = (n: number) => `${arDigits.format(Math.round(n))}٪`;
/** "٥:٣٠ م" from "17:30" */
export function time12(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'م' : 'ص';
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${num(hh)}:${arDigits.format(m).padStart(2, '٠')} ${suffix}`;
}
