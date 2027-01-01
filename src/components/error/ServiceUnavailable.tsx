"use client";

import NotFoundPage from "./NotFoundPage";

/** Shown when a page exists (or may exist) but its data cannot be loaded now. */
export default function ServiceUnavailable({ lang }: { lang: string }) {
  return (
    <NotFoundPage code={503} lang={lang} params={{ lang }} langData={null} langArray={[]} mainData={[]} />
  );
}
