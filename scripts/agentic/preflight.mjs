import { deliveryFor, featureIdFromArgs, run } from "./lib.mjs";
import { buildSchedule, validateAndRouteTasks, validateFeatureIdentity, withExecutionDefaults } from "./orchestration-lib.mjs";
import { validateFeatureRegistry } from "./feature-registry-lib.mjs";

const featureId = featureIdFromArgs();
if (!featureId) throw new Error("Feature ID is required.");
const { feature, value } = deliveryFor(featureId);
const delivery = withExecutionDefaults(value);
const doctor = run("doctor", process.execPath, ["scripts/agentic/doctor.mjs", "--json"], { capture: true });
const routing = validateAndRouteTasks(delivery.executionProfile.tasks);
const schedule = routing.ok ? buildSchedule(routing.tasks, delivery.parallelPolicy) : { ok: false, errors: routing.errors };
const identity = validateFeatureIdentity(feature.id);
const registry = validateFeatureRegistry();
const effectiveRisk = delivery.risk?.effective ?? delivery.risk?.planned ?? "C0";
const approvalRequired = ["C2", "C3"].includes(effectiveRisk);
const approval = !approvalRequired || delivery.approvals?.implementation?.approved === true;
const workspace = delivery.executionProfile.singleWriter?.worktree;
const writerRequired = routing.tasks.some((task) => task.writeMode === "single-writer");
const writerDeclared = !writerRequired || Boolean(delivery.executionProfile.singleWriter?.agentRole && workspace);
const workspaceMatches = !workspace || workspace === process.cwd();
const overrideErrors = delivery.modelOverrides.flatMap((override) => {
  if (!override.taskId || !routing.tasks.some((task) => task.id === override.taskId)) return ["Model override references an unknown task"];
  if (!override.reason?.trim()) return [`${override.taskId}: model override requires a reason`];
  return [];
});
const errors = [
  ...(doctor.exitCode === 0 ? [] : ["Doctor failed"]),
  ...routing.errors,
  ...(schedule.errors ?? []),
  ...(identity.ok ? [] : [`Feature identity collision: ${identity.matches.join(", ")}`]),
  ...(registry.ok ? [] : [`Feature Registry failed: ${registry.errors.join("; ")}`]),
  ...(approval ? [] : [`${effectiveRisk} implementation approval is missing`]),
  ...(writerDeclared ? [] : ["Single-writer tasks require one declared implementation owner and worktree"]),
  ...(workspaceMatches ? [] : [`Single-writer worktree mismatch: expected ${workspace}, got ${process.cwd()}`]),
  ...overrideErrors
];
const output = { schemaVersion: 1, featureId: feature.id, ok: errors.length === 0, errors, routing, schedule, identity, registry, approval, writerDeclared, workspaceMatches };
console.log(JSON.stringify(output, null, 2));
if (!output.ok) process.exitCode = 1;
