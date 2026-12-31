/**
 * Addresses of the previous site that were removed for good and have no
 * replacement. They answer 410 Gone, including everything below them.
 * Old addresses that moved are redirected instead; see docs/LEGACY-URLS.fa.md.
 *
 * Keep in step with the matcher in src/proxy.ts (Next requires literals there).
 */
export const REMOVED_LEGACY_PAGES = [
  "about.html",
  "contact.html",
  "home-blogs.html",
  "home-news.html",
] as const;

export function isRemovedLegacyUrl(pathname: string): boolean {
  const first = pathname.split("/")[1] ?? "";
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
