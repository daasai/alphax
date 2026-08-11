"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { serializeContextForQuery } from "@/lib/askContext";
import { submitAsk, toResearchPayload } from "@/lib/askClient";
import { classifyIntent, titleFromQuery } from "@/lib/askEngine";
import { buildStockNarrative, matchStockNarrativeIntent } from "@/lib/stockNarrative";
import { useAppStore } from "@/lib/store";
import type { AiPayload } from "@/lib/types";

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useAskSubmit() {
  const router = useRouter();
  const startConversation = useAppStore((s) => s.startConversation);
  const appendUserMessage = useAppStore((s) => s.appendUserMessage);
  const appendMessage = useAppStore((s) => s.appendMessage);
  const setAsking = useAppStore((s) => s.setAsking);
  const setPendingStages = useAppStore((s) => s.setPendingStages);
  const isAsking = useAppStore((s) => s.isAsking);
  const draftContextChips = useAppStore((s) => s.draftContextChips);
  const buildResearchContext = useAppStore((s) => s.buildResearchContext);
  const getActivePortfolio = useAppStore((s) => s.getActivePortfolio);

  const submit = useCallback(
    async (
      raw: string,
      opts?: {
        conversationId?: string;
        navigate?: boolean;
        appendUser?: boolean;
        context?: string;
      },
    ): Promise<{ conversationId: string; payload: AiPayload } | null> => {
      const text = raw.trim();
      if (!text || isAsking) return null;

      const researchContext = buildResearchContext();
      const contextSuffix = serializeContextForQuery(draftContextChips, researchContext);
      const docContext = opts?.context ? `\n\n${opts.context}` : "";
      const full = text + docContext + contextSuffix;
      const intent = classifyIntent(text);

      let convId = opts?.conversationId;
      if (!convId) {
        convId = startConversation(titleFromQuery(text), full, {
          context: draftContextChips.length ? [...draftContextChips] : undefined,
        });
      } else if (opts?.appendUser !== false) {
        appendUserMessage(convId, full, draftContextChips.length ? [...draftContextChips] : undefined);
      }

      setAsking(true);

      if (opts?.navigate !== false) {
        router.push("/conversations");
      }

      // 叙述式路径：数据全部来自本地 fixture，不经筛选引擎，也就不需要过程标签
      const narrativeCode = matchStockNarrativeIntent(text);
      const portfolioHoldings = getActivePortfolio()?.holdings ?? [];
      const narrative = narrativeCode ? buildStockNarrative(narrativeCode, portfolioHoldings) : null;
      if (narrative) {
        appendMessage(convId, {
          id: uid("msg"),
          role: "ai",
          payload: { kind: "stockNarrative", narrative },
          createdAt: new Date().toISOString(),
        });
        setAsking(false);
        return { conversationId: convId, payload: { kind: "stockNarrative", narrative } };
      }

      setPendingStages(["解析意图与对象", "执行确定性查询", "生成可核查结果"]);

      try {
        const data = await submitAsk(full, researchContext);
        const payload = toResearchPayload(data, text);
        appendMessage(convId, {
          id: uid("msg"),
          role: "ai",
          payload,
          createdAt: new Date().toISOString(),
        });
        setPendingStages(null);
        setAsking(false);
        return { conversationId: convId, payload };
      } catch (err) {
        const errorPayload: import("./types").AiGenericPayload = {
          kind: "generic",
          text: `研究服务暂时不可用，请稍后重试。${err instanceof Error && err.message ? `（${err.message}）` : ""}`,
        };
        appendMessage(convId, {
          id: uid("msg"),
          role: "ai",
          payload: errorPayload,
          createdAt: new Date().toISOString(),
        });
        setPendingStages(null);
        setAsking(false);
        return { conversationId: convId, payload: errorPayload };
      }
    },
    [
      isAsking,
      draftContextChips,
      buildResearchContext,
      startConversation,
      appendUserMessage,
      appendMessage,
      setAsking,
      setPendingStages,
      router,
    ],
  );

  const rerun = useCallback(
    async (utterance: string, conversationId: string, savedSearchId?: string) => {
      if (isAsking) return null;
      setAsking(true);
      setPendingStages(["解析意图与对象", "执行确定性查询", "生成可核查结果"]);
      try {
        const data = await submitAsk(utterance, buildResearchContext());
        const payload = toResearchPayload(data, utterance);
        if (savedSearchId) payload.savedSearchId = savedSearchId;
        appendMessage(conversationId, {
          id: uid("msg"),
          role: "user",
          text: `[重跑] ${utterance}`,
          createdAt: new Date().toISOString(),
        });
        appendMessage(conversationId, {
          id: uid("msg"),
          role: "ai",
          payload,
          createdAt: new Date().toISOString(),
        });
        return payload;
      } finally {
        setPendingStages(null);
        setAsking(false);
      }
    },
    [isAsking, appendMessage, setAsking, setPendingStages, buildResearchContext],
  );

  return { submit, rerun, isAsking };
}
