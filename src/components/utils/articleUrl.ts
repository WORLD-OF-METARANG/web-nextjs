/**
 * Build canonical article paths only from valid route segments.
 * Dynamic article slugs are content identifiers; encode reserved URL
 * characters as data while rejecting characters that can change path shape.
 */
function encodeRouteSegment(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const normalized = value.replace(/[\r\n]+/g, "").trim();
  if (
    !normalized ||
    normalized === "." ||
    normalized === ".." ||
    /[\/\\]/u.test(normalized) ||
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
