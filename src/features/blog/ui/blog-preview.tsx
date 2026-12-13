import { ArrowRight, ArrowUp } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { SiteFooter } from '@/components/home/site-footer';
import type { SongDefinition } from '@/components/home/songs';
import { bodoni72OldstyleBook, notoSerif } from '@/fonts';
import { MemoLink } from './memo-navigation';
import { memoShared } from './memo-shared';
import { blogHref, posts } from '../posts';
import { blogColors } from './blog-frame';
import { PostSummary } from './post-summary';
import styles from './entrance.module.css';

export function MemoHeading({ as: Heading }: { as: 'h1' | 'h2' }) {
  const t = useTranslations('Blog');
  const locale = useLocale();
  const font =
    locale === 'en'
      ? bodoni72OldstyleBook.className
      : locale === 'ja'
        ? notoSerif.className
        : 'font-serif';
  return (
    <Heading
      id="blog-title"
      {...memoShared('heading')}
      // Same size and line as the Places title, so the sections read as a set.
      className={`${font} text-[clamp(2.65rem,7vw,6.4rem)] tracking-[-0.035em] ${locale === 'en' ? 'leading-[0.88]' : 'leading-none'}`}
    >
      {t('title')}
      <span
        aria-hidden
        className={`${bodoni72OldstyleBook.className} text-[var(--accent)]`}
      >
        .
      </span>
    </Heading>
  );
}

export function BlogPreview({ song }: { song: SongDefinition }) {
  const t = useTranslations('Blog');
  const [latest] = posts;
  if (!latest) return null;
  return (
    <section
      id="blog"
      aria-labelledby="blog-title"
      style={blogColors(song)}
      className={`${styles.preview} relative mx-auto max-w-[1376px] px-4 pb-5 pt-12 text-[var(--ink)] sm:px-8 lg:flex lg:min-h-svh lg:flex-col lg:px-12 lg:pt-8 [&_a:focus-visible]:outline-[var(--link)] [&_a]:outline-offset-4 [&_a]:transition-colors [&_a]:duration-150`}
    >
      <header className="flex items-end justify-between border-t border-[var(--rule)] pb-6 pt-5 lg:pb-9 lg:pt-7">
        <MemoHeading as="h2" />
        <MemoLink
          href={blogHref(song.id)}
          className="inline-flex min-h-10 items-center gap-3 text-sm font-medium hover:text-[var(--link)]"
        >
          {t('archive')} <ArrowRight className="size-4" aria-hidden />
        </MemoLink>
      </header>
      <PostSummary post={latest} song={song} preview />
      {/* The last section closes the page: at least a screen tall on desktop,
          with the site footer settling at the bottom. */}
      <div className="mt-16 sm:mt-24 lg:mt-auto lg:pt-24">
        <SiteFooter song={song} year={latest.date.slice(0, 4)} />
      </div>
    </section>
  );
}

/** Signs off the Memo section on the homepage and the index alike. */
export function MemoFooter({ className = '' }: { className?: string }) {
  const t = useTranslations('Blog');
  const year = posts[0]?.date.slice(0, 4) ?? '';
  return (
    <footer
      className={`flex items-center justify-between border-t border-[var(--rule)] pt-4 text-xs font-medium uppercase tracking-widest text-[var(--muted)] ${className}`}
    >
      <span>Haonan Su / {year}</span>
      <a
        href="#top"
        className="inline-flex min-h-11 items-center gap-2 hover:text-[var(--link)]"
      >
        {t('top')} <ArrowUp className="size-4" aria-hidden />
      </a>
    </footer>
  );
}
