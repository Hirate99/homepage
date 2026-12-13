import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';

import { locales, type Locale } from '@/i18n/locales';
import {
  getAlternateOpenGraphLocales,
  getLanguageAlternates,
  getLocalizedUrl,
  localeMetadata,
  ogImage,
} from '@/i18n/metadata';
import type { Post } from './posts';

export function blogLocale(locale: string) {
  if (!hasLocale(locales, locale)) notFound();
  return locale;
}

export function blogMetadata(
  locale: Locale,
  title: string,
  description: string,
  post?: Post,
): Metadata {
  const path = post ? `/blog/${post.slug}` : '/blog';
  const canonical = getLocalizedUrl(locale, path);
  return {
    title: `${title} · Haonan Su`,
    ...(post?.source === 'ai-generated'
      ? { authors: null, creator: null }
      : {}),
    description,
    alternates: { canonical, languages: getLanguageAlternates(false, path) },
    openGraph: {
      ...(post
        ? { type: 'article', publishedTime: post.date }
        : { type: 'website' }),
      title,
      description,
      url: canonical,
      siteName: 'Haonan Su',
      locale: localeMetadata[locale].openGraphLocale,
      alternateLocale: getAlternateOpenGraphLocales(locale),
      images: [ogImage],
    },
    twitter: { card: 'summary', title, description, images: [ogImage] },
  };
}
