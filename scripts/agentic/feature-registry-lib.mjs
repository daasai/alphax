import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";
import { ROOT, readJson } from "./lib.mjs";

export const FEATURE_STATUSES = [
  "planned",
  "active",
  "verifying",
  "awaiting-approval",
  "ready-to-merge",
  "completed",
  "superseded",
  "cancelled"
];

export function readFeatureRegistry() {
  return readJson(".agentic/feature-registry.json");
}

function specDirectory(entry) {
  return isAbsolute(entry.specPath) ? entry.specPath : resolve(ROOT, entry.specPath);
}

function worktreeFeatureInventory() {
  let worktrees = [ROOT];
  try {
    const raw = execFileSync("git", ["worktree", "list", "--porcelain"], { cwd: ROOT, encoding: "utf8" });
    worktrees = raw.split("\n").filter((line) => line.startsWith("worktree ")).map((line) => line.slice(9));
  } catch { /* Current worktree is still validated. */ }
  const output = [];
  for (const worktree of [...new Set(worktrees)]) {
    const specs = resolve(worktree, "specs");
    if (!existsSync(specs)) continue;
    for (const featureId of readdirSync(specs)) {
      if (/^[0-9]{3}-[a-z0-9-]+$/.test(featureId)) output.push({ featureId, worktree });
    }
  }
  return output;
}

function commitIsIntegrated(commit) {
  try {
    execFileSync("git", ["cat-file", "-e", `${commit}^{commit}`], { cwd: ROOT, stdio: "ignore" });
    execFileSync("git", ["merge-base", "--is-ancestor", commit, "HEAD"], { cwd: ROOT, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

export function validateFeatureRegistry(registry = readFeatureRegistry(), inventory = worktreeFeatureInventory()) {
  const errors = [];
  if (registry.schemaVersion !== 1) errors.push(`Registry schemaVersion must be 1, received ${registry.schemaVersion}.`);
  if (!Array.isArray(registry.features)) return { ok: false, errors: [...errors, "Registry features must be an array."], inventory };

  const ids = new Set();
  const numbers = new Map();
  const byId = new Map();
  for (const entry of registry.features) {
    if (!/^[0-9]{3}-[a-z0-9-]+$/.test(entry.featureId ?? "")) errors.push(`Invalid featureId: ${entry.featureId}.`);
    if (ids.has(entry.featureId)) errors.push(`Duplicate featureId: ${entry.featureId}.`);
    ids.add(entry.featureId);
    byId.set(entry.featureId, entry);
    const expectedNumber = Number(entry.featureId?.slice(0, 3));
    if (entry.number !== expectedNumber) errors.push(`${entry.featureId}: number must be ${expectedNumber}.`);
    if (numbers.has(entry.number) && numbers.get(entry.number) !== entry.featureId) {
      errors.push(`Feature number ${String(entry.number).padStart(3, "0")} is shared by ${numbers.get(entry.number)} and ${entry.featureId}.`);
    }
    numbers.set(entry.number, entry.featureId);
    if (!FEATURE_STATUSES.includes(entry.status)) errors.push(`${entry.featureId}: invalid status ${entry.status}.`);

    const directory = specDirectory(entry);
    const deliveryPath = resolve(directory, "delivery.json");
    if (!existsSync(directory)) errors.push(`${entry.featureId}: missing specPath ${entry.specPath}.`);
    else if (!existsSync(deliveryPath)) errors.push(`${entry.featureId}: missing delivery.json at ${entry.specPath}.`);
    else {
      const delivery = JSON.parse(readFileSync(deliveryPath, "utf8"));
      if (delivery.featureId !== entry.featureId) errors.push(`${entry.featureId}: delivery featureId is ${delivery.featureId}.`);
      if (delivery.status !== entry.status) errors.push(`${entry.featureId}: Registry status ${entry.status} differs from delivery status ${delivery.status}.`);
    }

    if (entry.status === "ready-to-merge" && !entry.readyAt) errors.push(`${entry.featureId}: ready-to-merge requires readyAt.`);
    if (entry.status === "completed" && (!entry.completedAt || !entry.mergeCommit)) {
      errors.push(`${entry.featureId}: completed requires completedAt and mergeCommit.`);
    } else if (entry.status === "completed" && !commitIsIntegrated(entry.mergeCommit)) {
      errors.push(`${entry.featureId}: mergeCommit ${entry.mergeCommit} is not integrated in HEAD.`);
    }
    if (entry.status === "superseded") {
      if (!entry.supersededBy) errors.push(`${entry.featureId}: superseded requires supersededBy.`);
      else if (entry.supersededBy === entry.featureId) errors.push(`${entry.featureId}: cannot supersede itself.`);
    }
    if (entry.status === "awaiting-approval" && (!Array.isArray(entry.blockers) || entry.blockers.length === 0)) {
      errors.push(`${entry.featureId}: awaiting-approval requires at least one blocker.`);
    }
  }

  for (const entry of registry.features) {
    if (entry.supersededBy && !byId.has(entry.supersededBy)) errors.push(`${entry.featureId}: supersededBy target ${entry.supersededBy} is not registered.`);
  }
  for (const { featureId, worktree } of inventory) {
    if (!byId.has(featureId)) errors.push(`Unregistered Feature ${featureId} found in worktree ${worktree}.`);
  }

  return { ok: errors.length === 0, errors, inventory, featureCount: registry.features.length };
}

export function nextFeatureNumber(registry = readFeatureRegistry()) {
  return Math.max(0, ...registry.features.map((entry) => entry.number)) + 1;
}
