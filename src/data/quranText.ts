/**
 * Quran text, loaded one surah at a time from public/quran. The files are verbatim copies of
 * Tanzil's Uthmani text (CC BY 3.0, see public/quran/LICENSE.txt): never edit or retype them.
 */
import { useEffect, useState } from 'react';
import { ayahCount } from './quranMeta';

const cache = new Map<number, string[]>();

export function useSurahText(surah: number) {
  const [state, setState] = useState<{ surah: number; verses?: string[]; failed?: boolean }>({ surah, verses: cache.get(surah) });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (cache.has(surah)) { setState({ surah, verses: cache.get(surah) }); return; }
    let live = true;
    setState({ surah });
    fetch(`/quran/${surah}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(({ verses }: { verses: string[] }) => {
        // never show a partial surah
        if (verses.length !== ayahCount(surah)) throw new Error('incomplete');
        cache.set(surah, verses);
        if (live) setState({ surah, verses });
      })
      .catch(() => { if (live) setState({ surah, failed: true }); });
    return () => { live = false; };
  }, [surah, attempt]);

  const current = state.surah === surah ? state : { verses: cache.get(surah), failed: false };
  return { verses: current.verses, failed: current.failed, retry: () => setAttempt((n) => n + 1) };
}

/** For layout only: puts the basmala that opens a surah on its own line. The text itself is unchanged. */
export function splitBasmala(surah: number, ayah: number, text: string): [basmala: string, rest: string] {
  if (ayah !== 1 || surah === 1 || surah === 9) return ['', text];
  const words = text.split(' ');
  return [words.slice(0, 4).join(' '), words.slice(4).join(' ')];
}
