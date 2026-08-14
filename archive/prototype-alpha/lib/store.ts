"use client";

import { create } from "zustand";
import { DECISIONS, REVIEWS, WORKSPACES } from "./mockData";
import type {
  DecisionRecord,
  DisposeResult,
  EvidenceStatus,
  ResearchPlan,
  ReviewDispositionKind,
  ReviewItem,
  ReviewStatus,
  Workspace,
} from "./types";

interface AppState {
  workspaces: Workspace[];
  reviews: ReviewItem[];
  decisions: DecisionRecord[];
  selectedObjectTokens: string[];
  selectedTaskId: string | null;
  contextScope: string;
  isAsking: boolean;
  pendingStages: string[] | null;
  draftPlanQuestion: string | null;
  lastToast: string | null;

  setObjectTokens: (tokens: string[]) => void;
  toggleObjectToken: (token: string) => void;
  setSelectedTaskId: (id: string | null) => void;
  setContextScope: (s: string) => void;
  setAsking: (v: boolean) => void;
  setPendingStages: (s: string[] | null) => void;
  setDraftPlanQuestion: (q: string | null) => void;
  setLastToast: (msg: string | null) => void;
  disposeReview: (
    id: string,
    disposition: ReviewDispositionKind,
    reason: string,
    judgmentOverride?: string
  ) => DisposeResult | null;
  confirmWorkspacePlan: (id: string) => void;
  createWorkspaceFromPlan: (question: string, plan: ResearchPlan) => string;
  updateEvidenceStatus: (wsId: string, premiseId: string, status: EvidenceStatus) => void;
  updateReviewStatus: (wsId: string, premiseId: string, status: ReviewStatus) => void;
  saveJudgmentVersion: (wsId: string, text: string) => number | null;
  getWorkspace: (id: string) => Workspace | undefined;
}

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}`;
}

export const useAppStore = create<AppState>((set, get) => ({
  workspaces: WORKSPACES.map((w) => ({ ...w, premises: [...w.premises], evidence: [...w.evidence], judgmentHistory: [...w.judgmentHistory] })),
  reviews: REVIEWS.map((r) => ({ ...r })),
  decisions: [...DECISIONS],
  selectedObjectTokens: [],
  selectedTaskId: null,
  contextScope: "近 12 个月 · 已授权来源 + 公开披露",
  isAsking: false,
  pendingStages: null,
  draftPlanQuestion: null,
  lastToast: null,

  setObjectTokens: (tokens) => set({ selectedObjectTokens: tokens }),
  toggleObjectToken: (token) =>
    set((s) => ({
      selectedObjectTokens: s.selectedObjectTokens.includes(token)
        ? s.selectedObjectTokens.filter((t) => t !== token)
        : [...s.selectedObjectTokens, token],
    })),
  setSelectedTaskId: (id) => set({ selectedTaskId: id }),
  setContextScope: (scope) => set({ contextScope: scope }),
  setAsking: (v) => set({ isAsking: v }),
  setPendingStages: (stages) => set({ pendingStages: stages }),
  setDraftPlanQuestion: (q) => set({ draftPlanQuestion: q }),
  setLastToast: (msg) => set({ lastToast: msg }),

  disposeReview: (id, disposition, reason, judgmentOverride) => {
    const review = get().reviews.find((r) => r.id === id);
    if (!review) return null;

    const ws = get().workspaces.find((w) => w.id === review.workspaceId);
    let newVersion: number | undefined;
    const nextTrigger = review.nextTriggerHint;
    const monitorContinues = disposition !== "关闭并说明无关/重复";

    set((s) => {
      let workspaces = s.workspaces;
      if (ws && (disposition === "调整判断" || disposition === "保持原判断")) {
        const latest = ws.judgmentHistory[0]?.version ?? 0;
        newVersion = latest + 1;
        const text =
          disposition === "调整判断"
            ? judgmentOverride?.trim() || review.suggestedJudgment
            : review.originalJudgment;
        workspaces = s.workspaces.map((w) =>
          w.id !== ws.id
            ? w
            : {
                ...w,
                judgmentHistory: [
                  {
                    version: newVersion!,
                    text,
                    tag: "推断" as const,
                    confirmedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
                  },
                  ...w.judgmentHistory,
                ],
                judgment: w.judgment
                  ? { ...w.judgment, conclusion: text, confirmedAt: new Date().toISOString().replace("T", " ").slice(0, 16) }
                  : w.judgment,
                premises: w.premises.map((p) =>
                  p.id === review.relatedPremiseId
                    ? {
                        ...p,
                        evidenceStatus:
                          disposition === "调整判断" ? review.suggestedEvidenceStatus : p.evidenceStatus,
                        reviewStatus: "已处理" as const,
                      }
                    : p
                ),
                timeline: [
                  {
                    date: new Date().toISOString().slice(0, 10),
                    event: `判断 v${newVersion} · ${disposition}`,
                    decision: disposition,
                    kind: "judgment" as const,
                  },
                  ...w.timeline,
                ],
              }
        );
      } else if (ws) {
        workspaces = s.workspaces.map((w) =>
          w.id !== ws.id
            ? w
            : {
                ...w,
                premises: w.premises.map((p) =>
                  p.id === review.relatedPremiseId
                    ? {
                        ...p,
                        reviewStatus:
                          disposition === "等待数据"
                            ? ("等待数据" as const)
                            : disposition === "关闭并说明无关/重复"
                              ? ("已关闭" as const)
                              : ("已处理" as const),
                      }
                    : p
                ),
                timeline: [
                  {
                    date: new Date().toISOString().slice(0, 10),
                    event: disposition,
                    decision: reason.slice(0, 40),
                    kind: "disposition" as const,
                  },
                  ...w.timeline,
                ],
              }
        );
      }

      const message = newVersion
        ? `判断 v${newVersion} 已保存 · ${monitorContinues ? "关注条件继续运行" : "关注条件未改写"} · 下次将在「${nextTrigger}」时提醒`
        : `${disposition}已记录 · ${monitorContinues ? "关注条件继续运行" : "该项已关闭"} · 下次触发：${nextTrigger}`;

      return {
        workspaces,
        reviews: s.reviews.map((r) =>
          r.id === id
            ? {
                ...r,
                processed: true,
                disposition,
                priority: "done" as const,
                priorityLabel: "已处理",
                reviewWorkflowStatus: disposition === "等待数据" ? ("等待数据" as const) : disposition === "关闭并说明无关/重复" ? ("已关闭" as const) : ("已处理" as const),
              }
            : r
        ),
        decisions: [
          {
            id: uid("d"),
            date: new Date().toISOString().slice(0, 10),
            object: review.relatedObject,
            action: disposition,
            reason,
            workspaceTitle: review.workspaceTitle,
            nextTrigger,
            judgmentVersion: newVersion,
          },
          ...s.decisions,
        ],
        lastToast: message,
      };
    });

    return {
      judgmentVersion: newVersion,
      nextTrigger,
      monitorContinues,
      message:
        get().lastToast ||
        `${disposition}已记录`,
    };
  },

  confirmWorkspacePlan: (id) =>
    set((s) => ({
      workspaces: s.workspaces.map((w) =>
        w.id === id
          ? {
              ...w,
              status: "进行中" as const,
              judgment: {
                tag: "推断" as const,
                conclusion: "研究已按确认计划启动；当前为探索阶段结论，待证据充实后更新判断版本。",
                counterEvidence: "尚无系统反方账本，需在首轮收集中补齐。",
                unknown: w.plan?.gaps || "数据覆盖待建立",
                confirmedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
              },
              judgmentHistory: [
                {
                  version: 1,
                  text: "研究已按确认计划启动；当前为探索阶段结论，待证据充实后更新判断版本。",
                  tag: "推断" as const,
                  confirmedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
                },
              ],
              premises: (w.plan?.premisesToVerify || []).map((text, i) => ({
                id: `np-${i}`,
                text,
                evidenceStatus: "证据不足" as const,
                reviewStatus: "无需处理" as const,
                evidenceCount: 0,
                updatedAt: new Date().toISOString().slice(0, 10),
              })),
            }
          : w
      ),
    })),

  createWorkspaceFromPlan: (question, plan) => {
    const id = uid("ws");
    const confirmedAt = new Date().toISOString().replace("T", " ").slice(0, 16);
    const ws: Workspace = {
      id,
      title: plan.understanding.slice(0, 36) + (plan.understanding.length > 36 ? "…" : ""),
      status: "进行中",
      theme: plan.objects.split("；")[0] || "新研究",
      relatedCodes: [],
      oneLiner: "按确认计划启动；首轮证据收集中。",
      updatedAt: new Date().toISOString().slice(0, 10),
      originalQuestion: question,
      plan,
      judgment: {
        tag: "推断",
        conclusion: "研究已按确认计划启动；当前为探索阶段结论，待证据充实后更新判断版本。",
        counterEvidence: "尚无系统反方账本，需在首轮收集中补齐。",
        unknown: plan.gaps,
        confirmedAt,
      },
      judgmentHistory: [
        {
          version: 1,
          text: "研究已按确认计划启动；当前为探索阶段结论，待证据充实后更新判断版本。",
          tag: "推断",
          confirmedAt,
        },
      ],
      premises: plan.premisesToVerify.map((text, i) => ({
        id: `${id}-p${i}`,
        text,
        evidenceStatus: "证据不足" as const,
        reviewStatus: "无需处理" as const,
        evidenceCount: 0,
        updatedAt: new Date().toISOString().slice(0, 10),
      })),
      evidence: [],
      ruleDrafts: [],
      timeline: [
        {
          date: new Date().toISOString().slice(0, 10),
          event: "用户确认研究计划 v1",
          decision: "开始研究",
          kind: "judgment",
        },
      ],
    };
    set((s) => ({ workspaces: [ws, ...s.workspaces] }));
    return id;
  },

  updateEvidenceStatus: (wsId, premiseId, status) =>
    set((s) => ({
      workspaces: s.workspaces.map((w) =>
        w.id !== wsId
          ? w
          : {
              ...w,
              premises: w.premises.map((p) =>
                p.id === premiseId
                  ? {
                      ...p,
                      evidenceStatus: status,
                      confirmedAt: new Date().toISOString().slice(0, 10),
                      updatedAt: new Date().toISOString().slice(0, 10),
                    }
                  : p
              ),
            }
      ),
    })),

  updateReviewStatus: (wsId, premiseId, status) =>
    set((s) => ({
      workspaces: s.workspaces.map((w) =>
        w.id !== wsId
          ? w
          : {
              ...w,
              premises: w.premises.map((p) => (p.id === premiseId ? { ...p, reviewStatus: status } : p)),
            }
      ),
    })),

  saveJudgmentVersion: (wsId, text) => {
    const ws = get().workspaces.find((w) => w.id === wsId);
    if (!ws) return null;
    const version = (ws.judgmentHistory[0]?.version ?? 0) + 1;
    const confirmedAt = new Date().toISOString().replace("T", " ").slice(0, 16);
    set((s) => ({
      workspaces: s.workspaces.map((w) =>
        w.id !== wsId
          ? w
          : {
              ...w,
              judgmentHistory: [
                { version, text, tag: "推断" as const, confirmedAt },
                ...w.judgmentHistory,
              ],
              judgment: w.judgment
                ? { ...w.judgment, conclusion: text, confirmedAt }
                : {
                    tag: "推断" as const,
                    conclusion: text,
                    counterEvidence: "",
                    unknown: "",
                    confirmedAt,
                  },
              timeline: [
                {
                  date: new Date().toISOString().slice(0, 10),
                  event: `判断 v${version} 已保存`,
                  decision: "用户确认",
                  kind: "judgment" as const,
                },
                ...w.timeline,
              ],
            }
      ),
      lastToast: `判断 v${version} 已保存`,
    }));
    return version;
  },

  getWorkspace: (id) => get().workspaces.find((w) => w.id === id),
}));
