type LanguageRecord = { code: string; offlineFallback?: boolean };

/** True when `lang` looks like a language but the list in hand is only the offline fa/en fallback. */
export function isLanguageListUnverified(lang: string, languages: LanguageRecord[]): boolean {
  return /^[a-z]{2}$/.test(lang) && languages.some((language) => language.offlineFallback === true);
}
