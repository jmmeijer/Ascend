import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
for (const forced of [false, true])
  test(
    "geometry and inset on " + (forced ? "WebGL 2" : "automatic"),
    async ({ page }, info) => {
      test.setTimeout(120000);
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.setViewportSize({ width: 411, height: 781 });
      await page.goto("./?lab=geometry" + (forced ? "&backend=webgl2" : ""));
      await expect(page.getByRole("status")).toHaveAttribute(
        "data-state",
        "ready",
        { timeout: 30000 },
      );
      const backend = await page.getByRole("status").innerText();
      if (forced) expect(backend).toBe("WebGL 2");
      await expect(page.locator("#ratio")).toHaveText("1.058×");
      const surface = page.locator("#planet canvas");
      await page.getByText("Corner", { exact: true }).click();
      await page.locator("#plus").click();
      await page.locator("#mapSize").click();
      await page.locator("#view").selectOption("Local");
      await page.locator("#map").click({ position: { x: 92, y: 72 } });
      await page.locator("#focus").click();
      const pin = async () => {
        await page.locator("#inspect").click();
        const p = await page
          .locator('dt:text-is("Pin direction") + dd')
          .innerText();
        await page.locator("#close").click();
        return p;
      };
      const before = await pin();
      for (const [name, ratio] of [
        ["Normalised", "5.114×"],
        ["Equiangular", "1.406×"],
        ["Sigmoid", "1.254×"],
        ["QSC", "1.058×"],
      ] as const) {
        await page.locator("#projection").selectOption(name);
        await expect(page.locator("#ratio")).toHaveText(ratio);
      }
      expect(await pin()).toBe(before);
      await page.locator("#heat").check();
      await page.locator("#mapSize").click();
      await page.locator("#measure").click();
      await expect(page.locator("#benchText")).toContainText("Done", {
        timeout: 45000,
      });
      const pending = page.waitForEvent("download");
      await page.locator("#saveTrial").click();
      const file = await pending;
      const result = JSON.parse(await readFile(await file.path(), "utf8"));
      expect(result.samplesMs.Scattered).toHaveLength(15);
      expect(result.backend).toBe(backend);
      expect(result.summary.Projection).toBe("QSC");
      expect(result.summary["Pin direction"]).toBe(before);
      await page.locator("#view").selectOption("Off");
      await expect(page.locator("#map")).toBeHidden();
      await page.locator("#size").selectOption("256");
      await expect(page.locator("#rms")).toHaveText("0.041%");
      await expect(surface).toBeVisible();
      await page.screenshot({
        path: info.outputPath("area.png"),
        fullPage: true,
      });
      await page.setViewportSize({ width: 320, height: 568 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(320);
      expect(errors).toEqual([]);
      console.log(
        backend,
        result.summary["Area range / mean"],
        result.summary.Scattered,
      );
    },
  );

test("return trace pairs the last hidden step with the same renderer session", async ({
  page,
}) => {
  await page.goto("./?lab=physics&backend=webgl2");
  await expect(page.getByRole("status")).toHaveText("WebGL 2", {
    timeout: 20000,
  });
  await page.locator("#inspect").click();
  const session = page.locator('dt:text-is("Session") + dd');
  const id = await session.innerText();
  const visibility = async (hidden: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value: h,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
  await visibility(true);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await visibility(false);
  const trace = page.locator('dt:text-is("Last return") + dd');
  await expect(trace).toContainText("steps");
  const pair = (await trace.innerText()).split("steps ")[1]!.split(" → ");
  expect(pair[0]).toBe(pair[1]);
  await expect(session).toHaveText(id);
});
