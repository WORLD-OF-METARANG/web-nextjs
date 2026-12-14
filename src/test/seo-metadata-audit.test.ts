import { describe, expect, it } from "vitest";
import { auditJsonLdScripts, auditSeoDocument, findDuplicateTitles, type SeoDocumentSnapshot } from "./seo-metadata-audit";

const validSnapshot = (overrides: Partial<SeoDocumentSnapshot> = {}): SeoDocumentSnapshot => ({
  title: "A complete and descriptive page title for search",
  titleCount: 1,
  description: "A complete page description that explains the page content clearly and gives visitors a useful reason to open the result.",
  descriptionCount: 1,
  canonicalUrls: ["https://example.com/fa/about"],
  openGraph: {
    "og:title": "A complete and descriptive page title for search",
    "og:description": "A complete page description that explains the page content clearly and gives visitors a useful reason to open the result.",
    "og:type": "website",
    "og:url": "https://example.com/fa/about",
  },
  headings: ["H1", "H2", "H3"],
  jsonLdScripts: ['{"@context":"https://schema.org","@type":"WebPage","name":"About"}'],
  hreflangLinks: [
    { language: "fa", href: "https://example.com/fa/about" },
    { language: "en", href: "https://example.com/en/about" },
  ],
  expectedLocales: ["fa", "en"],
  ...overrides,
});

describe("SEO metadata audit", () => {
  it("accepts a complete metadata and JSON-LD document", () => {
    expect(auditSeoDocument(validSnapshot())).toEqual([]);
  });

  it("detects missing and duplicate title/description/canonical elements", () => {
    const errors = auditSeoDocument(validSnapshot({
      titleCount: 2,
      descriptionCount: 0,
      canonicalUrls: [],
    }));
    expect(errors).toContain("Expected exactly one title element; found 2.");
    expect(errors).toContain("Expected exactly one meta description; found 0.");
    expect(errors).toContain("Expected exactly one canonical URL; found 0.");
  });

  it("enforces the existing maximum title and description lengths", () => {
    const errors = auditSeoDocument(validSnapshot({
      title: "T".repeat(71),
      description: "D".repeat(161),
    }));
    expect(errors.some((error) => error.includes("Title exceeds 70 characters"))).toBe(true);
    expect(errors.some((error) => error.includes("Meta description exceeds 160 characters"))).toBe(true);
  });

  it("checks Open Graph completeness and consistency with canonical metadata", () => {
    const errors = auditSeoDocument(validSnapshot({
      openGraph: {
        "og:title": "Different title",
        "og:description": "Different description",
        "og:type": "website",
        "og:url": "https://example.com/other",
      },
    }));
    expect(errors).toContain("og:title does not match the document title.");
    expect(errors).toContain("og:description does not match the meta description.");
    expect(errors).toContain("og:url does not match the canonical URL.");
  });

  it("rejects malformed JSON-LD and nodes without Schema.org types", () => {
    const malformed = auditSeoDocument(validSnapshot({
      jsonLdScripts: ["{not-json}", '{"@context":"https://schema.org","name":"Missing type"}'],
    }));
    expect(malformed.some((error) => error.includes("invalid JSON"))).toBe(true);
    expect(malformed.some((error) => error.includes("no node with a non-empty @type"))).toBe(true);
  });

  it("detects missing JSON-LD context and missing structured data", () => {
    expect(auditSeoDocument(validSnapshot({ jsonLdScripts: [] }))).toContain(
      "No application/ld+json script was found.",
    );
    expect(auditSeoDocument(validSnapshot({
      jsonLdScripts: ['{"@type":"WebPage","name":"About"}'],
    })).some((error) => error.includes("missing @context"))).toBe(true);
  });

  it("requires exactly one absolute hreflang alternate for every active locale", () => {
    const errors = auditSeoDocument(validSnapshot({
      hreflangLinks: [{ language: "fa", href: "/fa/about" }],
    }));
    expect(errors).toContain("Expected exactly one hreflang link for \"en\"; found 0.");
    expect(errors).toContain('hreflang URL for "fa" must be absolute and valid.');
  });

  it("requires one H1 and a continuous heading hierarchy", () => {
    const errors = auditSeoDocument(validSnapshot({ headings: ["H1", "H3", "H1"] }));
    expect(errors).toContain("Expected exactly one H1; found 2.");
    expect(errors).toContain("Heading hierarchy skips from H1 to H3.");
  });

  it("validates JSON-LD arrays and graph nodes", () => {
    expect(auditJsonLdScripts([
      '[{"@context":"https://schema.org","@type":"WebPage"},{"@context":"https://schema.org","@type":["Organization","Thing"]}]',
      '{"@context":"https://schema.org","@graph":[{"@type":"WebPage","name":"About"}]}',
    ])).toEqual([]);
  });

  it("finds duplicate titles within a locale without mixing locales", () => {
    const duplicates = findDuplicateTitles([
      { locale: "fa", route: "/fa/about", title: "About Page" },
      { locale: "fa", route: "/fa/contact", title: " about page " },
      { locale: "en", route: "/en/about", title: "About Page" },
    ]);
    expect(duplicates).toEqual([{ locale: "fa", title: "About Page", routes: ["/fa/about", "/fa/contact"] }]);
  });
});
