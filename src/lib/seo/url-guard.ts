/**
 * Deterministic SEO URL Guard (<= 140 LOC).
 * - Returns 410 Gone ONLY for explicitly confirmed corrupted crawler-trap patterns.
 * - Uses central verified RedirectRegistry + DestinationValidator for single-hop 301s.
 * - Returns clean 404 Not Found (noindex, nofollow) for unknown unprefixed paths (never blanket 410).
 */
import {
  collapseSlashes,
  isValidLocale,
  normalizeSingleHopDestination,
  validateRedirectCandidate,
  VALID_LOCALES,
} from "./destination-validator";
import { categoryIndexFor } from "./legacy-urls";
import { matchVerifiedRedirect } from "./redirect-registry";

export { VALID_LOCALES, isValidLocale };

const NOINDEX_HEADERS = { "X-Robots-Tag": "noindex, nofollow" } as const;
const EMPTY_LEVEL_RE = /^\/([a-z]{2})\/levels\/citizen\/\/(general-info|licenses|gem|gift|prize)\/?$/i;
const CITIZEN_SUBTAB_RE = /^\/([a-z]{2})\/citizens\/[^/]+\/(wallet|summary|buildings)\/?$/i;
const ADMIN_PANEL_RE = /^\/[a-z]{2}\/(news\/)?admin(\/|$)/i;
const CONFIRMED_CORRUPTED_TRAP_RE = /^\/(undefined|&|\$)(?:\/|$)/i;

export type SeoGuardDecision =
  | { action: "redirect"; location: string; status: 301 | 308; headers?: Record<string, string> }
  | { action: "gone"; status: 410; headers: Record<string, string> }
  | { action: "not_found"; status: 404; headers: Record<string, string> }
  | { action: "next"; headers?: Record<string, string> };

export function isNonProdHost(host: string): boolean {
  const h = host.split(":")[0].trim().toLowerCase();
  return h.startsWith("dev-") || h.startsWith("stage-") || h.startsWith("api.");
}

export function shouldIndexCitizenSubtabs(): boolean {
  return process.env.NEXT_PUBLIC_INDEX_CITIZEN_SUBTABS === "true";
}

function hasMalformedLevelJson(pathname: string): boolean {
  const lower = pathname.toLowerCase();
  return (
    lower.includes("/levels/citizen/") &&
    (lower.includes("{") || lower.includes("%7b") || lower.includes('"fbx"') || lower.includes("%22fbx%22"))
  );
}

export function evaluateSeoGuard(pathname: string, host: string): SeoGuardDecision {
  const cleanHost = host.split(":")[0].trim().toLowerCase();
  const nonProd = isNonProdHost(cleanHost);
  const npHeaders = nonProd ? { ...NOINDEX_HEADERS } : undefined;

  // Before the www and corrupted-trap rules, so that it stays a single hop.
  const categoryIndex = categoryIndexFor(pathname);
  if (categoryIndex) {
    const origin = cleanHost === "www.metarang.com" ? "https://metarang.com" : "";
    return {
      action: "redirect",
      location: `${origin}${categoryIndex}`,
      status: 301,
      ...(npHeaders ? { headers: npHeaders } : {}),
    };
  }

  if (cleanHost === "www.metarang.com") {
    return { action: "redirect", location: `https://metarang.com${pathname}`, status: 301 };
  }
  if (pathname === "/") {
    return npHeaders ? { action: "next", headers: npHeaders } : { action: "next" };
  }
  if (hasMalformedLevelJson(pathname)) {
    return { action: "gone", status: 410, headers: { ...NOINDEX_HEADERS } };
  }

  const emptyLevel = pathname.match(EMPTY_LEVEL_RE);
  if (emptyLevel && isValidLocale(emptyLevel[1])) {
    return {
      action: "redirect",
      location: `/${emptyLevel[1]}/levels/citizen`,
      status: 301,
      ...(npHeaders ? { headers: npHeaders } : {}),
    };
  }

  const firstSegment = pathname.slice(1).split("/")[0] || "";
  if (isValidLocale(firstSegment)) {
    const normalized = normalizeSingleHopDestination(pathname);
    if (normalized !== collapseSlashes(pathname) || pathname.includes("//")) {
      const check = validateRedirectCandidate(pathname, normalized);
      if (check.valid) {
        return {
          action: "redirect",
          location: check.destination,
          status: 301,
          ...(npHeaders ? { headers: npHeaders } : {}),
        };
      }
    }
    // Final-hop noindex for admin panels on every host (incl. production), after the /admin -> /fa/admin redirect
    if (ADMIN_PANEL_RE.test(pathname)) return { action: "next", headers: { ...NOINDEX_HEADERS } };
    if (npHeaders) return { action: "next", headers: npHeaders };
    if (!shouldIndexCitizenSubtabs() && CITIZEN_SUBTAB_RE.test(pathname)) {
      return { action: "next", headers: { "X-Robots-Tag": "noindex, follow" } };
    }
    return { action: "next" };
  }

  const verified = matchVerifiedRedirect(pathname);
  if (verified) {
    return {
      action: "redirect",
      location: verified.destination,
      status: verified.statusCode,
      ...(npHeaders ? { headers: npHeaders } : {}),
    };
  }

  // Confirmed permanently corrupted crawler-trap patterns ONLY -> 410 Gone
  if (CONFIRMED_CORRUPTED_TRAP_RE.test(collapseSlashes(pathname))) {
    return { action: "gone", status: 410, headers: { ...NOINDEX_HEADERS } };
  }

  // Unknown unprefixed paths (including /login, /register, unknown slugs) -> clean 404 Not Found
  return { action: "not_found", status: 404, headers: { ...NOINDEX_HEADERS } };
}
