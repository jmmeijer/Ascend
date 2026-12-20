import { test, expect } from "@playwright/test";
for (const forced of [false, true]) {
  test(
    "Havok contact and offline drops · " + (forced ? "WebGL 2" : "automatic"),
    async ({ page, context, baseURL }) => {
      test.setTimeout(120000);
      await page.setViewportSize({ width: 360, height: 780 });
      const assets: string[] = [];
      page.on("request", (r) => assets.push(r.url()));
      const wasm = page.waitForResponse((r) => r.url().endsWith(".wasm"));
      await page.goto("./?lab=physics" + (forced ? "&backend=webgl2" : ""));
      expect((await wasm).headers()["content-type"]).toContain(
        "application/wasm",
      );
      const gpu =
        !forced &&
        (await page.evaluate(
          async () =>
            !!(await (
              navigator as Navigator & {
                gpu?: { requestAdapter(): Promise<unknown> };
              }
            ).gpu?.requestAdapter()),
        ));
      await expect(page.getByRole("status")).toHaveText(
        gpu ? "WebGPU" : "WebGL 2",
        { timeout: 20000 },
      );
      const rest = page.getByText("Contact confirmed · At rest");
      await expect(rest).toBeVisible({ timeout: 15000 });
      await context.setOffline(true);
      const repeats = forced ? 10 : 1;
      for (let i = 0; i < repeats; i++) {
        await page.getByText("Drop again").click();
        await expect(page.getByText("Dropping…")).toBeVisible();
        await expect(rest).toBeVisible({ timeout: 15000 });
      }
      await expect(page.locator("canvas")).toHaveCount(1);
      expect(
        await page.evaluate(
          () => performance.getEntriesByName("ascend-ready").length,
        ),
      ).toBe(1);
      expect(assets.filter((u) => u.endsWith(".wasm"))).toHaveLength(1);
      expect(assets.filter((u) => !u.startsWith(baseURL!))).toEqual([]);
      await page.locator("#inspect").click();
      const value = (key: string) =>
        page
          .getByText(key, { exact: true })
          .locator("xpath=following-sibling::dd[1]");
      const counters = await page
        .locator("dl")
        .evaluate((dl) =>
          Object.fromEntries(
            Array.from(dl.querySelectorAll("dt"), (dt) => [
              dt.textContent!,
              Number(dt.nextElementSibling!.textContent),
            ]),
          ),
        );
      expect(counters["Havok calls"]).toBe(counters["Base steps"]);
      expect(counters["Water ticks"]).toBe(
        Math.floor(counters["Base steps"]! / 3),
      );
      await expect(value("Bodies")).toHaveText("2");
      await expect(value("Drop / steps")).toHaveText(
        new RegExp("^" + (repeats + 1) + " / "),
      );
      await expect(value("Contact")).toHaveText("Yes");
      await expect(value("Stable rest")).toHaveText("Yes");
      expect(parseFloat(await value("Current Y").innerText())).toBeCloseTo(
        0.5,
        1,
      );
    },
  );
}
test("a missing or damaged module fails separately and can be retried", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/*.wasm", (route) =>
    ++calls === 1
      ? route.abort()
      : route.fulfill({ contentType: "application/wasm", body: "broken" }),
  );
  await page.goto("./?lab=physics");
  const status = page.getByRole("status");
  for (let i = 1; i <= 2; i++) {
    await expect(status).toHaveText("Physics unavailable", { timeout: 15000 });
    expect(calls).toBe(i);
    if (i === 2) await page.unroute("**/*.wasm");
    await page.getByText("Retry").click();
  }
  await expect(page.getByText("Contact confirmed · At rest")).toBeVisible({
    timeout: 15000,
  });
  await expect(page.locator("canvas")).toHaveCount(1);
});

test("paused snapshot survives context loss and a failed replacement", async ({
  page,
}) => {
  await page.goto("./?lab=physics&backend=webgl2");
  await expect(page.getByText("Contact confirmed · At rest")).toBeVisible({
    timeout: 15000,
  });
  await page.locator("#pause").click();
  await expect(page.locator("#drop")).toBeDisabled();
  async function snapshot() {
    await page.locator("#inspect").click();
    const data = await page
      .locator("dl")
      .evaluate((dl) =>
        Object.fromEntries(
          Array.from(dl.querySelectorAll("dt"), (dt) => [
            dt.textContent!,
            dt.nextElementSibling!.textContent!,
          ]),
        ),
      );
    await page.locator("#close").click();
    return data;
  }
  const saved = await snapshot();
  expect(saved.Clock).toBe("Paused");
  expect(Number(saved["Base steps"])).toBeGreaterThan(0);
  expect(saved["Base steps"]).toBe(saved["Havok calls"]);
  expect(Number(saved["Water ticks"])).toBe(
    Math.floor(Number(saved["Base steps"]) / 3),
  );
  await page.locator("canvas").evaluate((canvas) => {
    const gl = (canvas as HTMLCanvasElement).getContext("webgl2")!;
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = new Proxy(original, {
      apply(target, self, args) {
        if (args[0] === "webgl2" && self !== canvas) {
          HTMLCanvasElement.prototype.getContext = original;
          return null;
        }
        return Reflect.apply(target, self, args);
      },
    });
    gl.getExtension("WEBGL_lose_context")!.loseContext();
  });
  await expect(page.getByRole("status")).toContainText("Graphics unavailable");
  await page.getByText("Retry").click();
  await expect(page.locator("#pause")).toHaveText("Resume");
  const recovered = await snapshot();
  expect(recovered["World / terrain"]).toBe("2 / 0");
  for (const key of [
    "Base steps",
    "Havok calls",
    "Water ticks",
    "Current Y",
    "Contact",
    "Stable rest",
    "Drop / steps",
    "Clock",
  ])
    expect(recovered[key]).toBe(saved[key]);
  await page.locator("#pause").click();
  await page.locator("#drop").click();
  await expect(page.getByText("Dropping…")).toBeVisible();
  await expect(page.getByText("Contact confirmed · At rest")).toBeVisible({
    timeout: 15000,
  });
  const next = await snapshot();
  expect(Number(next["Base steps"])).toBeGreaterThan(
    Number(saved["Base steps"]),
  );
  expect(next["Base steps"]).toBe(next["Havok calls"]);
});
