"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  Bell,
  FileText,
  LayoutGrid,
  LineChart,
  MessageSquare,
  Search,
} from "lucide-react";

/**
 * 转录 01 §3.4 的 6 项主导航（Home / Notifications / Investments / Research / Search / Trade）
 * 保持原顺序，前置「对话」。转录没有移动端底栏——侧栏在此断点隐藏，
 * 所以底栏必须自己承担对话入口，否则手机上只能靠提问后自动跳转才到得了。
 */
const MOBILE_NAV = [
  { href: "/conversations", label: "对话", icon: MessageSquare },
  { href: "/dashboard", label: "仪表盘", icon: LayoutGrid },
  { href: "/notifications", label: "通知", icon: Bell },
  { href: "/investments", label: "投资", icon: LineChart },
  { href: "/research", label: "研究", icon: FileText },
  { href: "/search", label: "搜索", icon: Search },
  { href: "/trade", label: "交易", icon: ArrowLeftRight },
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
