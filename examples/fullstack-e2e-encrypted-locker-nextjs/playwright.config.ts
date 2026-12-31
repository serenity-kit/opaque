import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",

  // do not parallelise tests; we are using a file-backed InMemoryStore
  // as data store which is not safe to use from multiple processes concurrently
  fullyParallel: false,

  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,

  // ensure we are running all tests serially to prevent concurrency issues with
  // the file-backed InMemoryStore
  workers: 1,

  /* Reporter to use. See https://playwright.dev/docs/test-reporters
   * The HTML report is only written on CI, where it's uploaded as an artifact. */
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",

  expect: {
    timeout: 10000,
  },

  use: {
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: "on-first-retry",
    baseURL: "http://localhost:3000",
  },

  /* Configure projects for major browsers */
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    { name: "firefox", use: devices["Desktop Firefox"] },
    { name: "webkit", use: devices["Desktop Safari"] },
  ],

  testMatch: /.*.e2e\.ts/,

  /* Run your local dev server before starting the tests */
  webServer: [
    {
      env: {
        DB_FILE: "data.e2e.json",
      },
      command:
        "cd ../../examples/fullstack-e2e-encrypted-locker-nextjs && pnpm dev",
      url: "http://localhost:3000",
      // reuseExistingServer: !process.env.CI,
      reuseExistingServer: false,
      stdout: "pipe",
    },
  ],
});
