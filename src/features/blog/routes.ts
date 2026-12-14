import { Songs } from '@/components/home/songs';
import { locales } from '@/i18n/locales';
import { tags } from './posts';

/**
 * Memo pages vary only by locale, palette (`song`) and tag, so every variant
 * is prerendered at build time under an internal path. The middleware rewrites
 * the public URLs onto it; visitors never see these paths:
 *
 *   /zh/blog?song=rain&tag=lean        -> /zh/memo/rain/tag/lean
 *   /zh/blog/lean-proofs?song=rain     -> /zh/memo/rain/post/lean-proofs
 *
 * Prerendered, they are served from the static cache without starting the
 * Next server, which is what makes a cold Worker answer them quickly.
 */
export const MEMO_PREFIX = 'memo';

const blogPath = new RegExp(`^/(${locales.join('|')})/blog(?:/([^/]+))?/?$`);
const memoPath = new RegExp(`^/(${locales.join('|')})/${MEMO_PREFIX}(?:/|$)`);

type Query = Pick<URLSearchParams, 'getAll'>;

/** The one value of a query key, as the pages read it; repeated keys count as unset. */
function single(query: Query, key: string) {
  const values = query.getAll(key);
  return values.length === 1 ? values[0] : undefined;
}

/** The palette a Memo URL shows: its valid `song`, else the first song. */
export function memoSong(song: string | undefined) {
  return (Songs.find((entry) => entry.id === song) ?? Songs[0]).id;
}

/**
 * The internal path that renders a public Memo URL, or `null` when the
 * pathname is not a Memo page. Unknown slugs map to a path that is not
 * prerendered, so they 404 as before.
 */
export function memoRewritePath(pathname: string, query: Query) {
  const match = blogPath.exec(pathname);
  if (!match) return null;
  const [, locale, slug] = match;
  const base = `/${locale}/${MEMO_PREFIX}/${memoSong(single(query, 'song'))}`;
  if (slug) return `${base}/post/${encodeURIComponent(decodeSlug(slug))}`;
  const tag = single(query, 'tag');
  return tags.some((entry) => entry === tag) ? `${base}/tag/${tag}` : base;
}

/** Whether a request asks for an internal Memo path directly. */
export function isInternalMemoPath(pathname: string) {
  return memoPath.test(pathname);
}

function decodeSlug(slug: string) {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}
