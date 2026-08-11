import { defineConfig } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3021";
const reuse = process.env.PW_REUSE_SERVER === "1";

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  ...(reuse
    ? {}
    : {
        webServer: {
          command: `AUTH_TRUST_HOST=true NEXTAUTH_URL=${baseURL} MARKET_DATA_PROVIDER=fixture npm run start -- -p 3021`,
          url: baseURL,
          reuseExistingServer: false,
          timeout: 120_000,
        },
      }),
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
});
