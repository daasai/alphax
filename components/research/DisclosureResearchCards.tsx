"use client";

import { Lock } from "lucide-react";
import { useAskSubmit } from "@/lib/useAskSubmit";
import { useAppStore } from "@/lib/store";
import { getDisclosureFeedCards, type DisclosureFeedCard } from "@/lib/research/disclosureFeed";

function DisclosureCard({ card, onOpen }: { card: DisclosureFeedCard; onOpen: (c: DisclosureFeedCard) => void }) {
  return (
    <button
      type="button"
      disabled={card.locked}
      onClick={() => onOpen(card)}
      className="w-72 shrink-0 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 text-left hover:border-primary/40 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-on-surface-variant">
          {card.securityName} · {card.categoryLabel}
        </span>
        {card.locked ? (
          <Lock className="h-3.5 w-3.5 text-outline" aria-hidden />
        ) : null}
      </div>
      <h3 className="mt-2 text-sm font-semibold leading-snug">{card.title}</h3>
      <p className="mt-2 text-[11px] text-on-surface-variant">
        可问：{card.suggestedQuestion}
      </p>
      {card.locked && card.lockReason ? (
        <p className="mt-2 text-[11px] text-outline">{card.lockReason}</p>
      ) : null}
      <div className="mt-3 text-[11px] text-outline">{card.date}</div>
    </button>
  );
}

export function DisclosureResearchCards() {
  const cards = getDisclosureFeedCards();
  const addContextChip = useAppStore((s) => s.addContextChip);
  const { submit, isAsking } = useAskSubmit();

  const open = async (card: DisclosureFeedCard) => {
    if (card.locked || isAsking) return;
    addContextChip({
      id: `ctx-${card.id}`,
      kind: "holding",
      label: card.securityName,
      tsCode: card.tsCode,
    });
    await submit(`${card.securityName}最近公告有哪些？`);
  };

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
      {cards.map((c) => (
        <DisclosureCard key={c.id} card={c} onOpen={open} />
      ))}
    </div>
  );
}
