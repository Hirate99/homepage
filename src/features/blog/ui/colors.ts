import type { CSSProperties } from 'react';

import type { SongDefinition } from '@/components/home/songs';

/*
 * The Memo palette, shared by the blog pages, the homepage preview and the
 * About drawer. Kept free of page code so client components can use it.
 */

// Posts sit on a lighter sheet by day, so long reading stays comfortable.
export function blogPaper(song: SongDefinition, reading: boolean) {
  return reading && song.id === 'orange-day'
    ? '#fbf5e8'
    : song.colors.background;
}

export function blogColors(song: SongDefinition, reading = false) {
  const { accent, ink, rule } = song.colors;
  const paper = blogPaper(song, reading);
  return {
    '--hero-bg': paper,
    '--hero-accent': accent,
    '--hero-ink': ink,
    '--hero-rule': rule,
    '--paper': paper,
    '--ink': ink,
    '--rule': rule,
    '--accent': accent,
    '--link': song.id === 'rain' ? accent : '#a43c18',
    '--muted': 'color-mix(in srgb, var(--ink) 75%, var(--paper))',
    '--wash': 'color-mix(in srgb, var(--ink) 5%, var(--paper))',
  } as CSSProperties;
}
