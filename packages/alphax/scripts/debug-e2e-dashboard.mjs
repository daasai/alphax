import { chromium } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3021";

const browser = await chromium.launch();
const page = await browser.newPage();
page.on("console", (m) => {
  if (m.type() === "error") console.log("CONSOLE", m.text());
});
page.on("pageerror", (e) => console.log("PAGEERROR", e.message));

const login = await page.request.post(`${baseURL}/api/auth/test-login`, {
  data: { name: "pw-debug" },
});
console.log("login", login.status(), await login.text());

await page.goto(`${baseURL}/dashboard`);
await page.waitForTimeout(3000);
console.log("url", page.url());
console.log("global-error", await page.getByText("AlphaX 暂时不可用").count());
console.log("welcome", await page.getByText("欢迎回来").count());
console.log("alpha-title", await page.getByTitle("Alpha").count());

await browser.close();
