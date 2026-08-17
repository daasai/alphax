import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const RISK_ORDER = ["C0", "C1", "C2", "C3", "C4"];

export function readJson(path) {
  return JSON.parse(readFileSync(resolve(ROOT, path), "utf8"));
}

export function writeJson(path, value) {
  const target = resolve(ROOT, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

export function projectConfig() {
  return readJson(".agentic/project.json");
}

export function featureIdFromArgs(args = process.argv.slice(2)) {
  const value = args.find((arg) => /^[0-9]{3}-[a-z0-9-]+$/.test(arg));
  if (value) return value;

  try {
    const branch = git(["branch", "--show-current"]).trim();
    const match = branch.match(/(?:^|\/)([0-9]{3}-[a-z0-9-]+)$/);
    if (match) return match[1];
  } catch {
    // The caller will report the missing feature with a more useful message.
  }
  return null;
}

export function resolveFeature(featureId) {
  if (!featureId || !/^[0-9]{3}-[a-z0-9-]+$/.test(featureId)) {
    throw new Error("Feature ID must match NNN-kebab-case, for example 001-agentic-scaffold.");
  }
  const specsRoot = resolve(ROOT, projectConfig().paths.specs);
  const exact = resolve(specsRoot, featureId);
  if (existsSync(exact)) return { id: featureId, dir: exact };

  if (!existsSync(specsRoot)) throw new Error(`Spec directory does not exist: ${specsRoot}`);
  const prefix = featureId.match(/^[0-9]{3}/)?.[0];
  const matches = readdirSync(specsRoot).filter((name) => name === featureId || name.startsWith(`${prefix}-`));
  if (matches.length === 1) return { id: matches[0], dir: resolve(specsRoot, matches[0]) };
  throw new Error(`Feature not found or ambiguous: ${featureId}`);
}

export function deliveryFor(featureId) {
  const feature = resolveFeature(featureId);
  const path = resolve(feature.dir, "delivery.json");
  if (!existsSync(path)) throw new Error(`Missing delivery.json for ${feature.id}`);
  return { feature, path, value: JSON.parse(readFileSync(path, "utf8")) };
}

export function git(args, options = {}) {
  return execFileSync("git", args, {
    cwd: ROOT,
    encoding: "utf8",
    stdio: options.stdio ?? ["ignore", "pipe", "pipe"],
  });
}

export function changedPaths() {
  const tracked = [
    ...git(["diff", "--name-only", "-z"]).split("\0"),
    ...git(["diff", "--cached", "--name-only", "-z"]).split("\0"),
  ];
  const untracked = git(["ls-files", "--others", "--exclude-standard", "-z"]).split("\0");
  const paths = [...tracked, ...untracked].filter(Boolean);
  return [...new Set(paths)].sort();
}

export function scopePaths(paths, delivery) {
  const include = delivery?.scope?.include ?? [];
  if (include.length === 0) return paths;
  return paths.filter((path) => include.some((prefix) => path === prefix || path.startsWith(`${prefix}/`)));
}

export function run(name, command, args = [], options = {}) {
  const startedAt = new Date().toISOString();
  const started = Date.now();
  const result = spawnSync(command, args, {
    cwd: options.cwd ? resolve(ROOT, options.cwd) : ROOT,
    encoding: "utf8",
    stdio: options.capture ? ["ignore", "pipe", "pipe"] : "inherit",
    env: { ...process.env, MARKET_DATA_PROVIDER: "fixture", ...(options.env ?? {}) },
  });
  return {
    name,
    command: [command, ...args].join(" "),
    startedAt,
    durationMs: Date.now() - started,
    exitCode: result.status ?? 1,
    stdout: options.capture ? result.stdout ?? "" : undefined,
    stderr: options.capture ? result.stderr ?? "" : undefined,
    error: result.error?.message,
  };
}

export function npmRun(name, script, extra = [], options = {}) {
  return run(name, "npm", ["run", script, ...extra], options);
}

export function versionAtLeast(actual, minimum) {
  const a = actual.replace(/^v/, "").split(".").map(Number);
  const b = minimum.replace(/^v/, "").split(".").map(Number);
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    if ((a[index] ?? 0) > (b[index] ?? 0)) return true;
    if ((a[index] ?? 0) < (b[index] ?? 0)) return false;
  }
  return true;
}

export function relativeToRoot(path) {
  return relative(ROOT, path).replaceAll("\\", "/");
}

export function maxRisk(...risks) {
  return risks.filter(Boolean).reduce((highest, risk) => {
    return RISK_ORDER.indexOf(risk) > RISK_ORDER.indexOf(highest) ? risk : highest;
  }, "C0");
}

export function reportPath(featureId, mode) {
  return `${projectConfig().paths.artifacts}/${featureId}/verify-${mode}.json`;
}
