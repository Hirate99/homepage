// Collections store the country as the English long name returned by the
// geocoder (e.g. "United States"). Map it back to an ISO 3166 region code via
// Intl so it can be displayed in the visitor's locale without a lookup table.

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

let regionCodeByEnglishName: Map<string, string> | null = null;
const displayNamesByLocale = new Map<string, Intl.DisplayNames | null>();

function normalize(name: string) {
  return name.trim().toLocaleLowerCase('en');
}

function getRegionCodeIndex() {
  if (regionCodeByEnglishName) {
    return regionCodeByEnglishName;
  }

  const index = new Map<string, string>();
  try {
    const englishNames = new Intl.DisplayNames(['en'], {
      type: 'region',
      fallback: 'none',
    });
    for (const first of ALPHABET) {
      for (const second of ALPHABET) {
        const code = `${first}${second}`;
        const name = englishNames.of(code);
        if (name && !index.has(normalize(name))) {
          index.set(normalize(name), code);
        }
      }
    }
  } catch {
    // Intl.DisplayNames unavailable: leave names untranslated.
  }

  regionCodeByEnglishName = index;
  return index;
}

function getDisplayNames(locale: string) {
  if (!displayNamesByLocale.has(locale)) {
    try {
      displayNamesByLocale.set(
        locale,
        new Intl.DisplayNames([locale], { type: 'region', fallback: 'none' }),
      );
    } catch {
      displayNamesByLocale.set(locale, null);
    }
  }
  return displayNamesByLocale.get(locale) ?? null;
}

export function localizeCountryName(name: string, locale: string) {
  if (!name || locale.toLowerCase().startsWith('en')) {
    return name;
  }

  const code = getRegionCodeIndex().get(normalize(name));
  if (!code) {
    return name;
  }

  return getDisplayNames(locale)?.of(code) ?? name;
}
