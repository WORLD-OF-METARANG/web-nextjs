import { expect, test } from "@playwright/test";

const mockApiURL =
  process.env.PLAYWRIGHT_MOCK_API_URL || "http://127.0.0.1:9999";

test.describe("Issue #226 regression coverage", () => {
  test("category mock endpoints filter by categorySlug and honor limit", async ({
    request,
  }) => {
    const cases = [
      { table: "articles", category: "algorithms", expectedId: 2 },
      { table: "news", category: "platform-updates", expectedId: 2 },
    ];

    for (const { table, category, expectedId } of cases) {
      const query = new URLSearchParams({
        select: "*",
        categorySlug: `eq.${category}`,
        limit: "1",
      });
      const response = await request.get(
        `${mockApiURL}/rest/v1/${table}?${query.toString()}`,
      );

      expect(response.status(), `${table} mock endpoint should respond successfully`).toBe(200);
      const records = (await response.json()) as Array<{
        id: number;
        categorySlug: string;
      }>;

      expect(records).toHaveLength(1);
      expect(records[0]).toMatchObject({
        id: expectedId,
        categorySlug: category,
      });
    }
  });

  test("referral mock context returns a distinct test description", async ({
    request,
  }) => {
    const profileResponse = await request.get(
      `${mockApiURL}/api/citizen/hm-2000001`,
    );
    const referralResponse = await request.get(
      `${mockApiURL}/api/citizen/hm-2000001?__mock_context=referral`,
    );

    expect(profileResponse.status()).toBe(200);
    expect(referralResponse.status()).toBe(200);

    const profile = await profileResponse.json();
    const referral = await referralResponse.json();

    expect(profile.data.customs.about).toBeTruthy();
    expect(referral.data.customs.about).toBeTruthy();
    expect(referral.data.customs.about).not.toBe(profile.data.customs.about);
  });

  test("article and news category pages expose distinct metadata and correct canonicals", async ({
    page,
  }) => {
    const categoryPages = [
      { path: "/fa/articles/categories", canonical: "https://metarang.com/fa/articles/categories" },
      { path: "/fa/news/categories", canonical: "https://metarang.com/fa/news/categories" },
    ];

    const metadata: Array<{ title: string; description: string }> = [];

    for (const categoryPage of categoryPages) {
      const response = await page.goto(categoryPage.path, {
        waitUntil: "domcontentloaded",
      });

      expect(response?.status()).toBe(200);
      await expect(page.locator("link[rel='canonical']")).toHaveAttribute(
        "href",
        categoryPage.canonical,
      );

      metadata.push({
        title: await page.title(),
        description:
          (await page.locator("meta[name='description']").getAttribute("content")) || "",
      });
    }

    expect(metadata[0].title).not.toBe(metadata[1].title);
    expect(metadata[0].description).not.toBe(metadata[1].description);
  });

  test("calendar event page renders one H1 and its localized canonical", async ({
    page,
  }) => {
    const response = await page.goto("/fa/calendar/1", {
      waitUntil: "domcontentloaded",
    });

    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).not.toBeEmpty();
    await expect(page.locator("link[rel='canonical']")).toHaveAttribute(
      "href",
      "https://metarang.com/fa/calendar/1",
    );
  });

  test("citizen buildings and referral pages render one H1 and their own canonicals", async ({
    page,
  }) => {
    const pages = [
      {
        path: "/fa/citizens/hm-2000001/buildings",
        canonical: "https://metarang.com/fa/citizens/hm-2000001/buildings",
      },
      {
        path: "/fa/citizens/hm-2000001/referral",
        canonical: "https://metarang.com/fa/citizens/hm-2000001/referral",
      },
    ];

    for (const route of pages) {
      const response = await page.goto(route.path, {
        waitUntil: "domcontentloaded",
      });

      expect(response?.status(), `${route.path} should render successfully`).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).not.toBeEmpty();
      await expect(page.locator("link[rel='canonical']")).toHaveAttribute(
        "href",
        route.canonical,
      );
    }
  });

  test("profile and referral pages receive distinct metadata descriptions", async ({
    page,
  }) => {
    const profileResponse = await page.goto("/fa/citizens/hm-2000001", {
      waitUntil: "domcontentloaded",
    });
    expect(profileResponse?.status()).toBe(200);
    const profileDescription =
      (await page.locator("meta[name='description']").getAttribute("content")) || "";

    const referralResponse = await page.goto(
      "/fa/citizens/hm-2000001/referral",
      { waitUntil: "domcontentloaded" },
    );
    expect(referralResponse?.status()).toBe(200);
    const referralDescription =
      (await page.locator("meta[name='description']").getAttribute("content")) || "";

    expect(profileDescription).toBeTruthy();
    expect(referralDescription).toBeTruthy();
    expect(referralDescription).not.toBe(profileDescription);
  });
});
