// import dynamic from "next/dynamic";
// import { Suspense } from "react";
import { cache } from "react"; // اضافه کردن cache از React
import {
  getTranslation,
  getMainFile,
  getLangArray,
  getSubcategoryData,
  getSingleVideoData,
  getAllCategoryVideos,
  getVideoComments,
} from "@/components/utils/actions";

import VideoSection from "@/components/templates/PageTemplate/VideoSection";
import ListVideos from "@/components/features/video/listVideos/ListVideos";
import CustomErrorPage from "@/components/error/CustomErrorPage";
import CleanAutoRetryParam from "@/components/system/CleanAutoRetryParam";
import NotFoundPage from "@/components/error/NotFoundPage"; // فرض کردم صفحه 404 اینجاست
import { findByUniqueId } from "@/components/utils/findByUniqueId";
import JsonLdScript from "@/schemas/json-ld/JsonLdScript";
import { resolveTranslationWithFallback } from "../../../../../../../lib/seo/locale-fallback";

// Cache کردن getSingleVideoData برای جلوگیری از درخواست‌های تکراری در generateMetadata و صفحه اصلی
const getCachedSingleVideoData = cache(async (videoId: string) => {
  return await getSingleVideoData(videoId);
});
interface EducationVideoProps {
  params: Promise<{
    [x: string]: string; lang: string 
}>;
}
export default async function EducationVideo({ params }: EducationVideoProps) {
  const resolvedParams = await params;
  const { lang } = resolvedParams;
  try {
    const [{ langData, resolvedLocale }, langArray] = await Promise.all([
      resolveTranslationWithFallback(lang),
      getLangArray(),
    ]);

    const mainData = await getMainFile(langData);

    // استفاده از cached function برای DataVideo
    const DataVideo = await getCachedSingleVideoData(resolvedParams.videoId);
    const canonicalUrl = `https://metarang.com/${resolvedLocale}/education/category/${encodeURIComponent(resolvedParams.category)}/${encodeURIComponent(resolvedParams.subcategory)}/${encodeURIComponent(resolvedParams.videoId)}`;

    // اگر ویدئو پیدا نشد، 404 نمایش بده
    if (!DataVideo) {
      return <NotFoundPage
        lang={lang}
        params={resolvedParams}
        langData={langData}
        langArray={langArray}
        mainData={mainData} />;
    }

    const newEducationsVideos = await getAllCategoryVideos();

    const dataCommentsVideo = await getVideoComments(String(DataVideo.id));

    const DataVideos = await getSubcategoryData(
      resolvedParams.category,
      resolvedParams.subcategory
    );

    function stripHtmlTags(value: unknown): string {
      if (typeof value !== "string") return "";
      return value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&")
        .replace(/\s+/g, " ").trim();
    }

    function toValidIsoDate(value: unknown): string | undefined {
      if (typeof value !== "string" || !value.trim()) return undefined;
      const parsed = new Date(value);
      if (Number.isNaN(parsed.getTime())) return undefined;
      return parsed.toISOString();
    }

    function toAbsoluteHttpUrl(value: unknown, baseUrl: string): string | undefined {
      if (typeof value !== "string" || !value.trim()) return undefined;
      try {
        const parsed = new URL(value.trim(), baseUrl);
        return (parsed.protocol === "https:" || parsed.protocol === "http:") && parsed.hostname
          ? parsed.toString()
          : undefined;
      } catch {
        return undefined;
      }
    }

    const videoDescription = stripHtmlTags(DataVideo.description).slice(0, 200);
    // API image_url values may be site-relative (for example /team.webp).
    // Resolve them to absolute HTTP(S) URLs because VideoObject.thumbnailUrl
    // must be absolute for valid structured data.
    const videoThumbnail = toAbsoluteHttpUrl(DataVideo.image_url, canonicalUrl);
    const videoUploadDate = toValidIsoDate(DataVideo.upload_date);
    const videoTitle = typeof DataVideo.title === "string" ? DataVideo.title.trim() : "";
    const creatorName =
      typeof DataVideo.creator?.name === "string" ? DataVideo.creator.name.trim() : "";
    const creatorCode =
      typeof DataVideo.creator?.code === "string" ? DataVideo.creator.code.trim() : "";

    const interactionStatistics = [
      { "@type": "InteractionCounter", interactionType: "https://schema.org/LikeAction", userInteractionCount: Number(DataVideo.likes_count) },
      { "@type": "InteractionCounter", interactionType: "https://schema.org/DislikeAction", userInteractionCount: Number(DataVideo.dislikes_count) },
      { "@type": "InteractionCounter", interactionType: "https://schema.org/WatchAction", userInteractionCount: Number(DataVideo.views_count) },
    ].filter((item) => Number.isFinite(item.userInteractionCount) && item.userInteractionCount >= 0);

    const singleVideoSchemaValues = {
      name: videoTitle,
      description: videoDescription,
      thumbnailUrl: videoThumbnail,
      uploadDate: videoUploadDate,
      canonicalUrl,
      creator: creatorName || creatorCode ? { "@type": "Organization", ...(creatorName ? { name: creatorName } : {}), ...(creatorCode ? { alternateName: creatorCode } : {}) } : undefined,
      interactionStatistic: interactionStatistics.length > 0 ? interactionStatistics : undefined,
    };

    const relatedVideoItems = (Array.isArray(DataVideos?.videos) ? DataVideos.videos : [])
      .map((video: any, index: number) => {
        const title = typeof video?.title === "string" ? video.title.trim() : "";
        const thumbnailUrl = toAbsoluteHttpUrl(video?.image_url, canonicalUrl);
        const uploadDate = toValidIsoDate(video?.upload_date);
        const slug = typeof video?.slug === "string" ? video.slug.trim() : "";
        if (!title || !thumbnailUrl || !uploadDate || !slug) return undefined;
        const creatorName = typeof video?.creator?.name === "string" ? video.creator.name.trim() : "";
        const creatorCode = typeof video?.creator?.code === "string" ? video.creator.code.trim() : "";
        return {
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "VideoObject",
            name: title,
            thumbnailUrl,
            uploadDate,
            url: `https://metarang.com/${lang}/education/category/${encodeURIComponent(resolvedParams.category)}/${encodeURIComponent(resolvedParams.subcategory)}/${encodeURIComponent(slug)}`,
            ...(creatorName || creatorCode ? { creator: { "@type": "Organization", ...(creatorName ? { name: creatorName } : {}), ...(creatorCode ? { alternateName: creatorCode } : {}) } } : {}),
          },
        };
      })
      .filter((item: unknown) => item !== undefined);

    const relatedVideosSchemaValues = {
      name: "Related Videos",
      canonicalUrl,
      numberOfItems: relatedVideoItems.length,
      items: relatedVideoItems,
    };

    return (
      <>
        {videoTitle && videoThumbnail && videoUploadDate ? (
          <JsonLdScript schemaId="video-object" values={singleVideoSchemaValues} />
        ) : null}
        {relatedVideoItems.length > 0 ? (
          <JsonLdScript schemaId="item-list" values={relatedVideosSchemaValues} />
        ) : null}
        <CleanAutoRetryParam />
        <div className="flex w-full" dir={langData.direction}>

          <section
            className={`w-full relative mt-[60px] lg:mt-0 lg:pt-0 bg-bg-primary xl:px-8 lg:px-8 md:px-5 sm:px-5 xs:px-1`}
          >
            <section
              className={`w-full relative overflow-y-auto overflow-x-clip flex flex-col justify-start items-center`}
            >
              <h1 className="w-full px-4 py-3 text-xl lg:text-2xl font-bold text-matn-1 dark:text-white">
                {typeof DataVideo?.title === "string" && DataVideo.title.trim()
                  ? DataVideo.title.trim()
                  : lang === "fa" ? "ویدئوی آموزشی" : "Educational Video"}
              </h1>
              <VideoSection
                mainData={mainData}
                params={resolvedParams}
                DataVideo={DataVideo}
                newEducationsVideos={newEducationsVideos}
                dataCommentsVideo={dataCommentsVideo}
              />
              <ListVideos DataVideos={DataVideos} params={resolvedParams} DataVideo={DataVideo} />
            </section>

          </section>
        </div>
      </>
    );
  } catch (error) {
    const serializedError = {
      message:
        error instanceof Error ? error.message : "Unknown error",
      stack:
        error instanceof Error ? error.stack : null,
      name:
        error instanceof Error ? error.name : "Error",
    };

    console.error("❌ Error in EductionCategoryPage:", serializedError);

    return <CustomErrorPage error={serializedError} />;
  }
}

// SEO
export async function generateMetadata({ params }: EducationVideoProps) {
  const resolvedParams = await params;
  const { lang, category, subcategory, videoId } = resolvedParams;
  // This is a dynamic content route. Keep its canonical on the requested URL;
  // translation fallback must not manufacture a different locale URL.
  const canonicalUrl = `https://metarang.com/${lang}/education/category/${encodeURIComponent(category)}/${encodeURIComponent(subcategory)}/${encodeURIComponent(videoId)}`;
  const fallbackTitle = lang === "fa" ? "ویدئوی آموزشی | متاورس رنگ" : "Educational Video | MetaRang";
  const fallbackDescription = lang === "fa"
    ? "مشاهده ویدئوی آموزشی در بخش آموزش متاورس رنگ."
    : "Watch this educational video in the MetaRang learning section.";
  const fallbackImage = "https://metarang.com/default.png";

  function stripHtmlTags(value: unknown): string {
    if (typeof value !== "string") return "";
    return value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim();
  }

  try {
    const { langData } = await resolveTranslationWithFallback(lang);
    const mainData = await getMainFile(langData);
    const dataVideo = await getCachedSingleVideoData(videoId);

    if (!dataVideo) {
      return {
        title: fallbackTitle,
        description: fallbackDescription,
        alternates: { canonical: canonicalUrl },
        robots: { index: false, follow: false },
        openGraph: {
          type: "website",
          title: fallbackTitle,
          description: fallbackDescription,
          locale: lang === "fa" ? "fa_IR" : "en_US",
          url: canonicalUrl,
          images: [{ url: fallbackImage, width: 800, height: 400, alt: fallbackTitle }],
        },
      };
    }

    const translatedSiteName = findByUniqueId(mainData, 148);
    const siteName = typeof translatedSiteName === "string" && translatedSiteName.trim()
      ? translatedSiteName.trim()
      : "MetaRang";
    const title = typeof dataVideo.title === "string" && dataVideo.title.trim()
      ? `${dataVideo.title.trim()} | ${siteName}`
      : fallbackTitle;
    const description = stripHtmlTags(dataVideo.description).slice(0, 155) || fallbackDescription;
    const imageUrl = typeof dataVideo.image_url === "string" && dataVideo.image_url.trim()
      ? new URL(dataVideo.image_url.trim(), "https://metarang.com").toString()
      : fallbackImage;

    return {
      title,
      description,
      alternates: { canonical: canonicalUrl },
      openGraph: {
        type: "website",
        title,
        description,
        locale: lang === "fa" ? "fa_IR" : "en_US",
        url: canonicalUrl,
        images: [{ url: imageUrl, width: 800, height: 400, alt: title }],
      },
    };
  } catch (error) {
    console.error("[Education video metadata] Failed:", error);
    return {
      title: fallbackTitle,
      description: fallbackDescription,
      alternates: { canonical: canonicalUrl },
      robots: { index: false, follow: false },
      openGraph: {
        type: "website",
        title: fallbackTitle,
        description: fallbackDescription,
        locale: lang === "fa" ? "fa_IR" : "en_US",
        url: canonicalUrl,
        images: [{ url: fallbackImage, width: 800, height: 400, alt: fallbackTitle }],
      },
    };
  }
}