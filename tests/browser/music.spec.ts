import { expect, test } from "@playwright/test";

test("The First Breath loads on demand and resumes in the mobile surface lab", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("./?lab=surface");
  const theme = page.locator("#theme");
  const button = page.locator("#music");
  await expect(button).toHaveAccessibleName("Play The First Breath");
  await expect(theme).not.toHaveAttribute("src", /.+/);
  await expect(theme).toHaveJSProperty("loop", true);
  await button.click();
  await expect(theme).toHaveAttribute(
    "src",
    "/Ascend/audio/music/the-first-breath.mp3",
  );
  await expect(button).toHaveAccessibleName("Pause The First Breath");
  await expect
    .poll(() => theme.evaluate((a: HTMLAudioElement) => a.currentTime))
    .toBeGreaterThan(0);
  await button.click();
  await expect(theme).toHaveJSProperty("paused", true);
  const position = await theme.evaluate((a: HTMLAudioElement) => a.currentTime);
  await button.press("Enter");
  await expect
    .poll(() => theme.evaluate((a: HTMLAudioElement) => a.currentTime))
    .toBeGreaterThan(position);
});

test("lab navigation preserves the playing track and manual pauses", async ({
  page,
}) => {
  await page.goto("./?backend=webgl2");
  const music = page.locator("#music");
  const theme = page.locator("#theme");
  await music.click();
  await expect
    .poll(() => theme.evaluate((a: HTMLAudioElement) => a.currentTime))
    .toBeGreaterThan(0);
  const original = await theme.elementHandle();
  const start = await theme.evaluate((a: HTMLAudioElement) => a.currentTime);
  await page.locator("#surface").click();
  await expect(page).toHaveTitle("Ascend · Surface lab");
  await expect(page.getByRole("status")).toHaveText("WebGL 2", {
    timeout: 20000,
  });
  await expect(theme).toHaveJSProperty("paused", false);
  await expect
    .poll(() => theme.evaluate((a: HTMLAudioElement) => a.currentTime))
    .toBeGreaterThan(start);
  await music.click();
  const paused = await theme.evaluate((a: HTMLAudioElement) => a.currentTime);
  await page.goBack();
  await expect(page).toHaveTitle("Ascend · Aethea");
  await page.locator("#geometry").click();
  await expect(page).toHaveTitle("Ascend · Geometry lab");
  await page.locator("#lab").click();
  await page.locator("#lab").click();
  await expect(page).toHaveTitle("Ascend · Physics lab");
  await expect(theme).toHaveJSProperty("paused", true);
  expect(
    await original!.evaluate((a) => a === document.querySelector("#theme")),
  ).toBe(true);
  expect(
    await theme.evaluate((a: HTMLAudioElement) => a.currentTime),
  ).toBeCloseTo(paused, 2);
});
