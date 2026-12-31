import { NextRequest } from "next/server";
import { resolveFlatNewsRedirect } from "../../../../lib/seo/news-resolver";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ lang: string; slug: string }> },
) {
  const { lang, slug } = await context.params;
  return resolveFlatNewsRedirect(lang, slug, request.nextUrl.origin);
}
