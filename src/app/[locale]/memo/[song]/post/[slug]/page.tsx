import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUp } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { blogLocale, blogMetadata } from '@/features/blog/metadata';
import { findSong, Songs } from '@/components/home/songs';
import { blogHref, posts } from '@/features/blog/posts';
import { BlogFrame } from '@/features/blog/ui/blog-frame';
import { Contents } from '@/features/blog/ui/contents';
import { renderArticle } from '@/features/blog/ui/markdown';
import { PostMeta, PostTopics } from '@/features/blog/ui/post-summary';
import { ProofLandscape } from '@/features/blog/ui/proof-landscape';
import { MemoLink } from '@/features/blog/ui/memo-navigation';
import { memoShared } from '@/features/blog/ui/memo-shared';

// Reached through /[locale]/blog/[slug]?song=…: the middleware rewrites the
// public URL here, so every post and palette is prerendered.
type Props = {
  params: Promise<{ locale: string; song: string; slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

async function resolvePost(params: Props['params']) {
  const { locale, song, slug } = await params;
  const post = posts.find((entry) => entry.slug === slug);
  if (!post) notFound();
  return { locale: blogLocale(locale), post, song: findSong(song) ?? Songs[0] };
}

export async function generateMetadata({ params }: Props) {
  const { locale, post } = await resolvePost(params);
  const { title, summary } = post.copy[locale];
  return blogMetadata(locale, title, summary, post);
}

export default async function ArticlePage({ params }: Props) {
  const { locale, post, song } = await resolvePost(params);
  setRequestLocale(locale);
  const { title } = post.copy[locale];
  const source = (
    await import(`@/features/blog/content/${post.slug}.${locale}.md`)
  ).default;
  const { sections, content } = renderArticle(source);
  const t = await getTranslations('Blog');
  return (
    <BlogFrame song={song} slug={post.slug}>
      <article className="mx-auto max-w-[1280px] border-t border-[var(--rule)]">
        <header className="mx-auto flex max-w-[720px] flex-col items-center justify-between gap-6 border-b border-[var(--rule)] py-7 lg:max-w-[1100px] lg:flex-row lg:gap-12 lg:py-16">
          <div className="mx-auto w-full max-w-[720px] lg:mx-0">
            <PostMeta post={post} song={song} />
            <h1 className="mb-5 mt-5 text-balance font-serif text-[clamp(2.15rem,4vw,3.65rem)] leading-[1.2] tracking-[-0.035em]">
              <span
                {...memoShared('title', post.slug)}
                className="inline-block"
              >
                {title}
              </span>
            </h1>
            <PostTopics post={post} song={song} />
          </div>
          {post.cover === 'composition' && (
            <div
              {...memoShared('cover', post.slug)}
              className="w-full shrink-0 overflow-hidden rounded-2xl border border-[var(--rule)] lg:w-[32%]"
            >
              <ProofLandscape night={song.id === 'rain'} />
            </div>
          )}
        </header>
        <div className="mx-auto grid max-w-[720px] gap-6 pb-12 pt-3 lg:max-w-[1100px] lg:grid-cols-[minmax(0,15rem)_minmax(0,45rem)] lg:gap-12 lg:pt-12 xl:gap-20">
          <Contents sections={sections} />
          {content}
        </div>
        <footer className="mx-auto flex max-w-[1100px] justify-between border-t border-[var(--rule)] pt-5 text-sm">
          <MemoLink
            href={blogHref(song.id)}
            className="flex min-h-11 items-center gap-2 hover:text-[var(--link)]"
          >
            <ArrowLeft className="size-4" aria-hidden /> {t('archive')}
          </MemoLink>
          <a
            href="#top"
            className="flex min-h-11 items-center gap-2 hover:text-[var(--link)]"
          >
            {t('top')} <ArrowUp className="size-4" aria-hidden />
          </a>
        </footer>
      </article>
    </BlogFrame>
  );
}
