/**
 * True only when the API itself answers 404 for the resource. The data helpers
 * return null both for a missing resource and for an outage, so callers must ask
 * this before turning "no data" into a 404.
 */
export async function isConfirmedMissing(...segments: string[]): Promise<boolean> {
  const base = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/+$/, "");
  if (!base) return false;

  try {
    const path = segments.map((segment) => {
      let value = segment;
      try {
        value = decodeURIComponent(segment);
      } catch {
        // keep the raw value
      }
      if (!value || value === "." || value === ".." || /[\/\\]/.test(value)) {
        throw new Error("unsafe path segment");
      }
      return encodeURIComponent(value);
    });
    const response = await fetch(`${base}/api/${path.join("/")}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return response.status === 404;
  } catch {
    return false;
  }
}

/** Metadata fragment: noindex only for a confirmed missing resource. */
export async function noindexIfMissing(...segments: string[]) {
  return (await isConfirmedMissing(...segments))
    ? { robots: { index: false, follow: false } }
    : {};
}
