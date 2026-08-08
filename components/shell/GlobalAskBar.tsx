"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { LineChart, Send, Sparkles, X } from "lucide-react";
import { InvestmentsPicker } from "./InvestmentsPicker";
import { MyAsksPicker } from "./MyAsksPicker";
import { serializeContextForQuery, chipKindLabel } from "@/lib/askContext";
import { buildAiPayload, classifyIntent, getStagesForIntent, titleFromQuery } from "@/lib/askEngine";
import { useAppStore } from "@/lib/store";
import type { AiResearchPayload } from "@/lib/types";

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function GlobalAskBar({
  suggestions,
  className = "",
  inheritContext = true,
}: {
  suggestions?: string[];
  className?: string;
  /** When false, starting a new conversation clears draft context chips. */
  inheritContext?: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [showInvest, setShowInvest] = useState(false);
  const [showAsks, setShowAsks] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const draftContextChips = useAppStore((s) => s.draftContextChips);
  const activeConversationId = useAppStore((s) => s.activeConversationId);
  const removeContextChip = useAppStore((s) => s.removeContextChip);
  const clearDraftContext = useAppStore((s) => s.clearDraftContext);
  const buildResearchContext = useAppStore((s) => s.buildResearchContext);
  const startConversation = useAppStore((s) => s.startConversation);
  const appendUserMessage = useAppStore((s) => s.appendUserMessage);
  const appendMessage = useAppStore((s) => s.appendMessage);
  const setAsking = useAppStore((s) => s.setAsking);
  const setPendingStages = useAppStore((s) => s.setPendingStages);
  const isAsking = useAppStore((s) => s.isAsking);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setShowInvest(false);
        setShowAsks(false);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const submit = useCallback(
    async (raw?: string) => {
      const text = (raw ?? value).trim();
      if (!text || isAsking) return;

      const researchContext = buildResearchContext();
      const contextSuffix = serializeContextForQuery(draftContextChips, researchContext);
      const full = text + contextSuffix;
      const intent = classifyIntent(text);
      const stages = getStagesForIntent(intent);

      let convId = activeConversationId;
      const chipsForSubmit = draftContextChips.length ? [...draftContextChips] : undefined;

      if (convId && inheritContext) {
        appendUserMessage(convId, full, chipsForSubmit);
      } else {
        convId = startConversation(titleFromQuery(text), full, { context: chipsForSubmit });
        if (!chipsForSubmit) clearDraftContext();
      }

      setValue("");
      setShowAsks(false);
      setShowInvest(false);
      setAsking(true);
      setPendingStages(stages);
      router.push("/conversations");

      try {
        const res = await fetch("/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: full, context: researchContext }),
        });
        if (!res.ok) throw new Error(`ask failed ${res.status}`);
        const data = (await res.json()) as {
          runId: string;
          result: AiResearchPayload["result"];
          stages: string[];
          compiledCriteria?: string[];
          providerMode?: string;
        };
        const payload: AiResearchPayload = {
          kind: "research",
          result: { ...data.result, runId: data.runId },
          stages: data.stages,
          utterance: text,
          compiledCriteria: data.compiledCriteria,
          providerMode: data.providerMode,
        };
        appendMessage(convId, {
          id: uid("msg"),
          role: "ai",
          payload,
          createdAt: new Date().toISOString(),
        });
      } catch {
        const payload = buildAiPayload(text, intent);
        appendMessage(convId, {
          id: uid("msg"),
          role: "ai",
          payload,
          createdAt: new Date().toISOString(),
        });
      } finally {
        setPendingStages(null);
        setAsking(false);
      }
    },
    [
      value,
      isAsking,
      draftContextChips,
      activeConversationId,
      inheritContext,
      buildResearchContext,
      startConversation,
      appendUserMessage,
      appendMessage,
      setAsking,
      setPendingStages,
      clearDraftContext,
      router,
    ],
  );

  return (
    <div className={`relative w-full max-w-3xl mx-auto ${className}`}>
      {suggestions && suggestions.length > 0 && (
        <div className="mb-2 flex flex-wrap justify-center gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => submit(s)}
              className="rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-xs font-medium text-on-surface-variant hover:border-primary/40 hover:text-primary"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {showInvest && <InvestmentsPicker onClose={() => setShowInvest(false)} />}
      {showAsks && (
        <MyAsksPicker
          onSelect={(t) => {
            setValue(t);
            setShowAsks(false);
            textareaRef.current?.focus();
          }}
          onClose={() => setShowAsks(false)}
        />
      )}

      <div className="rounded-2xl border border-on-surface/80 bg-surface-container-lowest px-3 py-2">
        {draftContextChips.length > 0 && (
          <div className="mb-1.5 flex flex-wrap gap-1 px-1">
            {draftContextChips.map((c) => (
              <span
                key={c.id}
                className="inline-flex items-center gap-1 rounded-full bg-primary-fixed px-2 py-0.5 text-[11px] font-semibold text-primary"
              >
                <span className="text-[9px] uppercase opacity-70">{chipKindLabel(c.kind)}</span>
                {c.label}
                <button
                  type="button"
                  aria-label={`移除 ${c.label}`}
                  onClick={() => removeContextChip(c.id)}
                  className="rounded-full p-0.5 hover:bg-primary/10"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <div className="flex gap-1 pb-1">
            <button
              type="button"
              title="投资上下文"
              aria-expanded={showInvest}
              onClick={() => {
                setShowInvest((v) => !v);
                setShowAsks(false);
              }}
              className={`rounded-lg p-1.5 ${
                showInvest || draftContextChips.length
                  ? "bg-primary-fixed text-primary"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <LineChart className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="我的提问"
              aria-expanded={showAsks}
              onClick={() => {
                setShowAsks((v) => !v);
                setShowInvest(false);
              }}
              className={`rounded-lg p-1.5 ${
                showAsks
                  ? "bg-primary-fixed text-primary"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <Sparkles className="h-4 w-4" />
            </button>
          </div>
          <textarea
            ref={textareaRef}
            name="query"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void submit();
              }
            }}
            rows={1}
            placeholder="有什么可以帮你？"
            className="max-h-28 min-h-[28px] flex-1 resize-none bg-transparent py-1.5 text-sm text-on-surface outline-none placeholder:text-outline"
          />
          <button
            type="submit"
            aria-label="发送"
            disabled={!value.trim() || isAsking}
            className="mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
