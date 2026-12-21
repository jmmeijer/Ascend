import { test, expect, type Page } from "@playwright/test";
const status = (page: Page) => page.getByRole("status");
test.beforeEach(async ({ page, baseURL }) => {
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (url.startsWith(baseURL!)) return route.continue();
    return route.abort();
  });
});
test("draws the sphere with automatic selection and local assets", async ({
  page,
  baseURL,
}, info) => {
  const outside: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith(baseURL!)) outside.push(r.url());
  });
  await page.goto("./");
  const available = await page.evaluate(async () => {
    const browser: Navigator & {
      gpu?: { requestAdapter(): Promise<unknown> };
    } = navigator;
    return !!(await browser.gpu?.requestAdapter());
  });
  await expect(status(page)).toHaveText(available ? "WebGPU" : "WebGL 2", {
    timeout: 20000,
  });
  expect(outside).toEqual([]);
  await page.screenshot({ path: info.outputPath("automatic.png") });
});
test("forced WebGL 2 resizes and survives context loss", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("./?backend=webgl2");
  await expect(status(page)).toHaveText("WebGL 2");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  const canvas = page.locator("canvas");
  const width = await canvas.evaluate((e) => (e as HTMLCanvasElement).width);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect
    .poll(() => canvas.evaluate((e) => (e as HTMLCanvasElement).width))
    .toBeGreaterThan(width);
  await page.screenshot({ path: info.outputPath("forced.png") });

  await canvas.evaluate((e) =>
    (e as HTMLCanvasElement)
      .getContext("webgl2")!
      .getExtension("WEBGL_lose_context")!
      .loseContext(),
  );
  await expect
    .poll(() =>
      page.evaluate(() => performance.getEntriesByName("ascend-ready").length),
    )
    .toBe(2);
  await expect(status(page)).toHaveText("WebGL 2");
  await expect(canvas).toHaveCount(1);
});
test("denied adapter retries on a fresh WebGL canvas", async ({ page }) => {
  await page.addInitScript(() => {
    const original = Element.prototype.replaceChildren;
    Element.prototype.replaceChildren = function (...args) {
      if (this instanceof HTMLElement && this.id === "planet")
        this.dataset.calls = String(Number(this.dataset.calls ?? 0) + 1);
      return original.apply(this, args);
    };
    Object.defineProperty(navigator, "gpu", {
      value: {
        getPreferredCanvasFormat: () => "bgra8unorm",
        requestAdapter: async () => null,
      },
    });
  });
  await page.goto("./");
  await expect(status(page)).toHaveText("WebGL 2");
  await expect(page.locator("#planet")).toHaveAttribute("data-calls", "2");
  await page.getByRole("button", { name: "Diagnostics" }).click();
  await expect(page.getByText("No adapter returned")).toBeVisible();
});
test("both unavailable, ten retries, then one recovered session", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "gpu", {
      value: {
        getPreferredCanvasFormat: () => "bgra8unorm",
        requestAdapter: async () => null,
      },
    });
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (kind: string, ...args: unknown[]) {
        if (kind.includes("webgl") && !sessionStorage.getItem("allow"))
          return null;
        return Reflect.apply(original, this, [kind, ...args]);
      },
    });
  });
  await page.goto("./");
  const retry = page.getByRole("button", { name: "Retry" });
  for (let i = 0; i < 10; i++) {
    await expect(status(page)).toHaveAttribute("data-state", "error");
    await expect(page.locator("canvas")).toHaveCount(0);
    if (i === 9)
      await page.evaluate(() => sessionStorage.setItem("allow", "true"));
    await retry.click();
  }
  await expect(status(page)).toHaveText("WebGL 2");
  expect(
    await page.evaluate(
      () => performance.getEntriesByName("ascend-ready").length,
    ),
  ).toBe(1);
  await expect(page.locator("canvas")).toHaveCount(1);
});

test("WebGPU device creation failure falls back to WebGL 2", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "gpu", {
      value: {
        getPreferredCanvasFormat: () => "bgra8unorm",
        requestAdapter: async () => ({
          features: new Set(),
          limits: {},
          info: {},
          requestDevice: async () => {
            document.body.dataset.device = "denied";
            throw new Error("device denied");
          },
        }),
      },
    });
  });
  await page.goto("./");
  await expect(status(page)).toHaveText("WebGL 2");
  await expect(page.locator("body")).toHaveAttribute("data-device", "denied");
  await page.getByRole("button", { name: "Diagnostics" }).click();
  await expect(page.getByText("Device initialisation failed")).toBeVisible();
});

test("replaces an interrupted WebGPU session", async ({ page }) => {
  await page.addInitScript(() => {
    const adapter = Reflect.get(window, "GPUAdapter");
    if (!adapter) return;
    const request = adapter.prototype.requestDevice;
    adapter.prototype.requestDevice = async function (
      ...args: Parameters<GPUAdapter["requestDevice"]>
    ) {
      const device = await request.apply(this, args);
      window.addEventListener("simulate-loss", () => device.destroy(), {
        once: true,
      });
      return device;
    };
  });
  await page.goto("./");
  await expect(status(page)).toHaveAttribute("data-state", "ready", {
    timeout: 20000,
  });
  test.skip(
    (await status(page).textContent()) !== "WebGPU",
    "No WebGPU device in this browser",
  );
  await page.evaluate(() => window.dispatchEvent(new Event("simulate-loss")));
  await expect
    .poll(
      () =>
        page.evaluate(
          () => performance.getEntriesByName("ascend-ready").length,
        ),
      { timeout: 10000 },
    )
    .toBe(2);
  await expect(page.locator("canvas")).toHaveCount(1);
  await expect(status(page)).toHaveAttribute("data-state", "ready");
});

test("mobile diagnostics sample the current renderer and copy a local report", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) =>
          sessionStorage.setItem("report", text),
      },
    });
  });
  await page.goto("./?backend=webgl2");
  await expect(status(page)).toHaveText("WebGL 2");
  const panel = page.getByRole("dialog");
  await expect(panel).not.toBeVisible();
  await page.getByRole("button", { name: "Diagnostics" }).click();
  await expect(panel.getByText("Skipped · forced WebGL 2")).toBeVisible();
  await expect(panel.locator('dt:text-is("FPS") + dd')).toHaveText(
    /^[0-9]+\.[0-9]$/,
  );
  await expect(panel.locator('dt:text-is("Draw calls") + dd')).toHaveText("1");
  expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await page.screenshot({ path: info.outputPath("diagnostics.png") });
  await page.getByRole("button", { name: "Copy diagnostics" }).click();
  await expect(panel.getByText("Copied")).toBeVisible();
  const report = await page.evaluate(() => sessionStorage.getItem("report"));
  expect(report).toContain("Renderer: WebGL 2");
  expect(report).toContain("Viewport (CSS px): 360 × 780");
  expect(report).toMatch(/Triangles: [1-9]/);
  expect(report).toContain(
    "M05 · " + (process.env.GITHUB_SHA?.slice(0, 12) || "local"),
  );
  await page.keyboard.press("Escape");
  await expect(panel).not.toBeVisible();
});
test("clipboard denial still allows manual copy", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await page.goto("./");
  await expect(status(page)).toHaveAttribute("data-state", "ready", {
    timeout: 20000,
  });
  await page.getByRole("button", { name: "Diagnostics" }).click();
  await page.getByRole("button", { name: "Copy diagnostics" }).click();
  await expect(page.getByRole("textbox")).toHaveValue(/First draw: \d+ ms/);
  await page.getByRole("button", { name: "Close diagnostics" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("time hidden before the first frame does not exhaust startup", async ({
  page,
}) => {
  const now = new Date("2026-01-01T00:00:00Z");
  await page.clock.install({ time: now });
  await page.clock.pauseAt(new Date(now.getTime() + 10000));
  await page.goto("./?backend=webgl2");
  await expect(page.locator("#planet canvas")).toHaveCount(1);
  const visibility = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, "hidden", { configurable: true, value });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
  await visibility(true);
  await page.clock.fastForward(30000);
  await expect(status(page)).toHaveAttribute("data-state", "loading");
  await visibility(false);
  await page.clock.resume();
  await expect(status(page)).toHaveText("WebGL 2", { timeout: 15000 });
});
