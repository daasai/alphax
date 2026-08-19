import { deliveryFor, featureIdFromArgs, projectConfig, writeJson } from "./lib.mjs";
import { calculateMetrics, withExecutionDefaults } from "./orchestration-lib.mjs";

const featureId = featureIdFromArgs();
if (!featureId) throw new Error("Feature ID is required.");
const { feature, value } = deliveryFor(featureId);
const delivery = withExecutionDefaults(value);
const result = calculateMetrics(delivery.taskRuns);
const output = {
  schemaVersion: 1,
  featureId: feature.id,
  generatedAt: new Date().toISOString(),
  targetCycleReductionPercent: delivery.metrics.targetCycleReductionPercent ?? null,
  ...result,
  claim: result.sampleComplete ? "measured" : "incomplete-baseline-no-speedup-claim"
};
const path = `${projectConfig().paths.artifacts}/${feature.id}/metrics.json`;
writeJson(path, output);
console.log(JSON.stringify({ ...output, path }, null, 2));

