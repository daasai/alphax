"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  LayoutGrid,
  LineChart,
  MessageSquare,
  Search,
} from "lucide-react";

const MOBILE_NAV = [
  { href: "/conversations", label: "对话", icon: MessageSquare },
  { href: "/dashboard", label: "仪表盘", icon: LayoutGrid },
  { href: "/search", label: "搜索", icon: Search },
  { href: "/investments", label: "投资", icon: LineChart },
  { href: "/research", label: "研究", icon: FileText },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 flex border-t border-outline-variant/60 bg-surface-container-lowest md:hidden"
      aria-label="主导航"
    >
      {MOBILE_NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={`flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] font-medium transition-colors ${
              active ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            <Icon className="h-5 w-5" strokeWidth={active ? 2 : 1.75} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
