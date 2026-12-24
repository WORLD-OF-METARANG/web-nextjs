import { getLangArray } from "@/components/utils/actions";
import { buildStaticLanguageAlternates } from "@/lib/seo/alternates";
import { Suspense } from "react";
import {
  getTranslation,
  getMainFile,
} from "@/components/utils/actions";
import { findByUniqueId } from "@/components/utils/findByUniqueId";
import JsonLdScript from "../../../schemas/json-ld/JsonLdScript";
import BreadCrumb from "@/components/shared/BreadCrumb";
import Image from "next/image";
import Head from "next/head";
import TeamListLoader from "@/components/templates/about/TeamListLoader";
import { UserCardSkeleton } from "@/components/skeleton/UserCardSkeleton";
import CustomErrorPage from "@/components/error/CustomErrorPage";
import CleanAutoRetryParam from "@/components/system/CleanAutoRetryParam";

interface AboutPageProps {
  params: Promise<{ lang: string }>;
  
}

export async function generateMetadata({ params }: AboutPageProps) {
  const { lang } = await params;
  const canonicalUrl = `https://metarang.com/${lang}/about`;
  const title = lang.toLowerCase() === "fa" ? "درباره ما | متارنگ" : "About Us | MetaRang";
  const fallbackDescription = lang.toLowerCase() === "fa"
    ? "متارنگ بستری برای نوآوری، کارآفرینی و توسعه کسب‌وکار در اقتصاد دیجیتال است."
    : "Learn about MetaRang, its mission, team, and work across the digital metaverse.";
  const openGraphTitle = lang.toLowerCase() === "fa" ? "درباره ما" : "About Us";

  try {
    const activeLanguages = await getLangArray();
    const langData = await getTranslation(lang);
    const mainData = await getMainFile(langData);
    const translatedDescription = findByUniqueId(mainData, 1557);
    const description = typeof translatedDescription === "string" && translatedDescription.trim()
      ? translatedDescription.trim().slice(0, 155)
      : fallbackDescription;

    return {
      title,
      description,
      alternates: { canonical: canonicalUrl, languages: buildStaticLanguageAlternates("/about", activeLanguages) },
      openGraph: {
        type: "website",
        url: canonicalUrl,
        title: openGraphTitle,
        description,
        locale: lang.toLowerCase() === "fa" ? "fa_IR" : "en_US",
        images: [{ url: "/team.webp", width: 1920, height: 1440, alt: "MetaRang team" }],
      },
    };
  } catch (error) {
    console.error("[AboutPage generateMetadata] Translation unavailable:", error);
    return {
      title,
      description: fallbackDescription,
      alternates: { canonical: canonicalUrl },
      openGraph: {
        type: "website",
        url: canonicalUrl,
        title: openGraphTitle,
        description: fallbackDescription,
        locale: lang.toLowerCase() === "fa" ? "fa_IR" : "en_US",
        images: [{ url: "/team.webp", width: 1920, height: 1440, alt: "MetaRang team" }],
      },
      robots: { index: false, follow: true },
    };
  }
}

export default async function AboutPage({ params }: AboutPageProps) {
  const resolvedParams = await params;
  const { lang } = resolvedParams;
  try {
    const [langData] = await Promise.all([getTranslation(lang)]);
    const mainData = await getMainFile(langData);

    return (
      <>
        <Head>
          <link rel="preload" href="/team.webp" as="image" />
        </Head>
        <CleanAutoRetryParam />
        <JsonLdScript
          schemaId="about-page"
          values={{
            organizationId: "https://metarang.com/#organization",
            organizationName: "متاورس رنگ | متارنگ",
            alternateName: "MetaRang",
            organizationUrl: "https://metarang.com/",
            logoId: "https://metarang.com/#logo",
            logoUrl: "https://s3.metarang.com/metarang/logo/metarang-logo-512.png",
            sameAs: ["https://www.instagram.com/rgb.irpsc"],
            organizationDescription: findByUniqueId(mainData, 1557).slice(0, 155),
            pageId: `https://metarang.com/${lang}/about#aboutpage`,
            canonicalUrl: `https://metarang.com/${lang}/about`,
            pageName: lang.toLowerCase() === "fa" ? "درباره ما | متارنگ" : "About Us | MetaRang",
            pageDescription: findByUniqueId(mainData, 1557).slice(0, 155),
            language: lang.toLowerCase() === "fa" ? "fa-IR" : "en-US",
          }}
        />
        <section
          className={`min-h-[calc(100vh-60px)] relative mt-[60px] lg:mt-0 mx-auto px-4 lg:px-9 !font-azarMehr`}
        >
          <div>
            <BreadCrumb params={resolvedParams} />
          </div>
          <h1 className="font-rokh font-bold text-[24px] sm:text-[26px] md:text-[28px] lg:text-[30px] xl:text-[32px] text-center dark:text-white mt-[64px] lg:mt-[40px] mb-[16px]">
            {findByUniqueId(mainData, 259)}
          </h1>
          <div className="flex text-center flex-col gap-10">
            <div>
              <h2 className="dark:text-white text-black text-lg md:text-2xl font-bold font-rohk mb-4">
                {findByUniqueId(mainData, 1556)}
              </h2>
              <p className="text-matn-2 dark:text-matn-2 font-azarMehr font-normal text-[16px] sm:text-[18px] md:text-[20px] lg:text-[22px] xl:text-[24px] text-center px-5 lg:px-10">
                {findByUniqueId(mainData, 1557)}
              </p>
            </div>
            <figure className="relative w-full aspect-video lg:h-[650px]">
              <Image
                src="https://s3.metarang.com/metarang/asset/about/metarang-people1405.08.15.jpeg"
                alt="Metarang Team"
                fill
                sizes="(max-width: 1920px)"
                quality={100}
                className="object-cover object-center rounded-2xl lg:rounded-3xl"
                priority
              />
            </figure>
            <div className="w-full text-center bg-white dark:bg-dark-background font-medium text-[#6A6A6A] dark:text-white rounded-[30px] p-6 py-10 leading-10 text-sm md:text-lg text-justify">
              <p>{findByUniqueId(mainData, 1558)}</p>
            </div>
            <div>
              <h2 className="dark:text-white text-black text-lg md:text-2xl font-bold font-rohk">
                {findByUniqueId(mainData, 1559)}
              </h2>
              <ul className="text-matn-2 font-medium text-justify text-sm md:text-lg mt-5 leading-10">
                <li>
                  <span className="font-bold font-azarMehr text-black dark:text-white">
                    {findByUniqueId(mainData, 1560)}
                  </span>
                  &nbsp;
                  {findByUniqueId(mainData, 1561)}
                </li>
                <li>
                  <span className="font-bold text-black dark:text-white">
                    {findByUniqueId(mainData, 1562)}
                  </span>
                  &nbsp;
                  {findByUniqueId(mainData, 1563)}
                </li>
                <li>
                  <span className="font-bold text-black dark:text-white">
                    {findByUniqueId(mainData, 1564)}
                  </span>
                  &nbsp;
                  {findByUniqueId(mainData, 1565)}
                </li>
              </ul>
            </div>
            <div className="w-full text-center bg-white dark:bg-gray-1 text-[#6A6A6A] dark:text-white rounded-[30px] p-6 py-10 leading-10 text-sm md:text-lg text-justify">
              <h2 className="dark:text-white text-black text-lg md:text-2xl font-bold font-rohk">
                {findByUniqueId(mainData, 1566)}
              </h2>
              <ul className="text-[#52545C] dark:text-[#A0A0AB] text-sm md:text-lg mt-5 leading-10">
                <li>
                  <span className="font-bold text-black dark:text-white">
                    {findByUniqueId(mainData, 1567)}
                    &nbsp;
                  </span>
                  {findByUniqueId(mainData, 1568)}
                </li>
                <li>
                  <span className="font-bold text-black dark:text-white">
                    {findByUniqueId(mainData, 1569)}
                    &nbsp;
                  </span>
                  {findByUniqueId(mainData, 1570)}
                </li>
              </ul>
            </div>
            <div>
              <h2 className="dark:text-white text-black text-lg md:text-2xl font-bold font-rohk">
                {findByUniqueId(mainData, 1571)}
                &nbsp;
              </h2>
              <p className="text-matn-2 font-medium text-justify text-sm md:text-lg mt-5 leading-10">
                {findByUniqueId(mainData, 1572)}
              </p>
            </div>
            <div className="w-full text-center bg-white dark:bg-gray-1 text-[#6A6A6A] dark:text-white rounded-[30px] p-6 py-10 leading-10 text-sm md:text-lg text-justify">
              <h2 className="dark:text-white text-black text-lg md:text-2xl font-bold font-rohk">
                {lang.toLowerCase() === "fa" ? "تیم متاورس" : "Metaverse Team"}
                &nbsp;
              </h2>
              <p className="text-matn-2 dark:text-white font-medium text-justify text-sm md:text-lg mt-5 leading-10">
                {findByUniqueId(mainData, 1573)}
              </p>
            </div>
          </div>

          <div>
            <Suspense
              fallback={
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 mt-8">
                  {Array.from({ length: 12 }).map((_, index) => (
                    <UserCardSkeleton key={index} />
                  ))}
                </div>
              }
            >
              <TeamListLoader
                params={resolvedParams}
                mainData={mainData}
              />
            </Suspense>
          </div>
        </section>
      </>
    );
  } catch (error) {
    const serializedError = {
      message: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : null,
      name: error instanceof Error ? error.name : "Error",
    };
    console.error("❌ Error in AboutPage:", serializedError);
    return <CustomErrorPage error={serializedError} />;
  }
}