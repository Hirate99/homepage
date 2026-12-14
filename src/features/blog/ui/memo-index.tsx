import { X } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { findSong, Songs } from '@/components/home/songs';
import type { Locale } from '@/i18n/locales';
import { Link } from '@/i18n/navigation';
import { blogLocale, blogMetadata } from '../metadata';
import { blogHref, posts, postTags, type BlogTag } from '../posts';
import { BlogFrame } from './blog-frame';
import { MemoFooter, MemoHeading } from './blog-preview';
import { PostSummary } from './post-summary';

/** The params of the prerendered Memo index, `/[locale]/memo/[song]`. */
export type MemoIndexParams = { locale: string; song: string };

export async function memoIndexMetadata({ locale }: MemoIndexParams) {
  const t = await getTranslations({
    locale: blogLocale(locale),
    namespace: 'Blog',
  });
  return blogMetadata(blogLocale(locale), t('title'), t('description'));
}

export async function MemoIndex({
  locale,
  song: songId,
  tag: selected,
}: MemoIndexParams & { tag?: BlogTag }) {
  const lang: Locale = blogLocale(locale);
  setRequestLocale(lang);
  const song = findSong(songId) ?? Songs[0];
  const t = await getTranslations('Blog');
  const visible = selected
    ? posts.filter((post) => postTags(post).includes(selected))
    : posts;
  return (
    <BlogFrame song={song} tag={selected}>
      <div className="mx-auto max-w-[1280px] border-t border-[var(--rule)]">
        <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pb-8 pt-9 sm:pb-12 sm:pt-16">
          <MemoHeading as="h1" />
          {selected && (
            <Link
              href={blogHref(song.id)}
              aria-label={t('clearFilter', { tag: t(`tags.${selected}`) })}
              scroll={false}
              className="flex min-h-10 items-center gap-3 border-b border-[var(--rule)] text-sm font-medium hover:text-[var(--link)]"
            >
              {t(`tags.${selected}`)} <X className="size-4" aria-hidden />
            </Link>
          )}
        </header>
        <div className="divide-y divide-[var(--rule)] [&>article+article]:pt-12 [&>article]:pb-12">
          {visible.map((post) => (
            <PostSummary key={post.slug} post={post} song={song} />
          ))}
        </div>
        <MemoFooter className="mt-12 sm:mt-16" />
      </div>
    </BlogFrame>
  );
}
