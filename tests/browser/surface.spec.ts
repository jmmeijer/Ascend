import { test, expect } from "@playwright/test";
for (const forced of [true, false])
  test(
    "surface detail and lighting on " + (forced ? "WebGL 2" : "automatic"),
    async ({ page }) => {
      test.setTimeout(90000);
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.setViewportSize({ width: 411, height: 781 });
      await page.goto("./?lab=surface" + (forced ? "&backend=webgl2" : ""));
      await expect(page.getByRole("status")).toHaveAttribute(
        "data-state",
        "ready",
        { timeout: 30000 },
      );
      if (forced) await expect(page.getByRole("status")).toHaveText("WebGL 2");
      await expect(page.locator("#vertices")).toHaveText("98,306");
      await page.locator("#corner").click();
      await page.locator("#sun").selectOption("Dawn");
      await page.locator("#detail").selectOption(forced ? "256" : "32");
      await expect(page.locator("#triangles")).toHaveText(
        forced ? "786,432" : "12,288",
      );
      await page.locator("#inspect").click();
      const report = page.locator("dl");
      await expect(report).toContainText("M06 ·");
      await expect(report).toContainText("Dawn");
      await expect(report).toContainText("2.50");
      await expect(report).toContainText(forced ? "786,432" : "12,288", {
        timeout: 15000,
      });
      await page.locator("#close").click();
      await page.locator("#detail").selectOption("32");
      await page.locator("#raised").uncheck();
      await page.locator("#wire").check();
      await page.locator("#reset").click();
      await page.locator("#inspect").click();
      await expect(report).toContainText("1.0000");
      await expect(report).toContainText("12,288", { timeout: 15000 });
      expect(errors).toEqual([]);
    },
  );
