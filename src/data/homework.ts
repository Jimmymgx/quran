/** Passage defaults and the homework suggestion, shared by the recitation log and the classroom. */
import type { Passage, RecitationSession } from '@/types';
import { ayahCount, isValidRange } from './quranMeta';

export const defaultPassage = (last?: RecitationSession): Passage =>
  last?.homework ?? { surah: last?.surah ?? 78, fromAyah: 1, toAyah: Math.min(10, ayahCount(last?.surah ?? 78)) };

/** Repeat a weak passage, otherwise continue with the same number of verses. */
export function suggestHomework(passage: Passage, total: number) {
  const valid = isValidRange(passage.surah, passage.fromAyah, passage.toAyah);
  const finishedSurah = valid && total >= 70 && passage.toAyah >= ayahCount(passage.surah);
  const size = passage.toAyah - passage.fromAyah + 1;
  const suggested: Passage = !valid || total < 70 || finishedSurah
    ? passage
    : { surah: passage.surah, fromAyah: passage.toAyah + 1, toAyah: Math.min(ayahCount(passage.surah), passage.toAyah + size) };
  return { suggested, finishedSurah };
}
