import { deliveryFor, featureIdFromArgs, writeJson } from "./lib.mjs";
import { validateAndRouteTasks, withExecutionDefaults } from "./orchestration-lib.mjs";

const args = process.argv.slice(2);
const featureId = featureIdFromArgs(args);
if (!featureId) throw new Error("Feature ID is required.");
const { feature, path, value } = deliveryFor(featureId);
const delivery = withExecutionDefaults(value);
const result = validateAndRouteTasks(delivery.executionProfile.tasks);
const output = { schemaVersion: 1, featureId: feature.id, ...result };
if (result.ok && !args.includes("--check")) {
  delivery.executionProfile.tasks = result.tasks;
  writeJson(path, delivery);
  output.written = true;
}
console.log(JSON.stringify(output, null, 2));
if (!result.ok) process.exitCode = 1;

