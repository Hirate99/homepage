'use client';

import type { CSSProperties } from 'react';

import dynamic from 'next/dynamic';

import { Info, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { bodoni72OldstyleBook } from '@/fonts';
import { cn } from '@/lib/utils';
import { useSongStore } from '@/providers/song-store-provider';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '../ui/drawer';
import { heroActionClass } from './hero-styles';

const AboutDrawerBody = dynamic(
  () => import('./about-drawer-body').then((module) => module.AboutDrawerBody),
  {
    ssr: false,
    loading: () => <div className="mb-auto min-h-[50vh]" aria-hidden="true" />,
  },
);

function preloadAboutDrawerBody() {
  void import('./about-drawer-body');
}

export function AboutDrawer({ intro }: { intro: string }) {
  const t = useTranslations('About');
  const song = useSongStore((state) => state.song);
  const themeStyle = {
    '--about-bg': song.colors.background,
    '--about-ink': song.colors.ink,
    '--about-accent': song.colors.accent,
    '--about-accent-ink':
      song.theme === 'rain-night' ? song.colors.background : song.colors.ink,
    '--about-link': `color-mix(in srgb, ${song.colors.accent} 55%, ${song.colors.ink})`,
    '--about-rule': song.colors.rule,
  } as CSSProperties;

  return (
    <Drawer shouldScaleBackground={false}>
      <DrawerTrigger asChild>
        <button
          className={heroActionClass}
          aria-label={t('open')}
          onPointerEnter={preloadAboutDrawerBody}
          onFocus={preloadAboutDrawerBody}
        >
          <Info className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t('button')}</span>
        </button>
      </DrawerTrigger>
      <DrawerContent
        data-slot="about-drawer"
        data-song={song.id}
        data-theme={song.theme}
        style={themeStyle}
        className={cn(
          'fixed bottom-0 z-50 flex w-full flex-col items-center rounded-none border-none bg-[var(--about-bg)] !pb-0 text-[var(--about-ink)] transition-colors h-screen-safe',
          'sm:h-[calc(100%-40px)] sm:border-x sm:border-t sm:border-[var(--about-rule)]',
        )}
      >
        <DrawerTitle className="sr-only">{t('title')}</DrawerTitle>
        <DrawerDescription className="sr-only">
          {t('description')}
        </DrawerDescription>
        <DrawerClose asChild>
          <button
            type="button"
            className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center border border-[var(--about-rule)] bg-[var(--about-bg)] text-[var(--about-ink)] transition-colors hover:border-[var(--about-accent)] hover:bg-[var(--about-accent)] hover:text-[var(--about-accent-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--about-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--about-bg)] sm:right-6 sm:top-6"
            aria-label={t('close')}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </DrawerClose>
        <div className="mt-6 flex h-full w-full max-w-[960px] flex-grow flex-col overflow-y-auto px-1 sm:mt-10 sm:scrollbar-none">
          <div className="flex items-end justify-between border-b border-[var(--about-rule)] px-4 pb-5 sm:px-8">
            <div>
              <p className="text-xs font-semibold uppercase text-[var(--about-link)]">
                {t('eyebrow')}
              </p>
              <p
                className={cn(
                  'mt-1 text-5xl leading-none sm:text-7xl',
                  bodoni72OldstyleBook.className,
                )}
              >
                Haonan Su
              </p>
            </div>
            <p className="hidden max-w-[260px] text-right text-sm leading-6 text-[var(--about-ink)] opacity-70 [line-break:strict] [text-wrap:balance] sm:block">
              {t('summary')}
            </p>
          </div>
          <AboutDrawerBody intro={intro} />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
