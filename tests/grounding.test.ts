import { describe, expect, it } from "vitest";
import { extractNumbers, verifyClaims } from "../lib/ai/grounding";

describe("grounding", () => {
  it("extracts numbers", () => {
    expect(extractNumbers("收益 12.5%，共 3 条")).toEqual(["12.5", "3"]);
  });

  it("rejects ungrounded numbers", () => {
    const facts = [
      {
        id: "f1",
        label: "count",
        value: 3,
        sourceIds: [],
      },
    ];
    const bad = verifyClaims([{ text: "共 9 条结果", factIds: ["f1"] }], facts);
    expect(bad.ok).toBe(false);
    const good = verifyClaims([{ text: "共 3 条结果", factIds: ["f1"] }], facts);
    expect(good.ok).toBe(true);
  });
});
