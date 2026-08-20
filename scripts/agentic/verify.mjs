import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  deliveryFor,
  featureIdFromArgs,
  npmRun,
  reportPath,
  run,
  writeJson,
} from "./lib.mjs";

const [mode = "quick"] = process.argv.slice(2);
if (!["quick", "changed", "full", "release"].includes(mode)) {
  throw new Error(`Unknown verify mode: ${mode}`);
}
const featureId = featureIdFromArgs(process.argv.slice(3));
const results = [];

function execute(result) {
  results.push(result);
  if (result.exitCode !== 0) throw new Error(`${result.name} failed with exit code ${result.exitCode}.`);
}

function validateFeature() {
  if (!featureId) throw new Error(`${mode} verification requires a Feature ID.`);
  const { feature, value } = deliveryFor(featureId);
  const required = ["spec.md", "plan.md", "tasks.md", "delivery.json"];
  const missing = required.filter((name) => !existsSync(resolve(feature.dir, name)));
  if (missing.length) throw new Error(`Missing Feature artifacts: ${missing.join(", ")}`);
  if (value.status === "draft") throw new Error("Feature delivery status is still draft.");
  execute(run("risk", process.execPath, ["scripts/agentic/classify-change.mjs", feature.id], { capture: true }));
  execute(run("preflight", process.execPath, ["scripts/agentic/preflight.mjs", feature.id], { capture: true }));
  execute(run("feature-integrity", process.execPath, ["scripts/agentic/feature-integrity.mjs", feature.id], { capture: true }));
  return value;
}

function quick() {
  execute(run("doctor", process.execPath, ["scripts/agentic/doctor.mjs", "--json"], { capture: true }));
  execute(npmRun("agentic-unit", "test:agentic"));
  execute(npmRun("typecheck-baseline", "typecheck:baseline"));
  execute(npmRun("architecture", "arch:lint"));
  execute(npmRun("unit", "test:unit"));
  execute(npmRun("copy", "check:copy"));
}

let delivery;
let error = null;
try {
  if (mode === "changed" || mode === "release" || (mode === "full" && featureId)) {
    delivery = validateFeature();
  }
  if (["changed", "full", "release"].includes(mode)) execute(run("lint-baseline", process.execPath, ["scripts/agentic/lint-baseline.mjs"]));
  quick();
  if (delivery?.requiredGates?.includes("dsh-reply-quality-evaluation")) {
    execute(npmRun("dsh-reply-quality", "verify:dsh-reply-quality"));
  }
  if (mode === "changed") execute(npmRun("build", "build"));
  if (mode === "full" || mode === "release") {
    execute(npmRun("build", "build"));
    execute(run("prepare-e2e", process.execPath, ["scripts/agentic/prepare-e2e.mjs"], { capture: true }));
    execute(npmRun("e2e", "test:e2e", [], { env: { DATABASE_URL: "file:./agentic-e2e.db" } }));
  }
  if (mode === "release") {
    if (!delivery.rollback?.trim()) throw new Error("Release requires rollback guidance in delivery.json.");
    const effectiveRisk = JSON.parse(results.find((item) => item.name === "risk").stdout).effective;
    if (["C2", "C3"].includes(effectiveRisk) && !delivery.approvals?.merge?.approved) {
      throw new Error(`${effectiveRisk} release requires merge approval in delivery.json.`);
    }
    if (effectiveRisk === "C3" && !delivery.approvals?.production?.approved) {
      throw new Error("C3 release requires production approval in delivery.json.");
    }
  }
} catch (caught) {
  error = caught instanceof Error ? caught.message : String(caught);
}

const output = {
  schemaVersion: 1,
  mode,
  featureId,
  ok: error === null,
  generatedAt: new Date().toISOString(),
  gitCommit: run("git-commit", "git", ["rev-parse", "HEAD"], { capture: true }).stdout.trim(),
  results: results.map(({ stdout, stderr, ...item }) => ({
    ...item,
    stdoutTail: stdout?.slice(-4000),
    stderrTail: stderr?.slice(-4000),
  })),
  error,
};

if (featureId) writeJson(reportPath(featureId, mode), output);
console.log(JSON.stringify(output, null, 2));
process.exitCode = output.ok ? 0 : 1;
