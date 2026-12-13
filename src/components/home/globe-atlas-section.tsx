'use client';

import { type ComponentType, useEffect, useState } from 'react';

import { whenPageSettled } from '@/lib/page-transition';

import type { CityPost } from '@/features/collections/model/city-post';
import { useSongStore } from '@/providers/song-store-provider';

import { AtlasShell } from '@/features/atlas/ui/atlas-shell';
import { loadGlobeComponent } from '@/features/atlas/ui/globe-runtime';
import {
  ATLAS_TEXTURES,
  getAtlasSurfaceTexture,
  getAtlasTheme,
} from '@/features/atlas/ui/theme';
import type { SongDefinition } from './songs';

interface GlobeAtlasSectionProps {
  posts: CityPost[];
}

let atlasModulePromise: Promise<
  typeof import('@/features/atlas/ui/globe-atlas')
> | null = null;
const texturePreloadPromises = new Map<string, Promise<void>>();
// Once loaded, a return to the homepage shows the globe straight away instead
// of the placeholder.
let loadedAtlas: ComponentType<GlobeAtlasSectionProps> | null = null;

function loadAtlasModule() {
  atlasModulePromise ??= import('@/features/atlas/ui/globe-atlas').catch(
    (error: unknown) => {
      atlasModulePromise = null;
      throw error;
    },
  );
  return atlasModulePromise;
}

function preloadImage(url: string) {
  return new Promise<void>((resolve) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => resolve();
    image.src = url;
  });
}

function preloadAtlasTextures(song: SongDefinition) {
  const theme = getAtlasTheme(song);
  const surfaceTexture = getAtlasSurfaceTexture(
    theme,
    window.innerWidth,
    window.devicePixelRatio,
  );
  const cacheKey = `${surfaceTexture}:${ATLAS_TEXTURES.elevation}`;
  const cachedPromise = texturePreloadPromises.get(cacheKey);

  if (cachedPromise) {
    return cachedPromise;
  }

  const promise = Promise.all([
    preloadImage(surfaceTexture),
    preloadImage(ATLAS_TEXTURES.elevation),
  ]).then(() => undefined);
  texturePreloadPromises.set(cacheKey, promise);
  return promise;
}

async function prepareAtlas(song: SongDefinition) {
  const [module] = await Promise.all([
    loadAtlasModule(),
    loadGlobeComponent(),
    preloadAtlasTextures(song),
  ]);

  return module;
}

/**
 * Loads the globe (code, renderer and textures) ahead of time, e.g. while a
 * Memo page is open, so that going back to the homepage shows the finished
 * globe at once instead of its placeholder.
 */
export function warmAtlas(song: SongDefinition) {
  void prepareAtlas(song)
    .then((module) => {
      loadedAtlas = module.GlobeAtlas;
    })
    .catch(() => undefined);
}

/**
 * Resolves once the atlas is close to the viewport, or once the browser has
 * finished loading the page and gone idle — whichever comes first. This keeps
 * the globe bundle and textures from competing with the hero on first paint
 * while still warming them up before the visitor scrolls down.
 */
function useShouldPrepareAtlas() {
  const [shouldPrepare, setShouldPrepare] = useState(false);

  useEffect(() => {
    if (shouldPrepare) {
      return;
    }

    const prepare = () => setShouldPrepare(true);
    const target = document.getElementById('atlas');
    const observer =
      target && 'IntersectionObserver' in window
        ? new IntersectionObserver(
            ([entry]) => {
              if (entry?.isIntersecting) {
                prepare();
              }
            },
            { rootMargin: '0px 0px 100% 0px' },
          )
        : null;
    if (observer && target) {
      observer.observe(target);
    }

    let idleId: number | null = null;
    let timeoutId: number | null = null;
    const scheduleIdle = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(prepare, { timeout: 4_000 });
      } else {
        timeoutId = window.setTimeout(prepare, 2_500);
      }
    };
    if (document.readyState === 'complete') {
      scheduleIdle();
    } else {
      window.addEventListener('load', scheduleIdle, { once: true });
    }

    return () => {
      observer?.disconnect();
      window.removeEventListener('load', scheduleIdle);
      if (idleId !== null) {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [shouldPrepare]);

  return shouldPrepare;
}

export function GlobeAtlasSection({ posts }: GlobeAtlasSectionProps) {
  const song = useSongStore((state) => state.song);
  const shouldPrepare = useShouldPrepareAtlas();
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [AtlasComponent, setAtlasComponent] =
    useState<ComponentType<GlobeAtlasSectionProps> | null>(() => loadedAtlas);

  useEffect(() => {
    if (AtlasComponent || !shouldPrepare) {
      return;
    }

    let cancelled = false;
    setStatus('loading');

    // Arriving through a page transition: mount the globe once it has finished.
    void whenPageSettled()
      .then(() => prepareAtlas(song))
      .then((module) => {
        loadedAtlas = module.GlobeAtlas;
        if (!cancelled) {
          setAtlasComponent(() => module.GlobeAtlas);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus('error');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [AtlasComponent, attempt, shouldPrepare, song]);

  if (AtlasComponent) {
    return <AtlasComponent posts={posts} />;
  }

  return (
    <AtlasShell
      posts={posts}
      status={status === 'idle' ? undefined : status}
      onRetry={
        status === 'error'
          ? () => {
              setStatus('loading');
              setAttempt((current) => current + 1);
            }
          : undefined
      }
    />
  );
}
