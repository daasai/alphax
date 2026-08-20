import { expect, test } from "@playwright/test";
import { loginAsTestUser } from "./helpers/auth";

const requestBody = {
  query: "比较两只 ETF",
  context: { entities: ["510300.SH", "510880.SH"], period: "1Y", benchmark: "000300.SH" },
};

test("Runtime 控制面：完成、终态取消、非法控制、跨用户与无效输入均明确失败", async ({ page }) => {
  const owner = `Runtime Recovery ${Date.now()}`;
  await loginAsTestUser(page, owner);
  const answer = await page.request.post("/api/agent/answers", { data: requestBody });
  expect(answer.ok()).toBeTruthy();
  const runId = answer.headers()["x-run-id"];
  expect(runId).toBeTruthy();
  expect(answer.headers()["x-runtime-kind"]).toBe("runtime-double");

  const completed = await page.request.get(`/api/agent/runs/${runId}`);
  expect(completed.ok()).toBeTruthy();
  expect((await completed.json()).status).toBe("completed");

  const terminalCancel = await page.request.patch(`/api/agent/runs/${runId}`, { data: { action: "cancel", reason: "late" } });
  expect(terminalCancel.status()).toBe(409);
  expect((await terminalCancel.json()).code).toBe("RUN_TERMINAL");

  const unsupported = await page.request.patch(`/api/agent/runs/${runId}`, { data: { action: "resume" } });
  expect(unsupported.status()).toBe(400);
  expect((await unsupported.json()).code).toBe("CONTROL_ACTION_UNSUPPORTED");

  await page.context().clearCookies();
  await loginAsTestUser(page, `Runtime Other ${Date.now()}`);
  const crossUser = await page.request.get(`/api/agent/runs/${runId}`);
  expect(crossUser.status()).toBe(404);

  const invalid = await page.request.post("/api/agent/answers", {
    data: { query: "读取任意文件", context: { entities: ["../../etc/passwd"], period: "1Y", benchmark: "000300.SH" } },
  });
  expect(invalid.status()).toBe(400);
  expect((await invalid.json()).code).toMatch(/ENTITY_|RESULT_FAILED/);
});
