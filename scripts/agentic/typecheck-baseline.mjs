import { readJson, run } from "./lib.mjs";

const baseline = readJson(".agentic/baselines/known-typecheck.json");
const workspaces = ["@alpha/alphabase", "alphax"];
const counts = new Map();
const raw = [];

for (const workspace of workspaces) {
  const result = run("typecheck", "npm", ["run", "typecheck", "-w", workspace], { capture: true });
  raw.push({ workspace, exitCode: result.exitCode });
  const output = `${result.stdout}\n${result.stderr}`;
  const matches = output.matchAll(/^(.*?\.(?:ts|tsx))\(\d+,\d+\): error (TS\d+):/gm);
  for (const match of matches) {
    const file = match[1].replaceAll("\\", "/");
    const key = `${workspace}::${file}::${match[2]}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  if (result.exitCode !== 0 && !/error TS\d+:/.test(output)) {
    console.error(output || `Typecheck failed without a parseable TypeScript error in ${workspace}.`);
    process.exit(1);
  }
}

const allowed = new Map(
  baseline.fingerprints.map((item) => [`${item.workspace}::${item.file}::${item.code}`, item.max]),
);
const violations = [];
for (const [key, count] of counts) {
  const max = allowed.get(key) ?? 0;
  if (count > max) violations.push({ fingerprint: key, count, allowed: max });
}

const remaining = [...counts.values()].reduce((sum, value) => sum + value, 0);
const budget = [...allowed.values()].reduce((sum, value) => sum + value, 0);
const output = { schemaVersion: 1, ok: violations.length === 0, remaining, budget, violations, workspaces: raw };
console.log(JSON.stringify(output, null, 2));
process.exitCode = output.ok ? 0 : 1;
