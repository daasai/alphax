import { describe, expect, it } from "vitest";
import { runtimeEvent } from "@/lib/runtime/contracts";
import { RuntimeEventProjector } from "@/lib/runtime/eventProjector";

describe("RuntimeEventProjector", () => {
  it("相同事件重放幂等", () => {
    const projector = new RuntimeEventProjector();
    const event = runtimeEvent("r", 0, "run.started", { profile: "p" });
    expect(projector.append(event).accepted).toBe(true);
    expect(projector.append(event).duplicate).toBe(true);
    expect(projector.list()).toHaveLength(1);
  });

  it("拒绝乱序与同序号冲突", () => {
    const projector = new RuntimeEventProjector();
    expect(() => projector.append(runtimeEvent("r", 1, "run.started", {}))).toThrow("RUNTIME_EVENT_OUT_OF_ORDER");
    projector.append(runtimeEvent("r", 0, "run.started", { a: 1 }));
    expect(() => projector.append(runtimeEvent("r", 0, "run.started", { a: 2 }))).toThrow("RUNTIME_EVENT_CONFLICT");
  });
});
