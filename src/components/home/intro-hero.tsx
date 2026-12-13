'use client';

import type { CSSProperties } from 'react';

import Link from 'next/link';

import { ArrowDown, BookOpen, FileText, Mail } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { MemoLink } from '@/features/blog/ui/memo-navigation';
import { bodoni72OldstyleBook, notoSerif } from '@/fonts';
import { cdn, cn } from '@/lib/utils';
import { useSongStore } from '@/providers/song-store-provider';
import { TooltipProvider } from '../ui/tooltip';
import type { RenderedArticle } from '@/features/blog/ui/markdown';

import { AboutDrawer } from './about-drawer';
import { ActionTooltip } from './action-tooltip';
import { heroActionClass } from './hero-styles';
import { LyricsSceneLoader } from './lyrics-scene-loader';
import { LanguageSwitcher } from './language-switcher';
import { DepthEntrance, HeroEntryStage, StoryParallax } from './motion';
import { RoleTicker } from './role-ticker';

export function IntroHero({ about }: { about: RenderedArticle }) {
  const t = useTranslations('Hero');
  const blog = useTranslations('Blog');
  const song = useSongStore((state) => state.song);
  const themeStyle = {
    '--hero-bg': song.colors.background,
    '--hero-ink': song.colors.ink,
    '--hero-accent': song.colors.accent,
    '--hero-signal': song.colors.signal,
    '--hero-rule': song.colors.rule,
  } as CSSProperties;

  return (
    <section
      id="top"
      className="relative h-[100svh] min-h-[560px] overflow-hidden bg-[var(--hero-bg)] text-[var(--hero-ink)]"
      aria-labelledby="hero-title"
      data-song={song.id}
      style={themeStyle}
    >
      <LyricsSceneLoader />
      <HeroEntryStage theme={song.theme} />

      <div className="pointer-events-none relative z-10 mx-auto flex h-full w-full max-w-[1440px] flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)] sm:px-8 lg:px-12">
        <header className="h-20 shrink-0">
          <StoryParallax layer="far" className="h-full">
            <DepthEntrance
              cue="navigation"
              depth="front"
              reveal="down"
              className="pointer-events-auto flex h-full items-center"
            >
              <Link
                href="#top"
                className="text-sm font-bold uppercase text-[var(--hero-ink)] transition-colors hover:text-[var(--hero-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hero-accent)]"
              >
                HN / 2026
              </Link>
              <p className="ml-8 hidden text-xs uppercase tracking-[0.08em] text-[var(--hero-ink)] opacity-75 min-[860px]:block">
                Santa Clara · 37.35° N
              </p>
              <TooltipProvider delayDuration={150}>
                <nav
                  className="ml-auto flex items-center gap-1.5 whitespace-nowrap min-[360px]:gap-3 lg:gap-4"
                  aria-label={t('primaryNavigation')}
                >
                  <ActionTooltip label={blog('title')}>
                    <MemoLink
                      className={heroActionClass}
                      href={`/blog?song=${song.id}`}
                      aria-label={blog('title')}
                    >
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                      <span className="hidden sm:inline">{blog('title')}</span>
                    </MemoLink>
                  </ActionTooltip>
                  <ActionTooltip label={t('resume')}>
                    <Link
                      className={heroActionClass}
                      href={cdn('bXNreXVyaW5hLWN2.pdf')}
                      target="_blank"
                      aria-label={t('openResume')}
                    >
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      <span className="hidden sm:inline">{t('resume')}</span>
                    </Link>
                  </ActionTooltip>
                  <ActionTooltip label={t('email')}>
                    <Link
                      className={heroActionClass}
                      href="mailto:haonan.su@outlook.com"
                      aria-label={t('emailHaonan')}
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span className="hidden sm:inline">{t('email')}</span>
                    </Link>
                  </ActionTooltip>
                  <LanguageSwitcher />
                  <AboutDrawer about={about} />
                </nav>
              </TooltipProvider>
            </DepthEntrance>
          </StoryParallax>
        </header>

        <div className="pointer-events-none absolute inset-0">
          <StoryParallax
            layer="far"
            className="absolute left-5 top-[15%] text-xs font-semibold uppercase text-[var(--hero-accent)] opacity-80 sm:left-8 sm:top-[17%] sm:text-sm lg:left-12"
          >
            <DepthEntrance cue="greeting" reveal="left">
              <p>{t('greeting')}</p>
            </DepthEntrance>
          </StoryParallax>
          <h1
            id="hero-title"
            className={cn(
              'absolute inset-0 whitespace-nowrap leading-[0.78]',
              bodoni72OldstyleBook.className,
            )}
            aria-label="Haonan Su"
          >
            <StoryParallax
              as="span"
              layer="near"
              className="absolute left-5 top-[18%] text-[4.6rem] text-[var(--hero-ink)] sm:left-8 sm:top-[20%] sm:text-[8.25rem] lg:left-12 lg:text-[9.25rem]"
              style={{ textShadow: '0 0 24px var(--hero-bg)' }}
            >
              <DepthEntrance
                as="span"
                cue="titlePrimary"
                depth="front"
                reveal="up"
                aria-hidden="true"
              >
                Haonan
              </DepthEntrance>
            </StoryParallax>
            <StoryParallax
              as="span"
              layer="far"
              className="absolute right-5 top-[24%] text-[4.75rem] text-transparent opacity-80 sm:right-8 sm:top-[31%] sm:text-[9.25rem] lg:right-12 lg:text-[10.25rem]"
              style={{
                WebkitTextStroke: '1.2px var(--hero-ink)',
                textShadow: '0 0 22px var(--hero-bg)',
              }}
            >
              <DepthEntrance
                as="span"
                cue="titleSecondary"
                depth="back"
                reveal="down"
                aria-hidden="true"
              >
                Su<span className="text-[var(--hero-accent)]">.</span>
              </DepthEntrance>
            </StoryParallax>
          </h1>
          <StoryParallax
            as="span"
            layer="middle"
            className={cn(
              'absolute left-5 top-[43%] flex items-center gap-2 text-sm font-semibold text-[var(--hero-accent)] [text-orientation:mixed] [writing-mode:horizontal-tb] sm:left-auto sm:right-8 sm:top-[52%] sm:block sm:[text-orientation:upright] sm:[writing-mode:vertical-rl] lg:right-12',
              notoSerif.className,
            )}
          >
            <DepthEntrance
              as="span"
              cue="soundtrack"
              depth="surface"
              reveal="left"
            >
              <span>{song.title}</span>
              <span className="font-sans text-[0.7rem] font-medium uppercase opacity-80 sm:mt-3">
                {song.artist}
              </span>
            </DepthEntrance>
          </StoryParallax>
        </div>

        <div className="min-h-0 flex-1" />

        <StoryParallax layer="near" className="shrink-0">
          <DepthEntrance
            cue="footer"
            depth="front"
            reveal="up"
            className={cn(
              'flex items-end justify-between gap-6',
              song.theme === 'rain-night' && 'sm:pb-28 lg:pb-32',
            )}
          >
            <RoleTicker />
            <a
              href="#atlas"
              className="pointer-events-auto mb-2 hidden shrink-0 items-center gap-2 border-b border-[var(--hero-rule)] pb-1 text-sm font-medium text-[var(--hero-ink)] transition-colors hover:border-[var(--hero-accent)] hover:text-[var(--hero-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hero-accent)] sm:flex"
            >
              {t('atlas')}
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </DepthEntrance>
        </StoryParallax>
      </div>
    </section>
  );
}
