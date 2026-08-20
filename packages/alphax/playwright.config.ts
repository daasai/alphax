import { defineConfig } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3021";
const reuse = process.env.PW_REUSE_SERVER === "1";
const databaseUrl = process.env.DATABASE_URL ?? "file:./e2e.db";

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
        webServer: [
          {
            command: "ALPHABASE_HOST=127.0.0.1 ALPHABASE_PORT=4311 ALPHABASE_SERVICE_TOKEN=e2e-alphabase-secret MARKET_DATA_PROVIDER=fixture npm run service -w @alpha/alphabase",
            url: "http://127.0.0.1:4311/internal/v1/health/ready",
            reuseExistingServer: false,
            timeout: 120_000,
          },
          {
            command: `node --experimental-sqlite scripts/setup-e2e-db.mjs && AUTH_TRUST_HOST=true AUTH_TEST_MODE=true NEXTAUTH_URL=${baseURL} NEXTAUTH_SECRET=e2e-playwright-secret DATABASE_URL="${databaseUrl}" ALPHABASE_URL=http://127.0.0.1:4311 ALPHABASE_SERVICE_TOKEN=e2e-alphabase-secret MARKET_DATA_PROVIDER=fixture npm run start -- -p 3021`,
            url: baseURL,
            reuseExistingServer: false,
            timeout: 120_000,
          },
        ],
      }),
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
});
