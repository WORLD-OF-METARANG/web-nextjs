export const VALID_LOCALES = ["fa", "en", "ar", "ru", "zh", "tr", "ja"] as const;
export type ValidLocale = (typeof VALID_LOCALES)[number];

const LOCALE_SET = new Set<string>(VALID_LOCALES);
const NOINDEX_HEADERS = { "X-Robots-Tag": "noindex, nofollow" } as const;

const LEGACY_ROOT_REDIRECTS: Readonly<Record<string, string>> = {
  "/about": "/fa/about",
  "/about.html": "/fa/about",
  "/contact.html": "/fa/contact",
  "/home-news.html": "/fa/news",
  "/home-blogs.html": "/fa/articles",
  "/version": "/fa/versions",
};

const PUBLIC_SECTION_RE =
  /^\/(news|articles|education|calendar|levels\/citizen|versions|whitepaper|citizens\/hm-\d+)(?:\/|$)/i;
const EMPTY_LEVEL_RE = /^\/([a-z]{2})\/levels\/citizen\/\/(general-info|licenses|gem|gift|prize)\/?$/i;
const CITIZEN_UPPER_RE = /^\/([a-z]{2})\/citizens\/(HM-\d+)(\/.*)?$/;
const CITIZEN_SUBTAB_RE = /^\/([a-z]{2})\/citizens\/[^/]+\/(wallet|summary|buildings)\/?$/i;

export type SeoGuardDecision =
  | { action: "redirect"; location: string; status: 301; headers?: Record<string, string> }
  | { action: "gone"; status: 410; headers: Record<string, string> }
  | { action: "next"; headers?: Record<string, string> };

export function isValidLocale(segment: string): segment is ValidLocale {
  return LOCALE_SET.has(segment);
}

export function isNonProdHost(host: string): boolean {
  const h = host.split(":")[0].trim().toLowerCase();
  return h.startsWith("dev-") || h.startsWith("stage-") || h.startsWith("api.");
}

export function shouldIndexCitizenSubtabs(): boolean {
  return process.env.NEXT_PUBLIC_INDEX_CITIZEN_SUBTABS === "true";
}

function hasMalformedLevel(pathname: string): boolean {
  const lower = pathname.toLowerCase();
  return lower.includes("/levels/citizen/") && (lower.includes("{") || lower.includes("%7b"));
}

function collapseSlashes(path: string): string {
  return path.replace(/\/{2,}/g, "/");
}

function lowercaseCitizenId(path: string): string {
  return path.replace(/(\/citizens\/)(HM-\d+)(\/|$)/g, (_, pre, id, tail) => `${pre}${id.toLowerCase()}${tail}`);
}

function extractRescuableSuffix(pathname: string): string | null {
  const collapsed = collapseSlashes(pathname);
  if (PUBLIC_SECTION_RE.test(collapsed)) return lowercaseCitizenId(collapsed);
  const idx = collapsed.indexOf("/", 1);
  if (idx === -1) return null;
  const tail = collapseSlashes(collapsed.slice(idx));
  return PUBLIC_SECTION_RE.test(tail) ? lowercaseCitizenId(tail) : null;
}

export function evaluateSeoGuard(pathname: string, host: string): SeoGuardDecision {
  const cleanHost = host.split(":")[0].trim().toLowerCase();
  const nonProd = isNonProdHost(cleanHost);
  const npHeaders = nonProd ? { ...NOINDEX_HEADERS } : undefined;

  if (cleanHost === "www.metarang.com") {
    return { action: "redirect", location: `https://metarang.com${pathname}`, status: 301 };
  }
  if (pathname === "/") {
    return npHeaders ? { action: "next", headers: npHeaders } : { action: "next" };
  }
  if (hasMalformedLevel(pathname)) {
    return { action: "gone", status: 410, headers: { ...NOINDEX_HEADERS } };
  }

  const emptyLevel = pathname.match(EMPTY_LEVEL_RE);
  if (emptyLevel && isValidLocale(emptyLevel[1])) {
    return { action: "redirect", location: `/${emptyLevel[1]}/levels/citizen`, status: 301, ...(npHeaders ? { headers: npHeaders } : {}) };
  }

  const firstSegment = pathname.slice(1).split("/")[0] || "";
  if (isValidLocale(firstSegment)) {
    const upper = pathname.match(CITIZEN_UPPER_RE);
    if (upper) {
      return {
        action: "redirect",
        location: collapseSlashes(`/${upper[1]}/citizens/${upper[2].toLowerCase()}${upper[3] || ""}`),
        status: 301,
        ...(npHeaders ? { headers: npHeaders } : {}),
      };
    }
    if (pathname.includes("//")) {
      return { action: "redirect", location: collapseSlashes(pathname), status: 301, ...(npHeaders ? { headers: npHeaders } : {}) };
    }
    if (npHeaders) return { action: "next", headers: npHeaders };
    if (!shouldIndexCitizenSubtabs() && CITIZEN_SUBTAB_RE.test(pathname)) {
      return { action: "next", headers: { "X-Robots-Tag": "noindex, follow" } };
    }
    return { action: "next" };
  }

  const legacyTarget = LEGACY_ROOT_REDIRECTS[pathname.toLowerCase()];
  if (legacyTarget) {
    return { action: "redirect", location: legacyTarget, status: 301, ...(npHeaders ? { headers: npHeaders } : {}) };
  }

  const rescued = extractRescuableSuffix(pathname);
  if (rescued) {
    if (hasMalformedLevel(rescued)) return { action: "gone", status: 410, headers: { ...NOINDEX_HEADERS } };
    return { action: "redirect", location: `/fa${rescued}`, status: 301, ...(npHeaders ? { headers: npHeaders } : {}) };
  }

  return { action: "gone", status: 410, headers: { ...NOINDEX_HEADERS } };
}
