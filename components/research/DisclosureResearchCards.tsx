"use client";

import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import type { DisclosureFeedCard } from "@/lib/research/disclosureFeed";
import { useAskFollowUp } from "@/lib/useAskFollowUp";

function DisclosureCard({
  card,
  onOpen,
}: {
  card: DisclosureFeedCard;
  onOpen: (c: DisclosureFeedCard) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(card)}
      className="w-72 shrink-0 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 text-left hover:border-primary/40"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-on-surface-variant">
          {card.securityName} · {card.categoryLabel}
        </span>
        {card.locked ? <Lock className="h-3.5 w-3.5 text-outline" aria-hidden /> : null}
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
  const router = useRouter();
  const [cards, setCards] = useState<DisclosureFeedCard[]>([]);
  const { submit, isAsking } = useAskFollowUp();

  useEffect(() => {
    void fetch("/api/research/disclosures")
      .then((r) => (r.ok ? r.json() : { cards: [] }))
      .then((data: { cards?: DisclosureFeedCard[] }) => setCards(data.cards ?? []))
      .catch(() => setCards([]));
  }, []);

  const open = async (card: DisclosureFeedCard) => {
    if (card.locked) {
      router.push("/upgrade?source=disclosure-card");
      return;
    }
    if (isAsking) return;
    await submit(
      card.suggestedQuestion,
      undefined,
      `[document: ${card.title} ${card.tsCode} ${card.date}]`,
    );
  };

  if (cards.length === 0) {
    return (
      <p className="text-xs text-on-surface-variant">
        录入组合或自选后，这里会展示相关公司的近期披露。
      </p>
    );
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
      {cards.map((c) => (
        <DisclosureCard key={c.id} card={c} onOpen={open} />
      ))}
    </div>
  );
}
