"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/investments", label: "总览", exact: true },
  { href: "/investments/portfolio", label: "我的组合" },
  { href: "/investments/watchlist", label: "我的关注" },
  { href: "/investments/research", label: "我的研究" },
  { href: "/investments/methods", label: "我的方法" },
  { href: "/investments/records", label: "我的记录" },
];

export function InvestmentsNav() {
  const pathname = usePathname();
  return (
    <div className="mb-5 flex flex-wrap gap-1 border-b border-outline-variant/60 pb-2">
      {TABS.map((t) => {
        const active = t.exact ? pathname === t.href : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              active ? "bg-primary text-on-primary" : "text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
