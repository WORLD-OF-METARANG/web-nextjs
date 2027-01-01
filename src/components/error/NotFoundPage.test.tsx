import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import NotFoundPage from "./NotFoundPage";

// PNG imports carry no dimensions under Vitest.
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("../Search/SearchComponent", () => ({ default: () => null }));

const render = (lang: string) =>
  renderToStaticMarkup(
    <NotFoundPage lang={lang} params={{ lang }} langData={{}} langArray={[]} mainData={[]} />,
  );

describe("404 page", () => {
  it.each([
    ["fa", "صفحه یافت نشد", "rtl"],
    ["en", "Page not found", "ltr"],
    ["ar", "الصفحة غير موجودة", "rtl"],
    ["tr", "Page not found", "ltr"],
  ])("%s: localized text and a home link", (lang, text, dir) => {
    const html = render(lang);
    expect(html).toContain(text);
    expect(html).toContain(`dir="${dir}"`);
    expect(html).toContain(`href="/${lang}"`);
  });
});
