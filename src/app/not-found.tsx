import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import "../styles/colors-auto.css";
import { azarMehr, rokh } from "../fonts/localFonts";

import NotFoundPage from "@/components/error/NotFoundPage";

import {
  getMainFile,
  getLangArray,
} from "@/components/utils/actions";

export const metadata: Metadata = {
  title: "404 - Page not found | MetaRang",
};

// The root layout renders no <html>; this page has to provide the document.
function Document({ children }: { children: React.ReactNode }) {
  return (
    <html className="dark" lang="fa" dir="rtl" suppressHydrationWarning>
      <body className={`${azarMehr.variable} ${rokh.variable} font-azarMehr bg-bg-primary min-h-screen`}>
        {children}
      </body>
    </html>
  );
}

export default async function NotFound() {
  try {
    // Prefer Persian for the root 404 page, otherwise use the first active
    // language supplied by the API.
    const langArray = await getLangArray();
    const langData =
      langArray.find((language: { code: string }) => language.code === "fa") || langArray[0];

    if (!langData?.file_url) {
      throw new Error("No active language is available for the 404 page.");
    }

    const lang = langData.code;

    // ---------------------------------------------------------
    // Main data
    // ---------------------------------------------------------
    const mainData = await getMainFile(langData);

    // ---------------------------------------------------------
    // Params برای NotFoundPage
    // ---------------------------------------------------------
    const params = {
      lang,
    };

    return (
      <Document>
      <NotFoundPage
        detectLangFromPath
        lang={lang}
        params={params}
        langData={langData}
        langArray={langArray}
        mainData={mainData}
      />
      </Document>
    );
  } catch (error) {
    console.error("❌ Error rendering root NotFoundPage:", error);

    // fallback خیلی ساده
    return (
      <Document>
        <main className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-8xl font-bold text-title-2 dark:text-white">404</h1>
            <p className="mt-5 text-xl text-[#868B90]">صفحه مورد نظر پیدا نشد.</p>
            <p lang="en" dir="ltr" className="text-xl text-[#868B90]">Page not found.</p>
            <Link href="/fa" className="underline">صفحه اصلی</Link>
          </div>
        </main>
      </Document>
    );
  }
}
