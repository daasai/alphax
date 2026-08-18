import { test, expect } from "@playwright/test";
import { loginAsTestUser } from "./helpers/auth";

test("V3 事件更新两个工作台并聚合一条 Inbox", async ({ page }) => {
  const ownerName = `V3 Inbox ${Date.now()}`;
  await loginAsTestUser(page, ownerName);
  await page.goto("/agent");
  await page.getByRole("button", { name: /比较两个标的/ }).click();
  await page.getByRole("button", { name: "发送问题" }).click();
  await expect(page.getByText("收益与风险")).toBeVisible({ timeout: 15_000 });
  for (let count = 0; count < 3; count += 1) await page.getByRole("button", { name: "选择保存" }).first().click();
  await page.getByRole("button", { name: "创建工作台提案" }).click();
  await page.getByRole("button", { name: "明确确认并创建" }).click();
  await expect(page).toHaveURL(/\/workbenches\/workbench-/);
  await page.goto("/agent");
  await page.getByRole("button", { name: /比较两个标的/ }).click();
  await page.getByRole("button", { name: "发送问题" }).click();
  await expect(page.getByText("收益与风险")).toBeVisible({ timeout: 15_000 });
  for (let count = 0; count < 3; count += 1) await page.getByRole("button", { name: "选择保存" }).first().click();
  await page.getByLabel("工作台名称（提案）").fill("ETF 风险复核");
  await page.getByRole("button", { name: "创建工作台提案" }).click();
  await page.getByRole("button", { name: "明确确认并创建" }).click();
  await expect(page).toHaveURL(/\/workbenches\/workbench-/);
  const event = await page.request.post("/api/test/source-events", { data: { externalKey: `e2e-${Date.now()}`, entityRefs: ["510300.SH", "510880.SH"], asOf: "2026-08-07" } });
  expect(event.ok()).toBeTruthy();
  const payload = await event.json();
  expect(payload.runs).toHaveLength(2);
  expect(payload.inboxItem.impacts).toHaveLength(2);
  expect(new Set(payload.runs.map((run: { calculationId: string }) => run.calculationId)).size).toBe(1);
  await page.goto("/inbox");
  await expect(page.getByText("2 个工作台影响")).toBeVisible();
  await page.getByRole("link", { name: "查看影响与证据" }).click();
  await expect(page.getByRole("heading", { name: /新的市场数据可能改变/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "哪些分析结论需要重新检查" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "2 个工作台需要复核" })).toBeVisible();
  await expect(page.getByText("查看事件数据、计算版本与证据")).toBeVisible();
  await expect(page.getByText("不提供买卖建议或交易动作")).toBeVisible();

  const informational = await page.request.post("/api/test/source-events", { data: { externalKey: `info-${Date.now()}`, entityRefs: ["510300.SH", "510880.SH"], asOf: "2026-08-08", materiality: "informational" } });
  const infoPayload = await informational.json();
  expect(infoPayload.inboxItem).toBeNull();
  expect(infoPayload.activity.action).toBe("workbench_refreshed");

  const failed = await page.request.post("/api/test/source-events", { data: { externalKey: `failed-${Date.now()}`, entityRefs: ["510300.SH", "510880.SH"], asOf: "2026-08-09", simulateFailure: true } });
  const failedPayload = await failed.json();
  expect(failedPayload.runs).toHaveLength(2);
  expect(failedPayload.runs.every((run: { status: string; previousSuccessfulRunId?: string }) => run.status === "failed" && Boolean(run.previousSuccessfulRunId))).toBe(true);
  expect(failedPayload.inboxItem).toBeNull();
  expect(failedPayload.activity.action).toBe("workbench_update_failed");

  const retry = await page.request.post("/api/test/source-events", { data: { externalKey: `retry-${Date.now()}`, entityRefs: ["510300.SH", "510880.SH"], asOf: "2026-08-10", retryOfRunId: failedPayload.runs[0].id } });
  const retryPayload = await retry.json();
  expect(retryPayload.runs.every((run: { status: string }) => run.status === "ready")).toBe(true);

  const outOfOrder = await page.request.post("/api/test/source-events", { data: { externalKey: `older-${Date.now()}`, entityRefs: ["510300.SH"], asOf: "2026-08-01" } });
  const oldPayload = await outOfOrder.json();
  expect(oldPayload.outOfOrder).toBe(true);
  expect(oldPayload.runs).toHaveLength(0);

  await page.context().clearCookies();
  await loginAsTestUser(page, `V3 Inbox Other ${Date.now()}`);
  const crossUser = await page.request.get(`/api/inbox/${payload.inboxItem.id}`);
  expect(crossUser.status()).toBe(404);
});
