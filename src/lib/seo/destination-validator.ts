/**
 * Pre-redirect locale, physical route, single-hop & loop validator (<= 140 LOC).
 */

export const VALID_LOCALES = ["fa", "en", "ar", "ru", "zh", "tr", "ja"] as const;
export type ValidLocale = (typeof VALID_LOCALES)[number];

const LOCALE_SET = new Set<string>(VALID_LOCALES);

const PHYSICAL_LOCALIZED_ROUTE_PATTERNS: readonly RegExp[] = [
  /^\/$/,
  /^\/(about|contact|enamad|whitepaper|rand-id\/hm)$/,
  /^\/admin(\/webhook-inspector)?$/,
  /^\/news(\/admin|\/categories(\/[^/]+(\/[^/]+)?)?|\/[^/]+)?$/,
  /^\/articles(\/categories(\/[^/]+(\/[^/]+)?)?|\/[^/]+)?$/,
  /^\/education(\/category(\/[^/]+(\/[^/]+(\/[^/]+)?)?)?|\/watch\/[^/]+)?$/,
  /^\/citizens(\/hm-\d+(\/(wallet|summary|buildings))?)?$/i,
  /^\/calendar(\/[^/]+)?$/,
  /^\/levels\/citizen(\/[^/]+(\/(general-info|licenses|gem|gift|prize))?)?$/i,
  /^\/versions(\/[^/]+)*$/,
];

export type DestinationValidationResult =
  | { valid: true; destination: string; locale: ValidLocale }
  | { valid: false; reason: string };

export function isValidLocale(segment: string): segment is ValidLocale {
  return LOCALE_SET.has(segment);
}

export function collapseSlashes(path: string): string {
  const collapsed = path.replace(/\/{2,}/g, "/");
  return collapsed.length > 1 && collapsed.endsWith("/") ? collapsed.slice(0, -1) : collapsed;
}

export function normalizeSingleHopDestination(pathname: string): string {
  let out = collapseSlashes(pathname.trim());
  out = out.replace(/(\/citizens\/)(HM-\d+)(\/|$)/g, (_, pre, id, tail) => `${pre}${id.toLowerCase()}${tail}`);
  out = out.replace(/(\/citizens\/hm-\d+)\/wallet-history(\/|$)/gi, "$1/wallet$2");
  out = out.replace(/^(\/[a-z]{2})\/version(\/|$)/i, "$1/versions$2");
  out = out.replace(/^\/version(\/|$)/i, "/versions$1");
  return collapseSlashes(out);
}

/** Literal junk segments produced by broken client templates; never a valid 1-to-1 destination. */
const CORRUPTED_SEGMENT_RE = /^(undefined|null|nan|\[object object\]|&|\$)$/i;

function safeDecode(seg: string): string {
  try {
    return decodeURIComponent(seg);
  } catch {
    return seg; // malformed percent-encoding must never throw inside Edge middleware
  }
}

export function hasCorruptedSegment(pathname: string): boolean {
  return pathname.split("/").some((seg) => CORRUPTED_SEGMENT_RE.test(safeDecode(seg).trim()));
}

export function matchesPhysicalWebNextjsRoute(pathname: string): boolean {
  const normalized = collapseSlashes(pathname);
  const segments = normalized.slice(1).split("/");
  const locale = segments[0] || "";
  if (!isValidLocale(locale)) return false;
  const rest = segments.length > 1 ? `/${segments.slice(1).join("/")}` : "/";
  if (rest.includes("{") || rest.toLowerCase().includes("%7b")) return false;
  return PHYSICAL_LOCALIZED_ROUTE_PATTERNS.some((rx) => rx.test(rest));
}

export function validateRedirectCandidate(
  sourcePath: string,
  rawDestination: string,
): DestinationValidationResult {
  const destination = normalizeSingleHopDestination(rawDestination);
  if (!destination.startsWith("/")) {
    return { valid: false, reason: "destination_not_relative_path" };
  }
  const locale = destination.slice(1).split("/")[0] || "";
  if (!isValidLocale(locale)) {
    return { valid: false, reason: `invalid_target_locale:${locale}` };
  }
  if (hasCorruptedSegment(destination) || hasCorruptedSegment(collapseSlashes(sourcePath.trim()))) {
    return { valid: false, reason: "corrupted_path_segment" };
  }
  if (!matchesPhysicalWebNextjsRoute(destination)) {
    return { valid: false, reason: `unverified_destination_route:${destination}` };
  }
  const normalizedSource = collapseSlashes(sourcePath.trim());
  if (normalizedSource === destination) {
    return { valid: false, reason: "self_redirect_loop" };
  }
  return { valid: true, destination, locale };
}
