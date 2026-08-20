import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT, deliveryFor, featureIdFromArgs, projectConfig, reportPath, run } from "./lib.mjs";
import { readFeatureRegistry, validateFeatureRegistry } from "./feature-registry-lib.mjs";

const featureId = featureIdFromArgs();
if (!featureId) throw new Error("Feature ID is required.");
const { feature, path, value } = deliveryFor(featureId);
const registry = readFeatureRegistry();
const registryValidation = validateFeatureRegistry(registry);
if (!registryValidation.ok) throw new Error(`Feature Registry is invalid.\n${registryValidation.errors.join("\n")}`);
const integrity = run("feature-integrity", process.execPath, ["scripts/agentic/feature-integrity.mjs", feature.id], { capture: true });
if (integrity.exitCode !== 0) throw new Error(`Feature integrity check failed.\n${integrity.stdout}\n${integrity.stderr}`);
const config = projectConfig();
const evidencePath = resolve(ROOT, config.paths.artifacts, feature.id, "evidence.json");
const verifyPath = resolve(ROOT, reportPath(feature.id, "full"));
if (!existsSync(evidencePath)) throw new Error("Missing Evidence Bundle. Run agentic:evidence first.");
if (!existsSync(verifyPath)) throw new Error("Missing full verification report.");
const verify = JSON.parse(readFileSync(verifyPath, "utf8"));
if (!verify.ok) throw new Error("Full verification did not pass.");
if (["C2", "C3"].includes(value.risk?.effective ?? value.risk?.planned) && !value.approvals?.merge?.approved) {
  throw new Error("C2/C3 Feature requires merge approval.");
}
value.status = "ready-to-merge";
value.readyAt = new Date().toISOString();
writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, "utf8");
const registryEntry = registry.features.find((entry) => entry.featureId === feature.id);
if (!registryEntry) throw new Error(`Feature ${feature.id} is not registered.`);
registryEntry.status = "ready-to-merge";
registryEntry.readyAt = value.readyAt;
registryEntry.blockers = ["commit-and-merge"];
registry.updatedAt = value.readyAt;
writeFileSync(resolve(ROOT, ".agentic/feature-registry.json"), `${JSON.stringify(registry, null, 2)}\n`, "utf8");
console.log(`Feature ${feature.id} is ready to merge.`);
