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
      await page.locator("#sampler").selectOption("Cached");
      await expect(page.locator("#cacheNote")).toContainText("Ready", {
        timeout: 15000,
      });
      await expect(pin()).resolves.toBe(before);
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
      expect(result.summary["Map terrain"]).toBe("Cached");
      expect(result.summary["Cache bytes"]).toBe("1585176");
      expect(result.samplesMs.Scattered).toHaveLength(15);
      expect(result.backend).toBe(backend);
      expect(result.summary.Projection).toBe("QSC");
      expect(result.summary["Pin direction"]).toBe(before);
      await page.locator("#view").selectOption("Off");
      await expect(page.locator("#map")).toBeHidden();
      await expect(page.locator("#sampling")).toBeHidden();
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

test("geometry waits for foreground after context loss and keeps the selected location", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.goto("./?lab=geometry&backend=webgl2&trial=cached");
  const status = page.getByRole("status");
  await expect(status).toHaveText("WebGL 2", { timeout: 20000 });
  await expect(page.locator("#view")).toHaveValue("Local");
  await expect(page.locator("#cacheNote")).toContainText("Ready", {
    timeout: 15000,
  });
  await page.getByText("Corner", { exact: true }).click();
  await page.locator("#plus").click();
  await page.locator("#inspect").click();
  const pin = page.locator('dt:text-is("Pin direction") + dd');
  const before = await pin.innerText();
  await page.locator("#close").click();
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    const canvas = document.querySelector<HTMLCanvasElement>("#planet canvas")!;
    canvas.dataset.original = "yes";
    canvas
      .getContext("webgl2")!
      .getExtension("WEBGL_lose_context")!
      .loseContext();
  });
  await expect(status).toHaveAttribute("data-state", "loading");
  await expect(page.locator("#planet canvas")).toHaveAttribute(
    "data-original",
    "yes",
  );
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(status).toHaveText("WebGL 2", { timeout: 20000 });
  await expect(page.locator("#planet canvas")).toHaveCount(1);
  await expect(page.locator("#size")).toHaveValue("256");
  await expect(page.locator("#cacheNote")).toContainText("Ready", {
    timeout: 15000,
  });
  await page.locator("#inspect").click();
  await expect(pin).toHaveText(before);
  await expect(
    page.locator('dt:text-is("Last graphics interruption") + dd'),
  ).toHaveText("WebGL 2 · Context lost · hidden");
  expect(
    await page.evaluate(
      () => performance.getEntriesByName("ascend-ready").length,
    ),
  ).toBe(2);
});

test("rotation discards interruptions, restores the view and exports measured frames", async ({
  page,
}) => {
  test.setTimeout(130000);
  await page.setViewportSize({ width: 411, height: 781 });
  await page.goto("./?lab=geometry&backend=webgl2");
  await expect(page.getByRole("status")).toHaveText("WebGL 2", {
    timeout: 20000,
  });
  await page.locator("#view").selectOption("Local");
  await page.locator("#sampler").selectOption("Cached");
  const motion = page.locator("#motion"),
    note = page.locator("#benchText");
  await motion.click();
  await expect(note).toContainText(/Warming|Rotating/);
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange")),
  );
  await expect(note).toContainText("interrupted");
  await expect(page.locator("#saveTrial")).toBeHidden();
  await motion.click();
  await expect(page.locator("#measure")).toBeDisabled();
  await expect(note).toContainText("Done", { timeout: 95000 });
  const pending = page.waitForEvent("download");
  await page.locator("#saveTrial").click();
  const result = JSON.parse(
    await readFile(await (await pending).path(), "utf8"),
  );
  expect(result.kind).toBe("rotation");
  expect(result.summary["Map terrain"]).toBe("Cached");
  expect(result.activeTriangles).toBe(6 * 128 * 128 * 2);
  await expect(page.locator("#wakeHint")).toBeHidden();
  expect(parseFloat(result.summary["Motion duration"])).toBeGreaterThanOrEqual(
    60,
  );
  const frames = result.samplesMs["Motion frame"];
  expect(frames.length).toBeGreaterThan(0);
  expect(result.samplesMs["Motion overlay"]).toHaveLength(frames.length);
  expect(result.samplesMs["Motion raster"]).toHaveLength(frames.length);
  expect(result.samplesMs["Motion raster"].some((t: number) => t > 0)).toBe(
    true,
  );
  await expect(page.locator("#measure")).toBeEnabled();
  await page.locator("#plus").click();
  await expect(page.locator("#saveTrial")).toBeHidden();
});

test("rotation permits wake taps, handles wake lock denial and releases late grants", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.addInitScript(() => {
    let count = 0;
    Object.defineProperty(navigator, "wakeLock", {
      value: {
        async request(type: string) {
          if (type !== "screen") throw new Error("unexpected lock");
          if (++count === 1) throw new DOMException("denied");
          if (count === 2)
            await new Promise((resolve) =>
              window.addEventListener("grant", resolve, { once: true }),
            );
          const held = new EventTarget();
          window.addEventListener(
            "revoke",
            () => held.dispatchEvent(new Event("release")),
            { once: true },
          );
          return Object.assign(held, {
            released: false,
            async release() {
              document.body.dataset.released = String(count);
            },
          });
        },
      },
    });
  });
  await page.goto("./?lab=geometry&backend=webgl2");
  await expect(page.getByRole("status")).toHaveText("WebGL 2", {
    timeout: 20000,
  });
  const motion = page.locator("#motion"),
    hint = page.locator("#wakeHint");
  await motion.click();
  await expect(hint).toContainText("Tap the planet");
  await hint.click();
  const box = await page.locator("#planet").boundingBox();
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await expect(motion).toHaveText("Stop rotation");
  await expect(page.locator("#view")).toBeDisabled();
  await motion.click();
  await expect(page.locator("#view")).toBeEnabled();
  await motion.click();
  await motion.click();
  await page.evaluate(() => window.dispatchEvent(new Event("grant")));
  await expect(page.locator("body")).toHaveAttribute("data-released", "2");
  await expect(hint).toBeHidden();
  await motion.click();
  await expect(hint).toContainText("wake lock active");
  await page.evaluate(() => window.dispatchEvent(new Event("revoke")));
  await expect(hint).toContainText("Tap the planet");
  await motion.click();
  await expect(page.locator("body")).toHaveAttribute("data-released", "3");
  await expect(page.locator("#stage")).toHaveJSProperty("inert", false);
});

test("unavailable worker restores direct sampling and leaves tests usable", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "Worker", { value: undefined }),
  );
  await page.goto("./?lab=geometry&backend=webgl2&trial=direct");
  await expect(page.getByRole("status")).toHaveText("WebGL 2", {
    timeout: 20000,
  });
  await expect(page.locator("#view")).toHaveValue("Local");
  await expect(page.locator("#size")).toHaveValue("256");
  await expect(page.locator("#sampler")).toHaveValue("Direct");
  await page.locator("#sampler").selectOption("Cached");
  await expect(page.locator("#cacheNote")).toContainText("using Direct");
  await expect(page.locator("#sampler")).toHaveValue("Direct");
  await expect(page.locator("#measure")).toBeEnabled();
  await expect(page.locator("#motion")).toBeEnabled();
});
