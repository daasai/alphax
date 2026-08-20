import test from "node:test";
import assert from "node:assert/strict";
import {
  buildSchedule,
  calculateMetrics,
  recommendTask,
  validateAndRouteTasks,
  validateFeatureIdentity,
  withExecutionDefaults
} from "../orchestration-lib.mjs";

function task(overrides = {}) {
  return {
    id: "T001",
    taskKind: "implementation",
    complexity: "medium",
    risk: "C1",
    ambiguity: "low",
    writeMode: "single-writer",
    dependencies: [],
    ownedPaths: ["scripts/agentic"],
    acceptanceChecks: ["agentic-unit"],
    recommendedModel: null,
    reasoningEffort: null,
    overrideReason: null,
    ...overrides
  };
}

test("模型矩阵按任务性质和风险路由", () => {
  assert.deepEqual(recommendTask(task({ taskKind: "architecture", complexity: "high" })), {
    recommendedModel: "gpt-5.6-sol",
    reasoningEffort: "high"
  });
  assert.equal(recommendTask(task()).recommendedModel, "gpt-5.6-terra");
  assert.equal(recommendTask(task({ taskKind: "verification", writeMode: "read-only", ownedPaths: [] })).recommendedModel, "gpt-5.6-luna");
  assert.equal(recommendTask(task({ taskKind: "verification", writeMode: "read-only", ownedPaths: [], risk: "C3" })).recommendedModel, "gpt-5.6-sol");
});

test("偏离推荐必须记录覆盖理由", () => {
  const invalid = validateAndRouteTasks([task({ recommendedModel: "gpt-5.6-luna", reasoningEffort: "low" })]);
  assert.equal(invalid.ok, false);
  assert.match(invalid.errors.join("\n"), /overrideReason/);
  const valid = validateAndRouteTasks([task({ recommendedModel: "gpt-5.6-luna", reasoningEffort: "low", overrideReason: "经过代表性评测" })]);
  assert.equal(valid.ok, true);
});

test("只读任务不能声明写入路径", () => {
  const result = validateAndRouteTasks([task({ taskKind: "research", writeMode: "read-only" })]);
  assert.equal(result.ok, false);
  assert.match(result.errors.join("\n"), /cannot own write paths/);
});

test("调度器识别依赖环和未知依赖", () => {
  const cycle = buildSchedule([
    task({ id: "T001", dependencies: ["T002"] }),
    task({ id: "T002", dependencies: ["T001"] })
  ], { maxWriters: 1 });
  assert.equal(cycle.ok, false);
  assert.match(cycle.errors.join("\n"), /Dependency cycle/);
  const missing = buildSchedule([task({ dependencies: ["T999"] })], { maxWriters: 1 });
  assert.match(missing.errors.join("\n"), /unknown dependency/);
  const backward = buildSchedule([
    task({ id: "T001", taskKind: "research", writeMode: "read-only", ownedPaths: [], dependencies: ["T002"] }),
    task({ id: "T002", taskKind: "implementation" })
  ], { maxWriters: 1 });
  assert.match(backward.errors.join("\n"), /later wave/);
});

test("调度器固定为单 writer 策略", () => {
  const result = buildSchedule([task()], { maxWriters: 2 });
  assert.equal(result.ok, false);
  assert.match(result.errors.join("\n"), /must be 1/);
});

test("Feature 身份阻止目标编号冲突和任何历史冲突", () => {
  const inventory = [
    { featureId: "004-managed-dsh-runtime", worktree: "/a" },
    { featureId: "004-industry-graph-spike", worktree: "/b" },
    { featureId: "005-agentic-orchestration", worktree: "/c" }
  ];
  const current = validateFeatureIdentity("005-agentic-orchestration", inventory);
  assert.equal(current.ok, false);
  assert.deepEqual(current.legacyConflicts[0].featureIds, ["004-industry-graph-spike", "004-managed-dsh-runtime"]);
  const duplicate = validateFeatureIdentity("004-new-feature", inventory);
  assert.equal(duplicate.ok, false);
});

test("旧版 delivery 使用安全默认值", () => {
  const normalized = withExecutionDefaults({ schemaVersion: 1, featureId: "001-old" });
  assert.deepEqual(normalized.executionProfile.tasks, []);
  assert.equal(normalized.parallelPolicy.maxWriters, 1);
  assert.equal(normalized.metrics.status, "not-instrumented");
});

test("路由保持历史 Feature 的空任务兼容", () => {
  const normalized = withExecutionDefaults({ schemaVersion: 1, featureId: "001-old" });
  const result = validateAndRouteTasks(normalized.executionProfile.tasks);
  assert.equal(result.ok, true);
  assert.deepEqual(result.tasks, []);
});

test("指标排除审批和外部依赖等待", () => {
  const result = calculateMetrics([
    { durationMs: 100, category: "active", retries: 1 },
    { durationMs: 50, category: "verification", check: "e2e-full" },
    { durationMs: 300, category: "approvalWait" },
    { durationMs: 400, category: "externalWait" }
  ]);
  assert.equal(result.executionCycleMs, 150);
  assert.equal(result.excludedWaitMs, 700);
  assert.equal(result.retries, 1);
  assert.equal(result.fullE2eRuns, 1);
  assert.equal(result.sampleComplete, true);
});
