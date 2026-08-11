import { readFileSync, readdirSync, statSync } from "fs";
import path from "path";

/**
 * 文案门禁 — 见 docs/adr/0002-copy-gate-relaxation.md
 *
 * FORBIDDEN：建议类与承诺类硬红线，命中即失败。
 * DEMO_FORBIDDEN：面向用户的演示/原型用语，命中即失败。
 * REQUIRES_ATTRIBUTION：第三方客观字段，允许使用但必须同文件带来源标注 + 免责标识。
 */
const FORBIDDEN = ["买入推荐", "卖出推荐", "稳赚", "必涨"];

const DEMO_FORBIDDEN = ["fixture", "原型", "仅演示", "SEED_", "hardcoded"];

const REQUIRES_ATTRIBUTION = ["目标价", "健康分"];

/** 满足任一即视为已挂免责体系 */
const ATTRIBUTION_TOKENS = ["来源标注", "DisclaimerBlock", "DisclaimerNote", "DISCLAIMERS"];

/** 否定语境（「禁止输出目标价」这类）不算使用该字段 */
const NEGATION_TOKENS = ["不能推出", "禁止"];

/** 元文档与门禁自身可以自由讨论这些词 */
const EXEMPT = [
  path.join("scripts", "check-copy.ts"),
  path.join("lib", "disclaimers.ts"),
];

/** 技术实现文件可保留 provider/adapter 语境中的 demo 词 */
const DEMO_EXEMPT_SUFFIXES = [
  path.join("lib", "market"),
  path.join("lib", "company"),
  path.join("lib", "alerts", "fixtures.ts"),
  path.join("lib", "research", "disclosureFeed.ts"),
  path.join("lib", "engine"),
  path.join("lib", "runtime"),
  path.join("components", "ask", "ScreeningResultTable.tsx"),
  path.join("components", "ask", "ResearchAnswer.tsx"),
  path.join("components", "dashboard", "MarketTicker.tsx"),
  path.join("components", "company", "CompanyEmptyState.tsx"),
  path.join("components", "common", "PageSkeleton.tsx"),
  path.join("components", "trade", "MarketStatus.tsx"),
  path.join("app", "api"),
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

function isDemoExempt(file: string): boolean {
  return DEMO_EXEMPT_SUFFIXES.some((suffix) => file.includes(suffix));
}

function main() {
  const roots = ["app", "components", "lib"].map((d) => path.join(process.cwd(), d));
  const files = roots.flatMap((r) => walk(r));
  const hits: string[] = [];
  const demoHits: string[] = [];
  const missingAttribution: string[] = [];

  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const exempt = EXEMPT.some((e) => file.endsWith(e));
    const attributed = ATTRIBUTION_TOKENS.some((t) => text.includes(t));
    const lines = text.split("\n");

    /** 只在否定语境（「禁止输出目标价」）出现的词不算使用该词 */
    const assertedLines = (term: string) =>
      lines.filter(
        (line) => line.includes(term) && !NEGATION_TOKENS.some((n) => line.includes(n)),
      );

    for (const term of FORBIDDEN) {
      const offending = assertedLines(term);
      if (offending.length > 0) {
        hits.push(`${term} :: ${file}:${lines.indexOf(offending[0]) + 1}`);
      }
    }

    const demoScope =
      (file.includes(`${path.sep}app${path.sep}`) ||
        file.includes(`${path.sep}components${path.sep}`)) &&
      !isDemoExempt(file);
    if (demoScope) {
      for (const term of DEMO_FORBIDDEN) {
        const pattern =
          term === "fixture"
            ? /\bfixture\b/i
            : term === "SEED_"
              ? /\bSEED_/
              : new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
        const offending = lines.filter(
          (line) => pattern.test(line) && !NEGATION_TOKENS.some((n) => line.includes(n)),
        );
        if (offending.length > 0) {
          demoHits.push(`${term} :: ${file}:${lines.indexOf(offending[0]) + 1}`);
        }
      }
    }

    if (exempt || attributed) continue;

    for (const term of REQUIRES_ATTRIBUTION) {
      const offending = assertedLines(term);
      if (offending.length > 0) {
        missingAttribution.push(
          `${term} :: ${file}:${lines.indexOf(offending[0]) + 1}（缺少来源标注/免责组件引用）`,
        );
      }
    }
  }

  if (hits.length || demoHits.length || missingAttribution.length) {
    if (hits.length) console.error("Forbidden copy found:\n" + hits.join("\n"));
    if (demoHits.length) console.error("Demo/prototype copy found:\n" + demoHits.join("\n"));
    if (missingAttribution.length)
      console.error("Attribution required but missing:\n" + missingAttribution.join("\n"));
    process.exit(2);
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        files: files.length,
        forbiddenTerms: FORBIDDEN.length,
        demoForbiddenTerms: DEMO_FORBIDDEN.length,
        attributionGatedTerms: REQUIRES_ATTRIBUTION.length,
      },
      null,
      2,
    ),
  );
}

main();
