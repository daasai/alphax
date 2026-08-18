"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "next-auth/react";
import {
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  Sparkles,
  Bot,
} from "lucide-react";
import { formatCny, simulatedPortfolioValue } from "@/lib/simulatedValue";
import { EMPTY_HOLDINGS } from "@/lib/constants/empty";
import { useAppStore } from "@/lib/store";
import type { Workbench } from "@/lib/workbenches/controlPlane";

const NAV = [
  { href: "/agent", label: "Agent", icon: Bot },
  { href: "/search", label: "搜索", icon: Search },
];

export function Sidebar({
  userName,
  userImage,
  initialPortfolioValue,
  workbenches,
  inboxCount,
}: {
  userName: string;
  userImage?: string | null;
  initialPortfolioValue: number | null;
  workbenches: Workbench[];
  inboxCount: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [expanded, setExpanded] = useState(true);
  const setActiveConversation = useAppStore((s) => s.setActiveConversation);
  const storeUserName = useAppStore((s) => s.userName);
  const portfolio = useAppStore((s) => s.getActivePortfolio());
  const holdings = portfolio?.holdings ?? EMPTY_HOLDINGS;
  const liveValue = simulatedPortfolioValue(holdings);
  const portfolioValue = liveValue ?? initialPortfolioValue;

  const displayName = storeUserName || userName;
  const userInitials = displayName.slice(0, 2).toUpperCase();

  function startNewConversation() {
    setActiveConversation(null);
    router.push("/conversations");
  }

  return (
    <aside
      className={`hidden h-full shrink-0 flex-col border-r border-outline-variant/60 bg-surface-container-lowest py-3 md:flex ${
        expanded ? "w-56 px-2" : "w-14 items-center"
      }`}
    >
      <div className={`mb-3 flex items-center gap-2 ${expanded ? "px-1" : "flex-col"}`}>
        <Link
          href="/agent"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-on-primary"
          title="AlphaX"
        >
          <Sparkles className="h-4 w-4" />
        </Link>
        {expanded ? (
          <span className="min-w-0 flex-1 truncate font-display text-sm font-semibold text-on-surface">
            AlphaX
          </span>
        ) : null}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-label={expanded ? "收起侧栏" : "展开侧栏"}
          title={expanded ? "收起侧栏" : "展开侧栏"}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
        >
          {expanded ? (
            <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
      </div>

      <button
        type="button"
        onClick={startNewConversation}
        title="新建"
        className={`mb-3 flex shrink-0 items-center rounded-lg bg-primary text-on-primary transition-opacity hover:opacity-90 ${
          expanded ? "w-full gap-2 px-3 py-2 text-sm font-semibold" : "h-10 w-10 justify-center"
        }`}
      >
        <Plus className="h-4 w-4 shrink-0" strokeWidth={2} />
        {expanded ? <span>新建</span> : null}
      </button>

      <nav className={`flex shrink-0 flex-col gap-1 ${expanded ? "" : "items-center"}`}>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              title={label}
              className={`flex items-center rounded-lg transition-colors ${
                expanded ? "h-9 gap-2.5 px-2.5 text-sm" : "h-10 w-10 justify-center"
              } ${
                active
                  ? "bg-primary-fixed font-semibold text-primary"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
              {expanded ? <span className="truncate">{label}</span> : null}
            </Link>
          );
        })}
      </nav>

      {expanded && inboxCount > 0 ? <Link href="/inbox" className="mt-4 flex items-center justify-between rounded-lg px-2.5 py-2 text-sm text-on-surface-variant hover:bg-surface-container-low"><span>Inbox</span><span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[11px] text-amber-800">{inboxCount}</span></Link> : null}
      {expanded && workbenches.length > 0 ? <div className="mt-4"><div className="px-2.5 text-[11px] font-semibold text-on-surface-variant">我的工作台</div>{workbenches.map((workbench) => <Link key={workbench.id} href={`/workbenches/${workbench.id}`} className="mt-1 block truncate rounded-lg px-2.5 py-2 text-sm text-on-surface-variant hover:bg-surface-container-low">{workbench.name}</Link>)}</div> : null}

      <div
        className={`mt-auto flex shrink-0 pt-3 ${
          expanded ? "items-center gap-2 border-t border-outline-variant/60 px-1" : "flex-col items-center gap-2"
        }`}
      >
        {userImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={userImage}
            alt={displayName}
            className="h-8 w-8 shrink-0 rounded-full object-cover"
            title={displayName}
          />
        ) : (
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-xs font-semibold text-on-primary-container"
            title={displayName}
          >
            {userInitials}
          </div>
        )}
        {expanded ? (
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-xs font-semibold text-on-surface">{displayName}</div>
            <div className="truncate text-[10px] tabular-nums text-on-surface-variant">
              {portfolioValue === null ? "—" : formatCny(portfolioValue)}
              {portfolioValue !== null && <span className="text-outline"> · 估算</span>}
            </div>
          </div>
        ) : (
          <div className="cursor-default select-none px-1 text-center text-[9px] leading-tight tabular-nums text-on-surface-variant opacity-80">
            {portfolioValue === null ? "—" : formatCny(portfolioValue)}
          </div>
        )}
        {expanded ? (
          <Link
            href="/settings"
            title="设置"
            aria-label="设置"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
          >
            <Settings className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </Link>
        ) : (
          <Link
            href="/settings"
            title="设置"
            aria-label="设置"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
          >
            <Settings className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </Link>
        )}
        <button
          type="button"
          title="退出登录"
          aria-label="退出登录"
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
        >
          <LogOut className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </button>
      </div>
    </aside>
  );
}
