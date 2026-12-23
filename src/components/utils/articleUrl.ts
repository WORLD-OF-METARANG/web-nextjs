/**
 * Build canonical article paths only from valid route segments.
 * Dynamic article slugs are content identifiers; never concatenate them raw
 * into canonical URLs because reserved characters can change URL structure.
 */
function encodeRouteSegment(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const trimmed = value.replace(/[\r\n]+/g, "").trim();
  if (!trimmed) return null;

  // Next.js route params are already decoded. Do not decode a second time:
  // a literal "%2F" slug must remain data, not become a path separator.
  const normalized = trimmed;
  if (
    !normalized ||
    normalized === "." ||
    normalized === ".." ||
    /[\/\\?#]/u.test(normalized) ||
    /[\u0000-\u001f\u007f]/u.test(normalized)
  ) {
    return null;
  }

  return encodeURIComponent(normalized);
}

function encodeLanguage(lang: unknown): string | null {
  return typeof lang === "string" && /^[a-z]{2}$/u.test(lang) ? lang : null;
}

export function getArticleCategoryPath(
  lang: string,
  categorySlug: string | null | undefined,
): string | null {
  const safeLang = encodeLanguage(lang);
  const safeCategory = encodeRouteSegment(categorySlug);
  if (!safeLang || !safeCategory) return null;

  return `/${safeLang}/articles/categories/${safeCategory}`;
}

export function getArticlePath(
  lang: string,
  categorySlug: string | null | undefined,
  articleSlug: string | null | undefined,
): string | null {
  const categoryPath = getArticleCategoryPath(lang, categorySlug);
  const safeArticle = encodeRouteSegment(articleSlug);
  if (!categoryPath || !safeArticle) return null;

  return `${categoryPath}/${safeArticle}`;
}
