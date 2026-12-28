import { legacyResponse, resolveLegacyVideo } from "../../../../../../../../lib/seo/legacy-content";

// Retired /{category}/{subcategory}/video/{id} URLs. The destination comes from the
// video's current data, not from the category segments in the old URL.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string; videoId: string }> },
) {
  const { lang, videoId } = await params;
  return legacyResponse(await resolveLegacyVideo(lang, videoId));
}
