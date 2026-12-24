import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  timeout: 90000,
  workers: 1,
  use: {
    baseURL: "https://sufret.test",
    viewport: { width: 360, height: 816 },
    launchOptions: { executablePath: process.env.BROWSER_PATH || undefined },
  },
});
