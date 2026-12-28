import { legacyResponse, resolveLegacyVideo } from "../../../../../lib/seo/legacy-content";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string; videoId: string }> },
) {
  const { lang, videoId } = await params;
  return legacyResponse(await resolveLegacyVideo(lang, videoId));
}
