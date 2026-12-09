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

/** Arabic-insensitive matching: hamza forms, taa marbuta, alef maqsura and diacritics. */
export const fold = (s: string) => s.replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
