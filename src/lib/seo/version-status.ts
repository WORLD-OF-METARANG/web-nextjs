import { apiBase, lookup, remember, type RouteStatus } from "./route-lookup";
import { matchesVersion } from "./version-match";

type VersionList = { titles: string[] } | { status: "ok" | "unavailable" };

async function loadVersionList(base: string): Promise<VersionList> {
  const seen = new Set<unknown>();
  const titles: string[] = [];

  for (let page = 1; page <= 20; page++) {
    const result = await lookup(`${base}/api/calendar?type=version&page=${page}`);
    // The calendar endpoint answering 404 is a fault, not a missing version.
    if (!result.response?.ok) return { status: result.status === "ok" ? "ok" : "unavailable" };

    const body = await result.response.json().catch(() => null);
    if (!Array.isArray(body?.data)) return { status: "ok" };
    const fresh = body.data.filter((item: { id: unknown }) => !seen.has(item.id));
    if (fresh.length === 0) break;

    for (const item of fresh) {
      titles.push(item.version_title);
      seen.add(item.id);
    }
  }
  return { titles };
}

/*
 * The whole list is reused for a short time, so that a crawler asking for many
 * unknown versions does not walk the backend pages once per address.
 */
export async function versionStatus(slug: string | undefined): Promise<RouteStatus> {
  const base = apiBase();
  if (!base) return "ok";

  const list = await remember<VersionList>(
    `versions:${base}`,
    () => loadVersionList(base),
    (value) => "titles" in value,
  );
  if ("status" in list) return list.status;
  // An empty list proves nothing; the page does not treat it as missing either.
  if (!slug || list.titles.length === 0) return "ok";
  return list.titles.some((title) => matchesVersion(title, slug)) ? "ok" : "missing";
}
