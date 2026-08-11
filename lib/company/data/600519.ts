/**
 * 贵州茅台 600519.SH — 关系：持有 + 自选（10 tab 完整形态）
 * 来源标注：巨潮资讯（定期报告）/ 交易所公告 / 卖方一致预期聚合 / 第三方模型分
 * 数据为 fixture，用于交互复刻，不作为投资依据。
 */

import type { CompanyProfile } from "../types";

export const PROFILE_600519: CompanyProfile = {
  relations: ["owned", "following"],
  providers: ["巨潮资讯", "交易所公告", "一致预期聚合", "第三方模型分"],
  identity: {
    tsCode: "600519.SH",
    name: "贵州茅台",
    sector: "主要消费",
    industry: "白酒",
    exchangeLabel: "上海证券交易所 主板",
    website: "www.moutaichina.com",
    marketStatus: "closed",
    updatedAt: "2026-08-07 15:00 收盘",
    asOf: "2026-08-09",
    marketCap: "2.11 万亿",
    price: 1680.5,
    changeAbs: 3.69,
    changePct: 0.22,
  },

  bottomLine: {
    headline: "估值回到近五年低分位，增速换挡但现金流仍强。",
    quickRead:
      "过去三个月股价小幅回落 4.1%，跑输沪深300 约 6 个百分点。最新单季营收同比 +9.6%，增速较去年同期的 +17.4% 明显换挡；毛利率维持 91.6%，经营现金流仍覆盖净利润 1.1 倍。市场分歧集中在渠道库存与直营占比。",
    take:
      "这是一个「基本面稳、预期在下修」的组合。分歧不在盈利能力，而在增速能否稳在 10% 以上：卖方一致预期已连续两个季度下调，但下调幅度小于股价跌幅，因此估值分位被动回落至近五年 12% 分位。需要盯的是季度直营渠道收入占比与预收款（合同负债）变化。",
    signals: [
      {
        id: "analyst",
        label: "一致预期",
        verdict: "偏乐观，分歧收窄",
        anchor: "34 家覆盖 · 均值较现价 +18.6%",
      },
      {
        id: "news",
        label: "消息面",
        verdict: "以官方披露为主",
        anchor: "本周 9 条 · 3 正面 / 2 谨慎 / 4 中性",
      },
      {
        id: "health",
        label: "财务体检",
        verdict: "A− · 资产负债表稳健",
        anchor: "Piotroski 7/9 · Altman Z 12.84",
      },
      {
        id: "smartMoney",
        label: "主要股东",
        verdict: "基金小幅加仓",
        anchor: "陆股通持股 7.42% · 季度 +0.31pct",
      },
    ],
  },

  position: {
    headline: "你持有 240 股 —— 约占研究组合 12.00%。",
    quickRead:
      "研究组合中记录了 600519.SH 共 240 股，参考市值约 40.33 万元，按手工录入成本计浮盈 +15.90%。该仓位为组合第 4 大权重。",
    marketValue: "40.33 万",
    shares: "240",
    avgCost: "1,450.00",
    unrealizedAbs: "+5.53 万",
    unrealizedPct: "+15.90%",
    portfolioWeight: "12.00%",
    costCompare: "现价较你的录入成本 1,450.00 高 15.90%。",
    directExposure: "12.00%",
    heldIn: [{ name: "核心研究组合", value: "40.33 万" }],
  },

  performance: {
    headline: "三个月回落 4.1%，略跑输沪深300。",
    subtitle: "价格、区间回报与风险一屏看完",
    benchmarkLabel: "沪深300",
    defaultPeriod: "3M",
    priceChangePct: -4.12,
    relativePct: -6.05,
    returns: [
      { period: "1WK", self: 1.24, benchmark: 0.86, relative: 0.38 },
      { period: "1M", self: -2.35, benchmark: 1.42, relative: -3.77 },
      { period: "3M", self: -4.12, benchmark: 1.93, relative: -6.05 },
      { period: "YTD", self: -8.64, benchmark: 4.51, relative: -13.15 },
      { period: "1Y", self: -11.28, benchmark: 8.72, relative: -20.0 },
      { period: "3YR", self: -18.45, benchmark: -2.14, relative: -16.31 },
      { period: "ALL", self: 18420.6, benchmark: 412.3, relative: 18008.3 },
    ],
    range52w: { low: 1408.0, high: 1935.6, positionPct: 51.7 },
    risk: {
      beta: "0.86",
      vol3m: "21.40%",
      sharpe3m: "-0.62",
      maxDrawdown: "42.18%",
      volume: "312 万股",
      avgVolume: "286 万股",
    },
    riskNote: "波动低于沪深300（低贝塔）。近三个月成交较该股常态略放大。",
  },

  basics: {
    headline: "贵州茅台是 2.11 万亿市值的白酒龙头，员工约 3.4 万人。",
    subtitle: "主营构成、管理层，以及它在市场中的位置",
    context: [
      "以 2.11 万亿市值计属于超大盘，位居 A 股市值前三。",
      "1999 年 11 月改制设立，2001 年 8 月上市 —— 在公开市场约 25 年（上海证券交易所主板）。",
      "现任董事长自 2023 年上任，管理层多为集团内部提拔，核心团队稳定度较高。",
    ],
    description:
      "公司主营贵州茅台酒及系列酒的生产与销售，同时开展饮料、食品、包装材料的生产销售及防伪技术开发。产品以茅台酒为核心，按渠道分为直销与批发代理两类；直销包含自营门店、电商平台「i茅台」及团购客户。系列酒以茅台王子酒、汉酱、赖茅等品牌覆盖中端价格带。公司位于贵州省仁怀市茅台镇，酿造受当地水源、气候与微生物环境约束，产能扩张受地理条件限制，基酒需经长期贮存后勾兑出厂，因此当期产能与当期销量之间存在数年时滞。",
    leadership: [
      { name: "张德芹", title: "董事长", pay: "127.4 万元（2025 年报）" },
      { name: "王莉", title: "总经理、总工程师", pay: "112.8 万元（2025 年报）" },
      { name: "蒋焰", title: "财务总监", pay: "96.5 万元（2025 年报）" },
      { name: "李静仁", title: "董事", pay: null },
    ],
    glance: [
      { label: "总市值", value: "2.11 万亿" },
      { label: "员工人数", value: "34,182" },
      { label: "注册地", value: "贵州省仁怀市茅台镇" },
      { label: "上市时间", value: "2001 年 8 月" },
      { label: "交易所", value: "上海证券交易所 主板" },
    ],
    tags: ["主要消费", "白酒", "www.moutaichina.com"],
  },

  news: {
    headline: "本周 9 条消息以官方披露为主 —— 集中在半年报与分红。",
    sentimentSummary: "整体中性偏正面 —— 本周 9 条 · 3 正面 / 2 谨慎 / 4 中性",
    counts: { upbeat: 3, cautious: 2, neutral: 4, total: 9 },
    items: [
      {
        id: "n1",
        source: "巨潮资讯",
        date: "2026-08-08",
        sentiment: "neutral",
        official: true,
        title: "贵州茅台：2026 年半年度报告",
        summary:
          "上半年实现营业收入 910.80 亿元，同比增长 9.6%；归属于上市公司股东的净利润 458.32 亿元，同比增长 8.9%。合同负债期末余额 96.4 亿元，较年初减少 18.2 亿元。",
        url: "http://www.cninfo.com.cn",
      },
      {
        id: "n2",
        source: "上交所公告",
        date: "2026-08-08",
        sentiment: "upbeat",
        official: true,
        title: "贵州茅台：2026 年半年度利润分配方案公告",
        summary:
          "拟向全体股东每 10 股派发现金红利 238.82 元（含税），合计派发现金红利约 299.9 亿元，占半年度净利润的 65.4%。",
        url: "http://www.sse.com.cn",
      },
      {
        id: "n3",
        source: "财经媒体",
        date: "2026-08-08",
        sentiment: "cautious",
        official: false,
        title: "机构观点汇总：合同负债下滑引发渠道库存讨论",
        summary:
          "多家卖方在半年报点评中提到合同负债同比下降，对下半年发货节奏持谨慎态度。该内容为媒体对研报的二次解读，观点不代表本产品结论。",
        url: "https://example.com/news/3",
      },
      {
        id: "n4",
        source: "巨潮资讯",
        date: "2026-08-05",
        sentiment: "neutral",
        official: true,
        title: "贵州茅台：关于「i茅台」平台运营数据的自愿性披露",
        summary: "上半年数字营销平台实现酒类不含税收入 118.6 亿元，同比增长 14.2%。",
        url: "http://www.cninfo.com.cn",
      },
      {
        id: "n5",
        source: "财经媒体",
        date: "2026-08-03",
        sentiment: "upbeat",
        official: false,
        title: "行业跟踪：白酒批价环比走稳",
        summary: "渠道调研显示主要单品批价环比持平，媒体报道未经官方确认。",
        url: "https://example.com/news/5",
      },
    ],
  },

  financials: {
    headline: "最新单季营收同比 +9.6%，达到 396.40 亿元。",
    nextEarnings: {
      period: "2026 年三季度报告",
      date: "2026-10-24",
      timing: "收盘后披露",
      daysUntil: 76,
      epsEstimate: "12.86 元",
    },
    periods: {
      quarterly: ["26Q2", "26Q1", "25Q4", "25Q3", "25Q2"],
      annual: ["2025", "2024", "2023", "2022", "2021"],
    },
    statements: {
      quarterly: {
        income: [
          {
            metric: "营业总收入",
            values: ["396.40亿", "514.40亿", "449.62亿", "396.35亿", "361.72亿"],
            yoy: "+9.6%",
          },
          {
            metric: "营业成本",
            values: ["33.28亿", "42.44亿", "38.16亿", "33.62亿", "30.85亿"],
            yoy: "+7.9%",
          },
          {
            metric: "毛利润",
            values: ["363.12亿", "471.96亿", "411.46亿", "362.73亿", "330.87亿"],
            yoy: "+9.7%",
            note: "91.60% 营收",
          },
          {
            metric: "营业利润",
            values: ["274.86亿", "358.42亿", "302.18亿", "271.44亿", "251.36亿"],
            yoy: "+9.3%",
            note: "69.34% 营收",
          },
          {
            metric: "归母净利润",
            values: ["199.74亿", "258.58亿", "218.42亿", "196.24亿", "183.12亿"],
            yoy: "+9.1%",
            note: "50.39% 营收",
          },
          {
            metric: "每股收益（摊薄）",
            values: ["15.90", "20.59", "17.39", "15.62", "14.58"],
            yoy: "+9.1%",
          },
        ],
        balance: [
          {
            metric: "货币资金",
            values: ["748.62亿", "812.34亿", "692.18亿", "624.50亿", "581.26亿"],
            yoy: "+28.8%",
          },
          {
            metric: "存货",
            values: ["586.24亿", "572.18亿", "564.32亿", "551.06亿", "538.42亿"],
            yoy: "+8.9%",
          },
          {
            metric: "资产总计",
            values: ["3,124.60亿", "3,086.42亿", "2,948.16亿", "2,812.34亿", "2,704.18亿"],
            yoy: "+15.5%",
          },
          {
            metric: "合同负债",
            values: ["96.42亿", "88.16亿", "114.62亿", "102.34亿", "99.28亿"],
            yoy: "-2.9%",
          },
          {
            metric: "负债合计",
            values: ["486.32亿", "512.46亿", "548.20亿", "502.18亿", "478.64亿"],
            yoy: "+1.6%",
          },
          {
            metric: "归母股东权益",
            values: ["2,538.28亿", "2,473.96亿", "2,299.96亿", "2,210.16亿", "2,125.54亿"],
            yoy: "+19.4%",
          },
        ],
        cashflow: [
          {
            metric: "经营活动现金流净额",
            values: ["221.46亿", "312.84亿", "268.32亿", "184.62亿", "196.28亿"],
            yoy: "+12.8%",
          },
          {
            metric: "投资活动现金流净额",
            values: ["-42.18亿", "-38.62亿", "-51.24亿", "-34.86亿", "-29.42亿"],
            yoy: "-43.4%",
          },
          {
            metric: "筹资活动现金流净额",
            values: ["-186.24亿", "-12.46亿", "-8.32亿", "-172.18亿", "-164.52亿"],
            yoy: "-13.2%",
          },
          {
            metric: "自由现金流",
            values: ["198.62亿", "286.42亿", "232.18亿", "162.34亿", "176.84亿"],
            yoy: "+12.3%",
          },
        ],
      },
      annual: {
        income: [
          {
            metric: "营业总收入",
            values: ["1,708.09亿", "1,564.28亿", "1,476.94亿", "1,275.54亿", "1,094.64亿"],
            yoy: "+9.2%",
          },
          {
            metric: "营业成本",
            values: ["144.86亿", "134.62亿", "128.42亿", "112.86亿", "98.24亿"],
            yoy: "+7.6%",
          },
          {
            metric: "毛利润",
            values: ["1,563.23亿", "1,429.66亿", "1,348.52亿", "1,162.68亿", "996.40亿"],
            yoy: "+9.3%",
            note: "91.52% 营收",
          },
          {
            metric: "营业利润",
            values: ["1,183.40亿", "1,082.16亿", "1,024.36亿", "878.42亿", "745.28亿"],
            yoy: "+9.4%",
            note: "69.28% 营收",
          },
          {
            metric: "归母净利润",
            values: ["856.42亿", "782.34亿", "747.34亿", "627.16亿", "524.60亿"],
            yoy: "+9.5%",
            note: "50.14% 营收",
          },
          {
            metric: "每股收益（摊薄）",
            values: ["68.18", "62.28", "59.49", "49.93", "41.76"],
            yoy: "+9.5%",
          },
        ],
        balance: [
          {
            metric: "货币资金",
            values: ["692.18亿", "624.50亿", "581.26亿", "512.84亿", "462.18亿"],
            yoy: "+10.8%",
          },
          {
            metric: "存货",
            values: ["564.32亿", "551.06亿", "538.42亿", "464.28亿", "388.42亿"],
            yoy: "+2.4%",
          },
          {
            metric: "资产总计",
            values: ["2,948.16亿", "2,812.34亿", "2,704.18亿", "2,542.86亿", "2,309.64亿"],
            yoy: "+4.8%",
          },
          {
            metric: "负债合计",
            values: ["548.20亿", "502.18亿", "478.64亿", "462.34亿", "418.26亿"],
            yoy: "+9.2%",
          },
          {
            metric: "归母股东权益",
            values: ["2,299.96亿", "2,210.16亿", "2,125.54亿", "1,980.52亿", "1,791.38亿"],
            yoy: "+4.1%",
          },
        ],
        cashflow: [
          {
            metric: "经营活动现金流净额",
            values: ["942.68亿", "864.32亿", "812.46亿", "648.24亿", "552.18亿"],
            yoy: "+9.1%",
          },
          {
            metric: "投资活动现金流净额",
            values: ["-162.84亿", "-148.26亿", "-124.62亿", "-98.42亿", "-86.24亿"],
            yoy: "-9.8%",
          },
          {
            metric: "筹资活动现金流净额",
            values: ["-368.42亿", "-342.18亿", "-318.64亿", "-286.42亿", "-241.86亿"],
            yoy: "-7.7%",
          },
          {
            metric: "自由现金流",
            values: ["862.34亿", "794.62亿", "742.18亿", "586.42亿", "498.62亿"],
            yoy: "+8.5%",
          },
        ],
      },
    },
    revenueTrend: [
      { label: "24Q4", value: 449.62 },
      { label: "25Q1", value: 514.4 },
      { label: "25Q2", value: 361.72 },
      { label: "25Q3", value: 396.35 },
      { label: "25Q4", value: 449.62 },
      { label: "26Q1", value: 514.4 },
      { label: "26Q2", value: 396.4 },
    ],
    revenueMix: {
      window: "最近四个季度",
      byProduct: [
        { label: "茅台酒", sharePct: 84, value: "1,434.79亿" },
        { label: "系列酒", sharePct: 15, value: "256.21亿" },
        { label: "其他业务", sharePct: 1, value: "17.09亿" },
      ],
      byGeography: [
        { label: "国内经销", sharePct: 52, value: "888.21亿" },
        { label: "直销（含 i茅台）", sharePct: 45, value: "768.64亿" },
        { label: "国外及其他", sharePct: 3, value: "51.24亿" },
      ],
    },
    trackRecord: [
      { period: "2026-08", actual: "15.90", estimate: "15.62", surprise: "+1.8% 超预期" },
      { period: "2026-04", actual: "20.59", estimate: "20.84", surprise: "-1.2% 低于预期" },
      { period: "2025-10", actual: "15.62", estimate: "15.28", surprise: "+2.2% 超预期" },
      { period: "2025-08", actual: "14.58", estimate: "14.72", surprise: "-1.0% 低于预期" },
    ],
    ratioGroups: [
      {
        id: "valuation",
        label: "估值",
        prompt: "市场已经把什么预期打进价格了？",
        items: [
          { label: "市盈率 TTM", value: "24.6×" },
          { label: "市销率", value: "12.4×" },
          { label: "市净率", value: "8.3×" },
          { label: "EV/EBITDA", value: "16.8×" },
        ],
      },
      {
        id: "profitability",
        label: "盈利能力",
        prompt: "利润率讲的是好故事吗？",
        items: [
          { label: "毛利率", value: "91.60%" },
          { label: "净利率", value: "50.39%" },
          { label: "净资产收益率", value: "34.12%" },
          { label: "投入资本回报率", value: "31.46%" },
        ],
      },
      {
        id: "liquidity",
        label: "偿债能力",
        prompt: "近期到期的债务撑得住吗？",
        items: [
          { label: "流动比率", value: "4.6×" },
          { label: "速动比率", value: "3.4×" },
        ],
      },
      {
        id: "leverage",
        label: "杠杆",
        prompt: "债务带来多少财务风险？",
        items: [
          { label: "资产负债率", value: "15.56%" },
          { label: "有息负债/权益", value: "0.0×" },
        ],
      },
    ],
    scoreFootnote: "第三方模型分：综合 A− · Piotroski 7 · Altman Z 12.84",
  },

  ratings: {
    headline: "卖方整体偏乐观 —— 增持及以上占七成。",
    verdict: {
      rating: "增持",
      analystCount: 34,
      sourceCount: 6,
      updatedAt: "2026-08-09",
      avgTarget: "1,993.20",
      impliedPct: "+18.6%",
      rangeLow: "1,620.00",
      rangeHigh: "2,480.00",
      rangeLowPct: "-3.6%",
      rangeHighPct: "+47.6%",
    },
    distribution: {
      now: 1680,
      avg: 1993,
      axisMin: 1400,
      axisMax: 2600,
      buy: 16,
      hold: 14,
      sell: 4,
      rangeLow: 1620,
      rangeHigh: 2480,
      note:
        "近 34 家机构的 12 个月预期。悬停查看机构与评级。阴影带表示预期密集区。此为第三方聚合，非本产品结论。",
      clusterNote: "1,880–2,080 区间聚集了 34 份预期中的 13 份。",
      dots: [
        { firm: "中信证券研究", rating: "增持", target: 2080, date: "2026-08-08" },
        { firm: "国泰君安研究", rating: "增持", target: 1960, date: "2026-08-08" },
        { firm: "招商证券研究", rating: "中性", target: 1780, date: "2026-08-07" },
        { firm: "华泰证券研究", rating: "增持", target: 2140, date: "2026-08-07" },
        { firm: "中金公司研究", rating: "中性", target: 1820, date: "2026-08-06" },
        { firm: "广发证券研究", rating: "减持", target: 1620, date: "2026-08-05" },
      ],
    },
    camps: [
      {
        id: "bulls",
        label: "乐观派",
        sharePct: 47,
        analysts: 16,
        avgTarget: "2,142.60",
        thesis:
          "赌的是价格带护城河未被削弱：直营占比持续提升带来结构性提价效果，叠加分红率上行，估值有修复空间。这一派普遍假设批价稳定。",
      },
      {
        id: "holds",
        label: "中性派",
        sharePct: 41,
        analysts: 14,
        avgTarget: "1,812.40",
        thesis:
          "赌的是增速换挡但不失速：认可盈利质量，但认为 10% 左右的营收增速对应现有估值已基本合理，等待合同负债回升作为再评估触发点。",
      },
      {
        id: "bears",
        label: "谨慎派",
        sharePct: 12,
        analysts: 4,
        avgTarget: "1,634.00",
        thesis:
          "赌的是渠道去库存尚未结束：合同负债连续两季下滑指向发货节奏放缓，若批价松动，业绩与估值可能同时下修。",
      },
    ],
    streetMoves: [
      {
        id: "m1",
        kind: "lowered",
        firm: "招商证券研究",
        from: "1,880.00",
        to: "1,780.00",
        deltaPct: "-5.3%",
        date: "2026-08-07",
      },
      {
        id: "m2",
        kind: "raised",
        firm: "华泰证券研究",
        from: "2,060.00",
        to: "2,140.00",
        deltaPct: "+3.9%",
        date: "2026-08-07",
      },
      {
        id: "m3",
        kind: "lowered",
        firm: "中金公司研究",
        from: "1,940.00",
        to: "1,820.00",
        deltaPct: "-6.2%",
        date: "2026-08-06",
      },
      {
        id: "m4",
        kind: "initiated",
        firm: "东方证券研究",
        from: null,
        to: "1,950.00",
        deltaPct: null,
        date: "2026-08-04",
      },
    ],
  },

  estimates: {
    headline: "卖方预期下一报告期每股收益 12.86 元，较最近一期（15.90 元）回落，主要为季节性。",
    nextEarnings: {
      period: "2026 年三季度报告",
      date: "2026-10-24",
      timing: "收盘后披露",
      daysUntil: 76,
      epsEstimate: "12.86 元",
    },
    periodChips: {
      quarterly: ["26Q3", "26Q4", "27Q1", "27Q2"],
      annual: ["2026", "2027", "2028"],
    },
    consensus: {
      period: "26Q3",
      eps: "12.86 元",
      bandNote: "预期区间较窄（离散度 8.4%）",
      analystCount: 28,
      low: "11.94",
      mid: "12.86",
      high: "13.62",
    },
    comparison: [
      {
        metric: "每股收益",
        reported: "15.90",
        consensus: "12.86",
        impliedGrowth: "-19.1%",
        uncertainty: "窄",
        analysts: 28,
      },
      {
        metric: "营业总收入",
        reported: "396.40亿",
        consensus: "412.60亿",
        impliedGrowth: "+4.1%",
        uncertainty: "窄",
        analysts: 30,
      },
      {
        metric: "归母净利润",
        reported: "199.74亿",
        consensus: "161.64亿",
        impliedGrowth: "-19.1%",
        uncertainty: "窄",
        analysts: 26,
      },
      {
        metric: "EBITDA",
        reported: null,
        consensus: "228.40亿",
        impliedGrowth: "—",
        uncertainty: "中",
        analysts: 12,
      },
    ],
    trackRecord: [
      { period: "2026-08", actual: "15.90", estimate: "15.62", surprise: "+1.8% 超预期" },
      { period: "2026-04", actual: "20.59", estimate: "20.84", surprise: "-1.2% 低于预期" },
      { period: "2025-10", actual: "15.62", estimate: "15.28", surprise: "+2.2% 超预期" },
      { period: "2025-08", actual: "14.58", estimate: "14.72", surprise: "-1.0% 低于预期" },
    ],
  },

  ownership: {
    headline: "机构与陆股通同向小幅加仓，董监高无变动。",
    subtitle: "谁在买卖这只股票？",
    quickRead:
      "三条资金线索：基金季报口径持股市值合计 3,864 亿元，环比 +182 亿元；董监高本期无增减持记录；陆股通持股比例 7.42%，季度提升 0.31 个百分点。三者方向一致但幅度都不大。",
    sections: [
      { id: "part1", part: "第 1 部分", label: "基金与机构持仓" },
      { id: "part2", part: "第 2 部分", label: "董监高增减持" },
      { id: "part3", part: "第 3 部分", label: "陆股通持股" },
    ],
    institutional: {
      stakeChange: "+182.4亿",
      ownershipPct: "18.32%",
      fundsReporting: "1,846 只基金披露",
      totalStake: "3,864.20亿",
      newCount: 96,
      increasedCount: 812,
      reducedCount: 624,
      closedCount: 148,
      netNote: "净活动：+188 只基金（按只数计，非金额）",
      holders: [
        { name: "香港中央结算有限公司（陆股通）", shares: "9,320 万股", value: "1,565.83亿", change: "+4.4%" },
        { name: "贵州茅台酒厂（集团）有限责任公司", shares: "6.78 亿股", value: "11,393.79亿", change: "0.0%" },
        { name: "易方达蓝筹精选混合", shares: "1,240 万股", value: "208.38亿", change: "+2.1%" },
        { name: "中央汇金资产管理有限责任公司", shares: "1,086 万股", value: "182.50亿", change: "0.0%" },
        { name: "招商中证白酒指数", shares: "962 万股", value: "161.66亿", change: "-1.8%" },
      ],
    },
    insider: {
      buys: 0,
      sells: 0,
      netShares: "0",
      keyInsiders: [
        {
          initials: "张",
          name: "张德芹",
          titles: "董事长",
          net: "无变动",
          filings: [],
        },
        {
          initials: "王",
          name: "王莉",
          titles: "总经理、总工程师",
          net: "无变动",
          filings: [],
        },
      ],
    },
    northbound: {
      label: "陆股通持股",
      holdingPct: "7.42%",
      changeNote: "季度 +0.31 个百分点",
      note:
        "陆股通持股为交易所每日披露的托管数据，反映境外资金通过互联互通机制的持股比例。该数据为事实披露，不构成投资建议。",
      rows: [
        { date: "2026-08-08", sharesPct: "7.42%", delta: "+0.02pct" },
        { date: "2026-08-07", sharesPct: "7.40%", delta: "+0.04pct" },
        { date: "2026-08-06", sharesPct: "7.36%", delta: "-0.01pct" },
        { date: "2026-08-05", sharesPct: "7.37%", delta: "+0.05pct" },
      ],
    },
  },

  health: {
    headline: "第三方模型给出 A− 的财务体检结果 —— 资产负债表稳健。",
    composite: {
      label: "综合评级",
      display: "A−",
      value: 82,
      min: 0,
      max: 100,
      bands: ["F–D", "C", "B", "A"],
      verdict: "良好",
      note: "偏强的综合表现",
      explain:
        "由盈利能力、资产负债表与估值三组子分加权得到的字母评级。第三方模型把多项自动化检查折叠成一个 A–F 风格的等级，用于快速定位强项与压力点。",
    },
    piotroski: {
      label: "Piotroski F-Score",
      display: "7/9",
      value: 7,
      min: 0,
      max: 9,
      bands: ["脆弱", "偏弱", "中性", "稳健", "强"],
      verdict: "稳健",
      note: "多数项目通过",
      explain:
        "由 9 项会计信号构成的评分，覆盖盈利性、杠杆与经营效率的同比改善方向。7 分意味着大部分信号为正。",
    },
    altman: {
      label: "Altman Z-Score",
      display: "12.84",
      value: 12.84,
      min: 0,
      max: 15,
      bands: ["危险区", "灰色区", "安全区"],
      verdict: "安全区",
      note: "模型口径下财务困境风险低",
      explain:
        "高于 2.99 属于传统意义上的「安全区」。该模型基于营运资本、留存收益、盈利能力与市值/负债比等比率，对现金充裕、几无有息负债的公司会给出很高的数值。",
    },
    subScores: [
      { label: "估值与模型比较", score: 3, max: 5, grade: "合理", note: "市盈率处于近五年 12% 分位，但绝对水平不算低。" },
      { label: "净资产收益率", score: 5, max: 5, grade: "强", note: "34.12% 的净资产收益率在 A 股属最高一档。" },
      { label: "总资产收益率", score: 5, max: 5, grade: "强", note: "27.4% 的总资产收益率显示资产使用效率高。" },
      { label: "盈利与价格匹配", score: 3, max: 5, grade: "合理", note: "盈利增速换挡至个位数，与当前估值匹配度一般。" },
      { label: "债务负担", score: 5, max: 5, grade: "强", note: "几无有息负债，资产负债率 15.56%。" },
    ],
    methodology: [
      "取最近四个季度的定期报告数据，统一到可比口径。",
      "分别计算盈利能力、资产负债表与估值三组子分，每组 1–5 分。",
      "按固定权重加权，映射到 0–100 分与 A–F 字母评级。",
      "Piotroski F-Score 与 Altman Z-Score 独立计算，不参与加权，仅作为交叉验证。",
      "任一子项数据缺失时该项不计分，并在界面上标注为「—」。",
    ],
    caveat:
      "这些是第三方模型分，适合用来定位强项与压力点，不是信用评级，也不是买卖信号。模型对现金充裕、低负债的公司天然给出高分，需结合行业特性理解。",
  },
};
