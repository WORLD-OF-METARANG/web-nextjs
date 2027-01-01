import { getApiBaseUrl } from "../../components/utils/actions";

/**
 * The data fetchers return the same empty value for "does not exist" and "API
 * failed". Call this after an empty result: only a confirmed HTTP 404 may be
 * presented as a missing page, so an outage never becomes a noindex 404.
 */
export async function isContentMissing(...segments: string[]): Promise<boolean> {
  if (segments.some((segment) => !segment || segment === "." || segment === "..")) {
    return true;
  }

  try {
    const path = segments.map((segment) => encodeURIComponent(segment)).join("/");
    const response = await fetch(`${await getApiBaseUrl()}/api/${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    return response.status === 404;
  } catch {
    return false;
  }
}

export function notFoundMetadata(lang: string) {
  return {
    title: lang === "fa" ? "صفحه یافت نشد" : "Page not found",
    robots: { index: false, follow: false },
  };
}

/** For temporary failures: deliberately carries no robots directive. */
export function unavailableMetadata(lang: string) {
  return { title: lang === "fa" ? "خطا در بارگذاری" : "Loading error" };
}
