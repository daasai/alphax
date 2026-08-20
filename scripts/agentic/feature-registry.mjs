import { closeSync, openSync, unlinkSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT, writeJson } from "./lib.mjs";
import { nextFeatureNumber, readFeatureRegistry, validateFeatureRegistry } from "./feature-registry-lib.mjs";

const [command = "validate", featureId] = process.argv.slice(2);

if (command === "validate") {
  const result = validateFeatureRegistry();
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.ok ? 0 : 1;
} else if (command === "next") {
  const registry = readFeatureRegistry();
  const result = validateFeatureRegistry(registry);
  if (!result.ok) throw new Error(`Registry is invalid:\n${result.errors.join("\n")}`);
  console.log(String(nextFeatureNumber(registry)).padStart(3, "0"));
} else if (command === "reserve") {
  if (!/^[0-9]{3}-[a-z0-9-]+$/.test(featureId ?? "")) throw new Error("reserve requires NNN-kebab-case Feature ID.");
  const lockPath = resolve(ROOT, ".agentic/feature-registry.lock");
  let lock;
  try {
    lock = openSync(lockPath, "wx");
    writeFileSync(lock, `${process.pid}\n`, "utf8");
    const registry = readFeatureRegistry();
    const current = validateFeatureRegistry(registry);
    if (!current.ok) throw new Error(`Registry is invalid:\n${current.errors.join("\n")}`);
    const expected = nextFeatureNumber(registry);
    const actual = Number(featureId.slice(0, 3));
    if (actual !== expected) throw new Error(`Next Feature number is ${String(expected).padStart(3, "0")}, received ${featureId}.`);
    registry.features.push({
      featureId,
      number: actual,
      status: "planned",
      specPath: `specs/${featureId}`,
      registrySource: "main",
      workspace: null,
      branch: null,
      readyAt: null,
      mergedAt: null,
      completedAt: null,
      mergeCommit: null,
      supersededBy: null,
      blockers: [],
      reconciliation: null
    });
    registry.updatedAt = new Date().toISOString();
    writeJson(".agentic/feature-registry.json", registry);
    console.log(`Reserved ${featureId}.`);
  } finally {
    if (lock !== undefined) closeSync(lock);
    try { unlinkSync(lockPath); } catch { /* No lock was acquired. */ }
  }
} else {
  throw new Error(`Unknown registry command: ${command}`);
}
