import { ArrowUpRight, Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import type { SongDefinition } from '@/components/home/songs';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { blogHref, type Post } from '../posts';
import { MemoLink } from './memo-navigation';
import { memoShared } from './memo-shared';
import { ProofLandscape } from './proof-landscape';

export function PostMeta({ post, song }: { post: Post; song: SongDefinition }) {
  const t = useTranslations('Blog');
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium leading-6 text-[var(--muted)] sm:gap-x-4 sm:text-sm">
      <Link
        href={blogHref(song.id, { tag: post.category })}
        prefetch={false}
        className="relative z-10 border-r border-[var(--rule)] pr-3 font-semibold text-[var(--link)] underline-offset-4 hover:underline sm:pr-4"
      >
        {t(`tags.${post.category}`)}
      </Link>
      <time dateTime={post.date} className="font-mono tracking-wide">
        {post.date.replaceAll('-', '.')}
      </time>
      <span className="flex items-center gap-3 sm:gap-4">
        <span aria-hidden className="size-0.5 rounded-full bg-current" />
        {t('readingTime', { minutes: post.minutes })}
      </span>
      {post.source && (
        <Link
          href={blogHref(song.id, { tag: post.source })}
          prefetch={false}
          className="relative z-10 inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
        >
          <Sparkles className="size-3.5" aria-hidden />
          {t(`tags.${post.source}`)}
        </Link>
      )}
    </div>
  );
}

export function PostTopics({
  post,
  song,
}: {
  post: Post;
  song: SongDefinition;
}) {
  const t = useTranslations('Blog');
  return (
    <div className="flex flex-wrap gap-x-3 text-sm font-medium leading-7">
      {post.topics.map((tag) => (
        <Link
          key={tag}
          href={blogHref(song.id, { tag })}
          prefetch={false}
          className="relative z-10 text-[var(--link)] underline-offset-4 hover:underline"
        >
          #{t(`tags.${tag}`)}
        </Link>
      ))}
    </div>
  );
}

export function PostSummary({
  post,
  song,
  preview = false,
}: {
  post: Post;
  song: SongDefinition;
  preview?: boolean;
}) {
  const t = useTranslations('Blog');
  const { title, summary } = post.copy[useLocale()];
  const Heading = preview ? 'h3' : 'h2';
  return (
    <article
      className={cn(
        'group relative grid items-center gap-7 sm:gap-10 lg:gap-16',
        post.cover && 'md:grid-cols-[1fr_1.05fr]',
      )}
    >
      {post.cover === 'composition' && (
        <div
          {...memoShared('cover', post.slug)}
          className="overflow-hidden rounded-[18px] border border-[var(--rule)] sm:rounded-[24px]"
        >
          <div className="motion-safe:transition-transform motion-safe:duration-700 motion-safe:[transition-timing-function:cubic-bezier(0.2,0.85,0.18,1)] motion-safe:group-hover:scale-[1.025]">
            <ProofLandscape night={song.id === 'rain'} />
          </div>
        </div>
      )}
      <div className="max-w-[42rem]">
        <PostMeta post={post} song={song} />
        <Heading className="mb-4 mt-4 text-balance font-serif text-[clamp(1.85rem,3.25vw,3.15rem)] leading-[1.24] tracking-[-0.035em] lg:mt-6">
          <MemoLink
            href={blogHref(song.id, { slug: post.slug })}
            className="transition-colors after:absolute after:inset-0 hover:text-[var(--link)] focus-visible:text-[var(--link)]"
          >
            <span {...memoShared('title', post.slug)} className="inline-block">
              {title}
            </span>
          </MemoLink>
        </Heading>
        <p className="max-w-[34rem] text-pretty leading-[1.85] text-[var(--muted)] sm:text-lg">
          {summary}
        </p>
        <div className="mt-5 flex max-w-[34rem] flex-wrap items-center justify-between gap-3 lg:mt-9">
          <PostTopics post={post} song={song} />
          <span
            className="inline-flex items-center gap-3 border-b border-[var(--accent)] pb-1.5 text-sm font-semibold"
            aria-hidden
          >
            {t('read')}
            <ArrowUpRight className="size-4 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
