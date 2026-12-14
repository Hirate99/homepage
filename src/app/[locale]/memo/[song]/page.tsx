import {
  MemoIndex,
  memoIndexMetadata,
  type MemoIndexParams,
} from '@/features/blog/ui/memo-index';

// Reached through /[locale]/blog?song=…: the middleware rewrites the public
// URL here, so every palette is prerendered and served from the static cache.
type Props = { params: Promise<MemoIndexParams> };

export async function generateMetadata({ params }: Props) {
  return memoIndexMetadata(await params);
}

export default async function MemoIndexPage({ params }: Props) {
  return <MemoIndex {...await params} />;
}
