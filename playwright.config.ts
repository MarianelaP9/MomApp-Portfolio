import { defineConfig, devices } from "@playwright/test";
import { existsSync } from "node:fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
export default defineConfig({
  testDir: "./tests/e2e", fullyParallel: false, workers: 1,
  timeout: 60000, expect: { timeout: 15000 },
  reporter: [["list"]],
  use: { baseURL: "http://127.0.0.1:5300", trace: "off", screenshot: "only-on-failure" },
  projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"] } }, { name: "mobile", testIgnore: "**/ui-iteration.spec.ts", use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" } }],
});
