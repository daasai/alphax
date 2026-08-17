import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT, projectConfig, run, versionAtLeast } from "./lib.mjs";

const json = process.argv.includes("--json");
const config = projectConfig();
const checks = [];

function check(name, ok, detail) {
  checks.push({ name, ok, detail });
}

check(
  "node-version",
  versionAtLeast(process.version, config.node.minimum),
  `${process.version}; required >= ${config.node.minimum}; recommended ${config.node.recommended}`,
);
check("git-repository", existsSync(resolve(ROOT, ".git")), ROOT);
check("agents-policy", existsSync(resolve(ROOT, "AGENTS.md")), "AGENTS.md");
check("spec-kit", existsSync(resolve(ROOT, ".specify/integration.json")), ".specify/integration.json");
check("constitution", existsSync(resolve(ROOT, config.paths.constitution)), config.paths.constitution);
check("node-modules", existsSync(resolve(ROOT, "node_modules")), "node_modules");

const constitutionPath = resolve(ROOT, config.paths.constitution);
if (existsSync(constitutionPath)) {
  const constitution = readFileSync(constitutionPath, "utf8");
  check("constitution-placeholders", !/\[[A-Z][A-Z0-9_]+\]/.test(constitution), "no template placeholders");
}

const npm = run("npm-version", "npm", ["--version"], { capture: true });
check("npm", npm.exitCode === 0, npm.stdout.trim() || npm.stderr.trim() || npm.error);

const failed = checks.filter((item) => !item.ok);
const output = { schemaVersion: 1, ok: failed.length === 0, root: ROOT, checks };
if (json) {
  process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
} else {
  for (const item of checks) console.log(`${item.ok ? "PASS" : "FAIL"} ${item.name}: ${item.detail}`);
  console.log(failed.length === 0 ? "Doctor passed." : `Doctor failed: ${failed.length} check(s).`);
}
process.exitCode = failed.length === 0 ? 0 : 1;
