import { noindexIfMissing } from "../../../../../lib/seo/confirmed-missing";
import SideBar from "@/components/shared/sidebar/SideBar";
import BreadCrumb from "@/components/shared/BreadCrumb";
import NotFoundPage from "@/components/error/NotFoundPage";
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
      const [mainData, langArray] = await Promise.all([
        getMainFile(langData),
        getLangArray(),
      ]);

      return (
        <NotFoundPage
          lang={lang}
          params={resolvedParams}
          langData={langData}
          langArray={langArray}
          mainData={mainData}
        />
      );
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
  const canonicalUrl = `https://metarang.com/${lang}/citizens/${id}/summary`;
  const defaultOgImage =
    "https://s3.metarang.com/metarang/logo/metarang-logo-512.png";

  try {
    const [langData, profileData] = await Promise.all([
      getTranslation(lang),
      getUserData(id),
    ]);
    const mainData = await getMainFile(langData);

    if (!profileData?.data) {
      const title =
        lang === "fa" ? "شهروند پیدا نشد | متارنگ" : "Citizen not found | MetaRang";
      const description =
        lang === "fa"
          ? "اطلاعات شهروند مورد نظر یافت نشد."
          : "The requested citizen could not be found.";

      return {
        title,
        description,
        ...(await noindexIfMissing("citizen", id.toLowerCase())),
        openGraph: {
          type: "website",
          title,
          description,
          url: canonicalUrl,
          siteName: "MetaRang",
          images: [{ url: defaultOgImage }],
        },
        twitter: {
          card: "summary_large_image",
          title,
          description,
          images: [defaultOgImage],
        },
      };
    }

    const fullName = profileData.data?.kyc?.fname
      ? `${profileData.data.kyc.fname} ${profileData.data.kyc.lname || ""}`.trim()
      : profileData.data.name || (lang === "fa" ? "شهروند" : "Citizen");

    const titlePrefix = findByUniqueId(mainData, 58);
    const siteTitle = findByUniqueId(mainData, 148);
    const title = `${titlePrefix} ${fullName} | ${siteTitle}`;

    // This is the same localized explanatory copy rendered in the page UI.
    // Using the API dictionary keeps all seven supported locales aligned.
    const translatedDescription = findByUniqueId(mainData, 1785);
    const description =
      typeof translatedDescription === "string"
        ? translatedDescription.replace(/\s+/g, " ").trim().slice(0, 160)
        : "";
    const resolvedDescription = description || title;

    // Only use a public HTTPS profile image. If the API value is absent or
    // malformed, fall back to the established MetaRang brand image.
    const profileImage = profileData.data?.profilePhotos?.[0]?.url;
    let ogImage = defaultOgImage;
    if (typeof profileImage === "string" && profileImage.trim()) {
      try {
        const parsedImageUrl = new URL(profileImage.trim());
        if (
          parsedImageUrl.protocol === "https:" &&
          parsedImageUrl.hostname &&
          !parsedImageUrl.username &&
          !parsedImageUrl.password
        ) {
          ogImage = parsedImageUrl.toString();
        }
      } catch {
        // Keep the verified, first-party brand image as the fallback.
      }
    }

    return {
      title,
      description: resolvedDescription,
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
        description: resolvedDescription,
        url: canonicalUrl,
        siteName: siteTitle || "MetaRang",
        images: [
          {
            url: ogImage,
            alt: fullName,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description: resolvedDescription,
        images: [ogImage],
      },
    };
  } catch (error) {
    console.error("[Summary generateMetadata] Failed:", error);
    const title =
      lang === "fa"
        ? "خلاصه کاربری‌های شهروند | متارنگ"
        : "Citizen feature summary | MetaRang";
    const description =
      lang === "fa"
        ? "خلاصه ویژگی‌های کاربری املاک شهروندان بر اساس نوع"
        : "Summary of a citizen's property-use features by type";

    return {
      title,
      description,
      openGraph: {
        type: "website",
        title,
        description,
        url: canonicalUrl,
        siteName: "MetaRang",
        images: [{ url: defaultOgImage }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [defaultOgImage],
      },
    };
  }
}
