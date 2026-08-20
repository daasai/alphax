import { existsSync, mkdirSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { deliveryFor, featureIdFromArgs, git, projectConfig, writeJson } from "./lib.mjs";
import { readFeatureRegistry, validateFeatureRegistry } from "./feature-registry-lib.mjs";

const args = process.argv.slice(2);
const featureId = featureIdFromArgs(args);
if (!featureId) throw new Error("Feature ID is required.");
const { feature } = deliveryFor(featureId);
const registry = readFeatureRegistry();
const registryValidation = validateFeatureRegistry(registry);
if (!registryValidation.ok) throw new Error(`Feature Registry is invalid.\n${registryValidation.errors.join("\n")}`);
if (!registry.features.some((entry) => entry.featureId === feature.id)) throw new Error(`Feature ${feature.id} is not reserved in the Registry.`);
const create = args.includes("--create");
const current = args.includes("--current");
if (!create && !current) throw new Error("Choose --create for an isolated worktree or --current for bootstrap only.");

const number = Number(feature.id.slice(0, 3));
const port = 3200 + (number % 400);
const db = `file:./prisma/agentic-${feature.id}.db`;
let workspace = process.cwd();

if (create) {
  const parent = resolve(dirname(process.cwd()), ".worktrees");
  mkdirSync(parent, { recursive: true });
  workspace = resolve(parent, feature.id);
  if (existsSync(workspace)) throw new Error(`Workspace already exists: ${workspace}`);
  git(["worktree", "add", "-b", `feature/${feature.id}`, workspace, "HEAD"], { stdio: "inherit" });
}

const config = projectConfig();
writeJson(`${config.paths.workspaces}/${feature.id}.json`, {
  schemaVersion: 1,
  featureId: feature.id,
  mode: create ? "isolated-worktree" : "current-worktree-bootstrap",
  workspace,
  repository: basename(process.cwd()),
  port,
  environment: {
    MARKET_DATA_PROVIDER: "fixture",
    DATABASE_URL: db,
    PORT: String(port)
  },
  createdAt: new Date().toISOString()
});
console.log(`${create ? "Created" : "Prepared"} workspace for ${feature.id}: ${workspace}`);
console.log(`PORT=${port}`);
console.log(`DATABASE_URL=${db}`);
