import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { validateFeatureIntegrity } from "../feature-integrity-lib.mjs";

function fixture() {
  const root = mkdtempSync(resolve(tmpdir(), "alpha-feature-integrity-"));
  const featureDir = resolve(root, "specs/007-visible-outcome-gate");
  mkdirSync(resolve(root, "packages/alphax/e2e"), { recursive: true });
  mkdirSync(featureDir, { recursive: true });
  writeFileSync(resolve(root, "packages/alphax/e2e/visible.spec.ts"), 'test("visible", async () => { await expect(page.getByText("ETF 结果")).toBeVisible(); });');
  writeFileSync(resolve(featureDir, "tasks.md"), "- [x] T001 `packages/alphax/e2e/visible.spec.ts`\n");
  return { root, featureDir };
}

test("用户可见验收流必须有真实测试和可见断言", () => {
  const { root, featureDir } = fixture();
  try {
    const delivery = { scope: { include: ["packages/alphax/app"] }, acceptanceFlows: [{ id: "show-result", route: "/workbenches/id", testFile: "packages/alphax/e2e/visible.spec.ts", visibleAssertions: ["ETF 结果"] }] };
    assert.deepEqual(validateFeatureIntegrity({ root, featureDir, delivery }), { ok: true, errors: [] });
    const broken = { ...delivery, acceptanceFlows: [{ ...delivery.acceptanceFlows[0], visibleAssertions: ["不存在的结果"] }] };
    assert.match(validateFeatureIntegrity({ root, featureDir, delivery: broken }).errors.join("\n"), /lacks visible assertion/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("已完成任务和证据不能引用不存在的文件", () => {
  const { root, featureDir } = fixture();
  try {
    writeFileSync(resolve(featureDir, "tasks.md"), "- [x] T001 `packages/alphax/e2e/missing.spec.ts`\n");
    writeFileSync(resolve(featureDir, "golden-path-evidence.md"), "已运行 `missing.spec.ts`。\n");
    const result = validateFeatureIntegrity({ root, featureDir, delivery: { acceptancePolicy: { userVisible: false } } });
    assert.match(result.errors.join("\n"), /missing path/);
    assert.match(result.errors.join("\n"), /missing browser test/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
