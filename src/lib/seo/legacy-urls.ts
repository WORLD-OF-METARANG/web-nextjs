/**
 * Pages of the previous site. The exact address moved and is redirected (see
 * redirect-registry.ts); anything below it never had a replacement: 410 Gone.
 *
 * Keep in step with the matcher in src/proxy.ts (Next requires literals there).
 */
export const REMOVED_LEGACY_PAGES = [
  "about.html",
  "contact.html",
  "home-blogs.html",
  "home-news.html",
] as const;

/*
 * News and article addresses behind a broken first segment, exactly as Search
 * Console reported them. No code producing these prefixes was found. Their
 * content cannot be identified reliably, so they go to the static category
 * index of the same section.
 */
const BROKEN_PREFIXES = new Set<string>([
  ...REMOVED_LEGACY_PAGES,
  "undefined",
  "&",
  "$",
  "about",
  "version",
  "forgot-password",
]);
const CONTENT_URL_RE = /^\/([^/]+)\/(news|articles)(?:\/categories(?:\/.*)?)?\/?$/;

export function categoryIndexFor(pathname: string): string | null {
  const match = pathname.match(CONTENT_URL_RE);
  return match && BROKEN_PREFIXES.has(match[1]) ? `/fa/${match[2]}/categories` : null;
}

export function isRemovedLegacyUrl(pathname: string): boolean {
  if (categoryIndexFor(pathname)) return false;
  const [, first = "", ...below] = pathname.split("/");
  if (!below.some(Boolean)) return false;
  return (REMOVED_LEGACY_PAGES as readonly string[]).includes(first);
}

/*
 * Self-contained: letting the app render would turn the status back into 404,
 * because the app's own not-found handling sets it.
 */
export const GONE_PAGE = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>صفحه حذف شده است | Page removed</title>
<style>
body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;text-align:center;font-family:Tahoma,sans-serif;background:#1a1a18;color:#fff}
h1{font-size:4rem;margin:0}a{color:#0066ff;font-size:1.2rem}
</style>
</head>
<body>
<h1>410</h1>
<p>این صفحه برای همیشه حذف شده است.</p>
<p lang="en" dir="ltr">This page has been permanently removed.</p>
<a href="/">صفحه اصلی · Home</a>
</body>
</html>`;
