import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
test("WebGL explicitly skips compute while Havok runs", async ({ page }) => {
  await page.goto("./?lab=physics&backend=webgl2");
  await expect(page.getByRole("status")).toHaveText("WebGL 2", {
    timeout: 20000,
  });
  await page.locator("#inspect").click();
  await expect(page.locator("#result")).toHaveText("Skipped · WebGL 2");
  await expect(page.locator("#run")).toBeHidden();
  await expect(page.locator('dt:text-is("Active / dynamic") + dd')).toHaveText(
    /^[01] \/ 1$/,
  );
  await expect(
    page.locator('dt:text-is("Mean Havok step (CPU)") + dd'),
  ).toHaveText(/ms$/);
  await expect(page.locator('dt:text-is("Stable rest") + dd')).toHaveText(
    "Yes",
    { timeout: 15000 },
  );
});
test("compute failure leaves the drop running and retry exports 257 results", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 411, height: 781 });
  await page.goto("./?lab=physics");
  await expect(page.getByRole("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 20000 },
  );
  test.skip(
    (await page.getByRole("status").innerText()) !== "WebGPU",
    "WebGPU unavailable",
  );
  await page.evaluate(() => {
    const original = GPUDevice.prototype.createComputePipeline;
    GPUDevice.prototype.createComputePipeline = function (descriptor) {
      if (descriptor.label === "Ascend F04") {
        GPUDevice.prototype.createComputePipeline = original;
        throw new Error("Injected failure");
      }
      return original.call(this, descriptor);
    };
  });
  await page.locator("#inspect").click();
  await page.locator("#run").click();
  await expect(page.locator("#result")).toContainText(
    "Failed · Injected failure",
  );
  await expect(page.locator("#csv")).toBeHidden();
  await expect(page.locator('dt:text-is("Stable rest") + dd')).toHaveText(
    "Yes",
    { timeout: 15000 },
  );
  await page.locator("#run").click();
  await expect(page.locator("#result")).toHaveText("Passed · 257 / 257", {
    timeout: 15000,
  });
  await expect(page.locator('dt:text-is("Wait + readback") + dd')).toHaveText(
    /ms$/,
  );
  await page.screenshot({ path: info.outputPath("compute.png") });
  const pending = page.waitForEvent("download");
  await page.locator("#csv").click();
  const download = await pending;
  const rows = (await readFile(await download.path(), "utf8"))
    .split("\n")
    .slice(1);
  expect(rows).toHaveLength(257);
  for (const [i, row] of rows.entries()) {
    const bed = (i - 128) / 8,
      depth = ((i * 17) % 31) / 16;
    expect(row).toBe([i, bed, depth, bed + depth, bed + depth, true].join(","));
  }
  await page.locator("#close").click();
  await page.locator("#drop").click();
  await expect(page.getByText("Dropping…")).toBeVisible();
  await expect(page.getByText("Contact confirmed · At rest")).toBeVisible({
    timeout: 15000,
  });
  expect(
    await page.evaluate(
      () => performance.getEntriesByName("ascend-ready").length,
    ),
  ).toBe(1);
});
