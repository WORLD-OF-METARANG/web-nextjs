import { resolveEducationVideoRedirect } from "../../../../../../../../lib/seo/education-redirect";

export async function GET(
  _request: Request,
  context: {
    params: Promise<{
      lang: string;
      category: string;
      subcategory: string;
      videoId: string;
    }>;
  },
) {
  const { lang, videoId } = await context.params;
  return resolveEducationVideoRedirect(lang, videoId);
}
