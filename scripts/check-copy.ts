import { readFileSync, readdirSync, statSync } from "fs";
import path from "path";

const FORBIDDEN = [
  "买入推荐",
  "卖出推荐",
  "目标价",
  "一键下单",
  "Good Stocks",
  "健康分",
  "稳赚",
  "必涨",
];

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (["node_modules", ".next", "fixtures", "scripts/out", "evals"].includes(name)) continue;
    const p = path.join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, acc);
    else if (/\.(ts|tsx|md)$/.test(name)) acc.push(p);
  }
  return acc;
}

function main() {
  const roots = ["app", "components", "lib"].map((d) => path.join(process.cwd(), d));
  const files = roots.flatMap((r) => walk(r));
  const hits: string[] = [];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const term of FORBIDDEN) {
      if (text.includes(term) && !text.includes("不能推出") && !text.includes("禁止")) {
        hits.push(`${term} :: ${file}`);
      }
    }
  }
  if (hits.length) {
    console.error("Forbidden copy found:\n" + hits.join("\n"));
    process.exit(2);
  }
  console.log(JSON.stringify({ ok: true, files: files.length, scannedTerms: FORBIDDEN.length }, null, 2));
}

main();
