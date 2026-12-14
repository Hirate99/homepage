'use client';

import { useRef, type ReactNode } from 'react';

import { ArrowUp, ArrowUpRight, Info, Mail, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { bodoni72OldstyleBook } from '@/fonts';
import { Contents } from '@/features/blog/ui/contents';
import { blogColors } from '@/features/blog/ui/colors';
import type { RenderedArticle } from '@/features/blog/ui/markdown';
import { cdn, cn } from '@/lib/utils';
import { useSongStore } from '@/providers/song-store-provider';
import { OverlayScrollbar } from '../ui/overlay-scrollbar';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '../ui/drawer';
import { heroActionClass } from './hero-styles';
import { GitHubIcon, InstagramIcon, LinkedInIcon } from './social-icons';

const contactClass =
  'inline-flex min-h-10 items-center gap-2 hover:text-[var(--link)] [&>svg]:shrink-0';

function Contact({
  href,
  children,
  external = true,
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      className={contactClass}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
    </a>
  );
}

/**
 * The profile, laid out like a Memo article: the same paper and type, a
 * numbered outline beside the text, and the ways to get in touch up top.
 * `about` is the intro Markdown, rendered on the server.
 */
export function AboutDrawer({ about }: { about: RenderedArticle }) {
  const t = useTranslations('About');
  const hero = useTranslations('Hero');
  const footer = useTranslations('Footer');
  const blog = useTranslations('Blog');
  const song = useSongStore((state) => state.song);
  const scroller = useRef<HTMLDivElement>(null);

  return (
    <Drawer shouldScaleBackground={false}>
      <DrawerTrigger asChild>
        <button className={heroActionClass} aria-label={t('open')}>
          <Info className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t('button')}</span>
        </button>
      </DrawerTrigger>
      <DrawerContent
        data-slot="about-drawer"
        data-song={song.id}
        style={blogColors(song, true)}
        className={cn(
          'fixed bottom-0 z-50 flex w-full flex-col rounded-none border-none bg-[var(--paper)] !pb-0 text-[var(--ink)] transition-colors h-screen-safe',
          'sm:h-[calc(100%-40px)] sm:rounded-t-2xl sm:border-x sm:border-t sm:border-[var(--rule)]',
          '[&>[data-vaul-handle]]:bg-[var(--rule)]',
        )}
      >
        <DrawerTitle className="sr-only">{t('title')}</DrawerTitle>
        <DrawerDescription className="sr-only">
          {t('description')}
        </DrawerDescription>
        <DrawerClose asChild>
          <button
            type="button"
            className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full border border-[var(--rule)] bg-[var(--paper)] transition-colors hover:border-[var(--link)] hover:text-[var(--link)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--link)] sm:right-6 sm:top-6"
            aria-label={t('close')}
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </DrawerClose>
        <div
          ref={scroller}
          className="overlay-scroll-host h-full w-full flex-grow select-text overflow-y-auto overscroll-contain px-5 sm:px-8 lg:px-12 [&_a:focus-visible]:outline-[var(--link)] [&_a]:outline-offset-4 [&_a]:transition-colors [&_a]:duration-150"
        >
          <article className="mx-auto max-w-[1100px]">
            <header className="mx-auto flex max-w-[720px] flex-col gap-7 border-b border-[var(--rule)] pb-8 pt-10 lg:max-w-none lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:pb-14 lg:pt-16">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--link)]">
                  {t('eyebrow')}
                </p>
                <p
                  className={cn(
                    'mt-4 text-[clamp(3rem,7vw,5.5rem)] leading-[0.92] tracking-[-0.035em]',
                    bodoni72OldstyleBook.className,
                  )}
                >
                  Haonan Su<span className="text-[var(--accent)]">.</span>
                </p>
                <p className="mt-5 max-w-[34rem] text-pretty text-base leading-7 text-[var(--muted)] sm:text-lg">
                  {t('summary')}
                </p>
              </div>
              <nav
                aria-label={footer('elsewhere')}
                className="grid shrink-0 grid-cols-2 gap-x-8 text-sm sm:flex sm:flex-wrap sm:gap-x-6 lg:grid lg:grid-cols-2 lg:gap-x-8"
              >
                <Contact href="mailto:haonan.su@outlook.com" external={false}>
                  <Mail className="size-4" aria-hidden /> {hero('email')}
                </Contact>
                <Contact href={cdn('bXNreXVyaW5hLWN2.pdf')}>
                  <ArrowUpRight className="size-4" aria-hidden />{' '}
                  {hero('resume')}
                </Contact>
                <Contact href="https://github.com/Hirate99">
                  <GitHubIcon className="size-4" /> {footer('github')}
                </Contact>
                <Contact href="https://www.linkedin.com/in/haonansu/">
                  <LinkedInIcon className="size-4" /> {footer('linkedin')}
                </Contact>
                <Contact href="https://www.instagram.com/mskyurina/">
                  <InstagramIcon className="size-4" /> {footer('instagram')}
                </Contact>
              </nav>
            </header>
            <div className="mx-auto grid max-w-[720px] gap-6 pb-12 pt-3 lg:max-w-[1100px] lg:grid-cols-[minmax(0,15rem)_minmax(0,45rem)] lg:gap-12 lg:pt-12 xl:gap-20">
              <Contents sections={about.sections} local />
              {about.content}
            </div>
            <footer className="mx-auto flex max-w-[1100px] items-center justify-between border-t border-[var(--rule)] pb-8 pt-4 text-xs font-medium uppercase tracking-widest text-[var(--muted)]">
              <span>Haonan Su / Santa Clara</span>
              <button
                type="button"
                className="inline-flex min-h-11 items-center gap-2 uppercase tracking-widest hover:text-[var(--link)]"
                onClick={() =>
                  scroller.current?.scrollTo({ top: 0, behavior: 'smooth' })
                }
              >
                {blog('top')} <ArrowUp className="size-4" aria-hidden />
              </button>
            </footer>
          </article>
        </div>
        <OverlayScrollbar target={scroller} />
      </DrawerContent>
    </Drawer>
  );
}
