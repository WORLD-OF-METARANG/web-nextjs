import { getLangArray } from "@/components/utils/actions";
import { buildStaticLanguageAlternates } from "@/lib/seo/alternates";
// src/app/[lang]/articles/categories/page.tsx
import { Suspense } from "react";
import BreadCrumb from "@/components/shared/BreadCrumb";
import ArticleCategoriesContent from "@/components/features/ArticleCategoriesContent";
import ArticleCategoriesListSkeleton from "@/components/skeleton/ArticleCategoriesListSkeleton";
import { getTranslation, getMainFile } from "@/components/utils/actions";
import { findByUniqueId } from "@/components/utils/findByUniqueId";
import CustomErrorPage from "@/components/error/CustomErrorPage";
import CleanAutoRetryParam from "@/components/system/CleanAutoRetryParam";
import JsonLdScript from "@/schemas/json-ld/JsonLdScript";
import { getBreadcrumbLabel, getOpenGraphLocale, getSchemaLanguage } from "@/schemas/json-ld/breadcrumb-labels";

interface CategoriesPageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: CategoriesPageProps) {
  const { lang } = await params;
  const baseUrl = "https://metarang.com";
  const fullPageUrl = `${baseUrl}/${lang}/articles/categories`;
  const sectionLabels: Record<string, string> = {
    fa: "مقالات",
    en: "Articles",
    ar: "المقالات",
    ru: "Статьи",
    zh: "文章",
    ja: "記事",
    tr: "Makaleler",
  };
  const fallbackTitle = lang === "fa" ? "دسته‌بندی مقالات | متاورس رنگ" : "Article Categories | MetaRang";
  const fallbackDescription = lang === "fa"
    ? "دسته‌بندی مقالات متاورس رنگ درباره فناوری متاورس، هوش مصنوعی، بلاک‌چین و دنیای دیجیتال."
    : "Browse MetaRang articles about the metaverse, artificial intelligence, blockchain, and digital technology.";
  const image = "https://metarang.com/_next/image?url=%2Flogo.png&w=128&q=75";

  try {
    const activeLanguages = await getLangArray();
    const langData = await getTranslation(lang);
    const mainData = await getMainFile(langData);
    const translatedCategoryTitle = findByUniqueId(mainData, 1516);
    const siteName = findByUniqueId(mainData, 148);
    const title = `${translatedCategoryTitle || fallbackTitle} | ${sectionLabels[lang] || sectionLabels.en} | ${siteName || "MetaRang"}`.slice(0, 70);
    const translatedDescription = findByUniqueId(mainData, 1592);
    const description = (typeof translatedDescription === "string" && translatedDescription.trim()
      ? translatedDescription.trim()
      : fallbackDescription).slice(0, 155);

    return {
      title,
      description,
      alternates: { canonical: fullPageUrl, languages: buildStaticLanguageAlternates("/articles/categories", activeLanguages) },
      openGraph: {
        title,
        description,
        url: fullPageUrl,
        siteName: "MetaRang",
        images: [{ url: image, width: 800, height: 600, alt: title }],
        locale: getOpenGraphLocale(lang),
        type: "website",
      },
      twitter: { card: "summary_large_image", title, description, images: [image] },
    };
  } catch (error) {
    console.error("[Articles categories metadata] Failed:", error);
    return {
      title: fallbackTitle,
      description: fallbackDescription,
      alternates: { canonical: fullPageUrl },
      openGraph: {
        title: fallbackTitle,
        description: fallbackDescription,
        url: fullPageUrl,
        siteName: "MetaRang",
        images: [{ url: image, width: 800, height: 600, alt: fallbackTitle }],
        locale: getOpenGraphLocale(lang),
        type: "website",
      },
      robots: { index: false, follow: true },
    };
  }
}

export const revalidate = 0;

export default async function CategoriesPage({ params }: CategoriesPageProps) {
  const resolvedParams = await params;
  const { lang } = resolvedParams;
  try {
    // ❌ قبلاً یه Promise.all روی فقط یک پرامیس بود (بی‌فایده).
    // ❌ فچ Supabase (کندترین بخش صفحه) هم بالا بود و کل صفحه رو بلاک
    // می‌کرد. الان رفته داخل ArticleCategoriesContent زیر <Suspense>.
    const langData = await getTranslation(lang);
    const mainData = await getMainFile(langData);
    const pageDescription = findByUniqueId(mainData, 1592) ||
      (lang === "fa"
        ? "دسته‌بندی مقالات متاورس رنگ درباره فناوری متاورس، هوش مصنوعی، بلاک‌چین و دنیای دیجیتال."
        : "Browse MetaRang articles about the metaverse, artificial intelligence, blockchain, and digital technology.");

    return (
      <section className="w-full  bg-bg-primary  px-5 3xl:px-10 ">
        <CleanAutoRetryParam />
        <JsonLdScript schemaId="breadcrumb" values={{ items: [
          { "@type": "ListItem", position: 1, name: getBreadcrumbLabel(lang, "home"), item: `https://metarang.com/${lang}` },
          { "@type": "ListItem", position: 2, name: getBreadcrumbLabel(lang, "articles"), item: `https://metarang.com/${lang}/articles` },
          { "@type": "ListItem", position: 3, name: getBreadcrumbLabel(lang, "articleCategories"), item: `https://metarang.com/${lang}/articles/categories` },
        ] }} />
        <JsonLdScript schemaId="collection-page" values={{
          name: findByUniqueId(mainData, 1516),
          canonicalUrl: `https://metarang.com/${lang}/articles/categories`,
          description: pageDescription,
          lang: getSchemaLanguage(lang),
        }} />
        <div className="mb-6 mt-[60px] lg:mt-0">
          <BreadCrumb params={resolvedParams} />
        </div>

        <div className="text-center mt-5">
          <h1 className="font-rokh font-bold text-[30px] dark:text-white">{findByUniqueId(mainData, 1516)} </h1>
          <p className="text-matn-2 dark:text-matn-2 text-lg mt-2">
            {pageDescription}
          </p>
        </div>

        <Suspense fallback={<ArticleCategoriesListSkeleton />}>
          <ArticleCategoriesContent lang={lang} mainData={mainData} params={resolvedParams} />
        </Suspense>
      </section>
    );
  }
  catch (error) {
    const serializedError = {
      message:
        error instanceof Error ? error.message : "Unknown error",
      stack:
        error instanceof Error ? error.stack : null,
      name:
        error instanceof Error ? error.name : "Error",
    };

    console.error("❌ Error in ArticlesCategoriesPage:", serializedError);

    return <CustomErrorPage error={serializedError} />;
  }
}
