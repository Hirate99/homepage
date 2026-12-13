import type { Locale } from '@/i18n/locales';
import type messages from '../../../messages/en.json';

export type BlogTag = keyof typeof messages.Blog.tags;

export interface Post {
  slug: string;
  date: string;
  minutes: number;
  category: BlogTag;
  topics: BlogTag[];
  source?: BlogTag;
  cover?: 'composition';
  copy: Record<Locale, { title: string; summary: string }>;
}

export const posts: Post[] = [
  {
    slug: 'lean-proofs',
    date: '2026-12-12',
    minutes: 8,
    category: 'explainer',
    topics: ['lean', 'formalProof'],
    source: 'ai-generated',
    cover: 'composition',
    copy: {
      zh: {
        title: 'Lean 怎么知道证明是对的？',
        summary:
          '从 TypeScript 的类型检查说起，看看 Lean 如何用函数表示数学证明。',
      },
      en: {
        title: 'How does Lean check a proof?',
        summary:
          'From type checking in TypeScript to writing a function that proves a theorem in Lean.',
      },
      ja: {
        title: 'Lean はどうやって証明を確かめるのか',
        summary:
          'TypeScript の型検査を手がかりに、Lean で数学の証明を関数として表す仕組みをたどる。',
      },
    },
  },
];

posts.sort((a, b) => b.date.localeCompare(a.date));
export function postTags(post: Post) {
  return [post.category, ...post.topics, ...(post.source ? [post.source] : [])];
}

export const tags = Array.from(new Set(posts.flatMap(postTags)));

export type BlogQuery = { song?: string | string[]; tag?: string | string[] };

export function blogHref(
  songId: string,
  options: { slug?: string; tag?: BlogTag } = {},
) {
  const path = options.slug ? `/blog/${options.slug}` : '/blog';
  const query = new URLSearchParams({ song: songId });
  if (options.tag) query.set('tag', options.tag);
  return `${path}?${query}`;
}
