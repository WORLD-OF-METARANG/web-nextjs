/**
 * Metadata fragment for "not found" pages that are streamed with status 200.
 * noindex is added only when the API itself answers 404 for the resource; an
 * outage or any other failure must never remove a real page from the index.
 */
export async function noindexIfMissing(...segments: string[]) {
  const base = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/+$/, "");
  if (!base) return {};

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
    return response.status === 404 ? { robots: { index: false, follow: false } } : {};
  } catch {
    return {};
  }
}
