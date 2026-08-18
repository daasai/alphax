import type { Impact, InboxItem } from "@/lib/v3Types";
export type { Impact, InboxItem } from "@/lib/v3Types";
export function routeWorkbenchImpacts(input: { userId: string; sourceEventId: string; impacts: Impact[]; title?: string }) {
  const state = getV3State();
  const material = input.impacts.filter((impact) => impact.materiality !== "informational");
  if (!material.length) {
    const activity = { id: `activity-${crypto.randomUUID()}`, userId: input.userId, sourceEventId: input.sourceEventId, action: "workbench_refreshed" };
    saveV3State({ ...state, activity: [...state.activity, activity] });
    return { inboxItem: null, activity: [activity] };
  }
  const key = `${input.userId}:${input.sourceEventId}:material-update`;
  const existing = state.inbox.find((item) => `${item.userId}:${item.sourceEventId}:${item.decisionContextKey}` === key);
  if (existing) { existing.impacts = [...new Map([...existing.impacts, ...material].map((impact) => [impact.workbenchRunId, impact])).values()]; saveV3State(state); return { inboxItem: existing, activity: [] }; }
  const item: InboxItem = { id: `inbox-${crypto.randomUUID()}`, userId: input.userId, sourceEventId: input.sourceEventId, decisionContextKey: "material-update", title: input.title ?? "ETF 工作台有新的重要变化", summary: "同一数据事件已聚合到受影响的工作台。", severity: material.some((impact) => impact.materiality === "action_required") ? "warning" : "info", status: "open", impacts: material };
  saveV3State({ ...state, inbox: [...state.inbox, item] }); return { inboxItem: item, activity: [] };
}

export function listInbox(userId: string) { return getV3State().inbox.filter((item) => item.userId === userId); }
export function getInbox(userId: string, id: string) { const item = getV3State().inbox.find((value) => value.id === id); return item?.userId === userId ? item : null; }
export function resetInbox() { resetV3Store(); }
import { getV3State, resetV3Store, saveV3State } from "@/lib/v3Store";
