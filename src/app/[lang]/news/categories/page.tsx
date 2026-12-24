import { getLangArray } from "@/components/utils/actions";
import { buildStaticLanguageAlternates } from "@/lib/seo/alternates";
// src/app/[lang]/news/categories/page.tsx

import { Suspense } from "react";
import BreadCrumb from "@/components/shared/BreadCrumb";
import NewsCategoriesContent from "@/components/features/NewsCategoriesContent";
import ArticleCategoriesListSkeleton from "@/components/skeleton/ArticleCategoriesListSkeleton";
import { getTranslation, getMainFile } from "@/components/utils/actions";
import { findByUniqueId } from "@/components/utils/findByUniqueId";
import CustomErrorPage from "@/components/error/CustomErrorPage";
import CleanAutoRetryParam from "@/components/system/CleanAutoRetryParam";
import JsonLdScript from "@/schemas/json-ld/JsonLdScript";
import { getBreadcrumbLabel, getOpenGraphLocale, getSchemaLanguage } from "@/schemas/json-ld/breadcrumb-labels";

interface NewsCategoriesPageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: NewsCategoriesPageProps) {
  const { lang } = await params;
  const fullPageUrl = `https://metarang.com/${lang}/news/categories`;
  const siteName = "MetaRang";
  const labels: Record<string, string> = {
    fa: "دسته‌بندی اخبار",
    en: "News Categories",
    ar: "تصنيفات الأخبار",
    ru: "Категории новостей",
    zh: "新闻分类",
    ja: "ニュースカテゴリー",
    tr: "Haber Kategorileri",
  };
  const descriptions: Record<string, string> = {
    fa: "دسته‌بندی اخبار متارنگ؛ آخرین خبرها و گزارش‌ها درباره فناوری، توسعه متاورس، زیرساخت و رویدادهای دنیای دیجیتال.",
    en: "Explore MetaRang news categories for reports on metaverse technology, platform development, infrastructure, and digital events.",
    ar: "استكشف تصنيفات أخبار متارنگ لمتابعة التقارير حول تقنيات الميتافيرس وتطوير المنصة والبنية التحتية والفعاليات الرقمية.",
    ru: "Категории новостей MetaRang: материалы о технологиях метавселенной, развитии платформы, инфраструктуре и цифровых событиях.",
    zh: "浏览 MetaRang 新闻分类，了解元宇宙技术、平台发展、基础设施及数字活动的最新报道。",
    ja: "MetaRangのニュースカテゴリーから、メタバース技術、プラットフォーム開発、インフラ、デジタルイベントの最新情報をご覧ください。",
    tr: "MetaRang haber kategorilerinde metaverse teknolojisi, platform gelişimi, altyapı ve dijital etkinliklerle ilgili haberleri keşfedin.",
  };
  const title = `${labels[lang] || labels.en} | ${siteName}`.slice(0, 70);
  const description = (descriptions[lang] || descriptions.en).slice(0, 155);
  const image = "https://metarang.com/_next/image?url=%2Flogo.png&w=128&q=75";

  return {
    title,
    description,
    alternates: { canonical: fullPageUrl, languages: buildStaticLanguageAlternates("/news/categories", activeLanguages) },
    openGraph: {
      title,
      description,
      url: fullPageUrl,
      siteName,
      images: [{ url: image, width: 800, height: 600, alt: title }],
      locale: getOpenGraphLocale(lang),
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export const revalidate = 0;

export default async function NewsCategoriesPage({
  params,
}: NewsCategoriesPageProps) {
  const resolvedParams = await params;
  const { lang } = resolvedParams;

  try {
    const activeLanguages = await getLangArray();
    const langData = await getTranslation(lang);
    const mainData = await getMainFile(langData);

    const baseUrl = "https://metarang.com";
    const pageUrl = `${baseUrl}/${lang}/news/categories`;

    const pageTitle =
      `${findByUniqueId(mainData, 1516)} | ${findByUniqueId(mainData, 148)}`;

    const pageDescription =
      findByUniqueId(mainData, 1592) ||
      "دسته‌بندی اخبار متاورس رنگ، فناوری، متاورس، بلاک‌چین و هوش مصنوعی.";



    return (
      <section className="w-full bg-bg-primary px-5 3xl:px-10">
        <CleanAutoRetryParam />
        <JsonLdScript schemaId="breadcrumb" values={{ items: [
          { "@type": "ListItem", position: 1, name: getBreadcrumbLabel(lang, "home"), item: `https://metarang.com/${lang}` },
          { "@type": "ListItem", position: 2, name: getBreadcrumbLabel(lang, "news"), item: `https://metarang.com/${lang}/news` },
          { "@type": "ListItem", position: 3, name: getBreadcrumbLabel(lang, "newsCategories"), item: pageUrl },
        ] }} />
        <JsonLdScript schemaId="collection-page" values={{
          name: pageTitle,
          canonicalUrl: pageUrl,
          description: pageDescription,
          lang: getSchemaLanguage(lang),
        }} />


        <div className="mb-6 mt-[60px] lg:mt-0">
          <BreadCrumb params={resolvedParams} />
        </div>

        <div className="text-center mt-5">
          <h1 className="font-rokh font-bold text-[30px] dark:text-white">
            {pageTitle}
          </h1>

          <p className="text-matn-2 dark:text-matn-2 text-lg mt-2">
            {pageDescription}
          </p>
        </div>

        <Suspense fallback={<ArticleCategoriesListSkeleton />}>
          <NewsCategoriesContent
            lang={lang}
            mainData={mainData}
            params={resolvedParams}
          />
        </Suspense>
      </section>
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

    console.error(
      "❌ Error in NewsCategoriesPage:",
      serializedError
    );

    return <CustomErrorPage error={serializedError} />;
  }
}
