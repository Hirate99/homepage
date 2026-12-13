import type { CSSProperties } from 'react';

type Shared = 'heading' | 'cover' | 'title';

/**
 * Marks an element that can fly between pages during a Memo transition
 * (see memo-navigation.tsx); the name pairs it with its other side.
 */
export function memoShared(part: Shared, slug?: string) {
  return {
    'data-memo-vt': part,
    style: {
      '--memo-vt': slug ? `memo-${part}-${slug}` : `memo-${part}`,
    } as CSSProperties,
  };
}
