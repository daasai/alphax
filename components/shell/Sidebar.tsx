"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  Bell,
  FolderOpen,
  LayoutGrid,
  LineChart,
  LogOut,
  MessageSquare,
  Search,
  Sparkles,
  FileText,
} from "lucide-react";

const NAV = [
  { href: "/conversations", label: "对话", icon: MessageSquare },
  { href: "/dashboard", label: "仪表盘", icon: LayoutGrid },
  { href: "/notifications", label: "通知", icon: Bell },
  { href: "/investments", label: "投资", icon: LineChart },
  { href: "/research", label: "研究", icon: FileText },
  { href: "/search", label: "搜索", icon: Search },
  { href: "/trade", label: "交易", icon: ArrowLeftRight },
  { href: "/history", label: "历史", icon: FolderOpen },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden h-full w-14 shrink-0 flex-col items-center border-r border-outline-variant/60 bg-surface-container-lowest py-3 md:flex">
      <Link
        href="/dashboard"
        className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-on-primary"
        title="Alpha"
      >
        <Sparkles className="h-4 w-4" />
      </Link>

      <nav className="flex flex-1 flex-col items-center gap-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              title={label}
              className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
                active
                  ? "bg-primary-fixed text-primary"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-2">
        <button
          type="button"
          title="退出"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
        >
          <LogOut className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </button>
        <div
          className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-container text-xs font-semibold text-on-primary-container"
          title="个人资料"
        >
          XM
        </div>
        <div
          title="仅供研究参考，数据可能延迟或不完整，不构成投资建议"
          className="cursor-default select-none px-1 text-center text-[9px] leading-tight text-outline opacity-70"
          style={{ writingMode: "horizontal-tb" }}
        >
          研究参考
          <br />
          非投资建议
        </div>
      </div>
    </aside>
  );
}
