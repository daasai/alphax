import { describe, expect, it } from "vitest";
import { deriveHistory } from "../lib/history/derive";
import type { Conversation, SavedSearch } from "../lib/types";

describe("deriveHistory", () => {
  it("builds history from conversations and saved searches, dropping archived", () => {
    const conversations: Conversation[] = [
      {
        id: "c1",
        title: "筛选银行",
        messages: [{ id: "m1", role: "user", text: "市盈率低于 20", createdAt: "2026-08-01T00:00:00.000Z" }],
        updatedAt: "2026-08-02T00:00:00.000Z",
        pinned: true,
      },
      {
        id: "c2",
        title: "已归档",
        messages: [],
        updatedAt: "2026-08-03T00:00:00.000Z",
        archived: true,
      },
    ];
    const saved: SavedSearch[] = [
      {
        id: "s1",
        title: "光模块筛选",
        utterance: "通信设备市盈率低于40",
        compiledCriteria: ["行业=通信设备", "PE<40"],
        scope: "stocks",
        visibleColumns: [],
        snapshotAt: "20260801",
        providerMode: "tushare",
        runId: "r1",
        result: { runId: "r1", asOf: "20260801", blocks: [], facts: [], sources: [], warnings: [], claims: [] },
        savedAt: "2026-08-04T00:00:00.000Z",
        pinned: false,
      },
    ];

    const items = deriveHistory(conversations, saved);
    expect(items.map((i) => i.id)).toEqual(["hist-ss-s1", "hist-conv-c1"]);
    expect(items[0]?.type).toBe("search");
    expect(items[1]?.pinned).toBe(true);
    expect(items.some((i) => i.conversationId === "c2")).toBe(false);
  });
});
