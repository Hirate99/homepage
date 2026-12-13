'use client';

import { useEffect } from 'react';

import { warmAtlas } from '@/components/home/globe-atlas-section';
import { findSong, Songs } from '@/components/home/songs';

/**
 * While a Memo page is open, quietly load the homepage's globe once the
 * browser is idle, so returning home (by link or the back button) shows it
 * finished. Skipped when the visitor asked to save data.
 */
export function MemoWarmHome({ song }: { song: string }) {
  useEffect(() => {
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (connection?.saveData) return;
    const warm = () => warmAtlas(findSong(song) ?? Songs[0]);
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(warm, { timeout: 4_000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(warm, 2_000);
    return () => window.clearTimeout(timer);
  }, [song]);
  return null;
}
