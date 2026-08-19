import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

function filesUnder(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? filesUnder(path) : [path];
  });
}

function checkedTaskPaths(tasksText) {
  const paths = [];
  for (const line of tasksText.split("\n")) {
    if (!/^\s*-\s*\[x\]/i.test(line)) continue;
    for (const match of line.matchAll(/`(packages\/[^`*]+?\.(?:ts|tsx|js|mjs|json))`/g)) paths.push(match[1]);
  }
  return [...new Set(paths)];
}

function evidenceTestNames(featureDir) {
  const names = [];
  for (const path of filesUnder(featureDir).filter((path) => /evidence\.md$/.test(path))) {
    const text = readFileSync(path, "utf8");
    for (const match of text.matchAll(/\b([A-Za-z0-9_-]+\.spec\.ts)\b/g)) names.push(match[1]);
  }
  return [...new Set(names)];
}

function requiresVisibleFlows(delivery) {
  if (typeof delivery.acceptancePolicy?.userVisible === "boolean") return delivery.acceptancePolicy.userVisible;
  return (delivery.scope?.include ?? []).some((path) => /packages\/alphax\/(app|components)\b/.test(path));
}

export function validateFeatureIntegrity({ root, featureDir, delivery }) {
  const errors = [];
  const tasksPath = resolve(featureDir, "tasks.md");
  if (existsSync(tasksPath)) {
    for (const path of checkedTaskPaths(readFileSync(tasksPath, "utf8"))) {
      if (!existsSync(resolve(root, path))) errors.push(`Completed task references missing path: ${path}`);
    }
  }

  const allFiles = filesUnder(root);
  for (const name of evidenceTestNames(featureDir)) {
    if (!allFiles.some((path) => path.endsWith(`/${name}`))) errors.push(`Evidence references missing browser test: ${name}`);
  }

  if (requiresVisibleFlows(delivery)) {
    const flows = delivery.acceptanceFlows;
    if (!Array.isArray(flows) || flows.length === 0) {
      errors.push("User-visible Feature requires non-empty delivery.acceptanceFlows.");
    } else {
      for (const flow of flows) {
        if (!flow?.id || !flow?.route || !flow?.testFile || !Array.isArray(flow.visibleAssertions) || flow.visibleAssertions.length === 0) {
          errors.push("Each acceptance flow needs id, route, testFile, and visibleAssertions.");
          continue;
        }
        const testPath = resolve(root, flow.testFile);
        if (!existsSync(testPath)) {
          errors.push(`Acceptance flow ${flow.id} references missing test: ${flow.testFile}`);
          continue;
        }
        const testSource = readFileSync(testPath, "utf8");
        for (const assertion of flow.visibleAssertions) {
          if (!testSource.includes(assertion)) errors.push(`Acceptance flow ${flow.id} lacks visible assertion: ${assertion}`);
        }
      }
    }
  }
  return { ok: errors.length === 0, errors };
}
