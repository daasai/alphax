"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type NewsItem = {
  id: string;
  title: string;
  source: string;
  time: string;
  sentiment: string;
};

export function NewsCard() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadNews = useCallback(() => {
    setLoading(true);
    setError(false);
    void fetch("/api/market/news")
      .then((r) => {
        if (!r.ok) throw new Error("fetch failed");
        return r.json();
      })
      .then((data: { items: NewsItem[] }) => {
        setItems(data.items ?? []);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  const formatDate = (d: string) => {
    if (!d || d.length !== 8) return d;
    return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
  };

  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
      <div className="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
        披露与动态
      </div>
      {loading ? (
        <ul className="mt-3 space-y-3">
          {[0, 1, 2].map((i) => (
            <li key={i} className="space-y-2">
              <div className="h-4 w-3/4 animate-pulse rounded bg-surface-container-low" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-surface-container-low" />
            </li>
          ))}
        </ul>
      ) : error ? (
        <button
          type="button"
          onClick={loadNews}
          className="mt-3 text-xs text-on-surface-variant hover:text-primary"
        >
          数据暂时不可用 · 重试
        </button>
      ) : items.length === 0 ? (
        <p className="mt-3 text-xs text-on-surface-variant">暂无近期披露</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {items.map((item) => {
            const official = item.sentiment === "官方";
            return (
              <li key={item.id}>
                <h3 className="text-sm font-semibold leading-snug text-on-surface">{item.title}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                  <span>{item.source}</span>
                  <span>·</span>
                  <span>{formatDate(item.time)}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      official
                        ? "bg-primary-fixed text-primary"
                        : "bg-surface-container-high text-on-surface-variant"
                    }`}
                  >
                    {official ? "官方披露" : "二次解读"}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Link href="/notifications" className="mt-3 inline-block text-xs font-semibold text-primary">
        查看全部事实变化 →
      </Link>
    </div>
  );
}
