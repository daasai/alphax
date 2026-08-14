"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useSyncExternalStore } from "react";
import {
  Bell,
  ChevronsLeft,
  ChevronsRight,
  Compass,
  Home,
  LogOut,
  PieChart,
  Settings,
  Sparkles,
} from "lucide-react";
import { USER_NAME } from "@/lib/mockData";
import { useAppStore } from "@/lib/store";

const NAV: {
  href: string;
  label: string;
  icon: typeof Home;
  hint: string;
  badge?: boolean;
}[] = [
  { href: "/home", label: "首页", icon: Home, hint: "判断雷达" },
  { href: "/alerts", label: "提醒", icon: Bell, hint: "变化复核", badge: true },
  { href: "/investments", label: "我的投资", icon: PieChart, hint: "组合与研究" },
  { href: "/explore", label: "探索", icon: Compass, hint: "发现线索" },
];

const PIN_KEY = "alpha-sidebar-expanded";
const pinListeners = new Set<() => void>();

function subscribePin(onStoreChange: () => void) {
  pinListeners.add(onStoreChange);
  return () => {
    pinListeners.delete(onStoreChange);
  };
}

function getPinnedSnapshot() {
  try {
    return localStorage.getItem(PIN_KEY) === "1";
  } catch {
    return false;
  }
}

function getPinnedServerSnapshot() {
  return false;
}

function setExpandedStorage(next: boolean) {
  try {
    localStorage.setItem(PIN_KEY, next ? "1" : "0");
  } catch {
    /* ignore */
  }
  pinListeners.forEach((l) => l());
}

function NavIconButton({
  href,
  label,
  hint,
  icon: Icon,
  active,
  expanded,
  badgeCount,
}: {
  href: string;
  label: string;
  hint: string;
  icon: typeof Home;
  active: boolean;
  expanded: boolean;
  badgeCount?: number;
}) {
  return (
    <Link
      href={href}
      title={expanded ? undefined : `${label} · ${hint}`}
      className={`relative flex shrink-0 items-center rounded-lg transition-colors ${
        expanded ? "h-10 w-full gap-3 px-2.5" : "h-10 w-10 justify-center"
      } ${
        active
          ? "bg-primary-fixed text-primary"
          : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
      }`}
    >
      <span className="relative flex h-[18px] w-[18px] shrink-0 items-center justify-center">
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
        {!!badgeCount && badgeCount > 0 && !expanded && (
          <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-j-warn px-1 text-[9px] font-bold leading-none text-white">
            {badgeCount > 9 ? "9+" : badgeCount}
          </span>
        )}
      </span>
      {expanded && (
        <>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">{label}</span>
          {!!badgeCount && badgeCount > 0 && (
            <span className="rounded-full bg-j-warn-bg px-1.5 py-0.5 text-[10px] font-bold text-j-warn">
              {badgeCount}
            </span>
          )}
        </>
      )}
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const pendingCount = useAppStore((s) => s.reviews.filter((r) => !r.processed).length);
  const expanded = useSyncExternalStore(subscribePin, getPinnedSnapshot, getPinnedServerSnapshot);

  const toggle = useCallback(() => {
    setExpandedStorage(!getPinnedSnapshot());
  }, []);

  return (
    <aside
      className={`relative z-30 flex h-full shrink-0 flex-col border-r border-outline-variant/60 bg-surface-container-lowest py-3 transition-[width] duration-200 ease-out ${
        expanded ? "w-52 px-2.5" : "w-14 items-center px-0"
      }`}
    >
      {/* Brand + toggle */}
      <div
        className={`mb-3 flex shrink-0 items-center ${
          expanded ? "h-10 justify-between gap-1 px-0.5" : "w-10 flex-col gap-1"
        }`}
      >
        <Link
          href="/home"
          className={`flex items-center ${expanded ? "min-w-0 flex-1 gap-2.5 px-1" : "h-9 w-9 justify-center"}`}
          title="Alpha"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-on-primary">
            <Sparkles className="h-4 w-4" />
          </span>
          {expanded && (
            <span className="truncate font-display text-lg tracking-wide text-on-surface">Alpha</span>
          )}
        </Link>
        <button
          type="button"
          onClick={toggle}
          title={expanded ? "收起侧栏" : "展开侧栏"}
          className={`flex shrink-0 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface ${
            expanded ? "h-8 w-8" : "h-8 w-8"
          }`}
        >
          {expanded ? (
            <ChevronsLeft className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <ChevronsRight className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
      </div>

      <nav className={`flex flex-1 flex-col gap-1 ${expanded ? "" : "items-center"}`}>
        {NAV.map(({ href, label, icon, hint, badge }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <NavIconButton
              key={href}
              href={href}
              label={label}
              hint={hint}
              icon={icon}
              active={active}
              expanded={expanded}
              badgeCount={badge ? pendingCount : undefined}
            />
          );
        })}
      </nav>

      <div
        className={`mt-auto flex flex-col gap-1 border-t border-outline-variant/50 pt-3 ${
          expanded ? "" : "items-center"
        }`}
      >
        <button
          type="button"
          title="设置"
          className={`flex items-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface ${
            expanded ? "h-10 w-full gap-3 px-2.5" : "h-10 w-10 justify-center"
          }`}
        >
          <Settings className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
          {expanded && <span className="text-sm font-semibold">设置</span>}
        </button>
        <button
          type="button"
          title="退出"
          className={`flex items-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface ${
            expanded ? "h-10 w-full gap-3 px-2.5" : "h-10 w-10 justify-center"
          }`}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
          {expanded && <span className="text-sm font-semibold">退出</span>}
        </button>

        <div
          className={`mt-1 flex items-center ${expanded ? "gap-2.5 px-2 py-1.5" : "h-10 w-10 justify-center"}`}
          title={USER_NAME}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-xs font-semibold tracking-normal text-on-primary-container">
            {USER_NAME.slice(0, 1).toUpperCase()}
          </div>
          {expanded && (
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold tracking-normal">{USER_NAME}</div>
              <div className="truncate text-[11px] text-outline">研究型投资者</div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
