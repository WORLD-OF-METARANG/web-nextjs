/**
 * Central Verified RedirectRegistry for web-nextjs SEO remediation (<= 140 LOC).
 * Only explicitly verified legacy/corrupted prefixes and known unprefixed routes are matched.
 */
import {
  collapseSlashes,
  normalizeSingleHopDestination,
  validateRedirectCandidate,
  type ValidLocale,
} from "./destination-validator";

export type RedirectRule = {
  sourcePattern: string;
  destination: string;
  statusCode: 301 | 308;
  reason: string;
  locale?: ValidLocale;
  verified: true;
  contentIdentity: string;
};

export const VERIFIED_EXACT_REDIRECT_RULES: readonly RedirectRule[] = [
  { sourcePattern: "/about", destination: "/fa/about", statusCode: 301, reason: "Unprefixed known root page", locale: "fa", verified: true, contentIdentity: "page:about" },
  { sourcePattern: "/about.html", destination: "/fa/about", statusCode: 301, reason: "Legacy HTML about URL", locale: "fa", verified: true, contentIdentity: "page:about" },
  { sourcePattern: "/contact", destination: "/fa/contact", statusCode: 301, reason: "Unprefixed known root page", locale: "fa", verified: true, contentIdentity: "page:contact" },
  { sourcePattern: "/contact.html", destination: "/fa/contact", statusCode: 301, reason: "Legacy HTML contact URL", locale: "fa", verified: true, contentIdentity: "page:contact" },
  { sourcePattern: "/home-news.html", destination: "/fa/news", statusCode: 301, reason: "Legacy HTML news index", locale: "fa", verified: true, contentIdentity: "section:news" },
  { sourcePattern: "/home-blogs.html", destination: "/fa/articles", statusCode: 301, reason: "Legacy HTML articles index", locale: "fa", verified: true, contentIdentity: "section:articles" },
  { sourcePattern: "/news", destination: "/fa/news", statusCode: 301, reason: "Unprefixed known news section", locale: "fa", verified: true, contentIdentity: "section:news" },
  { sourcePattern: "/articles", destination: "/fa/articles", statusCode: 301, reason: "Unprefixed known articles section", locale: "fa", verified: true, contentIdentity: "section:articles" },
  { sourcePattern: "/education", destination: "/fa/education", statusCode: 301, reason: "Unprefixed known education section", locale: "fa", verified: true, contentIdentity: "section:education" },
  { sourcePattern: "/citizens", destination: "/fa/citizens", statusCode: 301, reason: "Unprefixed known citizens directory", locale: "fa", verified: true, contentIdentity: "section:citizens" },
  { sourcePattern: "/calendar", destination: "/fa/calendar", statusCode: 301, reason: "Unprefixed known calendar section", locale: "fa", verified: true, contentIdentity: "section:calendar" },
  { sourcePattern: "/levels/citizen", destination: "/fa/levels/citizen", statusCode: 301, reason: "Unprefixed known citizen levels", locale: "fa", verified: true, contentIdentity: "section:levels-citizen" },
  { sourcePattern: "/versions", destination: "/fa/versions", statusCode: 301, reason: "Unprefixed known versions index", locale: "fa", verified: true, contentIdentity: "section:versions" },
  { sourcePattern: "/version", destination: "/fa/versions", statusCode: 301, reason: "Legacy singular version index", locale: "fa", verified: true, contentIdentity: "section:versions" },
  { sourcePattern: "/whitepaper", destination: "/fa/whitepaper", statusCode: 301, reason: "Unprefixed known whitepaper page", locale: "fa", verified: true, contentIdentity: "page:whitepaper" },
  { sourcePattern: "/enamad", destination: "/fa/enamad", statusCode: 301, reason: "Unprefixed known enamad page", locale: "fa", verified: true, contentIdentity: "page:enamad" },
  { sourcePattern: "/rand-id/hm", destination: "/fa/rand-id/hm", statusCode: 301, reason: "Unprefixed known rand-id page", locale: "fa", verified: true, contentIdentity: "page:rand-id-hm" },
  { sourcePattern: "/admin", destination: "/fa/admin", statusCode: 301, reason: "Dedicated admin panel route", locale: "fa", verified: true, contentIdentity: "panel:admin" },
  { sourcePattern: "/news/admin", destination: "/fa/news/admin", statusCode: 301, reason: "Dedicated news admin panel route", locale: "fa", verified: true, contentIdentity: "panel:news-admin" },
];

const EXACT_RULE_MAP = new Map<string, RedirectRule>(
  VERIFIED_EXACT_REDIRECT_RULES.map((rule) => [rule.sourcePattern.toLowerCase(), rule]),
);

const VERIFIED_LEGACY_PREFIXES = new Set<string>([
  "home-blogs.html",
  "home-news.html",
  "about.html",
  "contact.html",
  "undefined",
  "&",
  "$",
  "forgot-password",
  "version",
]);

const UNPREFIXED_PUBLIC_SECTION_RE =
  /^\/(news|articles|education|calendar|levels\/citizen|versions|whitepaper|citizens\/hm-\d+)(?:\/|$)/i;

export type RegistryMatch = {
  destination: string;
  statusCode: 301 | 308;
  reason: string;
  contentIdentity: string;
};

export function matchVerifiedRedirect(pathname: string): RegistryMatch | null {
  const collapsed = collapseSlashes(pathname);
  const lower = collapsed.toLowerCase();

  const exact = EXACT_RULE_MAP.get(lower);
  if (exact) {
    const check = validateRedirectCandidate(collapsed, exact.destination);
    if (check.valid) {
      return {
        destination: check.destination,
        statusCode: exact.statusCode,
        reason: exact.reason,
        contentIdentity: exact.contentIdentity,
      };
    }
  }

  // Single-hop collapse: /about/version/<ver> -> /fa/versions/<ver>
  const aboutVersion = collapsed.match(/^\/about\/version(?:\/(.+))?$/i);
  if (aboutVersion) {
    const candidate = aboutVersion[1] ? `/fa/versions/${aboutVersion[1]}` : "/fa/versions";
    const check = validateRedirectCandidate(collapsed, candidate);
    if (check.valid) {
      return { destination: check.destination, statusCode: 301, reason: "Single-hop legacy /about/version collapse", contentIdentity: "section:versions" };
    }
  }

  // Direct unprefixed known public section (e.g. /citizens/HM-2000001/wallet-history -> /fa/citizens/hm-2000001/wallet)
  if (UNPREFIXED_PUBLIC_SECTION_RE.test(collapsed)) {
    const candidate = normalizeSingleHopDestination(`/fa${collapsed}`);
    const check = validateRedirectCandidate(collapsed, candidate);
    if (check.valid) {
      return { destination: check.destination, statusCode: 301, reason: "Unprefixed verified public section", contentIdentity: `public:${collapsed.split("/")[1]?.toLowerCase() || "section"}` };
    }
  }

  // Verified corrupted/legacy prefix ONLY (never strip arbitrary unknown first segments)
  const slashIdx = collapsed.indexOf("/", 1);
  if (slashIdx > 1) {
    const firstSeg = collapsed.slice(1, slashIdx).toLowerCase();
    const tail = collapseSlashes(collapsed.slice(slashIdx));
    if (VERIFIED_LEGACY_PREFIXES.has(firstSeg)) {
      const candidate = firstSeg === "version"
        ? normalizeSingleHopDestination(`/fa/versions${tail}`)
        : normalizeSingleHopDestination(`/fa${tail}`);
      const check = validateRedirectCandidate(collapsed, candidate);
      if (check.valid) {
        return { destination: check.destination, statusCode: 301, reason: `Verified legacy prefix strip (${firstSeg})`, contentIdentity: `rescued:${firstSeg}` };
      }
    }
  }

  return null;
}
