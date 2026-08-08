import { readFileSync, mkdirSync, writeFileSync } from "fs";
import path from "path";
import { createDeterministicPlanner } from "../lib/ai/deterministicPlanner";

type Row = { id: string; input: string; expectKind: string };

async function main() {
  const file = path.join(process.cwd(), "evals", "query-planner.zh-CN.jsonl");
  const rows = readFileSync(file, "utf8")
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l) as Row);
  const planner = createDeterministicPlanner();
  let ok = 0;
  const failures = [];
  for (const row of rows) {
    const plan = await planner.plan(row.input);
    if (plan.kind === row.expectKind) ok += 1;
    else failures.push({ id: row.id, input: row.input, expect: row.expectKind, got: plan.kind });
  }
  const report = {
    total: rows.length,
    correct: ok,
    accuracy: ok / rows.length,
    failures,
  };
  const outDir = path.join(process.cwd(), "scripts", "out");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, "planner-eval.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  if (report.accuracy < 0.9) process.exitCode = 2;
}

main();
