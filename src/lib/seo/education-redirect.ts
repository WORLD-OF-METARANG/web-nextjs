import { NextResponse } from "next/server";
import { getSingleVideoData } from "../../components/utils/actions";
import { isValidLocale } from "./url-guard";

export interface EducationVideoLookup {
  slug?: string | null;
  category?: { slug?: string | null } | null;
  sub_category?: { slug?: string | null } | null;
  subCategory?: { slug?: string | null } | null;
}

function cleanSlug(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n]+/g, "").trim();
}

export async function resolveEducationVideoRedirect(
  lang: string,
  videoId: string,
  origin: string,
  lookup: (slug: string) => Promise<EducationVideoLookup | null> = getSingleVideoData,
): Promise<NextResponse> {
  const safeLang = isValidLocale(lang) ? lang : "fa";
  const safeId = cleanSlug(videoId);

  if (safeId) {
    try {
      const video = await lookup(safeId);
      const categorySlug = cleanSlug(video?.category?.slug);
      const subSlug = cleanSlug(video?.sub_category?.slug ?? video?.subCategory?.slug);
      const videoSlug = cleanSlug(video?.slug) || safeId;

      if (categorySlug && subSlug && videoSlug) {
        const target = new URL(
          `/${safeLang}/education/category/${encodeURIComponent(categorySlug)}/${encodeURIComponent(subSlug)}/${encodeURIComponent(videoSlug)}`,
          origin,
        );
        return NextResponse.redirect(target, 301);
      }
    } catch (error) {
      console.warn("[education-redirect] Video lookup failed; returning 410 Gone:", error);
    }
  }

  return new NextResponse("Gone", {
    status: 410,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
