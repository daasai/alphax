import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const controlledRuntimeFiles = [
  "lib/runtime/contracts.ts",
  "lib/runtime/eventProjector.ts",
  "lib/runtime/executeRuntimeAnswer.ts",
  "lib/runtime/profile.ts",
  "lib/runtime/recovery.ts",
  "lib/runtime/runtimeDouble.ts",
  "lib/runtime/managedPiAdapter.ts",
];

describe("Runtime 不得旁路 AlphaX 边界", () => {
  it("受控 Runtime 模块不直接依赖数据库、网络、Shell、MCP 或 AlphaBase", () => {
    const forbiddenImports = ["@/lib/prisma", "@prisma/client", "node:child_process", "node:net", "node:http", "node:https", "tushare", "mcp", "@/lib/alphabase"];
    for (const file of controlledRuntimeFiles) {
      const source = readFileSync(resolve(process.cwd(), file), "utf8");
      const imports = [...source.matchAll(/from\s+["']([^"']+)["']/g)].map((match) => match[1]);
      expect(imports.filter((specifier) => forbiddenImports.some((term) => specifier.toLowerCase().includes(term))), file).toEqual([]);
    }
  });
});
