import { describe, expect, it } from "vitest";
import { alphaReadonlyProfile, assertProfileUsable, curatedProfileSchema } from "@/lib/runtime/profile";

describe("只读 Curated Profile", () => {
  it("基础 Profile 明确关闭高风险能力", () => {
    const profile = assertProfileUsable(alphaReadonlyProfile, "alpha-readonly@1");
    expect(profile).toMatchObject({ networkPolicy: "deny-all", shell: false, mcp: false, dynamicPlugins: false, tools: ["compare_etf"] });
  });

  it("撤销、引用漂移和未知插件均失败关闭", () => {
    expect(() => assertProfileUsable({ ...alphaReadonlyProfile, status: "revoked" }, "alpha-readonly@1")).toThrow("PROFILE_REVOKED");
    expect(() => assertProfileUsable(alphaReadonlyProfile, "alpha-readonly@2")).toThrow("PROFILE_REF_MISMATCH");
    expect(() => assertProfileUsable({ ...alphaReadonlyProfile, plugins: [{ id: "community-shell", version: "1", integrity: "12345678" }] }, "alpha-readonly@1")).toThrow("PROFILE_PLUGIN_DENIED");
  });

  it("不能通过配置打开网络、Shell、MCP 或动态插件", () => {
    for (const patch of [{ networkPolicy: "allow" }, { shell: true }, { mcp: true }, { dynamicPlugins: true }]) {
      expect(curatedProfileSchema.safeParse({ ...alphaReadonlyProfile, ...patch }).success).toBe(false);
    }
  });
});
