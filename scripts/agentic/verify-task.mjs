import { deliveryFor, featureIdFromArgs, run } from "./lib.mjs";
import { policy, validateAndRouteTasks, withExecutionDefaults } from "./orchestration-lib.mjs";

const args = process.argv.slice(2);
const featureId = featureIdFromArgs(args);
const taskId = args.find((arg) => /^T[0-9]{3}$/.test(arg));
if (!featureId || !taskId) throw new Error("Feature ID and task ID are required.");
const { value } = deliveryFor(featureId);
const delivery = withExecutionDefaults(value);
const routed = validateAndRouteTasks(delivery.executionProfile.tasks);
if (!routed.ok) throw new Error(routed.errors.join("; "));
const task = routed.tasks.find((item) => item.id === taskId);
if (!task) throw new Error(`Task not found: ${taskId}`);
const allowed = policy().allowedTaskChecks;
const results = [];
for (const check of task.acceptanceChecks) {
  const definition = allowed[check];
  if (!definition) throw new Error(`Task ${taskId} requested disallowed check: ${check}`);
  const [command, commandArgs] = definition;
  const result = run(check, command, commandArgs, { capture: true });
  results.push(result);
  if (result.exitCode !== 0) break;
}
const output = {
  schemaVersion: 1,
  featureId,
  taskId,
  ownedPaths: task.ownedPaths,
  ok: results.length === task.acceptanceChecks.length && results.every((item) => item.exitCode === 0),
  results: results.map(({ stdout, stderr, ...item }) => ({ ...item, stdoutTail: stdout?.slice(-2000), stderrTail: stderr?.slice(-2000) }))
};
console.log(JSON.stringify(output, null, 2));
if (!output.ok) process.exitCode = 1;

