import fs from "node:fs";
import path from "node:path";
import type { GenerativeAnswer } from "@/lib/genui/contracts";
import type { Proposal, Workbench, SourceEvent, InboxItem } from "@/lib/v3Types";

export type AgentArtifactRecord = { id: string; userId: string; answer: GenerativeAnswer; createdAt: string; supersedes?: string };
export type V3State = { userAgents: Array<{ userId: string; id: string; policyVersion: string }>; artifacts: AgentArtifactRecord[]; proposals: Proposal[]; workbenches: Workbench[]; sourceEvents: SourceEvent[]; inbox: InboxItem[]; activity: Array<{ id: string; userId: string; sourceEventId: string; action: string }> };

// 临时 Fixture Adapter：API 生产路径使用 prismaV3.ts；默认落在当前 Worktree，避免跨项目共享状态。
const filePath = process.env.ALPHA_V3_STORE_PATH || path.join(process.cwd(), "prisma", "agentic-003-v3-fixture.json");
const emptyState = (): V3State => ({ userAgents: [], artifacts: [], proposals: [], workbenches: [], sourceEvents: [], inbox: [], activity: [] });
let state: V3State | null = null;

function readState() {
  if (state) return state;
  try { state = JSON.parse(fs.readFileSync(filePath, "utf8")) as V3State; state.activity ??= []; } catch { state = emptyState(); }
  return state;
}

function writeState(next: V3State) {
  state = next;
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const temp = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(next), "utf8");
  fs.renameSync(temp, filePath);
}

export function getV3State() { return readState(); }
export function ensureUserAgent(userId: string) { const current = readState(); const existing = current.userAgents.find((item) => item.userId === userId); if (existing) return existing; const agent = { userId, id: `agent-${crypto.randomUUID()}`, policyVersion: "v3-fixture" }; writeState({ ...current, userAgents: [...current.userAgents, agent] }); return agent; }
export function saveArtifact(record: AgentArtifactRecord) { const next = readState(); next.artifacts = [...next.artifacts.filter((item) => item.id !== record.id), record]; writeState(next); return record; }
export function getArtifactForUser(userId: string, id: string) { return readState().artifacts.find((item) => item.userId === userId && item.id === id) ?? null; }
export function saveV3State(next: V3State) { writeState(next); }
export function resetV3Store() { state = emptyState(); try { fs.rmSync(filePath, { force: true }); } catch { /* 测试清理失败不影响内存隔离 */ } }
