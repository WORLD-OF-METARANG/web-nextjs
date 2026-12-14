export type SeoDocumentSnapshot = {
  title: string;
  titleCount: number;
  description: string;
  descriptionCount: number;
  canonicalUrls: string[];
  openGraph: Record<string, string>;
  headings: string[];
  jsonLdScripts: string[];
  hreflangLinks: Array<{ language: string; href: string }>;
  expectedLocales: string[];
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const hasSchemaType = (value: unknown): boolean => {
  if (!isRecord(value)) return false;
  const type = value["@type"];
  return (typeof type === "string" && type.trim().length > 0) ||
    (Array.isArray(type) && type.some((item) => typeof item === "string" && item.trim().length > 0));
};

function validateJsonLdScript(source: string, index: number, errors: string[]): void {
  let payload: unknown;
  try {
    payload = JSON.parse(source);
  } catch (error) {
    errors.push(`JSON-LD script #${index + 1} is invalid JSON: ${error instanceof Error ? error.message : String(error)}`);
    return;
  }

  const roots = Array.isArray(payload) ? payload : [payload];
  if (roots.length === 0 || roots.some((root) => !isRecord(root))) {
    errors.push(`JSON-LD script #${index + 1} must contain a JSON object or a non-empty array of objects.`);
    return;
  }

  for (const [rootIndex, root] of roots.entries()) {
    if (!("@context" in root) || root["@context"] === null || root["@context"] === "") {
      errors.push(`JSON-LD script #${index + 1}, object #${rootIndex + 1} is missing @context.`);
    }

    const graph = root["@graph"];
    const typedNodes = Array.isArray(graph) ? graph : [root];
    if (!typedNodes.some(hasSchemaType)) {
      errors.push(`JSON-LD script #${index + 1}, object #${rootIndex + 1} has no node with a non-empty @type.`);
    }
  }
}

export function auditSeoDocument(snapshot: SeoDocumentSnapshot): string[] {
  const errors: string[] = [];
  const title = snapshot.title.trim();
  const description = snapshot.description.trim();

  if (snapshot.titleCount !== 1) errors.push(`Expected exactly one title element; found ${snapshot.titleCount}.`);
  if (!title) errors.push("Document title is empty.");
  if ([...title].length > 70) errors.push(`Title exceeds 70 characters (${[...title].length}).`);

  if (snapshot.descriptionCount !== 1) errors.push(`Expected exactly one meta description; found ${snapshot.descriptionCount}.`);
  if (!description) errors.push("Meta description is empty.");
  if ([...description].length > 160) errors.push(`Meta description exceeds 160 characters (${[...description].length}).`);

  if (snapshot.canonicalUrls.length !== 1) {
    errors.push(`Expected exactly one canonical URL; found ${snapshot.canonicalUrls.length}.`);
  } else {
    try {
      const canonical = new URL(snapshot.canonicalUrls[0]);
      if (canonical.protocol !== "http:" && canonical.protocol !== "https:") {
        errors.push("Canonical URL must use HTTP or HTTPS.");
      }
    } catch {
      errors.push("Canonical URL must be an absolute, valid URL.");
    }
  }

  const requiredOpenGraph = ["og:title", "og:description", "og:type", "og:url"];
  for (const property of requiredOpenGraph) {
    if (!snapshot.openGraph[property]?.trim()) errors.push(`Missing Open Graph property ${property}.`);
  }
  if (snapshot.openGraph["og:title"]?.trim() && snapshot.openGraph["og:title"].trim() !== title) {
    errors.push("og:title does not match the document title.");
  }
  if (snapshot.openGraph["og:description"]?.trim() && snapshot.openGraph["og:description"].trim() !== description) {
    errors.push("og:description does not match the meta description.");
  }
  if (snapshot.canonicalUrls.length === 1 && snapshot.openGraph["og:url"]?.trim()) {
    try {
      if (new URL(snapshot.openGraph["og:url"]).href !== new URL(snapshot.canonicalUrls[0]).href) {
        errors.push("og:url does not match the canonical URL.");
      }
    } catch {
      errors.push("og:url must be an absolute, valid URL.");
    }
  }

  for (const locale of snapshot.expectedLocales) {
    const matches = snapshot.hreflangLinks.filter(
      (link) => link.language.toLowerCase() === locale.toLowerCase(),
    );
    if (matches.length !== 1) {
      errors.push(`Expected exactly one hreflang link for "${locale}"; found ${matches.length}.`);
    } else {
      try {
        const alternate = new URL(matches[0].href);
        if (alternate.protocol !== "http:" && alternate.protocol !== "https:") {
          errors.push(`hreflang URL for "${locale}" must use HTTP or HTTPS.`);
        }
      } catch {
        errors.push(`hreflang URL for "${locale}" must be absolute and valid.`);
      }
    }
  }

  const headingLevels = snapshot.headings
    .map((heading) => /^H[1-6]$/.test(heading) ? Number(heading.slice(1)) : 0)
    .filter((level) => level > 0);
  const h1Count = headingLevels.filter((level) => level === 1).length;
  if (h1Count !== 1) errors.push(`Expected exactly one H1; found ${h1Count}.`);
  for (let index = 1; index < headingLevels.length; index += 1) {
    if (headingLevels[index] > headingLevels[index - 1] + 1) {
      errors.push(`Heading hierarchy skips from H${headingLevels[index - 1]} to H${headingLevels[index]}.`);
      break;
    }
  }

  errors.push(...auditJsonLdScripts(snapshot.jsonLdScripts));

  return errors;
}

export function auditJsonLdScripts(scripts: string[]): string[] {
  const errors: string[] = [];
  if (scripts.length === 0) {
    errors.push("No application/ld+json script was found.");
  }
  scripts.forEach((source, index) => validateJsonLdScript(source, index, errors));
  return errors;
}

export function findDuplicateTitles(
  entries: Array<{ locale: string; route: string; title: string }>,
): Array<{ locale: string; title: string; routes: string[] }> {
  const owners = new Map<string, { locale: string; title: string; routes: string[] }>();
  for (const entry of entries) {
    const title = entry.title.trim().normalize("NFC");
    const key = `${entry.locale.toLowerCase()}\u0000${title.toLowerCase()}`;
    const existing = owners.get(key);
    if (existing) existing.routes.push(entry.route);
    else owners.set(key, { locale: entry.locale, title, routes: [entry.route] });
  }
  return [...owners.values()].filter((entry) => entry.routes.length > 1);
}
