import type { MetadataRoute } from 'next';

import { posts } from '@/features/blog/posts';
import { getLanguageAlternates, getLocalizedUrl } from '@/i18n/metadata';
import { locales } from '@/i18n/locales';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', '/blog', ...posts.map((post) => `/blog/${post.slug}`)];
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: getLocalizedUrl(locale, path),
      alternates: { languages: getLanguageAlternates(true, path) },
    })),
  );
}
