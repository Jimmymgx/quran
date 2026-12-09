import { useEffect } from 'react';

export const SITE_TITLE = 'المنارة — لتعليم وتحفيظ القرآن';

/** Names the browser tab after the page, and restores the site name on leaving. */
export function useTitle(page: string) {
  useEffect(() => {
    document.title = `${page} | المنارة`;
    return () => { document.title = SITE_TITLE; };
  }, [page]);
}
