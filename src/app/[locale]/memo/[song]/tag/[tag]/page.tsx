import { notFound } from 'next/navigation';

import { tags } from '@/features/blog/posts';
import {
  MemoIndex,
  memoIndexMetadata,
  type MemoIndexParams,
} from '@/features/blog/ui/memo-index';

// Reached through /[locale]/blog?song=…&tag=…, rewritten by the middleware.
type Props = { params: Promise<MemoIndexParams & { tag: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return tags.map((tag) => ({ tag }));
}

export async function generateMetadata({ params }: Props) {
  return memoIndexMetadata(await params);
}

export default async function MemoTagPage({ params }: Props) {
  const { tag: value, ...rest } = await params;
  const tag = tags.find((entry) => entry === value);
  if (!tag) notFound();
  return <MemoIndex {...rest} tag={tag} />;
}
