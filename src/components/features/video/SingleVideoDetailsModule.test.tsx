import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import SingleVideoDetailsModule from "./SingleVideoDetailsModule";

// SVG imports are not transformed to components under Vitest.
vi.mock("@/components/svgs/SvgEducation", () => ({ SendIcon: () => null, View: () => null }));
vi.mock("./LoginButtonModule", () => ({ default: () => null }));

describe("video page main content in server HTML", () => {
  it("renders the H1 and description on the server", () => {
    const html = renderToStaticMarkup(
      <SingleVideoDetailsModule
        DataVideo={{ id: 1, title: "Intro video", description: "<p>About it</p>" }}
        mainData={[]}
        setRefreshComment={() => {}}
      />,
    );

    expect(html).toMatch(/<h1[^>]*>Intro video<\/h1>/);
    expect(html).toContain("<p>About it</p>");
    // A <p> wrapper around block content would be re-parented by the browser.
    expect(html).not.toMatch(/<p[^>]*><p>/);
  });

  it("is not loaded client-only by the video page section", () => {
    const section = readFileSync(
      "src/components/templates/PageTemplate/VideoSection.tsx",
      "utf8",
    );
    expect(section).toContain('from "@/components/features/video/SingleVideoDetailsModule"');
  });
});
