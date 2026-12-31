import { NextRequest } from "next/server";
import { resolveEducationVideoRedirect } from "../../../../../../../../lib/seo/education-redirect";

export async function GET(
  request: NextRequest,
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
  return resolveEducationVideoRedirect(lang, videoId, request.nextUrl.origin);
}
