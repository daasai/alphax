import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { changedPaths, deliveryFor, featureIdFromArgs, relativeToRoot, run, scopePaths } from "./lib.mjs";

const featureId = featureIdFromArgs();
if (!featureId) throw new Error("Feature ID is required.");
const { feature, value: delivery } = deliveryFor(featureId);
const classify = run("classify", process.execPath, ["scripts/agentic/classify-change.mjs", feature.id], { capture: true });
if (classify.exitCode !== 0 && classify.exitCode !== 4) throw new Error(classify.stderr || "Risk classification failed.");
const risk = JSON.parse(classify.stdout);
const scoped = scopePaths(changedPaths(), delivery);

const links = [
  "AGENTS.md",
  "CONTEXT.md",
  ".specify/memory/constitution.md",
  ...(delivery.context?.documents ?? []),
].filter((path, index, all) => all.indexOf(path) === index && existsSync(resolve(process.cwd(), path)));

const artifactStates = ["spec.md", "plan.md", "tasks.md"].map((name) => ({
  name,
  present: existsSync(resolve(feature.dir, name)),
}));

const content = `# Context Pack: ${feature.id}\n\n` +
  `Generated: ${new Date().toISOString()}\n\n` +
  `## Delivery State\n\n` +
  `- Status: ${delivery.status}\n` +
  `- Planned risk: ${delivery.risk?.planned ?? "C0"}\n` +
  `- Actual risk: ${risk.actual}\n` +
  `- Effective risk: ${risk.effective}\n\n` +
  `## Required Project Context\n\n${links.map((path) => `- [${path}](../../${path})`).join("\n")}\n\n` +
  `## Spec Kit Artifacts\n\n${artifactStates.map((item) => `- ${item.present ? "READY" : "MISSING"}: ${item.name}`).join("\n")}\n\n` +
  `## Scoped Working Tree Changes\n\n${scoped.length ? scoped.map((path) => `- ${path}`).join("\n") : "- None"}\n\n` +
  `## Required Gates\n\n${(delivery.requiredGates ?? []).map((gate) => `- ${gate}`).join("\n") || "- None declared"}\n`;

const target = resolve(feature.dir, "context.md");
writeFileSync(target, content, "utf8");
console.log(`Context pack written: ${relativeToRoot(target)}`);
