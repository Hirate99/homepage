import type { CSSProperties, ReactNode } from 'react';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { heroActionClass } from '@/components/home/hero-styles';
import { PageCanvas } from '@/components/ui/page-canvas';
import { LanguageMenu } from '@/components/home/language-switcher';
import { findSong, Songs, type SongDefinition } from '@/components/home/songs';
import { blogHref, type BlogQuery, type BlogTag } from '../posts';
import {
  MemoBackLink,
  MemoCommit,
  MemoLink,
  MemoThemeLink,
} from './memo-navigation';
import { MemoWarmHome } from './memo-warm-home';

const back =
  'inline-flex items-center gap-2 whitespace-nowrap py-3 hover:text-[var(--link)] max-[360px]:text-xs';

const iconIn =
  'size-4 motion-safe:animate-[memo-icon-in_420ms_cubic-bezier(0.2,0.85,0.18,1)]';

export function getBlogSong({ song }: BlogQuery) {
  return findSong(typeof song === 'string' ? song : null) ?? Songs[0];
}

// Posts sit on a lighter sheet by day, so long reading stays comfortable.
function blogPaper(song: SongDefinition, reading: boolean) {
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

export function BlogFrame({
  song,
  slug,
  tag,
  children,
}: {
  song: SongDefinition;
  slug?: string;
  tag?: BlogTag;
  children: ReactNode;
}) {
  const t = useTranslations('Blog');
  const night = song.id === 'rain';
  const home = `/?song=${song.id}`;
  const mode = night ? t('day') : t('night');
  return (
    <div id="top" data-song={song.id} style={blogColors(song, !!slug)}>
      <PageCanvas color={blogPaper(song, !!slug)} dark={night} />
      <main className="min-h-svh bg-[var(--paper)] px-5 pb-12 text-[var(--ink)] sm:px-8 lg:px-12 [&_a:focus-visible]:outline-[var(--link)] [&_a]:outline-offset-4 [&_a]:transition-colors [&_a]:duration-150">
        <header className="mx-auto flex h-20 max-w-[1280px] items-center gap-3 text-sm sm:gap-6">
          <MemoLink
            href={home}
            className="whitespace-nowrap py-3 font-bold"
            aria-label={t('home')}
          >
            HN / 2026
          </MemoLink>
          {slug ? (
            <MemoBackLink
              className={back}
              home={home}
              index={blogHref(song.id)}
              homeLabel={t('home')}
              indexLabel={t('archive')}
              icon={<ArrowLeft className="size-4" aria-hidden />}
            />
          ) : (
            <MemoLink className={back} href={home}>
              <ArrowLeft className="size-4" aria-hidden />
              {t('home')}
            </MemoLink>
          )}
          {/* The page draws its own rule below the header, so the buttons show
              their underline only on hover, like the links beside them. */}
          <div className="ml-auto flex gap-3 [&_:is(a,button):hover]:border-[var(--hero-accent)] [&_:is(a,button)]:border-transparent">
            <MemoThemeLink
              className={heroActionClass}
              href={blogHref(night ? 'orange-day' : 'rain', { slug, tag })}
              aria-label={mode}
              title={mode}
            >
              {night ? (
                <Sun key="sun" className={iconIn} aria-hidden />
              ) : (
                <Moon key="moon" className={iconIn} aria-hidden />
              )}
            </MemoThemeLink>
            <LanguageMenu
              href={blogHref(song.id, { slug, tag })}
              colors={song.colors}
            />
          </div>
        </header>
        {children}
      </main>
      <MemoCommit token={song.id} />
      <MemoWarmHome song={song.id} home={home} />
    </div>
  );
}
