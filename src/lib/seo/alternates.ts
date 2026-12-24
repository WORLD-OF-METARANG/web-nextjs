const SITE_ORIGIN = "https://metarang.com";

const HREFLANG_BY_CODE: Readonly<Record<string, string>> = {
  fa: "fa-IR",
  en: "en-US",
  ar: "ar",
  ru: "ru",
  zh: "zh-CN",
  ja: "ja",
  tr: "tr",
};

type ActiveLanguage = { code?: unknown };

/**
 * Build alternate URLs only from the active language records returned by the
 * translations API. Use this only for equivalent static routes; dynamic
 * content routes must not infer translations by swapping locale prefixes.
 */
export function buildStaticLanguageAlternates(
  pathname: string,
  activeLanguages: readonly ActiveLanguage[],
): Record<string, string> {
  const normalizedPath = pathname.replace(/^\/+|\/+$/g, "");
  const cleanPath = normalizedPath ? `/${normalizedPath}` : "";
  const languages: Record<string, string> = {};

  for (const language of activeLanguages) {
    if (typeof language.code !== "string") continue;
    const code = language.code.trim().toLowerCase();
    const hreflang = HREFLANG_BY_CODE[code];
    if (!hreflang) continue;
    languages[hreflang] = `${SITE_ORIGIN}/${code}${cleanPath}`;
  }

  if (languages["fa-IR"]) {
    languages["x-default"] = languages["fa-IR"];
  }

  return languages;
}
