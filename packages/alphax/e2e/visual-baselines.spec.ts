/**
 * Visual baseline capture spec.
 * Run with: npx playwright test e2e/visual-baselines.spec.ts --update-snapshots
 * Compare: npx playwright test e2e/visual-baselines.spec.ts
 *
 * Captures approved baseline screenshots for all 8 primary work surfaces
 * at 1280×800 desktop viewport in fixture mode.
 */
import { test, expect } from "@playwright/test";
import { ensureE2EDemoData, loginAsTestUser, resetClientStore } from "./helpers/auth";

const ROUTES = [
  { path: "/dashboard", label: "Dashboard" },
  { path: "/conversations", label: "Conversations" },
  { path: "/notifications", label: "Notifications" },
  { path: "/investments", label: "Investments" },
  { path: "/research", label: "Research" },
  { path: "/search", label: "Search" },
  { path: "/trade", label: "Trade" },
  { path: "/history", label: "History" },
];
const VISUAL_IDENTITY = "visual-baseline";

async function seedDashboardAlert(page: import("@playwright/test").Page) {
  const response = await page.request.post("/api/alerts/check", {
    data: {
      conditions: [{ object: "新易盛 (300502.SZ)", metricOrSource: "PCT_CHG", operator: "≥", threshold: "-999", frequency: "手动刷新", limitations: "视觉基线固定状态" }],
      knownAlertIds: [],
      sendEmail: false,
    },
  });
  expect(response.ok()).toBeTruthy();
}

test.describe("Visual baselines — 8 primary work surfaces", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  for (const { path, label } of ROUTES) {
    test(`${label} layout baseline`, async ({ page }) => {
      await loginAsTestUser(page, "E2E Test User", VISUAL_IDENTITY);
      await resetClientStore(page);
      if (path === "/dashboard") {
        await ensureE2EDemoData(page, "E2E Test User", VISUAL_IDENTITY);
        await seedDashboardAlert(page);
      }
      await page.goto(path);
      // Wait for content to stabilize (skeleton → content or nav landmarks)
      await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
      // Allow skeleton animations to settle
      await page.waitForTimeout(400);
      await expect(page).toHaveScreenshot(`${label.toLowerCase()}-baseline.png`, {
        fullPage: false,
        // Tolerate minor font-rendering differences (up to 0.5% pixel diff)
        maxDiffPixelRatio: 0.005,
        // Mask dynamic timestamp / badge text to avoid false positives
        mask: [
          page.locator('[data-testid="timestamp"]'),
          page.getByTestId("alerts-card"),
          page.locator(".animate-pulse"),
        ],
      });
    });
  }
});
