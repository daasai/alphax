"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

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

  useEffect(() => {
    void fetch("/api/market/news")
      .then((r) => r.json())
      .then((data: { items: NewsItem[] }) => {
        setItems(data.items ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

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
        <p className="mt-3 text-xs text-on-surface-variant">加载中…</p>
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
