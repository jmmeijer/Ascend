import { test, expect } from "@playwright/test";
for (const [width, height] of [
  [320, 568],
  [1280, 720],
] as const) {
  test(
    "boots under the project prefix at width " + width,
    async ({ page, baseURL }) => {
      const outside: string[] = [];
      page.on("request", (req) => {
        if (!req.url().startsWith(baseURL!)) outside.push(req.url());
      });
      await page.setViewportSize({ width, height });
      await page.goto("./");
      await expect(page.getByRole("status")).toHaveAttribute(
        "data-state",
        "ready",
      );
      await expect(page.getByRole("heading")).toHaveText("Ascend");
      expect(
        await page
          .locator("#horizon")
          .evaluate((el) => (el as HTMLImageElement).naturalWidth),
      ).toBeGreaterThan(0);
      expect(outside).toEqual([]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    },
  );
}
test("missing artwork keeps the shell out of ready state", async ({ page }) => {
  await page.route("**/horizon.svg", (route) => route.abort());
  await page.goto("./");
  await expect(page.getByRole("status")).toHaveAttribute("data-state", "error");
});
