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
