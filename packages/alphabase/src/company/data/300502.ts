/**
 * 新易盛 300502.SZ — 关系：仅持有（10 tab，含我的持仓）
 * 来源标注：巨潮资讯（定期报告）/ 交易所公告 / 卖方一致预期聚合 / 第三方模型分
 * 数据为 fixture，用于交互复刻，不作为投资依据。
 */

import type { CompanyProfile } from "../types";

export const PROFILE_300502: CompanyProfile = {
  relations: ["owned"],
  providers: ["巨潮资讯", "交易所公告", "一致预期聚合", "第三方模型分"],
  identity: {
    tsCode: "300502.SZ",
    name: "新易盛",
    sector: "信息技术",
    industry: "通信设备 · 光模块",
    exchangeLabel: "深圳证券交易所 创业板",
    website: "www.eoptolink.com",
    marketStatus: "closed",
    updatedAt: "2026-08-07 15:00 收盘",
    asOf: "2026-08-09",
    marketCap: "1,289.2 亿",
    price: 181.58,
    changeAbs: 7.96,
    changePct: 4.58,
  },

  bottomLine: {
    headline: "800G 放量推动营收翻倍，但估值已反映高增长预期。",
    quickRead:
      "最近一季营收同比 +128.4%，毛利率从 32.1% 抬升到 41.6%，主要来自 800G 高速光模块出货占比提升。三个月股价上涨 62.8%，跑赢沪深300 约 61 个百分点。当前市盈率 TTM 38.6×，处于近三年 78% 分位。",
    take:
      "这是一个「业绩兑现中、估值同步抬升」的组合。分歧不在需求，而在供给格局：北美云厂商资本开支指引仍在上修，但 1.6T 世代的份额分配尚未落定，且客户集中度高（前五大客户占营收 81.4%）。需要盯的是季度毛利率能否守住 40% 以上，以及新增产能的良率爬坡节奏。",
    signals: [
      {
        id: "analyst",
        label: "一致预期",
        verdict: "强烈偏乐观",
        anchor: "22 家覆盖 · 均值较现价 +14.2%",
      },
      {
        id: "news",
        label: "消息面",
        verdict: "正面为主，含业绩预告",
        anchor: "本周 11 条 · 6 正面 / 2 谨慎 / 3 中性",
      },
      {
        id: "health",
        label: "财务体检",
        verdict: "B+ · 成长质量好、周期性强",
        anchor: "Piotroski 8/9 · Altman Z 9.62",
      },
      {
        id: "smartMoney",
        label: "主要股东",
        verdict: "基金显著加仓",
        anchor: "陆股通持股 4.86% · 季度 +1.24pct",
      },
    ],
  },

  position: {
    headline: "你持有 4,000 股 —— 约占研究组合 22.00%。",
    quickRead:
      "研究组合中记录了 300502.SZ 共 4,000 股，参考市值约 72.63 万元，按手工录入成本计浮盈 +51.32%。该仓位为组合第 1 大权重，集中度需要留意。",
    marketValue: "72.63 万",
    shares: "4,000",
    avgCost: "120.00",
    unrealizedAbs: "+24.63 万",
    unrealizedPct: "+51.32%",
    portfolioWeight: "22.00%",
    costCompare: "现价较你的录入成本 120.00 高 51.32%。",
    directExposure: "22.00%",
    heldIn: [{ name: "核心研究组合", value: "72.63 万" }],
  },

  performance: {
    headline: "三个月上涨 62.8%，大幅跑赢沪深300。",
    subtitle: "价格、区间回报与风险一屏看完",
    benchmarkLabel: "沪深300",
    defaultPeriod: "3M",
    priceChangePct: 62.84,
    relativePct: 60.91,
    returns: [
      { period: "1WK", self: 8.42, benchmark: 0.86, relative: 7.56 },
      { period: "1M", self: 24.68, benchmark: 1.42, relative: 23.26 },
      { period: "3M", self: 62.84, benchmark: 1.93, relative: 60.91 },
      { period: "YTD", self: 118.42, benchmark: 4.51, relative: 113.91 },
      { period: "1Y", self: 186.34, benchmark: 8.72, relative: 177.62 },
      { period: "3YR", self: 342.18, benchmark: -2.14, relative: 344.32 },
      { period: "ALL", self: 1284.6, benchmark: 96.4, relative: 1188.2 },
    ],
    range52w: { low: 58.32, high: 194.86, positionPct: 90.2 },
    risk: {
      beta: "1.72",
      vol3m: "58.42%",
      sharpe3m: "2.84",
      maxDrawdown: "61.24%",
      volume: "4,286 万股",
      avgVolume: "3,124 万股",
    },
    riskNote: "波动显著高于沪深300（高贝塔）。近三个月成交较该股常态明显放大。",
  },

  basics: {
    headline: "新易盛是 1,289 亿市值的光模块厂商，员工约 4,860 人。",
    subtitle: "主营构成、管理层，以及它在市场中的位置",
    context: [
      "以 1,289 亿市值计属于大盘股，位居创业板市值前列。",
      "2016 年 3 月上市 —— 在公开市场约 10 年（深圳证券交易所创业板）。",
      "创始人仍任董事长，核心技术团队自设立以来变动较小。",
    ],
    description:
      "公司主营光通信收发模块的研发、生产与销售，产品覆盖 100G、200G、400G、800G 及 1.6T 等速率等级，应用于数据中心内部互联、电信承载网与接入网。客户以北美及国内云计算服务商、通信设备商为主。公司在成都与泰国设有生产基地，海外产能主要用于规避关税与满足客户供应链本地化要求。光模块行业的周期性来自下游资本开支节奏，单价随速率世代切换而逐代下降，毛利率取决于新速率产品的良率爬坡速度与产品结构。",
    leadership: [
      { name: "高光荣", title: "董事长", pay: "184.6 万元（2025 年报）" },
      { name: "胡学良", title: "总经理", pay: "142.8 万元（2025 年报）" },
      { name: "袁英", title: "财务负责人", pay: "86.4 万元（2025 年报）" },
      { name: "田军", title: "副总经理", pay: null },
    ],
    glance: [
      { label: "总市值", value: "1,289.2 亿" },
      { label: "员工人数", value: "4,862" },
      { label: "注册地", value: "四川省成都市高新区" },
      { label: "上市时间", value: "2016 年 3 月" },
      { label: "交易所", value: "深圳证券交易所 创业板" },
    ],
    tags: ["信息技术", "通信设备 · 光模块", "www.eoptolink.com"],
  },

  news: {
    headline: "本周 11 条消息偏正面 —— 集中在业绩预告与产能扩张。",
    sentimentSummary: "整体偏正面 —— 本周 11 条 · 6 正面 / 2 谨慎 / 3 中性",
    counts: { upbeat: 6, cautious: 2, neutral: 3, total: 11 },
    items: [
      {
        id: "n1",
        source: "巨潮资讯",
        date: "2026-08-08",
        sentiment: "upbeat",
        official: true,
        title: "新易盛：2026 年半年度业绩预告",
        summary:
          "预计上半年实现归属于上市公司股东的净利润 46.2 亿元至 49.8 亿元，同比增长 182% 至 204%。业绩增长主要来自高速率光模块出货量提升及产品结构优化。",
        url: "http://www.cninfo.com.cn",
      },
      {
        id: "n2",
        source: "深交所公告",
        date: "2026-08-07",
        sentiment: "upbeat",
        official: true,
        title: "新易盛：关于泰国生产基地二期项目投产的公告",
        summary:
          "泰国二期厂房已完成设备安装调试并进入量产，设计产能为高速光模块月产 30 万只，预计 2026 年四季度达到满产。",
        url: "http://www.szse.cn",
      },
      {
        id: "n3",
        source: "财经媒体",
        date: "2026-08-07",
        sentiment: "cautious",
        official: false,
        title: "机构观点：客户集中度与价格年降压力受关注",
        summary:
          "多家卖方在业绩预告点评中提示前五大客户占比偏高及年度议价压力。该内容为媒体对研报的二次解读，观点不代表本产品结论。",
        url: "https://example.com/news/n3",
      },
      {
        id: "n4",
        source: "巨潮资讯",
        date: "2026-08-05",
        sentiment: "neutral",
        official: true,
        title: "新易盛：关于部分董监高减持计划期限届满的公告",
        summary: "此前披露的减持计划期限届满，实际未减持。",
        url: "http://www.cninfo.com.cn",
      },
      {
        id: "n5",
        source: "行业媒体",
        date: "2026-08-04",
        sentiment: "upbeat",
        official: false,
        title: "行业跟踪：1.6T 光模块送样节奏提前",
        summary: "产业链调研称头部厂商 1.6T 送样时间较原计划提前一个季度，媒体报道未经官方确认。",
        url: "https://example.com/news/n5",
      },
    ],
  },

  financials: {
    headline: "最新单季营收同比 +128.4%，达到 68.42 亿元。",
    nextEarnings: {
      period: "2026 年三季度报告",
      date: "2026-10-28",
      timing: "收盘后披露",
      daysUntil: 80,
      epsEstimate: "4.12 元",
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
            values: ["68.42亿", "52.86亿", "42.34亿", "34.62亿", "29.96亿"],
            yoy: "+128.4%",
          },
          {
            metric: "营业成本",
            values: ["39.96亿", "32.18亿", "27.42亿", "23.14亿", "20.34亿"],
            yoy: "+96.5%",
          },
          {
            metric: "毛利润",
            values: ["28.46亿", "20.68亿", "14.92亿", "11.48亿", "9.62亿"],
            yoy: "+195.8%",
            note: "41.60% 营收",
          },
          {
            metric: "营业利润",
            values: ["24.18亿", "17.42亿", "12.06亿", "9.14亿", "7.42亿"],
            yoy: "+225.9%",
            note: "35.34% 营收",
          },
          {
            metric: "归母净利润",
            values: ["21.34亿", "15.26亿", "10.62亿", "8.04亿", "6.48亿"],
            yoy: "+229.3%",
            note: "31.19% 营收",
          },
          {
            metric: "每股收益（摊薄）",
            values: ["3.01", "2.15", "1.50", "1.13", "0.91"],
            yoy: "+230.8%",
          },
        ],
        balance: [
          {
            metric: "货币资金",
            values: ["82.46亿", "68.24亿", "54.18亿", "42.86亿", "38.42亿"],
            yoy: "+114.6%",
          },
          {
            metric: "存货",
            values: ["48.62亿", "42.18亿", "36.24亿", "31.46亿", "27.84亿"],
            yoy: "+74.6%",
          },
          {
            metric: "资产总计",
            values: ["286.42亿", "246.18亿", "208.64亿", "178.32亿", "158.46亿"],
            yoy: "+80.7%",
          },
          {
            metric: "负债合计",
            values: ["86.24亿", "74.62亿", "62.18亿", "52.84亿", "46.28亿"],
            yoy: "+63.2%",
          },
          {
            metric: "归母股东权益",
            values: ["200.18亿", "171.56亿", "146.46亿", "125.48亿", "112.18亿"],
            yoy: "+78.4%",
          },
        ],
        cashflow: [
          {
            metric: "经营活动现金流净额",
            values: ["18.62亿", "12.84亿", "9.46亿", "6.28亿", "5.42亿"],
            yoy: "+243.5%",
          },
          {
            metric: "投资活动现金流净额",
            values: ["-14.26亿", "-11.84亿", "-9.62亿", "-7.18亿", "-5.86亿"],
            yoy: "-143.3%",
          },
          {
            metric: "筹资活动现金流净额",
            values: ["6.84亿", "8.42亿", "-1.24亿", "2.46亿", "1.86亿"],
            yoy: "+267.7%",
          },
          {
            metric: "自由现金流",
            values: ["8.42亿", "4.62亿", "2.18亿", "0.84亿", "0.62亿"],
            yoy: "+1258.1%",
          },
        ],
      },
      annual: {
        income: [
          {
            metric: "营业总收入",
            values: ["159.78亿", "86.42亿", "42.68亿", "31.24亿", "24.86亿"],
            yoy: "+84.9%",
          },
          {
            metric: "营业成本",
            values: ["103.08亿", "60.24亿", "31.86亿", "23.42亿", "18.46亿"],
            yoy: "+71.1%",
          },
          {
            metric: "毛利润",
            values: ["56.70亿", "26.18亿", "10.82亿", "7.82亿", "6.40亿"],
            yoy: "+116.6%",
            note: "35.49% 营收",
          },
          {
            metric: "营业利润",
            values: ["45.84亿", "20.16亿", "7.64亿", "5.42亿", "4.28亿"],
            yoy: "+127.4%",
            note: "28.69% 营收",
          },
          {
            metric: "归母净利润",
            values: ["40.46亿", "17.62亿", "6.48亿", "4.62亿", "3.68亿"],
            yoy: "+129.6%",
            note: "25.32% 营收",
          },
          {
            metric: "每股收益（摊薄）",
            values: ["5.70", "2.48", "0.91", "0.65", "0.52"],
            yoy: "+129.8%",
          },
        ],
        balance: [
          {
            metric: "货币资金",
            values: ["54.18亿", "38.42亿", "26.84亿", "21.46亿", "18.62亿"],
            yoy: "+41.0%",
          },
          {
            metric: "存货",
            values: ["36.24亿", "27.84亿", "18.62亿", "14.28亿", "11.86亿"],
            yoy: "+30.2%",
          },
          {
            metric: "资产总计",
            values: ["208.64亿", "158.46亿", "112.84亿", "94.62亿", "82.46亿"],
            yoy: "+31.7%",
          },
          {
            metric: "负债合计",
            values: ["62.18亿", "46.28亿", "32.46亿", "26.84亿", "22.18亿"],
            yoy: "+34.4%",
          },
          {
            metric: "归母股东权益",
            values: ["146.46亿", "112.18亿", "80.38亿", "67.78亿", "60.28亿"],
            yoy: "+30.6%",
          },
        ],
        cashflow: [
          {
            metric: "经营活动现金流净额",
            values: ["34.28亿", "16.42亿", "5.84亿", "4.12亿", "3.46亿"],
            yoy: "+108.8%",
          },
          {
            metric: "投资活动现金流净额",
            values: ["-38.62亿", "-24.18亿", "-12.46亿", "-8.84亿", "-6.42亿"],
            yoy: "-59.7%",
          },
          {
            metric: "筹资活动现金流净额",
            values: ["16.48亿", "12.84亿", "6.24亿", "3.42亿", "2.18亿"],
            yoy: "+28.3%",
          },
          {
            metric: "自由现金流",
            values: ["12.86亿", "5.42亿", "1.24亿", "0.86亿", "0.64亿"],
            yoy: "+137.3%",
          },
        ],
      },
    },
    revenueTrend: [
      { label: "24Q4", value: 24.86 },
      { label: "25Q1", value: 26.42 },
      { label: "25Q2", value: 29.96 },
      { label: "25Q3", value: 34.62 },
      { label: "25Q4", value: 42.34 },
      { label: "26Q1", value: 52.86 },
      { label: "26Q2", value: 68.42 },
    ],
    revenueMix: {
      window: "最近四个季度",
      byProduct: [
        { label: "800G 及以上光模块", sharePct: 58, value: "125.42亿" },
        { label: "400G 光模块", sharePct: 28, value: "60.56亿" },
        { label: "100G 及以下光模块", sharePct: 11, value: "23.78亿" },
        { label: "其他业务", sharePct: 3, value: "6.48亿" },
      ],
      byGeography: [
        { label: "北美", sharePct: 64, value: "138.38亿" },
        { label: "中国大陆", sharePct: 24, value: "51.90亿" },
        { label: "其他地区", sharePct: 12, value: "25.96亿" },
      ],
    },
    trackRecord: [
      { period: "2026-08", actual: "3.01", estimate: "2.68", surprise: "+12.3% 超预期" },
      { period: "2026-04", actual: "2.15", estimate: "1.86", surprise: "+15.6% 超预期" },
      { period: "2025-10", actual: "1.13", estimate: "1.08", surprise: "+4.6% 超预期" },
      { period: "2025-08", actual: "0.91", estimate: "0.94", surprise: "-3.2% 低于预期" },
    ],
    ratioGroups: [
      {
        id: "valuation",
        label: "估值",
        prompt: "市场已经把什么预期打进价格了？",
        items: [
          { label: "市盈率 TTM", value: "38.6×" },
          { label: "市销率", value: "6.4×" },
          { label: "市净率", value: "6.4×" },
          { label: "EV/EBITDA", value: "27.2×" },
        ],
      },
      {
        id: "profitability",
        label: "盈利能力",
        prompt: "利润率讲的是好故事吗？",
        items: [
          { label: "毛利率", value: "41.60%" },
          { label: "净利率", value: "31.19%" },
          { label: "净资产收益率", value: "27.64%" },
          { label: "投入资本回报率", value: "24.18%" },
        ],
      },
      {
        id: "liquidity",
        label: "偿债能力",
        prompt: "近期到期的债务撑得住吗？",
        items: [
          { label: "流动比率", value: "2.8×" },
          { label: "速动比率", value: "2.1×" },
        ],
      },
      {
        id: "leverage",
        label: "杠杆",
        prompt: "债务带来多少财务风险？",
        items: [
          { label: "资产负债率", value: "30.11%" },
          { label: "有息负债/权益", value: "0.2×" },
        ],
      },
    ],
    scoreFootnote: "第三方模型分：综合 B+ · Piotroski 8 · Altman Z 9.62",
  },

  ratings: {
    headline: "卖方普遍偏乐观 —— 增持及以上占八成以上。",
    verdict: {
      rating: "买入",
      analystCount: 22,
      sourceCount: 5,
      updatedAt: "2026-08-09",
      avgTarget: "207.36",
      impliedPct: "+14.2%",
      rangeLow: "148.00",
      rangeHigh: "268.00",
      rangeLowPct: "-18.5%",
      rangeHighPct: "+47.6%",
    },
    distribution: {
      now: 182,
      avg: 207,
      axisMin: 120,
      axisMax: 300,
      buy: 18,
      hold: 3,
      sell: 1,
      rangeLow: 148,
      rangeHigh: 268,
      note:
        "近 22 家机构的 12 个月预期。悬停查看机构与评级。阴影带表示预期密集区。此为第三方聚合，非本产品结论。",
      clusterNote: "196–224 区间聚集了 22 份预期中的 9 份。",
      dots: [
        { firm: "中信证券研究", rating: "买入", target: 236, date: "2026-08-08" },
        { firm: "华泰证券研究", rating: "买入", target: 224, date: "2026-08-08" },
        { firm: "国泰君安研究", rating: "增持", target: 208, date: "2026-08-08" },
        { firm: "中金公司研究", rating: "增持", target: 198, date: "2026-08-07" },
        { firm: "招商证券研究", rating: "中性", target: 172, date: "2026-08-06" },
        { firm: "东吴证券研究", rating: "买入", target: 268, date: "2026-08-05" },
      ],
    },
    camps: [
      {
        id: "bulls",
        label: "乐观派",
        sharePct: 82,
        analysts: 18,
        avgTarget: "218.42",
        thesis:
          "赌的是 1.6T 世代份额延续：认为北美云厂商资本开支上修尚未见顶，公司凭泰国产能与良率优势可以拿到不低于当前的份额，因此把 2027 年盈利上调作为估值锚。",
      },
      {
        id: "holds",
        label: "中性派",
        sharePct: 14,
        analysts: 3,
        avgTarget: "176.24",
        thesis:
          "赌的是价格年降吃掉部分弹性：认可需求，但认为 41.6% 的毛利率是阶段性高点，随新产能释放和年度议价将回落，现价已反映乐观情形。",
      },
      {
        id: "bears",
        label: "谨慎派",
        sharePct: 4,
        analysts: 1,
        avgTarget: "148.00",
        thesis:
          "赌的是客户集中度风险兑现：前五大客户占营收 81.4%，任一客户份额调整或自研替代都会对营收造成非线性冲击。",
      },
    ],
    streetMoves: [
      {
        id: "m1",
        kind: "raised",
        firm: "中信证券研究",
        from: "208.00",
        to: "236.00",
        deltaPct: "+13.5%",
        date: "2026-08-08",
      },
      {
        id: "m2",
        kind: "raised",
        firm: "华泰证券研究",
        from: "196.00",
        to: "224.00",
        deltaPct: "+14.3%",
        date: "2026-08-08",
      },
      {
        id: "m3",
        kind: "raised",
        firm: "东吴证券研究",
        from: "232.00",
        to: "268.00",
        deltaPct: "+15.5%",
        date: "2026-08-05",
      },
      {
        id: "m4",
        kind: "lowered",
        firm: "招商证券研究",
        from: "184.00",
        to: "172.00",
        deltaPct: "-6.5%",
        date: "2026-08-06",
      },
    ],
  },

  estimates: {
    headline: "卖方预期下一报告期每股收益 4.12 元，较最近一期（3.01 元）增长约 37%。",
    nextEarnings: {
      period: "2026 年三季度报告",
      date: "2026-10-28",
      timing: "收盘后披露",
      daysUntil: 80,
      epsEstimate: "4.12 元",
    },
    periodChips: {
      quarterly: ["26Q3", "26Q4", "27Q1", "27Q2"],
      annual: ["2026", "2027", "2028"],
    },
    consensus: {
      period: "26Q3",
      eps: "4.12 元",
      bandNote: "预期区间偏宽（离散度 26.8%）",
      analystCount: 18,
      low: "3.42",
      mid: "4.12",
      high: "4.86",
    },
    comparison: [
      {
        metric: "每股收益",
        reported: "3.01",
        consensus: "4.12",
        impliedGrowth: "+36.9%",
        uncertainty: "宽",
        analysts: 18,
      },
      {
        metric: "营业总收入",
        reported: "68.42亿",
        consensus: "86.24亿",
        impliedGrowth: "+26.0%",
        uncertainty: "宽",
        analysts: 20,
      },
      {
        metric: "归母净利润",
        reported: "21.34亿",
        consensus: "29.24亿",
        impliedGrowth: "+37.0%",
        uncertainty: "宽",
        analysts: 17,
      },
      {
        metric: "EBITDA",
        reported: null,
        consensus: "34.86亿",
        impliedGrowth: "—",
        uncertainty: "宽",
        analysts: 9,
      },
    ],
    trackRecord: [
      { period: "2026-08", actual: "3.01", estimate: "2.68", surprise: "+12.3% 超预期" },
      { period: "2026-04", actual: "2.15", estimate: "1.86", surprise: "+15.6% 超预期" },
      { period: "2025-10", actual: "1.13", estimate: "1.08", surprise: "+4.6% 超预期" },
      { period: "2025-08", actual: "0.91", estimate: "0.94", surprise: "-3.2% 低于预期" },
    ],
  },

  ownership: {
    headline: "基金大幅加仓，董监高有净减持，陆股通同步流入。",
    subtitle: "谁在买卖这只股票？",
    quickRead:
      "三条资金线索方向不一致：基金季报口径持股市值合计 386.4 亿元，环比 +142.8 亿元；董监高本期净减持 862 万股（8 笔减持对 1 笔增持）；陆股通持股比例 4.86%，季度提升 1.24 个百分点。机构在买、内部人在卖，是这只股票当前最值得留意的分歧点。",
    sections: [
      { id: "part1", part: "第 1 部分", label: "基金与机构持仓" },
      { id: "part2", part: "第 2 部分", label: "董监高增减持" },
      { id: "part3", part: "第 3 部分", label: "陆股通持股" },
    ],
    institutional: {
      stakeChange: "+142.8亿",
      ownershipPct: "29.96%",
      fundsReporting: "1,124 只基金披露",
      totalStake: "386.40亿",
      newCount: 386,
      increasedCount: 542,
      reducedCount: 148,
      closedCount: 48,
      netNote: "净活动：+732 只基金（按只数计，非金额）",
      holders: [
        { name: "香港中央结算有限公司（陆股通）", shares: "3,448 万股", value: "62.61亿", change: "+34.2%" },
        { name: "高光荣", shares: "1.42 亿股", value: "257.84亿", change: "-2.8%" },
        { name: "华夏中证 5G 通信主题 ETF", shares: "1,862 万股", value: "33.81亿", change: "+18.4%" },
        { name: "易方达信息产业混合", shares: "1,246 万股", value: "22.62亿", change: "+42.6%" },
        { name: "全国社保基金一零一组合", shares: "986 万股", value: "17.90亿", change: "新进" },
      ],
    },
    insider: {
      buys: 1,
      sells: 8,
      netShares: "−862 万股",
      keyInsiders: [
        {
          initials: "高",
          name: "高光荣",
          titles: "董事长",
          net: "−412 万股",
          filings: [
            { type: "集中竞价减持", value: "6.84亿", date: "2026-07-28" },
            { type: "大宗交易减持", value: "1.24亿", date: "2026-06-12" },
          ],
        },
        {
          initials: "胡",
          name: "胡学良",
          titles: "总经理",
          net: "−286 万股",
          filings: [
            { type: "集中竞价减持", value: "4.62亿", date: "2026-07-24" },
            { type: "股权激励行权", value: "0.86亿", date: "2026-05-18" },
          ],
        },
        {
          initials: "田",
          name: "田军",
          titles: "副总经理",
          net: "+18 万股",
          filings: [{ type: "增持", value: "0.32亿", date: "2026-06-30" }],
        },
      ],
    },
    northbound: {
      label: "陆股通持股",
      holdingPct: "4.86%",
      changeNote: "季度 +1.24 个百分点",
      note:
        "陆股通持股为交易所每日披露的托管数据，反映境外资金通过互联互通机制的持股比例。该数据为事实披露，不构成投资建议。",
      rows: [
        { date: "2026-08-08", sharesPct: "4.86%", delta: "+0.12pct" },
        { date: "2026-08-07", sharesPct: "4.74%", delta: "+0.18pct" },
        { date: "2026-08-06", sharesPct: "4.56%", delta: "+0.08pct" },
        { date: "2026-08-05", sharesPct: "4.48%", delta: "-0.04pct" },
      ],
    },
  },

  health: {
    headline: "第三方模型给出 B+ 的财务体检结果 —— 成长质量好，周期性偏强。",
    composite: {
      label: "综合评级",
      display: "B+",
      value: 74,
      min: 0,
      max: 100,
      bands: ["F–D", "C", "B", "A"],
      verdict: "中上",
      note: "成长强、估值贵",
      explain:
        "由盈利能力、资产负债表与估值三组子分加权得到的字母评级。第三方模型把多项自动化检查折叠成一个 A–F 风格的等级，用于快速定位强项与压力点。",
    },
    piotroski: {
      label: "Piotroski F-Score",
      display: "8/9",
      value: 8,
      min: 0,
      max: 9,
      bands: ["脆弱", "偏弱", "中性", "稳健", "强"],
      verdict: "强",
      note: "同比改善信号几乎全绿",
      explain:
        "由 9 项会计信号构成的评分，覆盖盈利性、杠杆与经营效率的同比改善方向。8 分意味着几乎所有信号都在改善，但该指标对高增长周期股容易给出阶段性高分。",
    },
    altman: {
      label: "Altman Z-Score",
      display: "9.62",
      value: 9.62,
      min: 0,
      max: 15,
      bands: ["危险区", "灰色区", "安全区"],
      verdict: "安全区",
      note: "模型口径下财务困境风险低",
      explain:
        "高于 2.99 属于传统意义上的「安全区」。该模型基于营运资本、留存收益、盈利能力与市值/负债比等比率，市值上涨本身会推高该分数，需注意其对股价的敏感性。",
    },
    subScores: [
      { label: "估值与模型比较", score: 2, max: 5, grade: "偏弱", note: "市盈率处于近三年 78% 分位，估值缓冲较薄。" },
      { label: "净资产收益率", score: 4, max: 5, grade: "稳健", note: "27.64% 的净资产收益率处于高位，但由高增长驱动。" },
      { label: "总资产收益率", score: 4, max: 5, grade: "稳健", note: "14.9% 的总资产收益率随产能扩张有摊薄压力。" },
      { label: "盈利与价格匹配", score: 3, max: 5, grade: "合理", note: "盈利增速远高于股价涨幅，但预期已前置。" },
      { label: "债务负担", score: 4, max: 5, grade: "稳健", note: "资产负债率 30.11%，有息负债规模可控。" },
    ],
    methodology: [
      "取最近四个季度的定期报告数据，统一到可比口径。",
      "分别计算盈利能力、资产负债表与估值三组子分，每组 1–5 分。",
      "按固定权重加权，映射到 0–100 分与 A–F 字母评级。",
      "Piotroski F-Score 与 Altman Z-Score 独立计算，不参与加权，仅作为交叉验证。",
      "任一子项数据缺失时该项不计分，并在界面上标注为「—」。",
    ],
    caveat:
      "这些是第三方模型分，适合用来定位强项与压力点，不是信用评级，也不是买卖信号。对处于高增长阶段的周期股，模型分容易在景气顶部给出偏高结果。",
  },
};
