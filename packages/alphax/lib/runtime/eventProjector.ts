import type { RuntimeEvent } from "@/lib/runtime/contracts";

export class RuntimeEventProjector {
  private readonly events = new Map<number, RuntimeEvent>();

  append(event: RuntimeEvent) {
    const existing = this.events.get(event.sequence);
    if (existing) {
      if (existing.payloadHash !== event.payloadHash || existing.type !== event.type) throw new Error("RUNTIME_EVENT_CONFLICT");
      return { accepted: false, duplicate: true, lastSequence: this.lastSequence() };
    }
    const expected = this.events.size === 0 ? 0 : this.lastSequence() + 1;
    if (event.sequence !== expected) throw new Error("RUNTIME_EVENT_OUT_OF_ORDER");
    this.events.set(event.sequence, event);
    return { accepted: true, duplicate: false, lastSequence: event.sequence };
  }

  list(afterSequence = -1) { return [...this.events.values()].filter((event) => event.sequence > afterSequence).sort((a, b) => a.sequence - b.sequence); }
  lastSequence() { return this.events.size ? Math.max(...this.events.keys()) : -1; }
}
