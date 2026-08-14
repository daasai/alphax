"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { ImportWizard } from "@/components/import/ImportWizard";
import { MarketStatus } from "@/components/trade/MarketStatus";
import { SecurityPickerPanel } from "@/components/trade/SecurityPickerPanel";
import { TradeGateCard, type TradeGateCopy } from "@/components/trade/TradeGateCard";
import { DisclaimerBlock } from "@/components/common/Disclaimer";
import { useAskSubmit } from "@/lib/useAskSubmit";

type TabId = "tradelist" | "pending" | "history" | "cash";

const TABS: { id: TabId; label: string }[] = [
  { id: "tradelist", label: "交易清单" },
  { id: "pending", label: "待成交" },
  { id: "history", label: "交易流水" },
  { id: "cash", label: "资金与划转" },
];

/**
 * 四个 tab 共用门禁态（对齐转录：无可交易账户时全部内容被门禁卡替换），
 * 但本产品的门禁是终态——文案不得暗示「连接账户后即可下单」。
 */
const GATE_COPY: Record<TabId, TradeGateCopy> = {
  tradelist: {
    title: "本产品不提供交易执行",
    desc: "AlphaX 是 A 股研究助手，不接入券商交易通道，因此没有交易清单。",
    detail:
      "这不是「暂未开放」：即使你已有券商账户，这里也不会出现下单入口。你可以导入研究组合，用对话研究调仓带来的暴露变化。",
  },
  pending: {
    title: "不会有待成交委托",
    desc: "本产品不生成、不路由、不撤改任何委托，待成交列表在任何账户状态下都是空的。",
    detail:
      "如果你想跟踪某个价格或公告条件，请用提醒与监控条件，而不是委托单——提醒只推送信息，不触发交易。",
  },
  history: {
    title: "这里不会有成交记录",
    desc: "成交与对账数据只存在于你的券商 App，本产品不读取、不同步、不代填。",
    detail:
      "研究组合里的成本与权重由你手工录入，仅用于分析口径，与真实成交无关，也不应作为对账依据。",
  },
  cash: {
    title: "不涉及资金账户",
    desc: "本产品不支持入金、出金、转账与资金查询，也不持有任何客户资产。",
    detail:
      "现金比例可以作为研究假设录入研究组合（例如保留 10% 现金），但那只是分析变量，不是真实余额。",
  },
};

export default function TradePage() {
  const [tab, setTab] = useState<TabId>("tradelist");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const { submit, isAsking } = useAskSubmit();

  const askAboutRebalance = () => {
    void submit("如果我调整当前研究组合的权重，行业暴露与集中度会怎么变化？");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-6 pb-36 lg:px-10">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold">交易</h1>
              <div className="mt-1">
                <MarketStatus />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary"
            >
              <Plus className="h-4 w-4" aria-hidden />
              新建
            </button>
          </div>

          <div
            role="tablist"
            aria-label="交易模块"
            className="mt-5 flex gap-4 overflow-x-auto border-b border-outline-variant/60"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`shrink-0 pb-2 text-sm font-semibold ${
                  tab === t.id
                    ? "border-b-2 border-primary text-primary"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-6">
            <TradeGateCard
              copy={GATE_COPY[tab]}
              onImport={() => setImportOpen(true)}
              onResearch={askAboutRebalance}
              researchBusy={isAsking}
            />
          </div>

          <div className="mt-6 rounded-xl border border-dashed border-outline-variant bg-surface-container-low px-4 py-4 text-sm text-on-surface-variant">
            若你输入交易意图（如「值得买吗」「帮我下单」），系统会把它改写成估值对比、流动性、公告披露或
            回撤情景等中性研究任务——不会给出交易指令。
          </div>

          <DisclaimerBlock
            kinds={["positionEstimate", "regulatory"]}
            asOf="2026-08-08"
            providers={["手工录入研究组合", "Wind 资讯"]}
          />
        </div>
      </div>

      <SecurityPickerPanel
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onImport={() => setImportOpen(true)}
      />
      <ImportWizard open={importOpen} onClose={() => setImportOpen(false)} source="交易页" />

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
