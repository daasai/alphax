"use client";

import { useEffect, useState } from "react";
import { useAskSubmit } from "@/lib/useAskSubmit";

interface FeedCard {
  id: string;
  title: string;
  provider: string;
  summary: string;
  date: string;
}

/**
 * 最新研究横滑卡 —— 来自用户组合/自选标的的近期官方披露。
 */
export function LatestResearch() {
  const { submit, isAsking } = useAskSubmit();
  const [cards, setCards] = useState<FeedCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    void fetch("/api/research/feed")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("feed failed"))))
      .then((data: { cards: FeedCard[] }) => {
        if (!cancelled) setCards(data.cards ?? []);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const open = (card: FeedCard) => {
    if (isAsking) return;
    void submit(`${card.title}（来源：${card.provider}，${card.date}）讲了什么，关键数据口径是什么？`);
  };

  return (
    <section>
      <div className="mb-2 flex items-center gap-2">
        <h2 className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">
          最新研究
        </h2>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-on-surface-variant">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary" />
          本周已更新
        </span>
      </div>

      {loading ? (
        <div className="custom-scrollbar flex gap-3 overflow-x-auto pb-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-72 shrink-0 animate-pulse rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
            >
              <div className="h-3 w-2/3 rounded bg-surface-container-low" />
              <div className="mt-3 h-4 w-full rounded bg-surface-container-low" />
              <div className="mt-2 h-3 w-1/2 rounded bg-surface-container-low" />
            </div>
          ))}
        </div>
      ) : error ? (
        <p className="text-xs text-on-surface-variant">加载研究内容失败</p>
      ) : (
        <div className="custom-scrollbar flex gap-3 overflow-x-auto pb-2">
          {cards.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => open(c)}
              className="w-72 shrink-0 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 text-left hover:border-primary/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[11px] font-semibold text-on-surface-variant">
                  {c.provider}
                </span>
              </div>
              <h3 className="mt-2 text-sm font-semibold leading-snug">{c.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-xs text-on-surface-variant">{c.summary}</p>
              <div className="mt-3 flex items-center justify-between text-[11px] text-outline">
                <span>{c.date}</span>
                <span>可直接研究</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
