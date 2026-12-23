type VideoRoute = { category: string; subcategory: string; videoId: string };
type VideoData = {
  slug?: string;
  category?: { slug?: string };
  sub_category?: { slug?: string };
} | null | undefined;

// Route params may arrive percent-encoded; encode exactly once.
function encode(value: string) {
  try {
    return encodeURIComponent(decodeURIComponent(value));
  } catch {
    return encodeURIComponent(value);
  }
}

/**
 * A video is reachable under any category segments, so the canonical URL must come
 * from the video's own data. The requested path is used only when data is absent.
 */
export function videoCanonicalUrl(lang: string, route: VideoRoute, video: VideoData) {
  const category = video?.category?.slug;
  const subcategory = video?.sub_category?.slug;
  const [first, second, third] =
    category && subcategory
      ? [category, subcategory, video?.slug || route.videoId]
      : [route.category, route.subcategory, route.videoId];
  return `https://metarang.com/${lang}/education/category/${encode(first)}/${encode(second)}/${encode(third)}`;
}
