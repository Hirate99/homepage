'use client';

import { useEffect } from 'react';
import type { PrefetchKind } from 'next/dist/client/components/router-reducer/router-reducer-types';

import { warmAtlas } from '@/components/home/globe-atlas-section';
import { findSong, Songs } from '@/components/home/songs';
import { useRouter } from '@/i18n/navigation';

/**
 * While a Memo page is open, quietly get the homepage ready once the browser
 * is idle: its data and code (a full prefetch, so going back commits at once
 * and the page transition never waits on the network), the lyrics scene's
 * code and the globe. Skipped when the visitor asked to save data.
 */
export function MemoWarmHome({ song, home }: { song: string; home: string }) {
  const router = useRouter();

  useEffect(() => {
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (connection?.saveData) return;
    const warm = () => {
      router.prefetch(home, { kind: 'full' as PrefetchKind });
      void import('@/components/home/lyrics-scene').catch(() => undefined);
      warmAtlas(findSong(song) ?? Songs[0]);
    };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(warm, { timeout: 4_000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(warm, 2_000);
    return () => window.clearTimeout(timer);
  }, [home, router, song]);
  return null;
}
