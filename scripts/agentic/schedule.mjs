import { deliveryFor, featureIdFromArgs, relativeToRoot, writeJson } from "./lib.mjs";
import { buildSchedule, validateAndRouteTasks, withExecutionDefaults } from "./orchestration-lib.mjs";

const args = process.argv.slice(2);
const featureId = featureIdFromArgs(args);
if (!featureId) throw new Error("Feature ID is required.");
const { feature, value } = deliveryFor(featureId);
const delivery = withExecutionDefaults(value);
const routed = validateAndRouteTasks(delivery.executionProfile.tasks);
const schedule = routed.ok ? buildSchedule(routed.tasks, delivery.parallelPolicy) : { ok: false, errors: routed.errors, waves: [] };
const output = { schemaVersion: 1, featureId: feature.id, ...schedule };
if (schedule.ok && !args.includes("--check")) {
  const target = `${relativeToRoot(feature.dir)}/schedule.json`;
  writeJson(target, output);
  output.path = target;
}
console.log(JSON.stringify(output, null, 2));
if (!schedule.ok) process.exitCode = 1;

