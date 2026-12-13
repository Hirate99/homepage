'use client';

import { type CSSProperties, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

import { Check, Languages } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import {
  getHrefWithoutTransientSong,
  getLocaleSwitchHref,
  TRANSIENT_LOCALE_SWITCH_PARAM,
} from '@/i18n/language-navigation';
import { type Locale, localeDetails, locales } from '@/i18n/locales';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { useSongStore } from '@/providers/song-store-provider';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';

import { heroActionClass } from './hero-styles';
import type { SongColors } from './songs/types';

export function LanguageSwitcher() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const song = useSongStore((state) => state.song);
  const href = getLocaleSwitchHref(pathname, searchParams, song.id);
  const shouldClearTransientSong =
    searchParams.get(TRANSIENT_LOCALE_SWITCH_PARAM) === '1';

  useEffect(() => {
    if (!shouldClearTransientSong) {
      return;
    }

    const cleanHref = getHrefWithoutTransientSong(window.location.href);

    if (cleanHref) {
      window.history.replaceState(window.history.state, '', cleanHref);
    }
  }, [shouldClearTransientSong]);

  return <LanguageMenu href={href} colors={song.colors} />;
}

export function LanguageMenu({
  href,
  colors,
}: {
  href: string;
  colors: Pick<SongColors, 'background' | 'ink' | 'accent' | 'rule'>;
}) {
  const locale = useLocale();
  const [hash, setHash] = useState('');
  const t = useTranslations('LanguageSwitcher');
  const languageMenuStyle = {
    '--language-bg': colors.background,
    '--language-ink': colors.ink,
    '--language-accent': colors.accent,
    '--language-rule': colors.rule,
    '--language-hover': `color-mix(in srgb, ${colors.accent} 18%, ${colors.background})`,
  } as CSSProperties;

  return (
    <Popover
      onOpenChange={(open) => {
        if (open) setHash(window.location.hash);
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          className={heroActionClass}
          aria-label={t('label')}
          title={t('label')}
        >
          <Languages className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase">
            {localeDetails[locale].shortName}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        style={languageMenuStyle}
        className="w-40 rounded-none border border-[var(--language-rule)] bg-[var(--language-bg)] p-1 text-[var(--language-ink)] shadow-lg"
      >
        <nav aria-label={t('label')}>
          <ul>
            {locales.map((optionLocale) => (
              <LanguageOption
                key={optionLocale}
                href={href + hash}
                locale={optionLocale}
                current={optionLocale === locale}
                label={localeDetails[optionLocale].nativeName}
                shortLabel={localeDetails[optionLocale].shortName}
                accessibleLabel={
                  optionLocale === locale
                    ? t('currentLanguage', {
                        language: localeDetails[optionLocale].nativeName,
                      })
                    : t('switchTo', {
                        language: localeDetails[optionLocale].nativeName,
                      })
                }
              />
            ))}
          </ul>
        </nav>
      </PopoverContent>
    </Popover>
  );
}

function LanguageOption({
  href,
  locale,
  current,
  label,
  shortLabel,
  accessibleLabel,
}: {
  href: string;
  locale: Locale;
  current: boolean;
  label: string;
  shortLabel: string;
  accessibleLabel: string;
}) {
  return (
    <li>
      <Link
        className={cn(
          'flex min-h-10 items-center gap-3 px-3 py-2 text-sm text-[var(--language-ink)] transition-colors hover:bg-[var(--language-hover)] focus-visible:bg-[var(--language-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--language-accent)]',
          current && 'bg-[var(--language-hover)] font-semibold',
        )}
        href={href}
        locale={locale}
        hrefLang={locale}
        lang={locale}
        aria-current={current ? 'page' : undefined}
        aria-label={accessibleLabel}
      >
        <span className="w-4" aria-hidden="true">
          {current && <Check className="h-4 w-4" />}
        </span>
        <span>{label}</span>
        <span
          className="ml-auto text-[0.7rem] font-semibold uppercase opacity-75"
          aria-hidden="true"
        >
          {shortLabel}
        </span>
      </Link>
    </li>
  );
}
