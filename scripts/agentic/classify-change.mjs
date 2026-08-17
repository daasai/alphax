import { changedPaths, deliveryFor, featureIdFromArgs, maxRisk, readJson, scopePaths } from "./lib.mjs";

const featureId = featureIdFromArgs();
const delivery = featureId ? deliveryFor(featureId).value : null;
const paths = scopePaths(changedPaths(), delivery);
const policy = readJson(".agentic/risk-policy.json");

const classified = paths.map((path) => {
  const matched = policy.rules.find((rule) => new RegExp(rule.pattern).test(path));
  return { path, risk: matched?.risk ?? "C1" };
});
const actual = maxRisk(...classified.map((item) => item.risk));
const planned = delivery?.risk?.planned ?? "C0";
const effective = maxRisk(planned, actual);
const output = { schemaVersion: 1, featureId, planned, actual, effective, paths: classified };
process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
if (effective === "C4") process.exitCode = 4;
