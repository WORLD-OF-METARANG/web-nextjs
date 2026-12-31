import { getTranslation } from "../../components/utils/actions";

export interface ResolvedTranslationResult {
  langData: any;
  resolvedLocale: string;
  didFallback: boolean;
}

export async function resolveTranslationWithFallback(
  requestedLang: string,
  loader: (lang: string) => Promise<any> = getTranslation,
): Promise<ResolvedTranslationResult> {
  const candidates = [requestedLang, "en", "fa"].filter(
    (code, idx, arr) => Boolean(code) && arr.indexOf(code) === idx,
  );

  let lastError: unknown;
  for (const locale of candidates) {
    try {
      const langData = await loader(locale);
      if (langData) {
        return {
          langData,
          resolvedLocale: locale,
          didFallback: locale !== requestedLang,
        };
      }
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`Unable to resolve translation for locale "${requestedLang}"`);
}
