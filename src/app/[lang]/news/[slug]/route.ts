import { legacyResponse, resolveLegacyNews } from "../../../../lib/seo/legacy-content";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string; slug: string }> },
) {
  const { lang, slug } = await params;
  return legacyResponse(await resolveLegacyNews(lang, slug));
}
