import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:4173/Ascend/";
const executablePath = process.env.CHROMIUM_PATH;
export default defineConfig({
  testDir: "tests/browser",
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4173 --strictPort",
    url: baseURL,
  },
});
