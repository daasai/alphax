import { deliveryFor, featureIdFromArgs } from "./lib.mjs";
import { validateFeatureIntegrity } from "./feature-integrity-lib.mjs";

const featureId = featureIdFromArgs();
if (!featureId) throw new Error("Feature ID is required.");
const { feature, value } = deliveryFor(featureId);
const result = validateFeatureIntegrity({ root: process.cwd(), featureDir: feature.dir, delivery: value });
console.log(JSON.stringify({ featureId: feature.id, ...result }, null, 2));
if (!result.ok) process.exitCode = 1;
