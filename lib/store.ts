"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { HISTORY_ITEMS, WATCHLIST } from "./mockData";
import {
  DEFAULT_RESEARCH_PORTFOLIOS,
  uid as portfolioUid,
  validateWeights,
} from "./portfolios";
import type {
  AskTemplate,
  ChatMessage,
  Conversation,
  HistoryItem,
  InvestmentContextChip,
  PortfolioHolding,
  ResearchPortfolio,
  SavedSearch,
  WatchlistItem,
} from "./types";
import type { Alert, MonitorCondition, MonitorConditionDraft } from "./alerts/types";
import { EXAMPLE_ACTIVE_CONDITIONS, SEED_ALERTS } from "./alerts/fixtures";
import type { ResearchContext } from "./domain/types";

interface AppState {
  conversations: Conversation[];
  activeConversationId: string | null;
  savedSearches: SavedSearch[];
  watchlist: WatchlistItem[];
  customAsks: AskTemplate[];
  history: HistoryItem[];
  notificationsRead: boolean;
  alerts: Alert[];
  monitorConditions: MonitorCondition[];
  lastAlertCheckAt: string | null;
  alertsCheckedOnStartup: boolean;
  draftContextChips: InvestmentContextChip[];
  portfolios: ResearchPortfolio[];
  activePortfolioId: string;
  isAsking: boolean;
  pendingStages: string[] | null;
  feedback: Record<string, "up" | "down" | "report">;

  setActiveConversation: (id: string | null) => void;
  startConversation: (title: string, userText: string, opts?: { context?: InvestmentContextChip[] }) => string;
  appendMessage: (conversationId: string, message: ChatMessage) => void;
  appendUserMessage: (conversationId: string, text: string, context?: InvestmentContextChip[]) => void;
  setAsking: (v: boolean) => void;
  setPendingStages: (stages: string[] | null) => void;
  saveSearchFromResult: (input: Omit<SavedSearch, "id" | "savedAt">) => string;
  reopenConversation: (conversationId: string) => void;
  renameConversation: (id: string, title: string) => void;
  pinConversation: (id: string) => void;
  archiveConversation: (id: string) => void;
  checkAlerts: () => Promise<void>;
  markAlertRead: (id: string) => void;
  setAlertReviewStatus: (id: string, status: Alert["reviewStatus"]) => void;
  confirmMonitorCondition: (draft: MonitorConditionDraft) => void;
  toggleWatchlist: (item: WatchlistItem) => void;
  addCustomAsk: (text: string, category?: AskTemplate["category"]) => void;
  updateCustomAsk: (id: string, text: string) => void;
  deleteCustomAsk: (id: string) => void;
  toggleHistoryPin: (id: string) => void;
  markNotificationsRead: () => void;
  setDraftContextChips: (chips: InvestmentContextChip[]) => void;
  addContextChip: (chip: InvestmentContextChip) => void;
  removeContextChip: (id: string) => void;
  toggleContextChip: (chip: InvestmentContextChip) => void;
  clearDraftContext: () => void;
  loadConversationContext: (conversationId: string) => void;
  buildResearchContext: () => ResearchContext;
  createPortfolio: (name: string) => string;
  renamePortfolio: (id: string, name: string) => void;
  deletePortfolio: (id: string) => void;
  setActivePortfolio: (id: string) => void;
  addPortfolioHolding: (portfolioId: string, holding: PortfolioHolding) => void;
  updatePortfolioHolding: (
    portfolioId: string,
    tsCode: string,
    patch: Partial<PortfolioHolding>,
  ) => void;
  removePortfolioHolding: (portfolioId: string, tsCode: string) => void;
  getActivePortfolio: () => ResearchPortfolio | undefined;
  getWeightValidation: (portfolioId?: string) => ReturnType<typeof validateWeights>;
  addFeedback: (runId: string, kind: "up" | "down" | "report", note?: string) => void;
}

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeConversationId: null,
      savedSearches: [],
      watchlist: [...WATCHLIST],
      customAsks: [],
      history: [...HISTORY_ITEMS],
      notificationsRead: false,
      alerts: [],
      monitorConditions: [...EXAMPLE_ACTIVE_CONDITIONS],
      lastAlertCheckAt: null,
      alertsCheckedOnStartup: false,
      draftContextChips: [],
      portfolios: [...DEFAULT_RESEARCH_PORTFOLIOS],
      activePortfolioId: DEFAULT_RESEARCH_PORTFOLIOS[0].id,
      isAsking: false,
      pendingStages: null,
      feedback: {},

      setActiveConversation: (id) => {
        set({ activeConversationId: id });
        if (id) get().loadConversationContext(id);
        else get().clearDraftContext();
      },

      startConversation: (title, userText, opts) => {
        const id = uid("conv");
        const now = new Date().toISOString();
        const context = opts?.context ?? get().draftContextChips;
        const userMsg: ChatMessage = {
          id: uid("msg"),
          role: "user",
          text: userText,
          createdAt: now,
        };
        const conv: Conversation = {
          id,
          title,
          messages: [userMsg],
          updatedAt: now,
          context: context.length ? [...context] : undefined,
        };
        set((s) => ({
          conversations: [conv, ...s.conversations],
          activeConversationId: id,
          draftContextChips: context.length ? [...context] : [],
          history: [
            {
              id: uid("hist"),
              title,
              preview: userText.slice(0, 80),
              createdAt: now,
              pinned: false,
              type: "conversation",
              conversationId: id,
            },
            ...s.history,
          ],
        }));
        return id;
      },

      appendMessage: (conversationId, message) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? { ...c, messages: [...c.messages, message], updatedAt: message.createdAt }
              : c,
          ),
        })),

      appendUserMessage: (conversationId, text, context) => {
        const now = new Date().toISOString();
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: [
                    ...c.messages,
                    { id: uid("msg"), role: "user" as const, text, createdAt: now },
                  ],
                  updatedAt: now,
                  context: context?.length ? [...context] : c.context,
                }
              : c,
          ),
          draftContextChips: context?.length ? [...context] : s.draftContextChips,
        }));
      },

      setAsking: (v) => set({ isAsking: v }),
      setPendingStages: (stages) => set({ pendingStages: stages }),

      saveSearchFromResult: (input) => {
        const id = uid("ss");
        const saved: SavedSearch = { ...input, id, savedAt: new Date().toISOString() };
        set((s) => ({
          savedSearches: [saved, ...s.savedSearches],
          history: [
            {
              id: uid("hist"),
              title: input.title,
              preview: `已保存筛选 · ${input.compiledCriteria.slice(0, 2).join("；")}`,
              createdAt: saved.savedAt,
              pinned: false,
              type: "search",
              savedSearchId: id,
            },
            ...s.history,
          ],
        }));
        return id;
      },

      reopenConversation: (conversationId) => {
        if (get().conversations.some((c) => c.id === conversationId)) {
          set({ activeConversationId: conversationId });
          get().loadConversationContext(conversationId);
        }
      },

      renameConversation: (id, title) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === id ? { ...c, title } : c,
          ),
          history: s.history.map((h) =>
            h.conversationId === id ? { ...h, title } : h,
          ),
        })),

      pinConversation: (id) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === id ? { ...c, pinned: !c.pinned } : c,
          ),
        })),

      archiveConversation: (id) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === id ? { ...c, archived: !c.archived } : c,
          ),
        })),

      checkAlerts: async () => {
        const existing = get().alerts ?? [];
        const knownAlertIds = existing.map((a) => a.id);
        const res = await fetch("/api/alerts/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ knownAlertIds, conditions: get().monitorConditions ?? [] }),
        });
        if (!res.ok) throw new Error("alert check failed");
        const data = (await res.json()) as { checkedAt: string; newAlerts: Alert[] };
        const merged =
          data.newAlerts.length > 0
            ? [...data.newAlerts, ...existing.filter((a) => !data.newAlerts.some((n) => n.id === a.id))]
            : existing.length > 0
              ? existing
              : SEED_ALERTS.map((a) => ({ ...a, read: false }));
        set({
          alerts: merged,
          lastAlertCheckAt: data.checkedAt,
          alertsCheckedOnStartup: true,
          notificationsRead: merged.every((a) => a.read),
        });
      },

      markAlertRead: (id) =>
        set((s) => ({
          alerts: s.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)),
        })),

      setAlertReviewStatus: (id, status) =>
        set((s) => ({
          alerts: s.alerts.map((a) => (a.id === id ? { ...a, reviewStatus: status } : a)),
        })),

      confirmMonitorCondition: (draft) =>
        set((s) => ({
          monitorConditions: [
            {
              id: uid("cond"),
              ...draft,
              active: true,
              createdAt: new Date().toISOString(),
            },
            ...s.monitorConditions,
          ],
        })),

      toggleWatchlist: (item) => {
        const exists = get().watchlist.some((w) => w.ticker === item.ticker);
        set((s) => ({
          watchlist: exists
            ? s.watchlist.filter((w) => w.ticker !== item.ticker)
            : [...s.watchlist, item],
        }));
      },

      addCustomAsk: (text, category = "Popular") =>
        set((s) => ({
          customAsks: [{ id: uid("ask"), category, text }, ...s.customAsks],
        })),

      updateCustomAsk: (id, text) =>
        set((s) => ({
          customAsks: s.customAsks.map((a) => (a.id === id ? { ...a, text } : a)),
        })),

      deleteCustomAsk: (id) =>
        set((s) => ({
          customAsks: s.customAsks.filter((a) => a.id !== id),
        })),

      toggleHistoryPin: (id) =>
        set((s) => ({
          history: s.history.map((h) => (h.id === id ? { ...h, pinned: !h.pinned } : h)),
        })),

      markNotificationsRead: () => set({ notificationsRead: true }),

      setDraftContextChips: (chips) => set({ draftContextChips: chips }),

      addContextChip: (chip) =>
        set((s) => {
          if (s.draftContextChips.some((c) => c.id === chip.id)) return s;
          return { draftContextChips: [...s.draftContextChips, chip] };
        }),

      removeContextChip: (id) =>
        set((s) => ({
          draftContextChips: s.draftContextChips.filter((c) => c.id !== id),
        })),

      toggleContextChip: (chip) => {
        const exists = get().draftContextChips.some((c) => c.id === chip.id);
        if (exists) get().removeContextChip(chip.id);
        else get().addContextChip(chip);
      },

      clearDraftContext: () => set({ draftContextChips: [] }),

      loadConversationContext: (conversationId) => {
        const conv = get().conversations.find((c) => c.id === conversationId);
        set({ draftContextChips: conv?.context ? [...conv.context] : [] });
      },

      buildResearchContext: () => {
        const chips = get().draftContextChips;
        const portfolioChip = chips.find((c) => c.kind === "portfolio");
        const portfolio = portfolioChip?.portfolioId
          ? get().portfolios.find((p) => p.id === portfolioChip.portfolioId)
          : get().getActivePortfolio();
        const watchlistIds = chips
          .filter((c) => c.kind === "watchlist" && c.tsCode)
          .map((c) => c.tsCode as string);
        const holdingChips = chips.filter((c) => c.kind === "holding");
        const holdings =
          holdingChips.length > 0
            ? holdingChips
                .filter((c) => c.tsCode)
                .map((c) => {
                  const fromPortfolio = portfolio?.holdings.find((h) => h.tsCode === c.tsCode);
                  return {
                    tsCode: c.tsCode as string,
                    name: c.label.split(" · ")[0] ?? c.label,
                    weight: fromPortfolio?.weight ?? 0,
                  };
                })
            : portfolio
              ? portfolio.holdings
                  .filter((h) => h.mode === "weight" && h.weight != null)
                  .map((h) => ({ tsCode: h.tsCode, name: h.name, weight: h.weight ?? 0 }))
              : undefined;

        return {
          portfolioId: portfolio?.id,
          holdings,
          watchlistIds: watchlistIds.length ? watchlistIds : undefined,
        };
      },

      createPortfolio: (name) => {
        const id = portfolioUid("rp");
        const now = new Date().toISOString();
        set((s) => ({
          portfolios: [
            ...s.portfolios,
            { id, name, holdings: [], createdAt: now, updatedAt: now },
          ],
          activePortfolioId: id,
        }));
        return id;
      },

      renamePortfolio: (id, name) =>
        set((s) => ({
          portfolios: s.portfolios.map((p) =>
            p.id === id ? { ...p, name, updatedAt: new Date().toISOString() } : p,
          ),
        })),

      deletePortfolio: (id) =>
        set((s) => {
          const next = s.portfolios.filter((p) => p.id !== id);
          return {
            portfolios: next,
            activePortfolioId:
              s.activePortfolioId === id ? (next[0]?.id ?? "") : s.activePortfolioId,
          };
        }),

      setActivePortfolio: (id) => set({ activePortfolioId: id }),

      addPortfolioHolding: (portfolioId, holding) =>
        set((s) => ({
          portfolios: s.portfolios.map((p) =>
            p.id === portfolioId
              ? {
                  ...p,
                  updatedAt: new Date().toISOString(),
                  holdings: p.holdings.some((h) => h.tsCode === holding.tsCode)
                    ? p.holdings.map((h) => (h.tsCode === holding.tsCode ? holding : h))
                    : [...p.holdings, holding],
                }
              : p,
          ),
        })),

      updatePortfolioHolding: (portfolioId, tsCode, patch) =>
        set((s) => ({
          portfolios: s.portfolios.map((p) =>
            p.id === portfolioId
              ? {
                  ...p,
                  updatedAt: new Date().toISOString(),
                  holdings: p.holdings.map((h) =>
                    h.tsCode === tsCode ? { ...h, ...patch } : h,
                  ),
                }
              : p,
          ),
        })),

      removePortfolioHolding: (portfolioId, tsCode) =>
        set((s) => ({
          portfolios: s.portfolios.map((p) =>
            p.id === portfolioId
              ? {
                  ...p,
                  updatedAt: new Date().toISOString(),
                  holdings: p.holdings.filter((h) => h.tsCode !== tsCode),
                }
              : p,
          ),
        })),

      getActivePortfolio: () => {
        const { portfolios, activePortfolioId } = get();
        return portfolios.find((p) => p.id === activePortfolioId);
      },

      getWeightValidation: (portfolioId) => {
        const p = portfolioId
          ? get().portfolios.find((x) => x.id === portfolioId)
          : get().getActivePortfolio();
        return validateWeights(p?.holdings ?? []);
      },

      addFeedback: (runId, kind, note) =>
        set((s) => {
          void note;
          if (s.feedback[runId] === kind) {
            const { [runId]: _, ...rest } = s.feedback;
            return { feedback: rest };
          }
          return { feedback: { ...s.feedback, [runId]: kind } };
        }),
    }),
    {
      name: "alphax-reference-magnifi",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        conversations: state.conversations,
        activeConversationId: state.activeConversationId,
        savedSearches: state.savedSearches,
        history: state.history,
        watchlist: state.watchlist,
        customAsks: state.customAsks,
        portfolios: state.portfolios,
        activePortfolioId: state.activePortfolioId,
        alerts: state.alerts,
        monitorConditions: state.monitorConditions,
        lastAlertCheckAt: state.lastAlertCheckAt,
        alertsCheckedOnStartup: state.alertsCheckedOnStartup,
      }),
    },
  ),
);
