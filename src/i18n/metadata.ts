import { defaultLocale, getLocalePath, type Locale, locales } from './locales';

export const siteUrl = 'https://mskyurina.top';
export const ogImage = 'https://r2.mskyurina.top/fumikiri-mo.webp';

export const localeMetadata = {
  en: {
    openGraphLocale: 'en_US',
    keywords: [
      'Haonan Su',
      'software engineer',
      'photographer',
      'Santa Clara',
      'homepage',
      'photo atlas',
    ],
  },
  zh: {
    openGraphLocale: 'zh_CN',
    keywords: [
      '苏浩南',
      '软件工程师',
      '摄影师',
      '圣克拉拉',
      '个人主页',
      '摄影图集',
    ],
  },
  ja: {
    openGraphLocale: 'ja_JP',
    keywords: [
      '蘇浩南',
      'ソフトウェアエンジニア',
      'フォトグラファー',
      'サンタクララ',
      'ホームページ',
      '写真アトラス',
    ],
  },
} satisfies Record<
  Locale,
  {
    openGraphLocale: string;
    keywords: string[];
  }
>;

export function getLocalizedUrl(locale: Locale, path = '') {
  return `${siteUrl}${getLocalePath(locale)}${path}`;
}

export function getLanguageAlternates(absolute = false, path = '') {
  const prefix = absolute ? siteUrl : '';
  const entries = locales.map(
    (locale) => [locale, `${prefix}${getLocalePath(locale)}${path}`] as const,
  );

  return {
    ...Object.fromEntries(entries),
    'x-default': `${prefix}${getLocalePath(defaultLocale)}${path}`,
  } as Record<Locale | 'x-default', string>;
}

export function getAlternateOpenGraphLocales(locale: Locale) {
  return locales
    .filter((candidate) => candidate !== locale)
    .map((candidate) => localeMetadata[candidate].openGraphLocale);
}
