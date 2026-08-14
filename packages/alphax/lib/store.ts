"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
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
import type { Alert, MonitorCondition, MonitorConditionDraft } from "@alpha/alphabase/alerts/types";
import type { ResearchContext } from "@alpha/alphabase/domain/types";
import {
  DEFAULT_NOTIFY_SETTINGS,
  type NotifyChannel,
  type NotifySettings,
} from "./notifications/settings";
import { deriveHistory } from "./history/derive";
import {
  syncAddHoldings,
  syncAddWatchlist,
  syncCreateMonitorCondition,
  syncCreatePortfolio,
  syncCreateSavedSearch,
  syncDeletePortfolio,
  syncDeleteSavedSearch,
  syncPatchPortfolio,
  syncPatchSavedSearch,
  syncPutNotifySettings,
  syncRemoveHolding,
  syncRemoveWatchlist,
} from "./store/persist";

export type HistorySort = "newest" | "pinned" | "oldest";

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
  /** 个股页是 overlay，不改 URL —— 用全局状态承载当前打开的标的 */
  companyOverlay: string | null;
  companyTab: string;
  notifySettings: NotifySettings;
  historySort: HistorySort;
  userName: string;
  bootstrapSig: string;

  hydrateUserData: (input: {
    userName: string;
    portfolios: ResearchPortfolio[];
    watchlist: WatchlistItem[];
    conversations: Conversation[];
    savedSearches: SavedSearch[];
    monitorConditions: MonitorCondition[];
    notifySettings: NotifySettings;
    sig: string;
  }) => void;
  setPortfolios: (portfolios: ResearchPortfolio[]) => void;
  setWatchlist: (watchlist: WatchlistItem[]) => void;
  setConversations: (conversations: Conversation[]) => void;
  setActiveConversation: (id: string | null) => void;
  startConversation: (
    title: string,
    userText: string,
    opts?: { context?: InvestmentContextChip[] },
  ) => Promise<string>;
  appendMessage: (conversationId: string, message: ChatMessage) => void;
  appendUserMessage: (conversationId: string, text: string, context?: InvestmentContextChip[]) => void;
  setAsking: (v: boolean) => void;
  setPendingStages: (stages: string[] | null) => void;
  saveSearchFromResult: (input: Omit<SavedSearch, "id" | "savedAt">) => string;
  renameSavedSearch: (id: string, title: string) => void;
  deleteSavedSearch: (id: string) => void;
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
  openCompany: (tsCode: string, tab?: string) => void;
  setCompanyTab: (tab: string) => void;
  closeCompany: () => void;
  setNotifyChannel: (id: string, channel: NotifyChannel, value: boolean) => void;
  setHistorySort: (sort: HistorySort) => void;
}

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

async function syncConversationCreate(title: string, message?: string) {
  const res = await fetch("/api/conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, message }),
  });
  if (!res.ok) throw new Error("conversation create failed");
  return (await res.json()) as Conversation;
}

async function syncConversationPatch(
  id: string,
  patch: { title?: string; pinned?: boolean; archived?: boolean },
) {
  const res = await fetch(`/api/conversations/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error("conversation patch failed");
}

async function syncMessage(conversationId: string, message: ChatMessage) {
  const res = await fetch(`/api/conversations/${conversationId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message),
  });
  if (!res.ok) throw new Error("message create failed");
  return (await res.json()) as ChatMessage;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeConversationId: null,
      savedSearches: [],
      watchlist: [],
      customAsks: [],
      history: [],
      notificationsRead: false,
      alerts: [],
      monitorConditions: [],
      lastAlertCheckAt: null,
      alertsCheckedOnStartup: false,
      draftContextChips: [],
      portfolios: [],
      activePortfolioId: "",
      isAsking: false,
      pendingStages: null,
      feedback: {},
      companyOverlay: null,
      companyTab: "bottomLine",
      notifySettings: { ...DEFAULT_NOTIFY_SETTINGS },
      historySort: "newest",
      userName: "",
      bootstrapSig: "",

      hydrateUserData: (input) => {
        set({
          userName: input.userName,
          portfolios: input.portfolios,
          activePortfolioId:
            input.portfolios.find((p) => p.isActive)?.id ?? input.portfolios[0]?.id ?? "",
          watchlist: input.watchlist,
          conversations: input.conversations,
          savedSearches: input.savedSearches,
          monitorConditions: input.monitorConditions,
          notifySettings: input.notifySettings,
          history: deriveHistory(input.conversations, input.savedSearches),
          bootstrapSig: input.sig,
        });
      },

      setPortfolios: (portfolios) => {
        const activePortfolioId = portfolios.find((p) => p.isActive)?.id ?? portfolios[0]?.id ?? "";
        set({ portfolios, activePortfolioId });
      },

      setWatchlist: (watchlist) => set({ watchlist }),

      setConversations: (conversations) => {
        const activeConversationId = get().activeConversationId;
        const stillActive =
          activeConversationId &&
          conversations.some((c) => c.id === activeConversationId);
        set({
          conversations,
          activeConversationId: stillActive ? activeConversationId : null,
          history: deriveHistory(conversations, get().savedSearches),
        });
      },

      setActiveConversation: (id) => {
        set({ activeConversationId: id });
        if (id) get().loadConversationContext(id);
        else get().clearDraftContext();
      },

      startConversation: async (title, userText, opts) => {
        const context = opts?.context ?? get().draftContextChips;
        const now = new Date().toISOString();

        // Await server create so message POSTs never hit local `conv-*` ids (F01).
        try {
          const remote = await syncConversationCreate(title, userText);
          const conv: Conversation = {
            ...remote,
            context: context.length ? [...context] : undefined,
            messages: remote.messages.length
              ? remote.messages
              : [
                  {
                    id: uid("msg"),
                    role: "user",
                    text: userText,
                    createdAt: remote.updatedAt || now,
                  },
                ],
          };
          set((s) => {
            const conversations = [conv, ...s.conversations.filter((c) => c.id !== conv.id)];
            return {
              conversations,
              activeConversationId: conv.id,
              draftContextChips: context.length ? [...context] : [],
              history: deriveHistory(conversations, s.savedSearches),
            };
          });
          return conv.id;
        } catch {
          const id = uid("conv");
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
          set((s) => {
            const conversations = [conv, ...s.conversations];
            return {
              conversations,
              activeConversationId: id,
              draftContextChips: context.length ? [...context] : [],
              history: deriveHistory(conversations, s.savedSearches),
            };
          });
          return id;
        }
      },

      appendMessage: (conversationId, message) => {
        const resolvedId =
          get().conversations.find((c) => c.id === conversationId)?.id ?? conversationId;
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === resolvedId
              ? { ...c, messages: [...c.messages, message], updatedAt: message.createdAt }
              : c,
          ),
        }));
        // Skip sync for unresolved local ids — server never had this conversation.
        if (resolvedId.startsWith("conv-")) return;
        void syncMessage(resolvedId, message)
          .then((saved) => {
            set((s) => ({
              conversations: s.conversations.map((c) =>
                c.id === resolvedId
                  ? {
                      ...c,
                      messages: c.messages.map((m) =>
                        m.id === message.id ? { ...saved, id: saved.id } : m,
                      ),
                    }
                  : c,
              ),
            }));
          })
          .catch(() => {
            /* keep optimistic message */
          });
      },

      appendUserMessage: (conversationId, text, context) => {
        const resolvedId =
          get().conversations.find((c) => c.id === conversationId)?.id ?? conversationId;
        const now = new Date().toISOString();
        const message: ChatMessage = {
          id: uid("msg"),
          role: "user",
          text,
          createdAt: now,
        };
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === resolvedId
              ? {
                  ...c,
                  messages: [...c.messages, message],
                  updatedAt: now,
                  context: context?.length ? [...context] : c.context,
                }
              : c,
          ),
          draftContextChips: context?.length ? [...context] : s.draftContextChips,
        }));
        if (resolvedId.startsWith("conv-")) return;
        void syncMessage(resolvedId, message).catch(() => {
          /* keep optimistic message */
        });
      },

      setAsking: (v) => set({ isAsking: v }),
      setPendingStages: (stages) => set({ pendingStages: stages }),

      saveSearchFromResult: (input) => {
        const id = uid("ss");
        const saved: SavedSearch = { ...input, id, savedAt: new Date().toISOString() };
        set((s) => {
          const savedSearches = [saved, ...s.savedSearches];
          return { savedSearches, history: deriveHistory(s.conversations, savedSearches) };
        });
        void syncCreateSavedSearch(saved).then((remote) => {
          if (!remote?.id || remote.id === id) return;
          set((s) => {
            const savedSearches = s.savedSearches.map((x) =>
              x.id === id ? { ...x, id: remote.id } : x,
            );
            return { savedSearches, history: deriveHistory(s.conversations, savedSearches) };
          });
        });
        return id;
      },

      renameSavedSearch: (id, title) => {
        set((s) => {
          const savedSearches = s.savedSearches.map((x) => (x.id === id ? { ...x, title } : x));
          return { savedSearches, history: deriveHistory(s.conversations, savedSearches) };
        });
        void syncPatchSavedSearch(id, { title });
      },

      /** 同时清掉指向它的历史条目，避免留下打不开的死链 */
      deleteSavedSearch: (id) => {
        set((s) => {
          const savedSearches = s.savedSearches.filter((x) => x.id !== id);
          return { savedSearches, history: deriveHistory(s.conversations, savedSearches) };
        });
        void syncDeleteSavedSearch(id);
      },

      reopenConversation: (conversationId) => {
        if (get().conversations.some((c) => c.id === conversationId)) {
          set({ activeConversationId: conversationId });
          get().loadConversationContext(conversationId);
        }
      },

      renameConversation: (id, title) => {
        set((s) => {
          const conversations = s.conversations.map((c) =>
            c.id === id ? { ...c, title } : c,
          );
          return { conversations, history: deriveHistory(conversations, s.savedSearches) };
        });
        void syncConversationPatch(id, { title }).catch(() => undefined);
      },

      pinConversation: (id) => {
        const conv = get().conversations.find((c) => c.id === id);
        const pinned = !conv?.pinned;
        set((s) => {
          const conversations = s.conversations.map((c) =>
            c.id === id ? { ...c, pinned } : c,
          );
          return { conversations, history: deriveHistory(conversations, s.savedSearches) };
        });
        void syncConversationPatch(id, { pinned }).catch(() => undefined);
      },

      archiveConversation: (id) => {
        const conv = get().conversations.find((c) => c.id === id);
        const archived = !conv?.archived;
        set((s) => {
          const conversations = s.conversations.map((c) =>
            c.id === id ? { ...c, archived } : c,
          );
          return { conversations, history: deriveHistory(conversations, s.savedSearches) };
        });
        void syncConversationPatch(id, { archived }).catch(() => undefined);
      },

      checkAlerts: async () => {
        const existing = get().alerts ?? [];
        const knownAlertIds = existing.map((a) => a.id);
        const notifySettings = get().notifySettings;
        const sendEmail = notifySettings.daily?.email === true;
        const res = await fetch("/api/alerts/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            knownAlertIds,
            conditions: get().monitorConditions ?? [],
            sendEmail,
          }),
        });
        if (!res.ok) throw new Error("alert check failed");
        const data = (await res.json()) as { checkedAt: string; newAlerts: Alert[] };
        const merged =
          data.newAlerts.length > 0
            ? [...data.newAlerts, ...existing.filter((a) => !data.newAlerts.some((n) => n.id === a.id))]
            : existing;
        set({
          alerts: merged,
          lastAlertCheckAt: data.checkedAt,
          alertsCheckedOnStartup: true,
          notificationsRead: merged.length === 0 || merged.every((a) => a.read),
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

      confirmMonitorCondition: (draft) => {
        const localId = uid("cond");
        const createdAt = new Date().toISOString();
        set((s) => ({
          monitorConditions: [
            { id: localId, ...draft, active: true, createdAt },
            ...s.monitorConditions,
          ],
        }));
        void syncCreateMonitorCondition(draft).then((remote) => {
          if (!remote?.id) return;
          set((s) => ({
            monitorConditions: s.monitorConditions.map((c) =>
              c.id === localId ? { ...c, id: remote.id, createdAt: remote.createdAt } : c,
            ),
          }));
        });
      },

      toggleWatchlist: (item) => {
        const tsCode = item.tsCode ?? item.ticker;
        const exists = get().watchlist.some(
          (w) => (w.tsCode ?? w.ticker) === tsCode,
        );
        set((s) => ({
          watchlist: exists
            ? s.watchlist.filter((w) => (w.tsCode ?? w.ticker) !== tsCode)
            : [...s.watchlist, { ...item, tsCode, ticker: tsCode }],
        }));
        if (exists) void syncRemoveWatchlist(tsCode);
        else void syncAddWatchlist(tsCode, item.name);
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

      toggleHistoryPin: (id) => {
        const item = get().history.find((h) => h.id === id);
        if (item?.conversationId) {
          get().pinConversation(item.conversationId);
          return;
        }
        if (!item?.savedSearchId) return;
        const current = get().savedSearches.find((s) => s.id === item.savedSearchId);
        const pinned = !current?.pinned;
        set((s) => {
          const savedSearches = s.savedSearches.map((x) =>
            x.id === item.savedSearchId ? { ...x, pinned } : x,
          );
          return { savedSearches, history: deriveHistory(s.conversations, savedSearches) };
        });
        void syncPatchSavedSearch(item.savedSearchId, { pinned });
      },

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
        const tempId = portfolioUid("rp");
        const now = new Date().toISOString();
        set((s) => ({
          portfolios: [
            ...s.portfolios,
            {
              id: tempId,
              name,
              holdings: [],
              isActive: s.portfolios.length === 0,
              isConfirmed: false,
              createdAt: now,
              updatedAt: now,
            },
          ],
          activePortfolioId: tempId,
        }));
        void syncCreatePortfolio(name).then((created) => {
          if (!created) return;
          set((s) => ({
            portfolios: s.portfolios.map((p) =>
              p.id === tempId ? { ...p, id: created.id } : p,
            ),
            activePortfolioId:
              s.activePortfolioId === tempId ? created.id : s.activePortfolioId,
          }));
        });
        return tempId;
      },

      renamePortfolio: (id, name) => {
        set((s) => ({
          portfolios: s.portfolios.map((p) =>
            p.id === id ? { ...p, name, updatedAt: new Date().toISOString() } : p,
          ),
        }));
        void syncPatchPortfolio(id, { name });
      },

      deletePortfolio: (id) => {
        set((s) => {
          const next = s.portfolios.filter((p) => p.id !== id);
          return {
            portfolios: next,
            activePortfolioId:
              s.activePortfolioId === id ? (next[0]?.id ?? "") : s.activePortfolioId,
          };
        });
        void syncDeletePortfolio(id);
      },

      setActivePortfolio: (id) => {
        set({ activePortfolioId: id });
        void syncPatchPortfolio(id, { isActive: true });
      },

      addPortfolioHolding: (portfolioId, holding) => {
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
        }));
        void syncAddHoldings(portfolioId, [
          {
            tsCode: holding.tsCode,
            name: holding.name,
            weight: holding.weight,
            quantity: holding.quantity,
            referenceCost: holding.referenceCost,
          },
        ]);
      },

      updatePortfolioHolding: (portfolioId, tsCode, patch) => {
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
        }));
        const holding = get()
          .portfolios.find((p) => p.id === portfolioId)
          ?.holdings.find((h) => h.tsCode === tsCode);
        if (holding) {
          void syncAddHoldings(portfolioId, [
            {
              tsCode: holding.tsCode,
              name: holding.name,
              weight: holding.weight,
              quantity: holding.quantity,
              referenceCost: holding.referenceCost,
            },
          ]);
        }
      },

      removePortfolioHolding: (portfolioId, tsCode) => {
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
        }));
        void syncRemoveHolding(portfolioId, tsCode);
      },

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
            const rest = { ...s.feedback };
            delete rest[runId];
            return { feedback: rest };
          }
          return { feedback: { ...s.feedback, [runId]: kind } };
        }),

      openCompany: (tsCode, tab = "bottomLine") =>
        set({ companyOverlay: tsCode, companyTab: tab }),

      setCompanyTab: (tab) => set({ companyTab: tab }),

      closeCompany: () => set({ companyOverlay: null, companyTab: "bottomLine" }),

      setNotifyChannel: (id, channel, value) => {
        set((s) => ({
          notifySettings: {
            ...s.notifySettings,
            [id]: { ...s.notifySettings[id], [channel]: value },
          },
        }));
        void syncPutNotifySettings(get().notifySettings);
      },

      setHistorySort: (sort) => set({ historySort: sort }),
    }),
    {
      name: "alphax-ui-prefs",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        historySort: state.historySort,
      }),
      merge: (persisted, current) => ({
        ...current,
        ...(persisted as object),
      }),
    },
  ),
);
