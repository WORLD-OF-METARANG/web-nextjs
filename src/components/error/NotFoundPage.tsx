"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
// import SideBar from "@/components/module/sidebar/SideBar";
import Image from "next/image";
import Rafiki from '@/public/rafiki.png';
import RafikiDark from '@/public/rafiki-dark.png';
import Rafiki503 from '@/public/rafiki-503.png';
import RafikiDark503 from '@/public/rafiki-dark-503.png';
import SearchComponent from "../Search/SearchComponent";

interface NotFoundPageProps {
  lang: string;
  params: any;
  langData: any;
  langArray: any;
  mainData: any;
  /** For the root 404, which is prerendered without knowing the request URL. */
  detectLangFromPath?: boolean;
  /** Same layout for a temporary outage; the HTTP status is set by src/proxy.ts. */
  code?: 404 | 503;
}

const TEXT = {
  404: {
    fa: {
      title: "صفحه یافت نشد..!",
      body: "صفحه‌ای که دنبال آن هستید وجود ندارد. از جستجو کردن کمک بگیرید یا به صفحه اصلی بروید.",
      home: "صفحه اصلی",
      retry: "",
    },
    en: {
      title: "Page not found",
      body: "The page you are looking for does not exist. Try searching or go to the home page.",
      home: "Home page",
      retry: "",
    },
    ar: {
      title: "الصفحة غير موجودة",
      body: "الصفحة التي تبحث عنها غير موجودة. جرّب البحث أو انتقل إلى الصفحة الرئيسية.",
      home: "الصفحة الرئيسية",
      retry: "",
    },
  },
  503: {
    fa: {
      title: "سرویس موقتاً در دسترس نیست",
      body: "این صفحه حذف نشده است؛ دریافت اطلاعات آن فعلاً ممکن نیست. کمی بعد دوباره تلاش کنید.",
      home: "صفحه اصلی",
      retry: "تلاش دوباره",
    },
    en: {
      title: "Service temporarily unavailable",
      body: "This page has not been removed; its data cannot be loaded right now. Please try again shortly.",
      home: "Home page",
      retry: "Try again",
    },
    ar: {
      title: "الخدمة غير متاحة مؤقتاً",
      body: "لم يتم حذف هذه الصفحة؛ يتعذر تحميل بياناتها حالياً. يرجى المحاولة مرة أخرى بعد قليل.",
      home: "الصفحة الرئيسية",
      retry: "إعادة المحاولة",
    },
  },
};

export default function NotFoundPage({
  lang,
  params,
  langData,
  langArray,
  mainData,
  detectLangFromPath = false,
  code = 404,
}: NotFoundPageProps) {
  const [pageLang, setPageLang] = useState(lang);

  useEffect(() => {
    if (!detectLangFromPath) return;
    const segment = window.location.pathname.split("/")[1];
    const match = langArray?.find((item: any) => item.code === segment);
    if (!match) return;
    setPageLang(match.code);
    document.documentElement.lang = match.code;
    document.documentElement.dir = match.direction || (match.code === "fa" || match.code === "ar" ? "rtl" : "ltr");
  }, [detectLangFromPath, langArray]);

  // Other languages have no translation of these texts yet: English.
  const textLang = pageLang === "fa" || pageLang === "ar" ? pageLang : "en";
  const text = TEXT[code][textLang];
  const textProps = { lang: textLang, dir: textLang === "en" ? ("ltr" as const) : ("rtl" as const) };

  return (
    <div className="flex  w-full" >
      {/* Sidebar فقط وقتی hideSidebar false باشه */}

      {/* Main Content */}
      <section className="w-full pt-7 relative r mt-[60px] lg:mt-0 bg-bg-primary  xl:px-8 lg:px-8 md:px-5 sm:px-5 xs:px-1">


        <div className=" bg-white dark:bg-gray-1 rounded-[20px] flex flex-col lg:flex-row gap-5 p-5 w-full">
          {/* 404 Message */}
          <div className="flex flex-col gap-10 justify-center lg:justify-start items-center lg:items-start text-center lg:text-start w-full lg:w-[60%] p-1 lg:ps-7">
            <h1 className="text-title-2 dark:text-white text-8xl md:text-[120px] 2xl:text-[176px] font-bold mt-5  h-max lg:ps-5">
              {code}
            </h1>
            <h2 {...textProps} className="text-title-2 dark:text-white text-2xl md:text-3xl ">
              {text.title}
            </h2>
            <p {...textProps} className="text-[#868B90] text-xl 2xl:text-2xl w-full left-10 leading-[50px]!">
              {text.body}
            </p>
            <div className="flex gap-6 relative z-10">
              {code === 503 && (
                <button type="button" onClick={() => window.location.reload()} {...textProps} className="text-primary text-xl underline cursor-pointer">
                  {text.retry}
                </button>
              )}
              <Link href={`/${pageLang}`} {...textProps} className="text-primary text-xl underline">
                {text.home}
              </Link>
            </div>
            {/* Search needs the dictionary and is pointless while the data source is down. */}
            {code === 404 && pageLang === lang && mainData && Object.keys(mainData).length > 0 && (
              <div className="w-full 2xl:w-[92%] md:pe-10 mt-[-30px] lg:mt-0">
                <SearchComponent
                  searchLevel="education"
                  mainData={mainData}
                  params={params}
                  fullWidth={true}
                />
              </div>
            )}
          </div>
          <div className="lg:mt-[270px] w-full lg:w-[40%] p-2">
            <Image
              src={code === 503 ? Rafiki503 : Rafiki}
              alt={text.title}
              loading="lazy"
              className="w-full dark:hidden "
            />
            <Image
              src={code === 503 ? RafikiDark503 : RafikiDark}
              alt={text.title}
              loading="lazy"
              className="w-full hidden dark:block"
            />

          </div>
        </div>

       
      </section>
    </div>
  );
}
