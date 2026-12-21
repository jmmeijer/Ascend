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

test("village view zooms, tilts and expands without losing focus", async ({
  page,
}) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 411, height: 781 });
  await page.goto("./?lab=surface&view=village&backend=webgl2");
  await expect(page.getByRole("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 30000 },
  );
  const zoom = page.locator("#magnification");
  await expect(zoom).toHaveText("36×");
  await page.locator("#expandView").click();
  await expect(page.locator("#stage")).toHaveCSS("height", "781px");
  await page.locator("#right").click();
  for (let i = 0; i < 3; i++) await page.locator("#plus").click();
  await expect(zoom).toHaveText("96×");
  await page.locator("#tilt").click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#expandView")).toHaveText("Expand");
  await page.locator("#inspect").click();
  await expect(page.locator("dl")).toContainText("Tilt degrees0.0");
  await page.locator("#close").click();
  await page.locator("#reset").click();
  await expect(zoom).toHaveText("1×");
  await page.locator("#village").click();
  await expect(zoom).toHaveText("36×");
  expect(errors).toEqual([]);
});

test("two fingers orbit the village and zoom about the same focus", async ({
  browser,
}) => {
  test.setTimeout(90000);
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 411, height: 781 },
  });
  try {
    await page.goto("./?lab=surface&view=village&backend=webgl2");
    await expect(page.getByRole("status")).toHaveAttribute(
      "data-state",
      "ready",
      { timeout: 30000 },
    );
    const read = async () => {
      await page.locator("#inspect").click();
      const value = (key: string) =>
        page.locator("dt").filter({ hasText: key }).locator("+ dd").innerText();
      const result = {
        focus: await value("Focus direction"),
        north: Number(await value("North clockwise")),
      };
      await page.locator("#close").click();
      return result;
    };
    const before = await read();
    const rect = (await page.locator("#planet canvas").boundingBox())!;
    const cdp = await page.context().newCDPSession(page);
    const touch = (
      type: "touchStart" | "touchMove" | "touchEnd",
      x: number,
      y: number,
      count = 2,
    ) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: [-1, 1].slice(0, count).map((s, id) => ({
          id,
          x: rect.x + 185 + s * x,
          y: rect.y + 180 + s * y,
        })),
      });
    await touch("touchStart", 60, 0);
    await touch("touchMove", 60, 45);
    await touch("touchMove", 0, 90);
    await touch("touchEnd", 0, 90, 1);
    await touch("touchEnd", 0, 0, 0);
    await expect(page.locator("#magnification")).toHaveText("54×");
    const after = await read();
    expect(after.focus).toEqual(before.focus);
    expect((after.north - before.north + 360) % 360).toBeCloseTo(90, 0);
    await page.locator("#pitch").press("End");
    await expect(page.locator("#pitch")).toHaveValue("78");
    await page.close();
  } finally {
    if (!page.isClosed()) await page.close();
  }
});

for (const forced of [true, false])
  test(
    "partial surface uploads and undo on " + (forced ? "WebGL 2" : "automatic"),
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
      await page.locator("#corner").click();
      const canvas = page.locator("#planet canvas");
      const button = page.locator("#patch");
      const before = await canvas.screenshot();
      await button.click();
      await expect(page.locator("#chunkNote")).toContainText("3 / 96");
      await expect
        .poll(async () => before.equals(await canvas.screenshot()), {
          timeout: 15000,
        })
        .toBe(false);
      await button.click();
      await expect
        .poll(async () => before.equals(await canvas.screenshot()), {
          timeout: 15000,
        })
        .toBe(true);
      await page.locator("#raised").uncheck();
      await expect(button).toBeDisabled();
      expect(errors).toEqual([]);
    },
  );

for (const forced of [true, false]) {
  test(
    "village grass comparison on " + (forced ? "WebGL 2" : "automatic"),
    async ({ page }) => {
      test.setTimeout(90000);
      const errors: string[] = [];
      const requests: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("request", (r) => {
        if (r.url().includes("/grass/"))
          requests.push(r.url().split("/").pop()!);
      });
      await page.setViewportSize({ width: 411, height: 781 });
      await page.goto(
        "./?lab=surface&view=village&grass=current" +
          (forced ? "&backend=webgl2" : ""),
      );
      await expect(page.getByRole("status")).toHaveAttribute(
        "data-state",
        "ready",
        { timeout: 30000 },
      );
      const grass = page.locator("#grass");
      await expect(grass).toHaveValue("current");
      // Sample the foreground below the villagers, clear of the controls.
      const ground = () =>
        page.screenshot({ clip: { x: 165, y: 315, width: 78, height: 52 } });
      let previous = await ground();
      expect(requests).toEqual([]);
      for (const mode of [
        "natural",
        "stylised",
        "painterly",
        "fine",
        "relief",
        "current",
      ]) {
        await grass.selectOption(mode);
        await expect(page.locator("#grassNote")).toHaveText("");
        await expect(grass).toHaveValue(mode);
        await expect
          .poll(async () => previous.equals(await ground()), { timeout: 12000 })
          .toBe(false);
        previous = await ground();
      }
      expect(requests).toEqual(["spring.webp", "painted.webp"]);
      expect(errors).toEqual([]);
    },
  );
}

for (const backend of ["webgl2", "auto"]) {
  test("coast and ridge material presets on " + backend, async ({ page }) => {
    test.setTimeout(90000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error" && /shader|compilation/i.test(msg.text()))
        errors.push(msg.text());
    });
    await page.setViewportSize({ width: 411, height: 781 });
    await page.goto(
      "./?lab=surface&view=coast" +
        (backend === "webgl2" ? "&backend=webgl2" : ""),
    );
    await expect(page.getByRole("status")).toHaveAttribute(
      "data-state",
      "ready",
      { timeout: 30000 },
    );
    const choice = page.locator("#grass");
    await expect(choice).toHaveValue("terrain");
    await expect(page.locator("#grassNote")).toHaveText("");
    const bounds = (await page.locator("#planet canvas").boundingBox())!;
    const sample = () =>
      page.screenshot({
        clip: { x: bounds.x + 70, y: bounds.y + 85, width: 210, height: 155 },
      });
    const coast = await sample();
    await choice.selectOption("relief");
    await expect
      .poll(async () => coast.equals(await sample()), {
        timeout: 15000,
      })
      .toBe(false);
    await page.locator("#ridge").click();
    await expect(choice).toHaveValue("terrain");
    await expect(page.locator("#magnification")).toHaveText("32×");
    await expect
      .poll(async () => coast.equals(await sample()), {
        timeout: 15000,
      })
      .toBe(false);
    await page.locator("#coast").click();
    await expect
      .poll(async () => coast.equals(await sample()), {
        timeout: 15000,
      })
      .toBe(true);
    expect(errors).toEqual([]);
  });
}
