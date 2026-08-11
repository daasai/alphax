"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Check, ChevronDown, Sparkles } from "lucide-react";
import { GlobalAskBar } from "@/components/shell/GlobalAskBar";
import { DisclaimerBlock } from "@/components/common/Disclaimer";
import { useAskSubmit } from "@/lib/useAskSubmit";

const PRICE_YEARLY = 698;
const PRICE_MONTHLY = 68;
const PRICE_ADDON = 68;
const YEARLY_SAVING = PRICE_MONTHLY * 12 - PRICE_YEARLY;

const TRUST = ["随时取消", "种子期申请内测", "与已录入的研究组合联动"];

const STEPS = [
  { id: "preview", label: "预览一条 Premium 回答" },
  { id: "plans", label: "对比分档权益" },
  { id: "faq", label: "查看常见问题" },
];

interface ExampleCard {
  id: string;
  category: string;
  question: string;
  desc: string;
  answer: string[];
}

const EXAMPLES: ExampleCard[] = [
  {
    id: "news",
    category: "组合新闻",
    question: "这条新闻对我的组合意味着什么？",
    desc: "把公告与新闻标题连回你录入的持仓",
    answer: [
      "新易盛发布半年度业绩预告（巨潮资讯，官方披露）：预告区间与去年同期的口径差异已标注。",
      "你的研究组合中该标的权重 40%，同产业链的中际旭创权重 35%，合计 75% 落在光模块环节。",
      "可核查的下一步：对比两家的存货与合同负债变动，看预告是否已在中报数据中兑现。",
    ],
  },
  {
    id: "stress",
    category: "压力测试",
    question: "如果科技板块回撤 20% 会怎样？",
    desc: "测算板块冲击沿着权重传导的路径",
    answer: [
      "按当前权重线性传导，组合层面回撤约 15%，其中 12 个百分点来自光模块两只标的。",
      "历史区间参照：2024 年 4 月与 2025 年 8 月两次同类回撤中，该组合的最大回撤分别为 18.2% 与 13.7%。",
      "敏感度提示：把单一标的权重降到 25% 以下，测算回撤收敛约 3 个百分点。",
    ],
  },
  {
    id: "scenario",
    category: "情景分析",
    question: "如果 LPR 下调 25bp，我会受什么影响？",
    desc: "在波动发生前先做情景推演",
    answer: [
      "组合中银行与保险合计权重 30%，历史上 LPR 下调窗口内该组权重贡献的相对收益中位数为 -1.2%。",
      "对成长板块的影响以估值分母为主，需与业绩兑现分开看，本测算未包含盈利预期变化。",
      "情景为历史统计外推，不是预测，实际结果可能出现重大差异。",
    ],
  },
  {
    id: "single",
    category: "个股研究",
    question: "研究新易盛该看哪些指标？",
    desc: "给出中性的研究清单，而不是结论",
    answer: [
      "供给侧：产能与在建工程、800G 出货结构、上游光芯片供应集中度。",
      "需求侧：北美云厂商资本开支指引、订单能见度与合同负债。",
      "估值口径：市盈率与市销率的历史分位、与中际旭创的横向对比。",
      "以上是研究清单，不含任何交易指令。",
    ],
  },
  {
    id: "provider",
    category: "授权研究",
    question: "券商研究怎么看光模块？",
    desc: "已授权研究机构对你持仓行业的观点",
    answer: [
      "招商证券研究《光模块供应链全景》：围绕 800G 升级周期梳理竞争格局（Premium 解锁全文）。",
      "国泰君安研究《A 股高股息策略适用性分析》：给出与成长板块的配置对照（Premium 解锁全文）。",
      "第三方研究观点为机构结论，非本产品研究结论，我们只做来源标注与差异对照。",
    ],
  },
];

interface Plan {
  id: string;
  name: string;
  price: string;
  note: string;
  highlight?: boolean;
  benefits: string[];
}

const PLANS: Plan[] = [
  {
    id: "free",
    name: "免费",
    price: "¥0",
    note: "当前套餐",
    benefits: [
      "每日 20 次研究提问",
      "官方披露卡与公告解读",
      "研究组合上限 3 个（手工 / CSV 导入）",
      "已保存筛选上限 5 条",
      "研究提供方：Wind 资讯、中信证券研究",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: `¥${PRICE_YEARLY}/年`,
    note: `相当于每月约 ¥${Math.round(PRICE_YEARLY / 12)}，比按月订阅省 ¥${YEARLY_SAVING}；也可按月 ¥${PRICE_MONTHLY}/月`,
    highlight: true,
    benefits: [
      "解锁国泰君安研究、招商证券研究全文",
      "情景分析与回撤压力测试",
      "组合穿透、归因与相对沪深300回放",
      "监控条件与主动提示不限条数",
      "研究组合与已保存筛选不限",
    ],
  },
  {
    id: "addon",
    name: "机构深度附加包",
    price: `+¥${PRICE_ADDON}/月`,
    note: "即将上线，需先订阅 Premium",
    benefits: [
      "行业专家纪要与调研纪要",
      "产业链上下游数据包",
      "披露文件全文检索与对比",
    ],
  },
];

const FAQS = [
  {
    q: "Premium 会给出买卖指令吗？",
    a: "不会。无论哪个档位，本产品都只输出可核查的研究材料：数据口径、历史区间、来源标注与差异对照。产品不接入交易执行通道，也不提供个性化投资建议。",
  },
  {
    q: "授权研究的正文来自哪里？",
    a: "来自与本产品签约的第三方研究机构，正文版权归原机构所有。我们只做转载与来源标注，不修改结论，也不以其结论作为本产品的研究结论。",
  },
  {
    q: "我的研究组合数据保存在哪里？",
    a: "研究组合保存在你本机浏览器，不上传服务器，不与券商账户连接。升级 Premium 不会改变这一点。",
  },
  {
    q: "可以随时取消吗？",
    a: "可以。取消后当期已付费周期内仍可使用 Premium 能力，到期后自动回到免费档，已录入的研究组合不会被删除。",
  },
  {
    q: "附加包和 Premium 是什么关系？",
    a: `附加包是在 Premium 之上的独立订阅（+¥${PRICE_ADDON}/月），单独购买不生效；Premium 到期时附加包同时失效。`,
  },
];

/** 升级入口带 `?source=`，服务端渲染时读不到，用外部源快照避免水合不一致 */
const NO_SUBSCRIBE = () => () => {};
const readSource = () => new URLSearchParams(window.location.search).get("source");
const noSource = () => null;

export default function UpgradePage() {
  const source = useSyncExternalStore(NO_SUBSCRIBE, readSource, noSource);
  const [active, setActive] = useState<ExampleCard | null>(null);
  const [openFaq, setOpenFaq] = useState<string | null>(FAQS[0].q);
  const [showAllFaq, setShowAllFaq] = useState(false);
  const [checkoutNote, setCheckoutNote] = useState(false);
  const { submit, isAsking } = useAskSubmit();

  const faqList = showAllFaq ? FAQS : FAQS.slice(0, 3);

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar flex-1 overflow-y-auto px-6 py-6 pb-36 lg:px-10">
        <div className="mx-auto max-w-4xl">
          <section className="rounded-2xl border border-outline-variant bg-tertiary-container px-6 py-7 text-on-tertiary-container">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-on-tertiary-container px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-tertiary">
                <Sparkles className="h-3 w-3" aria-hidden />
                Premium
              </span>
              <span className="text-sm font-semibold">
                ¥{PRICE_YEARLY}/年 · 比按月省 ¥{YEARLY_SAVING}
              </span>
              <span className="text-xs opacity-90">或 ¥{PRICE_MONTHLY}/月</span>
            </div>

            <h1 className="font-display mt-3 max-w-2xl text-2xl font-bold leading-snug">
              把研究深度接到你自己的组合上。
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed opacity-90">
              Premium 不只是更细的回答——情景测试、授权研究与主动提示会围绕你已录入的研究组合协同工作，
              每一条结论都带口径与来源。
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs opacity-90">
              {TRUST.map((t) => (
                <span key={t} className="inline-flex items-center gap-1">
                  <Check className="h-3 w-3" aria-hidden />
                  {t}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setCheckoutNote(true)}
              className="mt-5 rounded-lg bg-on-tertiary-container px-4 py-2.5 text-sm font-bold text-tertiary"
            >
              申请内测权限
            </button>
            {checkoutNote && (
              <p className="mt-2 text-xs opacity-90">
                种子期内测名额有限。请通过团队渠道提交申请，我们会在开通后邮件通知你。
              </p>
            )}
            {source && (
              <p className="mt-2 text-[11px] opacity-75">来源入口：{source}</p>
            )}
          </section>

          <ol className="mt-5 grid gap-2 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="flex items-center gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-xs font-medium hover:border-primary/40"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-on-primary">
                    {i + 1}
                  </span>
                  {s.label}
                </a>
              </li>
            ))}
          </ol>

          <section id="preview" className="mt-8 scroll-mt-6">
            <h2 className="font-display text-lg font-bold">看看 Premium 的实际效果</h2>
            <p className="mt-1 text-sm text-on-surface-variant">
              挑一个示例——我们会展示一条真实的 Premium 风格回答，包括把公告标题转成对你持仓的影响。
            </p>

            <div className="mt-4 grid gap-3 lg:grid-cols-[1.05fr_1fr]">
              <div className="space-y-2">
                {EXAMPLES.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => setActive(e)}
                    aria-pressed={active?.id === e.id}
                    className={`w-full rounded-xl border px-4 py-3 text-left ${
                      active?.id === e.id
                        ? "border-primary bg-primary-fixed"
                        : "border-outline-variant bg-surface-container-lowest hover:border-primary/40"
                    }`}
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wide text-tertiary">
                      {e.category}
                    </div>
                    <div className="mt-1 text-sm font-semibold">{e.question}</div>
                    <div className="mt-0.5 text-xs text-on-surface-variant">{e.desc}</div>
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
                    Premium 预览
                  </span>
                  <span className="rounded-full bg-secondary-container px-2 py-0.5 text-[11px] font-semibold text-on-secondary-container">
                    示例回答
                  </span>
                </div>

                {active ? (
                  <div className="mt-3 space-y-3">
                    <div className="ml-auto w-fit max-w-[85%] rounded-xl bg-surface-container px-3 py-2 text-sm">
                      {active.question}
                    </div>
                    <div className="rounded-xl border border-outline-variant px-3 py-2.5">
                      <ul className="space-y-1.5 text-sm leading-relaxed">
                        {active.answer.map((line) => (
                          <li key={line} className="flex gap-2">
                            <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-outline" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      disabled={isAsking}
                      onClick={() => void submit(active.question)}
                      className="w-full rounded-lg border border-outline-variant px-3 py-2 text-xs font-semibold hover:border-primary/40 hover:text-primary disabled:opacity-50"
                    >
                      在对话中用免费额度试一次
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl border border-dashed border-outline-variant px-4 py-10 text-center">
                    <div className="text-sm font-semibold">选择一个示例开始</div>
                    <p className="mt-1 text-xs text-on-surface-variant">
                      你的问题会先出现，然后 AlphaX Premium 作答——和在对话里一样。
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section id="plans" className="mt-10 scroll-mt-6">
            <h2 className="font-display text-lg font-bold">选择你的套餐</h2>
            <p className="mt-1 text-sm text-on-surface-variant">
              研究提供方的可读范围由套餐决定；研究页的提供方标记与这里一致。
            </p>

            <div className="mt-4 grid gap-3 lg:grid-cols-3">
              {PLANS.map((p) => (
                <div
                  key={p.id}
                  className={`rounded-xl border p-4 ${
                    p.highlight
                      ? "border-tertiary-container bg-surface-container-lowest"
                      : "border-outline-variant bg-surface-container-lowest"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">{p.name}</span>
                    {p.highlight && (
                      <span className="rounded-full bg-tertiary-container px-2 py-0.5 text-[11px] font-semibold text-on-tertiary-container">
                        推荐
                      </span>
                    )}
                  </div>
                  <div className="font-display mt-2 text-xl font-bold">{p.price}</div>
                  <p className="mt-1 text-xs text-on-surface-variant">{p.note}</p>
                  <ul className="mt-3 space-y-1.5">
                    {p.benefits.map((b) => (
                      <li key={b} className="flex gap-2 text-xs leading-relaxed">
                        <Check className="mt-0.5 h-3 w-3 shrink-0 text-primary" aria-hidden />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  {p.highlight && (
                    <button
                      type="button"
                      onClick={() => setCheckoutNote(true)}
                      className="mt-4 w-full rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary"
                    >
                      申请内测权限
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section id="faq" className="mt-10 scroll-mt-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">常见问题</h2>
              <button
                type="button"
                onClick={() => setShowAllFaq((v) => !v)}
                className="text-xs font-semibold text-primary hover:underline"
              >
                {showAllFaq ? "只看常见" : "全部"}
              </button>
            </div>

            <div className="mt-3 overflow-hidden rounded-xl border border-outline-variant">
              {faqList.map((f) => (
                <div key={f.q} className="border-b border-outline-variant/60 last:border-b-0">
                  <button
                    type="button"
                    onClick={() => setOpenFaq((v) => (v === f.q ? null : f.q))}
                    aria-expanded={openFaq === f.q}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium hover:bg-surface-container-low"
                  >
                    {f.q}
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-on-surface-variant transition-transform ${
                        openFaq === f.q ? "rotate-180" : ""
                      }`}
                      aria-hidden
                    />
                  </button>
                  {openFaq === f.q && (
                    <p className="px-4 pb-3 text-xs leading-relaxed text-on-surface-variant">
                      {f.a}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-on-surface-variant">
              <Link href="/research#methodology" className="hover:text-primary hover:underline">
                研究方法论
              </Link>
              <Link href="/research#sources" className="hover:text-primary hover:underline">
                数据来源与口径
              </Link>
            </div>
          </section>

          <DisclaimerBlock
            kinds={["aiNarrative", "forwardLooking", "regulatory"]}
            asOf="2026-08-08"
            providers={["Wind 资讯", "中信证券研究", "国泰君安研究", "招商证券研究"]}
          />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface via-surface/95 to-transparent px-4 pb-5 pt-10">
        <div className="pointer-events-auto">
          <GlobalAskBar />
        </div>
      </div>
    </div>
  );
}
