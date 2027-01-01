import { resolveFlatNewsRedirect } from "../../../../lib/seo/news-resolver";

export async function GET(
  _request: Request,
  context: { params: Promise<{ lang: string; slug: string }> },
) {
  const { lang, slug } = await context.params;
  return resolveFlatNewsRedirect(lang, slug);
}
