import test from "node:test";
import assert from "node:assert/strict";
import { validateFeatureRegistry } from "../feature-registry-lib.mjs";

function entry(overrides = {}) {
  return {
    featureId: "001-example",
    number: 1,
    status: "active",
    specPath: "specs/001-example",
    registrySource: "main",
    blockers: [],
    ...overrides
  };
}

test("Registry 拒绝重复编号", () => {
  const result = validateFeatureRegistry({ schemaVersion: 1, features: [entry(), entry({ featureId: "001-other" })] }, []);
  assert.equal(result.ok, false);
  assert.match(result.errors.join("\n"), /Feature number 001 is shared/);
});

test("Registry 拒绝非法状态", () => {
  const result = validateFeatureRegistry({ schemaVersion: 1, features: [entry({ status: "implemented" })] }, []);
  assert.equal(result.ok, false);
  assert.match(result.errors.join("\n"), /invalid status implemented/);
});

test("Registry 拒绝缺少 Git 事实的 completed", () => {
  const result = validateFeatureRegistry({ schemaVersion: 1, features: [entry({ status: "completed" })] }, []);
  assert.equal(result.ok, false);
  assert.match(result.errors.join("\n"), /completed requires completedAt and mergeCommit/);
});

test("Registry 拒绝未登记的 worktree Feature", () => {
  const result = validateFeatureRegistry({ schemaVersion: 1, features: [] }, [{ featureId: "099-unregistered", worktree: "/tmp/w" }]);
  assert.equal(result.ok, false);
  assert.match(result.errors.join("\n"), /Unregistered Feature 099-unregistered/);
});
