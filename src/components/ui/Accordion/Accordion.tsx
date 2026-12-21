"use client";
// import { ChevronDown } from "@/components/svgs";
import { useState } from "react";
import { sanitizeHtml } from "@/components/utils/sanitizeHtml";

export default function Accordion({
  value,
}: {
  title?: string;
  value: unknown;
}) {
  const [open] = useState<boolean>(true);
  const safeHtml = sanitizeHtml(value).html;

  return (
    <div
      className={`w-full pb-5 flex flex-wrap flex-col transition-all duration-300 border-b-2 border-solid border-t-0 border-x-0 border-[#ECECEC] dark:border-gray-1  ${open ? "gap-4" : "gap-0"
        }`}
    >
      <div
        dir="rtl"
        className={`transition-all flex flex-col gap-6 duration-300 text-matn-2 dark:text-matn-2 text-[14px] lg:text-[16px] xl:text-[18px] 2xl:text-[20px] [&_ul]:list-disc [&_ul]:pl-5
         [&_ol]:list-decimal [&_ol]:pl-5
         [&_li>p]:inline [&_li>p]:m-0  [&_ul]:p-[revert]!
[&_ol]:p-[revert]!
[&_li]:p-[revert]!`}
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      ></div>
    </div>
  );
}
//  ${
//   open
//     ? "font-normal  opacity-1  pb-5"
//     : "max-h-0 overflow-hidden opacity-0"
// }
// کد باز بسته شدن درلچ دان 