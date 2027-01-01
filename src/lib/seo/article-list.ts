/**
 * ItemList entries for the articles page. Article URLs are built from
 * `categorySlug`, the value the article route validates; a row without it has
 * no page and is left out.
 */
export function buildArticleListItems(
  rows: ReadonlyArray<{ title?: unknown; slug?: unknown; categorySlug?: unknown }>,
  baseUrl: string,
) {
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

  return rows
    .map((row) => ({
      title: text(row.title),
      slug: text(row.slug),
      categorySlug: text(row.categorySlug),
    }))
    .filter((row) => row.title && row.slug && row.categorySlug)
    .map((row, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "WebPage",
        name: row.title,
        url: `${baseUrl}/articles/categories/${encodeURIComponent(row.categorySlug)}/${encodeURIComponent(row.slug)}`,
      },
    }));
}
