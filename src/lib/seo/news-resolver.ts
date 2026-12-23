import { NextResponse } from "next/server";
import fallbackNewsData from "../../components/utils/news.json";
import { isValidLocale } from "./url-guard";

export interface NewsSlugRecord {
  slug?: string | null;
  categorySlug?: string | null;
}

function cleanSegment(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n]+/g, "").trim();
}

export async function lookupNewsCategoryBySlug(
  slug: string,
): Promise<NewsSlugRecord | null> {
  const cleaned = cleanSegment(slug);
  if (!cleaned) return null;

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    try {
      const { supabase } = await import("../../components/utils/lib/supabaseClient");
      const { data, error } = await supabase
        .from("news")
        .select("slug, categorySlug")
        .eq("slug", cleaned)
        .single();

      if (!error && data?.categorySlug) {
        return {
          slug: cleanSegment(data.slug) || cleaned,
          categorySlug: cleanSegment(data.categorySlug),
        };
      }
    } catch (error) {
      console.warn("[news-resolver] Supabase lookup failed; falling back to news.json:", error);
    }
  }

  const list = Array.isArray(fallbackNewsData) ? fallbackNewsData : [];
  const item = list.find(
    (entry: any) => cleanSegment(entry?.slug) === cleaned,
  );
  if (!item?.categorySlug) return null;

  return {
    slug: cleanSegment(item.slug) || cleaned,
    categorySlug: cleanSegment(item.categorySlug),
  };
}

export async function resolveFlatNewsRedirect(
  lang: string,
  slug: string,
  origin: string,
  lookup: (s: string) => Promise<NewsSlugRecord | null> = lookupNewsCategoryBySlug,
): Promise<NextResponse> {
  const safeLang = isValidLocale(lang) ? lang : "fa";
  const cleanedSlug = cleanSegment(slug);

  if (cleanedSlug && cleanedSlug !== "categories" && cleanedSlug !== "admin") {
    const record = await lookup(cleanedSlug);
    const categorySlug = cleanSegment(record?.categorySlug);
    const canonicalSlug = cleanSegment(record?.slug) || cleanedSlug;

    if (categorySlug && canonicalSlug) {
      const target = new URL(
        `/${safeLang}/news/categories/${encodeURIComponent(categorySlug)}/${encodeURIComponent(canonicalSlug)}`,
        origin,
      );
      return NextResponse.redirect(target, 301);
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
