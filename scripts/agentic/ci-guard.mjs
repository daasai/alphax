import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT, RISK_ORDER, changedPaths, deliveryFor, git, maxRisk, readJson, scopePaths } from "./lib.mjs";
import { validateFeatureIntegrity } from "./feature-integrity-lib.mjs";
import { buildSchedule, validateAndRouteTasks, validateFeatureIdentity, withExecutionDefaults } from "./orchestration-lib.mjs";
import { validateFeatureRegistry } from "./feature-registry-lib.mjs";

const args = process.argv.slice(2);
const worktree = args.includes("--worktree");
const baseIndex = args.indexOf("--base");
const base = baseIndex >= 0 ? args[baseIndex + 1] : null;
const featureIndex = args.indexOf("--feature");
const selectedFeature = featureIndex >= 0 ? args[featureIndex + 1] : null;
let paths;

if (worktree) {
  paths = changedPaths();
} else {
  let reference = base;
  if (!reference || /^0+$/.test(reference)) reference = "HEAD^";
  try {
    paths = git(["diff", "--name-only", `${reference}...HEAD`]).split("\n").filter(Boolean);
  } catch {
    paths = git(["diff", "--name-only", reference, "HEAD"]).split("\n").filter(Boolean);
  }
}

if (selectedFeature) paths = scopePaths(paths, deliveryFor(selectedFeature).value);

const policy = readJson(".agentic/risk-policy.json");
const classified = paths.map((path) => {
  const matched = policy.rules.find((rule) => new RegExp(rule.pattern).test(path));
  return { path, risk: matched?.risk ?? "C1" };
});
const actualRisk = maxRisk(...classified.map((item) => item.risk));

const featureIds = selectedFeature ? [selectedFeature] : [...new Set(paths.flatMap((path) => {
  const match = path.match(/^specs\/([0-9]{3}-[a-z0-9-]+)\/(?:delivery\.json|spec\.md|plan\.md|tasks\.md)/);
  return match ? [match[1]] : [];
}))];

const failures = [];
const registry = validateFeatureRegistry();
if (!registry.ok) failures.push(`Feature Registry failed: ${registry.errors.join("; ")}`);
if (RISK_ORDER.indexOf(actualRisk) >= RISK_ORDER.indexOf("C1") && featureIds.length === 0) {
  failures.push("C1+ diff has no changed Spec Kit Feature artifacts.");
}

const features = [];
const deliveries = [];
for (const featureId of featureIds) {
  const dir = resolve(ROOT, "specs", featureId);
  const required = ["spec.md", "plan.md", "tasks.md", "delivery.json"];
  const missing = required.filter((name) => !existsSync(resolve(dir, name)));
  if (missing.length) failures.push(`${featureId} is missing: ${missing.join(", ")}`);
  if (missing.includes("delivery.json")) continue;
  const delivery = JSON.parse(readFileSync(resolve(dir, "delivery.json"), "utf8"));
  const integrity = validateFeatureIntegrity({ root: ROOT, featureDir: dir, delivery });
  if (!integrity.ok) failures.push(`${featureId} integrity failed: ${integrity.errors.join("; ")}`);
  if (delivery.executionProfile) {
    const normalized = withExecutionDefaults(delivery);
    const routing = validateAndRouteTasks(normalized.executionProfile.tasks);
    if (!routing.ok) failures.push(`${featureId} routing failed: ${routing.errors.join("; ")}`);
    if (routing.ok) {
      const schedule = buildSchedule(routing.tasks, normalized.parallelPolicy);
      if (!schedule.ok) failures.push(`${featureId} schedule failed: ${schedule.errors.join("; ")}`);
    }
    const identity = validateFeatureIdentity(featureId);
    if (!identity.ok) failures.push(`${featureId} has a Feature-number collision: ${identity.matches.join(", ")}`);
  }
  const featurePaths = scopePaths(paths, delivery);
  const featureActualRisk = maxRisk(...classified.filter((item) => featurePaths.includes(item.path)).map((item) => item.risk));
  const effective = maxRisk(delivery.risk?.planned ?? "C0", featureActualRisk);
  if (RISK_ORDER.indexOf(effective) > RISK_ORDER.indexOf(delivery.risk?.planned ?? "C0")) {
    failures.push(`${featureId} planned risk ${delivery.risk?.planned ?? "C0"} is below actual ${featureActualRisk}.`);
  }
  if (["C2", "C3"].includes(effective) && !delivery.approvals?.implementation?.approved) {
    failures.push(`${featureId} lacks implementation approval for ${effective}.`);
  }
  deliveries.push(delivery);
  features.push({
    featureId,
    status: delivery.status,
    plannedRisk: delivery.risk?.planned,
    actualRisk: featureActualRisk,
    effectiveRisk: effective,
  });
}

if (!selectedFeature && deliveries.length > 0) {
  const governedPaths = new Set(deliveries.flatMap((delivery) => scopePaths(paths, delivery)));
  const uncovered = classified
    .filter((item) => RISK_ORDER.indexOf(item.risk) >= RISK_ORDER.indexOf("C1"))
    .filter((item) => !governedPaths.has(item.path))
    .map((item) => item.path);
  if (uncovered.length > 0) {
    failures.push(`C1+ paths outside every changed Feature scope: ${uncovered.join(", ")}`);
  }
}

const output = { schemaVersion: 1, ok: failures.length === 0, actualRisk, paths: classified, features, failures };
console.log(JSON.stringify(output, null, 2));
process.exitCode = output.ok ? 0 : 1;
