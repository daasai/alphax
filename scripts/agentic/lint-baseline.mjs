import { relative } from "node:path";
import { ROOT, readJson, run } from "./lib.mjs";

const baseline = readJson(".agentic/baselines/known-lint.json");
const result = run(
  "eslint-json",
  "../../node_modules/.bin/eslint",
  [".", "--format", "json"],
  { cwd: "packages/alphax", capture: true },
);

if (!result.stdout.trim()) {
  console.error(result.stderr || "ESLint produced no JSON output.");
  process.exit(1);
}

let reports;
try {
  reports = JSON.parse(result.stdout);
} catch (error) {
  console.error(`Failed to parse ESLint JSON: ${error.message}`);
  process.exit(1);
}

const counts = new Map();
for (const report of reports) {
  const file = relative(ROOT, report.filePath).replaceAll("\\", "/");
  for (const message of report.messages) {
    const key = `${file}::${message.ruleId ?? "unknown"}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
}

const allowed = new Map(baseline.fingerprints.map((item) => [`${item.file}::${item.rule}`, item.max]));
const violations = [];
for (const [key, count] of counts) {
  const max = allowed.get(key) ?? 0;
  if (count > max) violations.push({ fingerprint: key, count, allowed: max });
}

const remaining = [...counts.values()].reduce((sum, value) => sum + value, 0);
const budget = [...allowed.values()].reduce((sum, value) => sum + value, 0);
const output = { schemaVersion: 1, ok: violations.length === 0, remaining, budget, violations };
console.log(JSON.stringify(output, null, 2));
process.exitCode = output.ok ? 0 : 1;
