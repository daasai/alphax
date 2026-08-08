import { describe, expect, it } from "vitest";
import { formatCompiledCriteria } from "@/lib/formatCriteria";

describe("formatCompiledCriteria", () => {
  it("formats screen plan filters", () => {
    const lines = formatCompiledCriteria({
      kind: "screen",
      universe: "A_SHARE",
      filters: [
        { field: "industry", op: "eq", value: "通信设备" },
        { field: "pe_ttm", op: "lte", value: 40 },
      ],
      sort: { field: "total_mv", direction: "desc" },
      limit: 20,
    });
    expect(lines).toContain("范围：A 股");
    expect(lines.some((l) => l.includes("通信设备"))).toBe(true);
    expect(lines.some((l) => l.includes("PE_TTM"))).toBe(true);
    expect(lines.some((l) => l.includes("降序"))).toBe(true);
  });
});
