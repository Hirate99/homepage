'use client';

import { useEffect } from 'react';

import { warmAtlas } from '@/components/home/globe-atlas-section';
import { findSong, Songs } from '@/components/home/songs';

// Kept outside the component: the React Compiler does not handle import().
function preloadLyricsScene() {
  return import('@/components/home/lyrics-scene').catch(() => undefined);
}

/**
 * While a Memo page is open, quietly load the homepage's heavy client code
 * once the browser is idle: the lyrics scene and the globe. (Its data comes
 * with the links back home, which prefetch it.) Skipped when the visitor
 * asked to save data.
 */
export function MemoWarmHome({ song }: { song: string }) {
  useEffect(() => {
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (connection?.saveData) return;
    const warm = () => {
      void preloadLyricsScene();
      warmAtlas(findSong(song) ?? Songs[0]);
    };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(warm, { timeout: 4_000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(warm, 2_000);
    return () => window.clearTimeout(timer);
  }, [song]);
  return null;
}
