import { X } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { blogLocale, blogMetadata } from '@/features/blog/metadata';
import {
  blogHref,
  posts,
  postTags,
  tags,
  type BlogQuery,
} from '@/features/blog/posts';
import { BlogFrame, getBlogSong } from '@/features/blog/ui/blog-frame';
import { MemoFooter, MemoHeading } from '@/features/blog/ui/blog-preview';
import { PostSummary } from '@/features/blog/ui/post-summary';
import { Link } from '@/i18n/navigation';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<BlogQuery>;
};

export async function generateMetadata({ params }: Props) {
  const locale = blogLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'Blog' });
  return blogMetadata(locale, t('title'), t('description'));
}

export default async function BlogPage({ params, searchParams }: Props) {
  const locale = blogLocale((await params).locale);
  setRequestLocale(locale);
  const query = await searchParams;
  const song = getBlogSong(query);
  const selected = tags.find((tag) => tag === query.tag);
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
