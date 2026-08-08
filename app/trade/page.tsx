"use client";

import Link from "next/link";
import { ArrowLeftRight, LineChart, Search, ShieldAlert } from "lucide-react";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";

const UNAVAILABLE = [
  { title: "券商连接", desc: "无法绑定或同步真实交易账户" },
  { title: "订单录入", desc: "不支持买入、卖出、改单或撤单" },
  { title: "资金划转", desc: "不支持入金、出金或现金转账" },
  { title: "执行路由", desc: "不提供下单预览后的提交或成交确认" },
];

const ALTERNATIVES = [
  {
    href: "/investments",
    label: "投资",
    desc: "查看模拟研究持仓与权重（非券商账户）",
    icon: LineChart,
  },
  {
    href: "/search",
    label: "搜索",
    desc: "A 股筛选、引导澄清与指标发现",
    icon: Search,
  },
  {
    href: "/research",
    label: "研究",
    desc: "公告披露、估值指标与组合回放",
    icon: ArrowLeftRight,
  },
];

export default function TradePage() {
  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-6 pb-36 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-error-container text-on-error-container">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold">交易 · 能力边界</h1>
              <p className="mt-1 text-sm text-on-surface-variant">
                Founder Alpha 是研究助手，不提供交易执行。以下能力在本产品中不可用。
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            {UNAVAILABLE.map((u) => (
              <div
                key={u.title}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3"
              >
                <div className="text-sm font-semibold">{u.title}</div>
                <div className="mt-0.5 text-xs text-on-surface-variant">{u.desc}</div>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <div className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">
              研究替代路径
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {ALTERNATIVES.map(({ href, label, desc, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 hover:border-primary/40"
                >
                  <Icon className="h-4 w-4 text-primary" />
                  <div className="mt-2 text-sm font-semibold">{label}</div>
                  <div className="mt-1 text-xs text-on-surface-variant">{desc}</div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-dashed border-outline-variant bg-surface-container-low px-4 py-4 text-sm text-on-surface-variant">
            若你输入交易意图（如「值得买吗」「帮我下单」），系统会将其转化为估值对比、流动性、公告披露或
            downside 情景等中性研究任务——不会给出买卖建议。
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface via-surface/95 to-transparent px-4 pb-5 pt-10">
        <div className="pointer-events-auto">
          <GlobalAskBar
            suggestions={[
              "新易盛最近公告与业绩预告",
              "通信设备里市盈率低于40的股票",
              "我的组合当前权重历史回放",
            ]}
          />
        </div>
      </div>
    </div>
  );
}
