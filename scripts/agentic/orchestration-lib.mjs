import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT, RISK_ORDER, readJson } from "./lib.mjs";

export const policy = () => readJson(".agentic/orchestration-policy.json");

export function withExecutionDefaults(delivery, sourcePolicy = policy()) {
  const defaults = sourcePolicy.legacyDefaults;
  return {
    ...delivery,
    executionProfile: {
      ...defaults.executionProfile,
      ...(delivery.executionProfile ?? {}),
      tasks: delivery.executionProfile?.tasks ?? []
    },
    parallelPolicy: { ...defaults.parallelPolicy, ...(delivery.parallelPolicy ?? {}) },
    taskRuns: delivery.taskRuns ?? defaults.taskRuns,
    modelOverrides: delivery.modelOverrides ?? defaults.modelOverrides,
    metrics: { ...defaults.metrics, ...(delivery.metrics ?? {}) }
  };
}

function effortFor(task, model, sourcePolicy) {
  if (task.complexity === "extreme") return model === "gpt-5.6-sol" ? "max" : "high";
  if (task.complexity === "high" || task.ambiguity === "high") {
    return model === "gpt-5.6-luna" ? "medium" : "high";
  }
  return sourcePolicy.models[model].defaultEffort;
}

export function recommendTask(task, sourcePolicy = policy()) {
  let model = Object.entries(sourcePolicy.models).find(([, config]) => config.taskKinds.includes(task.taskKind))?.[0];
  if (!model) throw new Error(`Unknown taskKind for ${task.id}: ${task.taskKind}`);
  if (["C3", "C4"].includes(task.risk)) model = "gpt-5.6-sol";
  if (task.writeMode === "single-writer" && model === "gpt-5.6-luna") model = "gpt-5.6-terra";
  return { recommendedModel: model, reasoningEffort: effortFor(task, model, sourcePolicy) };
}

export function validateAndRouteTasks(tasks, sourcePolicy = policy()) {
  const seen = new Set();
  const errors = [];
  const routed = tasks.map((task) => {
    if (!task.id || seen.has(task.id)) errors.push(`Duplicate or missing task id: ${task.id ?? "<missing>"}`);
    seen.add(task.id);
    for (const field of ["taskKind", "complexity", "risk", "ambiguity", "writeMode", "dependencies", "ownedPaths", "acceptanceChecks"]) {
      if (task[field] === undefined) errors.push(`${task.id}: missing ${field}`);
    }
    if (!sourcePolicy.complexities.includes(task.complexity)) errors.push(`${task.id}: invalid complexity ${task.complexity}`);
    if (!sourcePolicy.ambiguities.includes(task.ambiguity)) errors.push(`${task.id}: invalid ambiguity ${task.ambiguity}`);
    if (!sourcePolicy.writeModes.includes(task.writeMode)) errors.push(`${task.id}: invalid writeMode ${task.writeMode}`);
    if (!RISK_ORDER.includes(task.risk)) errors.push(`${task.id}: invalid risk ${task.risk}`);
    if (task.writeMode === "read-only" && task.ownedPaths?.length) errors.push(`${task.id}: read-only task cannot own write paths`);
    let recommendation;
    try { recommendation = recommendTask(task, sourcePolicy); } catch (error) {
      errors.push(error.message);
      return task;
    }
    const differs = task.recommendedModel && (
      task.recommendedModel !== recommendation.recommendedModel || task.reasoningEffort !== recommendation.reasoningEffort
    );
    if (differs && !task.overrideReason?.trim()) errors.push(`${task.id}: model override requires overrideReason`);
    return differs ? task : { ...task, ...recommendation };
  });
  return { ok: errors.length === 0, errors, tasks: routed };
}

export function waveForTask(task) {
  if (task.taskKind === "final-review" || task.taskKind === "risk-review") return 4;
  if (["verification", "failure-triage"].includes(task.taskKind)) return 3;
  if (task.writeMode === "single-writer") return 2;
  if (["research", "test-design", "fixture", "documentation"].includes(task.taskKind)) return 1;
  return 0;
}

export function buildSchedule(tasks, parallelPolicy = {}) {
  const errors = [];
  const ids = new Set(tasks.map((task) => task.id));
  const byId = new Map(tasks.map((task) => [task.id, task]));
  const visiting = new Set();
  const visited = new Set();
  const visit = (id, path = []) => {
    if (visiting.has(id)) { errors.push(`Dependency cycle: ${[...path, id].join(" -> ")}`); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dependency of byId.get(id)?.dependencies ?? []) {
      if (!ids.has(dependency)) errors.push(`${id}: unknown dependency ${dependency}`);
      else visit(dependency, [...path, id]);
    }
    visiting.delete(id);
    visited.add(id);
  };
  for (const id of ids) visit(id);
  for (const task of tasks) {
    for (const dependency of task.dependencies ?? []) {
      const dependencyTask = byId.get(dependency);
      if (dependencyTask && waveForTask(dependencyTask) > waveForTask(task)) {
        errors.push(`${task.id}: dependency ${dependency} is scheduled in a later wave`);
      }
    }
  }
  const writers = tasks.filter((task) => task.writeMode === "single-writer");
  const maxWriters = parallelPolicy.maxWriters ?? 1;
  if (maxWriters !== 1) errors.push(`parallelPolicy.maxWriters must be 1, received ${maxWriters}`);
  const waves = [0, 1, 2, 3, 4].map((wave) => ({
    wave,
    tasks: tasks.filter((task) => waveForTask(task) === wave).map((task) => task.id)
  }));
  return { ok: errors.length === 0, errors, mode: "single-writer-readonly-parallel", writerTaskCount: writers.length, waves };
}

export function worktreeSpecInventory() {
  const output = [];
  let worktrees = [ROOT];
  try {
    const raw = execFileSync("git", ["worktree", "list", "--porcelain"], { cwd: ROOT, encoding: "utf8" });
    worktrees = raw.split("\n").filter((line) => line.startsWith("worktree ")).map((line) => line.slice(9));
  } catch { /* Fall back to the current worktree. */ }
  for (const worktree of [...new Set(worktrees)]) {
    const specs = resolve(worktree, "specs");
    if (!existsSync(specs)) continue;
    for (const name of readdirSync(specs)) {
      if (/^[0-9]{3}-[a-z0-9-]+$/.test(name)) output.push({ featureId: name, worktree });
    }
  }
  return output;
}

export function validateFeatureIdentity(featureId, inventory = null) {
  const items = inventory ?? worktreeSpecInventory();
  const prefix = featureId.slice(0, 3);
  const distinct = [...new Set(items.filter((item) => item.featureId.startsWith(`${prefix}-`)).map((item) => item.featureId))];
  const allPrefixes = new Map();
  for (const item of items) {
    const number = item.featureId.slice(0, 3);
    if (!allPrefixes.has(number)) allPrefixes.set(number, new Set());
    allPrefixes.get(number).add(item.featureId);
  }
  const legacyConflicts = [...allPrefixes.entries()]
    .filter(([, names]) => names.size > 1)
    .map(([number, names]) => ({ number, featureIds: [...names].sort() }));
  return {
    ok: distinct.length <= 1 && (distinct.length === 0 || distinct[0] === featureId) && legacyConflicts.length === 0,
    featureId,
    matches: distinct,
    legacyConflicts: legacyConflicts.filter((item) => item.number !== prefix)
  };
}

export function calculateMetrics(taskRuns = []) {
  const categories = { active: 0, verification: 0, approvalWait: 0, externalWait: 0 };
  let retries = 0;
  let fullE2eRuns = 0;
  for (const run of taskRuns) {
    const duration = Number.isFinite(run.durationMs)
      ? run.durationMs
      : run.startedAt && run.endedAt ? Math.max(0, Date.parse(run.endedAt) - Date.parse(run.startedAt)) : 0;
    const category = run.category ?? "active";
    if (Object.hasOwn(categories, category)) categories[category] += duration;
    retries += run.retries ?? 0;
    if (run.check === "e2e-full") fullE2eRuns += 1;
  }
  return {
    sampleComplete: taskRuns.length > 0 && taskRuns.every((run) => Number.isFinite(run.durationMs) || (run.startedAt && run.endedAt)),
    durationsMs: categories,
    executionCycleMs: categories.active + categories.verification,
    excludedWaitMs: categories.approvalWait + categories.externalWait,
    retries,
    fullE2eRuns
  };
}
