"use client";

import { useParams } from "next/navigation";
import NotFoundPage from "@/components/error/NotFoundPage";

// notFound() inside a language route: keeps the sidebar and the URL's language.
export default function LangNotFound() {
  const lang = String(useParams()?.lang ?? "fa");
  return (
    <>
      {/* A client not-found boundary cannot export metadata. */}
      <title>{lang === "fa" ? "صفحه یافت نشد | متارنگ" : "Page not found | MetaRang"}</title>
      <NotFoundPage lang={lang} params={{ lang }} langData={null} langArray={[]} mainData={[]} />
    </>
  );
}
