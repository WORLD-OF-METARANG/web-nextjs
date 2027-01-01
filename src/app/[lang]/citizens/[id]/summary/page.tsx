import ServiceUnavailable from "@/components/error/ServiceUnavailable";
import { notFound, unstable_rethrow } from "next/navigation";
import { isContentMissing, notFoundMetadata, unavailableMetadata } from "../../../../../lib/seo/content-availability";
import SideBar from "@/components/shared/sidebar/SideBar";
import BreadCrumb from "@/components/shared/BreadCrumb";
import DynamicFooter from "@/components/shared/footer/DynamicFooter";
import CustomErrorPage from "@/components/error/CustomErrorPage";
import CleanAutoRetryParam from "@/components/system/CleanAutoRetryParam";
import FeaturesSummary from "./FeaturesSummary";
import FeaturesMap from "./FeaturesMap";

import {
  getTranslation,
  getMainFile,
  getLangArray,
  getUserData,
} from "@/components/utils/actions";
import { buildSidebarLabels } from "@/components/utils/buildShellTranslations";

import { getStaticMenu } from "@/components/utils/constants";
import { buildTabsMenu } from "@/components/utils/buildTabsMenu";
import { findByUniqueId } from "@/components/utils/findByUniqueId";
import InviteBox from "@/components/templates/referral/invite-box";
import JsonLdScript from "@/schemas/json-ld/JsonLdScript";

/* ------------------------------------------------------------------ */
/*                                TYPES                               */
/* ------------------------------------------------------------------ */
interface CitizenFeaturesSummaryProps {
  params: Promise<{
    lang: string;
    id: string;
  }>;
}

/* ------------------------------------------------------------------ */
/*                                PAGE                                */
/* ------------------------------------------------------------------ */
export default async function CitizenFeaturesSummary({
  params,
}: CitizenFeaturesSummaryProps) {
  const resolvedParams = await params;
  const { lang, id } = resolvedParams;

  try {
    /* --------------------------- base data --------------------------- */
    const [langData, profileData] = await Promise.all([
      getTranslation(lang),
      getUserData(id),
    ]);

    /* ------------------------ build sidebar -------------------------- */
    function buildUpdatedTabsMenu(mainData: any) {
      return buildTabsMenu(mainData, getStaticMenu(resolvedParams));
    }

    /* ---------------------------- not found -------------------------- */
    if (!profileData?.data) {
      if (!(await isContentMissing("citizen", id.toLowerCase()))) {
        return <ServiceUnavailable lang={lang} />;
      }
notFound();
    }

    /* ------------------------- page data ----------------------------- */
    const [mainData, langArray] = await Promise.all([
      getMainFile(langData),
      getLangArray(),
    ]);

    const updatedTabsMenu = buildUpdatedTabsMenu(mainData);
    const sidebarLabels = buildSidebarLabels(mainData);

    /* ------------------------- JSON-LD schema ------------------------- */
    const kyc = profileData?.data?.kyc;
    const fullName = kyc?.fname
      ? `${kyc.fname} ${kyc.lname}`
      : profileData?.data?.name || "Citizen";

    const isFa = lang === "fa";
    const canonicalUrl = `https://metarang.com/${lang}/citizens/${id}/summary`;

    const jsonLdValues = {
      pageName: isFa
        ? `کاربری‌های ${fullName} | ${findByUniqueId(mainData, 148)}`
        : `Feature summary of ${fullName} | ${findByUniqueId(mainData, 148)}`,
      canonicalUrl,
      description: isFa
        ? "خلاصه کاربری‌های ملک به تفکیک نوع"
        : "Citizen property feature (karbari) summary by type",
      language: isFa ? "fa-IR" : "en-US",
      websiteUrl: "https://metarang.com",
      citizenName: fullName,
      citizenUrl: `https://metarang.com/${lang}/citizens/${id}`,
      breadcrumbs: [
        { "@type": "ListItem", position: 1, name: isFa ? "خانه" : "Home", item: `https://metarang.com/${lang}` },
        { "@type": "ListItem", position: 2, name: isFa ? "کاربری‌ها" : "Citizens", item: `https://metarang.com/${lang}/citizens` },
        { "@type": "ListItem", position: 3, name: isFa ? `کاربری‌های ${fullName}` : `Feature summary of ${fullName}`, item: canonicalUrl }
      ]
    };

    /* ----------------------------- render ---------------------------- */
    return (
      <>
        <CleanAutoRetryParam />
        <JsonLdScript schemaId="citizen-workspace-page" values={jsonLdValues} />
<div
          className="flex h-screen overflow-hidden"
          dir={langData.direction}
        >
          <SideBar
            tabsMenu={updatedTabsMenu}
            langData={langData}
            langArray={langArray}
            params={resolvedParams}
            pageSide="citizen"
            sidebarLabels={sidebarLabels}
          />

          <section className="relative w-full overflow-y-auto mt-[60px] lg:mt-0 bg-bg-primary  px-2 light-scrollbar dark:dark-scrollbar lg:ps-20 xl:ps-2">
            <div className="px-12">
              <BreadCrumb params={resolvedParams} />
            </div>
            <h1 className="px-5 mt-4 mb-5 text-xl font-bold text-black dark:text-white">
              {lang === "fa" ? `خلاصه ${fullName}` : `Summary of ${fullName}`}
            </h1>

            <div className="xl:px-8 lg:px-8 md:px-5 sm:px-5 xs:px-1">
              <InviteBox
                params={resolvedParams}
                mainData={mainData}
                imageLight="https://s3.metarang.com/metarang/asset/summary-light.png"
                imageDark="https://s3.metarang.com/metarang/asset/summary-dark.png"
                descriptionId={1783}
                urlSuffix="summary"
              />
              <FeaturesSummary params={resolvedParams} mainData={mainData} />
              <FeaturesMap params={resolvedParams} mainData={mainData} />
            </div>

            <div className="xl:px-8 lg:px-8 md:px-5 sm:px-5 xs:px-1">
              <DynamicFooter
                mainData={mainData}
                params={resolvedParams}
              />
            </div>
          </section>
        </div>
      </>
    );
  } catch (error) {
    unstable_rethrow(error);
    const serializedError = {
      message: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : null,
      name: error instanceof Error ? error.name : "Error",
    };

    console.error("❌ Error in CitizenFeaturesSummary:", serializedError);
    return <CustomErrorPage error={serializedError} />;
  }
}

/* ------------------------------------------------------------------ */
/*                                SEO                                 */
/* ------------------------------------------------------------------ */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang, id } = await params;

  // Citizen data and language metadata are independent; fetch them together
  // so metadata generation does not wait for sequential network round trips.
  try {
    const [langData, profileData] = await Promise.all([
      getTranslation(lang),
      getUserData(id),
    ]);

    const mainData = await getMainFile(langData);

    if (!profileData?.data) {
      return (await isContentMissing("citizen", id.toLowerCase()))
        ? notFoundMetadata(lang)
        : unavailableMetadata(lang);
    }

    const fullName = profileData.data?.kyc?.fname
      ? `${profileData.data.kyc.fname} ${profileData.data.kyc.lname || ""}`.trim()
      : profileData.data.name || "Citizen";

    const titlePrefix = findByUniqueId(mainData, 58);
    const siteTitle = findByUniqueId(mainData, 148);
    const indexCitizenSubtabs = process.env.NEXT_PUBLIC_INDEX_CITIZEN_SUBTABS === "true";

    const canonicalUrl = `https://metarang.com/${lang}/citizens/${id}/summary`;
    const description =
      lang === "fa"
        ? "خلاصه ویژگی‌های کاربری املاک شهروندان بر اساس نوع"
        : "Citizen property feature (karbari) summary by type";
    const profileImage = profileData.data?.profilePhotos?.[0]?.url;
    const ogImage =
      typeof profileImage === "string" && (profileImage.startsWith("https://") || profileImage.startsWith("http://"))
        ? profileImage
        : "https://s3.metarang.com/metarang/logo/metarang-logo-512.png";
    const title = `${titlePrefix} ${fullName} | ${siteTitle}`;

    return {
      title: `${titlePrefix} ${fullName} | ${siteTitle}`,
      description,
      robots: indexCitizenSubtabs
        ? { index: true, follow: true }
        : { index: false, follow: true },
      alternates: {
        canonical: canonicalUrl,
        languages: {
          "fa-IR": `https://metarang.com/fa/citizens/${id}/summary`,
          "en-US": `https://metarang.com/en/citizens/${id}/summary`,
          "x-default": `https://metarang.com/fa/citizens/${id}/summary`,
        },
      },
      openGraph: {
        type: "website",
        title,
        description,
        locale: lang === "fa" ? "fa_IR" : "en_US",
        url: canonicalUrl,
        siteName: "Metarang",
        images: [
          {
            url: ogImage,
            width: 800,
            height: 600,
          },
        ],
      },
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("[Summary generateMetadata] Failed:", error);
    return {
      title: lang === "fa" ? "خلاصه کاربری‌های شهروند | متارنگ" : "Citizen feature summary | MetaRang",
      description: lang === "fa"
        ? "خلاصه ویژگی‌های کاربری املاک شهروندان بر اساس نوع"
        : "Citizen property feature (karbari) summary by type",
    };
  }
}
