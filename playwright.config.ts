import { defineConfig, devices } from "@playwright/test";
import {
  backendDirectory,
  projectDirectory,
  testDatabaseUrl,
} from "./tests/helpers/environment";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  timeout: 30_000,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:5183",
    locale: "en-US",
    timezoneId: "Asia/Yangon",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "mobile-chrome", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      command: "node scripts/test-server.mjs",
      cwd: backendDirectory,
      url: "http://127.0.0.1:3102/",
      env: { TEST_DATABASE_URL: testDatabaseUrl, TEST_API_PORT: "3102" },
      reuseExistingServer: false,
      timeout: 90_000,
      gracefulShutdown: { signal: "SIGTERM", timeout: 5_000 },
    },
    {
      command: "npm run dev -- --host 127.0.0.1 --port 5183 --strictPort",
      cwd: projectDirectory,
      url: "http://127.0.0.1:5183/dashboard",
      env: {
        VITE_API_URL: "http://127.0.0.1:3102/api",
        TEST_VITE_CACHE_DIR: "node_modules/.vite-playwright",
      },
      reuseExistingServer: false,
      timeout: 90_000,
      gracefulShutdown: { signal: "SIGTERM", timeout: 5_000 },
    },
  ],
});
