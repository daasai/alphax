/**
 * 比亚迪 002594.SZ — 关系：仅自选（9 tab，无「我的持仓」）
 * 同时用于覆盖降级形态：信号未就绪、薪酬未披露、字段无数据。
 * 来源标注：巨潮资讯（定期报告）/ 交易所公告 / 卖方一致预期聚合 / 第三方模型分
 * 数据为 fixture，用于交互复刻，不作为投资依据。
 */

import type { CompanyProfile } from "../types";

export const PROFILE_002594: CompanyProfile = {
  relations: ["following"],
  providers: ["巨潮资讯", "交易所公告", "一致预期聚合", "第三方模型分"],
  identity: {
    tsCode: "002594.SZ",
    name: "比亚迪",
    sector: "可选消费",
    industry: "汽车 · 整车制造",
    exchangeLabel: "深圳证券交易所 主板",
    website: "www.bydglobal.com",
    marketStatus: "closed",
    updatedAt: "2026-08-07 15:00 收盘",
    asOf: "2026-08-09",
    marketCap: "7,516.4 亿",
    price: 258.4,
    changeAbs: -2.93,
    changePct: -1.12,
  },

  bottomLine: {
    headline: "销量创新高但单车利润承压，出口占比成为新变量。",
    quickRead:
      "最近一季营收同比 +18.6%，但归母净利润同比 -4.2%，单车净利从 8,640 元回落至 7,120 元。国内价格竞争与海外产能建设投入同时挤压利润率。出口销量占比从 12.4% 提升至 21.8%。",
    take:
      "这是一个「量在增、价在降」的组合。分歧不在市占率，而在利润率触底时点：国内市场份额已高，进一步增长依赖出口与高端化，而两者都需要前置投入。需要盯的是季度单车净利与海外工厂产能利用率。",
    signals: [
      {
        id: "analyst",
        label: "一致预期",
        verdict: "分歧较大",
        anchor: "31 家覆盖 · 均值较现价 +9.4%",
      },
      {
        id: "news",
        label: "消息面",
        verdict: "中性偏谨慎",
        anchor: "本周 14 条 · 4 正面 / 6 谨慎 / 4 中性",
      },
      // 降级形态：第三方模型分尚未刷新
      { id: "health", label: "财务体检", verdict: null, anchor: null },
      { id: "smartMoney", label: "主要股东", verdict: null, anchor: null },
    ],
  },

  performance: {
    headline: "三个月回落 8.6%，跑输沪深300。",
    subtitle: "价格、区间回报与风险一屏看完",
    benchmarkLabel: "沪深300",
    defaultPeriod: "3M",
    priceChangePct: -8.64,
    relativePct: -10.57,
    returns: [
      { period: "1WK", self: -2.14, benchmark: 0.86, relative: -3.0 },
      { period: "1M", self: -5.42, benchmark: 1.42, relative: -6.84 },
      { period: "3M", self: -8.64, benchmark: 1.93, relative: -10.57 },
      { period: "YTD", self: -14.26, benchmark: 4.51, relative: -18.77 },
      { period: "1Y", self: 6.42, benchmark: 8.72, relative: -2.3 },
      { period: "3YR", self: 24.86, benchmark: -2.14, relative: 27.0 },
      { period: "ALL", self: 3286.4, benchmark: 268.4, relative: 3018.0 },
    ],
    range52w: { low: 218.6, high: 342.8, positionPct: 32.0 },
    risk: {
      beta: "1.24",
      vol3m: "34.62%",
      sharpe3m: "-0.86",
      maxDrawdown: "48.62%",
      volume: "2,846 万股",
      avgVolume: "3,124 万股",
    },
    riskNote: "波动高于沪深300（偏高贝塔）。近三个月成交较该股常态略萎缩。",
  },

  basics: {
    headline: "比亚迪是 7,516 亿市值的整车厂，员工约 96.8 万人。",
    subtitle: "主营构成、管理层，以及它在市场中的位置",
    context: [
      "以 7,516 亿市值计属于超大盘，位居 A 股汽车板块首位。",
      "2011 年 6 月上市 —— 在公开市场约 15 年（深圳证券交易所主板）。",
      "创始人自设立以来持续任董事长，管理层结构稳定。",
    ],
    description:
      "公司主营新能源汽车与燃油汽车的研发、生产与销售，同时经营手机部件及组装业务、二次充电电池及光伏业务。汽车业务覆盖王朝、海洋、腾势、方程豹、仰望等品牌，价格带自十万元以下延伸至百万元级。公司自研并自产动力电池、电控、电机等核心部件，垂直整合程度在行业内较高，这使其在成本端有优势，但也意味着产能扩张的资本开支强度较大。海外业务通过整车出口与本地建厂两条路径推进，涉及关税、认证与渠道建设的多重不确定性。",
    leadership: [
      { name: "王传福", title: "董事长、总裁", pay: "742.6 万元（2025 年报）" },
      { name: "李柯", title: "执行副总裁", pay: "486.2 万元（2025 年报）" },
      // 降级形态：薪酬未披露
      { name: "廉玉波", title: "首席科学家、副总裁", pay: null },
      { name: "周亚男", title: "财务总监", pay: null },
    ],
    glance: [
      { label: "总市值", value: "7,516.4 亿" },
      { label: "员工人数", value: "968,342" },
      { label: "注册地", value: "广东省深圳市坪山区" },
      { label: "上市时间", value: "2011 年 6 月" },
      { label: "交易所", value: "深圳证券交易所 主板" },
    ],
    tags: ["可选消费", "汽车 · 整车制造", "www.bydglobal.com"],
  },

  news: {
    headline: "本周 14 条消息中性偏谨慎 —— 集中在价格策略与出口。",
    sentimentSummary: "整体中性偏谨慎 —— 本周 14 条 · 4 正面 / 6 谨慎 / 4 中性",
    counts: { upbeat: 4, cautious: 6, neutral: 4, total: 14 },
    items: [
      {
        id: "n1",
        source: "巨潮资讯",
        date: "2026-08-08",
        sentiment: "neutral",
        official: true,
        title: "比亚迪：2026 年 7 月产销快报",
        summary:
          "7 月新能源汽车销量 42.86 万辆，同比增长 18.2%；其中海外销量 9.34 万辆，占比 21.8%，同比增长 128.4%。",
        url: "http://www.cninfo.com.cn",
      },
      {
        id: "n2",
        source: "深交所公告",
        date: "2026-08-07",
        sentiment: "cautious",
        official: true,
        title: "比亚迪：2026 年半年度报告",
        summary:
          "上半年营业收入 4,286.4 亿元，同比增长 18.6%；归母净利润 168.2 亿元，同比下降 4.2%。毛利率同比下降 2.4 个百分点至 17.8%。",
        url: "http://www.szse.cn",
      },
      {
        id: "n3",
        source: "财经媒体",
        date: "2026-08-07",
        sentiment: "cautious",
        official: false,
        title: "机构观点：单车利润下滑幅度超出部分卖方预期",
        summary:
          "多家机构在半年报点评中下调单车净利假设。该内容为媒体对研报的二次解读，观点不代表本产品结论。",
        url: "https://example.com/news/byd3",
      },
      {
        id: "n4",
        source: "巨潮资讯",
        date: "2026-08-04",
        sentiment: "upbeat",
        official: true,
        title: "比亚迪：关于匈牙利工厂正式投产的公告",
        summary: "匈牙利整车工厂完成产线调试并开始批量生产，设计年产能 15 万辆。",
        url: "http://www.cninfo.com.cn",
      },
    ],
  },

  financials: {
    headline: "最新单季营收同比 +18.6%，达到 2,246.8 亿元，但净利润同比下滑。",
    nextEarnings: {
      period: "2026 年三季度报告",
      date: "2026-10-30",
      timing: "收盘后披露",
      daysUntil: 82,
      epsEstimate: "2.86 元",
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
            values: ["2,246.80亿", "2,039.60亿", "2,486.40亿", "2,012.40亿", "1,894.60亿"],
            yoy: "+18.6%",
          },
          {
            metric: "营业成本",
            values: ["1,846.88亿", "1,662.28亿", "2,003.62亿", "1,608.42亿", "1,512.34亿"],
            yoy: "+22.1%",
          },
          {
            metric: "毛利润",
            values: ["399.92亿", "377.32亿", "482.78亿", "403.98亿", "382.26亿"],
            yoy: "+4.6%",
            note: "17.80% 营收",
          },
          {
            metric: "营业利润",
            values: ["112.46亿", "104.28亿", "168.42亿", "132.86亿", "128.64亿",],
            yoy: "-12.6%",
            note: "5.01% 营收",
          },
          {
            metric: "归母净利润",
            values: ["88.62亿", "79.58亿", "132.46亿", "102.34亿", "92.52亿"],
            yoy: "-4.2%",
            note: "3.94% 营收",
          },
          {
            metric: "每股收益（摊薄）",
            values: ["3.05", "2.74", "4.56", "3.52", "3.18"],
            yoy: "-4.1%",
          },
        ],
        balance: [
          {
            metric: "货币资金",
            values: ["1,286.4亿", "1,142.6亿", "1,342.8亿", "1,024.6亿", "962.4亿"],
            yoy: "+33.7%",
          },
          {
            metric: "存货",
            values: ["986.2亿", "1,024.8亿", "862.4亿", "918.6亿", "846.2亿"],
            yoy: "+16.5%",
          },
          {
            metric: "资产总计",
            values: ["8,624.8亿", "8,246.2亿", "7,986.4亿", "7,486.2亿", "6,842.6亿"],
            yoy: "+26.0%",
          },
          {
            metric: "负债合计",
            values: ["6,124.6亿", "5,846.2亿", "5,624.8亿", "5,286.4亿", "4,862.4亿"],
            yoy: "+25.9%",
          },
          {
            metric: "归母股东权益",
            values: ["2,286.4亿", "2,186.2亿", "2,124.6亿", "1,986.4亿", "1,824.6亿"],
            yoy: "+25.3%",
          },
        ],
        cashflow: [
          {
            metric: "经营活动现金流净额",
            values: ["286.42亿", "142.86亿", "486.24亿", "324.62亿", "268.42亿"],
            yoy: "+6.7%",
          },
          {
            metric: "投资活动现金流净额",
            values: ["-342.86亿", "-286.42亿", "-424.68亿", "-312.46亿", "-286.24亿"],
            yoy: "-19.8%",
          },
          {
            metric: "筹资活动现金流净额",
            values: ["124.68亿", "86.42亿", "-42.86亿", "68.24亿", "42.86亿"],
            yoy: "+190.9%",
          },
          {
            // 降级形态：口径调整导致该期无可比数据
            metric: "自由现金流",
            values: [null, "-143.56亿", "61.56亿", "12.16亿", "-17.82亿"],
            yoy: null,
          },
        ],
      },
      annual: {
        income: [
          {
            metric: "营业总收入",
            values: ["8,432.6亿", "7,024.2亿", "6,023.2亿", "4,240.6亿", "2,161.4亿"],
            yoy: "+20.1%",
          },
          {
            metric: "营业成本",
            values: ["6,924.8亿", "5,642.8亿", "4,786.4亿", "3,428.6亿", "1,824.6亿"],
            yoy: "+22.7%",
          },
          {
            metric: "毛利润",
            values: ["1,507.8亿", "1,381.4亿", "1,236.8亿", "812.0亿", "336.8亿"],
            yoy: "+9.2%",
            note: "17.88% 营收",
          },
          {
            metric: "营业利润",
            values: ["486.24亿", "462.86亿", "382.46亿", "204.68亿", "48.62亿"],
            yoy: "+5.1%",
            note: "5.77% 营收",
          },
          {
            metric: "归母净利润",
            values: ["402.86亿", "386.24亿", "300.42亿", "166.22亿", "30.45亿"],
            yoy: "+4.3%",
            note: "4.78% 营收",
          },
          {
            metric: "每股收益（摊薄）",
            values: ["13.86", "13.28", "10.32", "5.71", "1.05"],
            yoy: "+4.4%",
          },
        ],
        balance: [
          {
            metric: "货币资金",
            values: ["1,342.8亿", "962.4亿", "864.2亿", "514.6亿", "504.6亿"],
            yoy: "+39.5%",
          },
          {
            metric: "存货",
            values: ["862.4亿", "846.2亿", "776.2亿", "790.8亿", "434.2亿"],
            yoy: "+1.9%",
          },
          {
            metric: "资产总计",
            values: ["7,986.4亿", "6,842.6亿", "5,483.2亿", "4,939.6亿", "2,957.8亿"],
            yoy: "+16.7%",
          },
          {
            metric: "负债合计",
            values: ["5,624.8亿", "4,862.4亿", "3,982.6亿", "3,725.2亿", "1,842.6亿"],
            yoy: "+15.7%",
          },
          {
            metric: "归母股东权益",
            values: ["2,124.6亿", "1,824.6亿", "1,242.8亿", "1,024.6亿", "986.4亿"],
            yoy: "+16.4%",
          },
        ],
        cashflow: [
          {
            metric: "经营活动现金流净额",
            values: ["1,286.4亿", "1,124.6亿", "1,697.2亿", "1,408.4亿", "654.6亿"],
            yoy: "+14.4%",
          },
          {
            metric: "投资活动现金流净额",
            values: ["-1,342.8亿", "-1,186.4亿", "-1,208.6亿", "-1,024.6亿", "-462.8亿"],
            yoy: "-13.2%",
          },
          {
            metric: "筹资活动现金流净额",
            values: ["186.42亿", "142.68亿", "-86.24亿", "24.68亿", "312.46亿"],
            yoy: "+30.7%",
          },
          {
            metric: "自由现金流",
            values: ["-56.4亿", "-61.8亿", "488.6亿", "383.8亿", "191.8亿"],
            yoy: "+8.7%",
          },
        ],
      },
    },
    revenueTrend: [
      { label: "24Q4", value: 1894.6 },
      { label: "25Q1", value: 1786.4 },
      { label: "25Q2", value: 1894.6 },
      { label: "25Q3", value: 2012.4 },
      { label: "25Q4", value: 2486.4 },
      { label: "26Q1", value: 2039.6 },
      { label: "26Q2", value: 2246.8 },
    ],
    revenueMix: {
      window: "最近四个季度",
      byProduct: [
        { label: "汽车及相关产品", sharePct: 79, value: "6,661.8亿" },
        { label: "手机部件及组装", sharePct: 19, value: "1,602.2亿" },
        { label: "二次充电电池及光伏", sharePct: 2, value: "168.6亿" },
      ],
      byGeography: [
        { label: "中国大陆", sharePct: 72, value: "6,071.5亿" },
        { label: "亚太（除中国）", sharePct: 12, value: "1,011.9亿" },
        { label: "欧洲", sharePct: 10, value: "843.3亿" },
        { label: "美洲及其他", sharePct: 6, value: "505.9亿" },
      ],
    },
    trackRecord: [
      { period: "2026-08", actual: "3.05", estimate: "3.42", surprise: "-10.8% 低于预期" },
      { period: "2026-04", actual: "2.74", estimate: "2.86", surprise: "-4.2% 低于预期" },
      { period: "2025-10", actual: "3.52", estimate: "3.38", surprise: "+4.1% 超预期" },
      { period: "2025-08", actual: "3.18", estimate: "3.24", surprise: "-1.9% 低于预期" },
    ],
    ratioGroups: [
      {
        id: "valuation",
        label: "估值",
        prompt: "市场已经把什么预期打进价格了？",
        items: [
          { label: "市盈率 TTM", value: "18.6×" },
          { label: "市销率", value: "0.9×" },
          { label: "市净率", value: "3.3×" },
          { label: "EV/EBITDA", value: "8.4×" },
        ],
      },
      {
        id: "profitability",
        label: "盈利能力",
        prompt: "利润率讲的是好故事吗？",
        items: [
          { label: "毛利率", value: "17.80%" },
          { label: "净利率", value: "3.94%" },
          { label: "净资产收益率", value: "18.42%" },
          { label: "投入资本回报率", value: "9.86%" },
        ],
      },
      {
        id: "liquidity",
        label: "偿债能力",
        prompt: "近期到期的债务撑得住吗？",
        items: [
          { label: "流动比率", value: "0.8×" },
          { label: "速动比率", value: "0.6×" },
        ],
      },
      {
        id: "leverage",
        label: "杠杆",
        prompt: "债务带来多少财务风险？",
        items: [
          { label: "资产负债率", value: "71.01%" },
          { label: "有息负债/权益", value: "0.4×" },
        ],
      },
    ],
    scoreFootnote: "第三方模型分：综合 B− · Piotroski 5 · Altman Z 1.86",
  },

  ratings: {
    headline: "卖方分歧较大 —— 增持与中性各占约四成。",
    verdict: {
      rating: "增持",
      analystCount: 31,
      sourceCount: 6,
      updatedAt: "2026-08-09",
      avgTarget: "282.68",
      impliedPct: "+9.4%",
      rangeLow: "196.00",
      rangeHigh: "386.00",
      rangeLowPct: "-24.1%",
      rangeHighPct: "+49.4%",
    },
    distribution: {
      now: 258,
      avg: 283,
      axisMin: 180,
      axisMax: 400,
      buy: 13,
      hold: 14,
      sell: 4,
      rangeLow: 196,
      rangeHigh: 386,
      note:
        "近 31 家机构的 12 个月预期。悬停查看机构与评级。阴影带表示预期密集区。此为第三方聚合，非本产品结论。",
      clusterNote: "262–304 区间聚集了 31 份预期中的 11 份。",
      dots: [
        { firm: "中信证券研究", rating: "增持", target: 324, date: "2026-08-08" },
        { firm: "中金公司研究", rating: "中性", target: 268, date: "2026-08-08" },
        { firm: "华泰证券研究", rating: "增持", target: 302, date: "2026-08-07" },
        { firm: "国泰君安研究", rating: "中性", target: 262, date: "2026-08-07" },
        { firm: "招商证券研究", rating: "减持", target: 214, date: "2026-08-06" },
        { firm: "东吴证券研究", rating: "买入", target: 386, date: "2026-08-05" },
      ],
    },
    camps: [
      {
        id: "bulls",
        label: "乐观派",
        sharePct: 42,
        analysts: 13,
        avgTarget: "316.24",
        thesis:
          "赌的是出口撑起第二增长曲线：海外单车售价与毛利显著高于国内，随匈牙利、泰国工厂爬坡，出口占比提升本身就能修复整体利润率。",
      },
      {
        id: "holds",
        label: "中性派",
        sharePct: 45,
        analysts: 14,
        avgTarget: "266.42",
        thesis:
          "赌的是利润率还要磨底：认可销量与份额，但认为国内价格战尚未结束，海外产能又处在投入期，短期内难以看到单车利润拐点。",
      },
      {
        id: "bears",
        label: "谨慎派",
        sharePct: 13,
        analysts: 4,
        avgTarget: "212.68",
        thesis:
          "赌的是高杠杆放大周期风险：71% 的资产负债率与 0.8 的流动比率意味着一旦销量增速回落，现金流对资本开支的覆盖会迅速吃紧。",
      },
    ],
    streetMoves: [
      {
        id: "m1",
        kind: "lowered",
        firm: "中金公司研究",
        from: "296.00",
        to: "268.00",
        deltaPct: "-9.5%",
        date: "2026-08-08",
      },
      {
        id: "m2",
        kind: "lowered",
        firm: "国泰君安研究",
        from: "288.00",
        to: "262.00",
        deltaPct: "-9.0%",
        date: "2026-08-07",
      },
      {
        id: "m3",
        kind: "raised",
        firm: "东吴证券研究",
        from: "362.00",
        to: "386.00",
        deltaPct: "+6.6%",
        date: "2026-08-05",
      },
      {
        id: "m4",
        kind: "lowered",
        firm: "招商证券研究",
        from: "242.00",
        to: "214.00",
        deltaPct: "-11.6%",
        date: "2026-08-06",
      },
    ],
  },

  estimates: {
    headline: "卖方预期下一报告期每股收益 2.86 元，较最近一期（3.05 元）小幅回落。",
    nextEarnings: {
      period: "2026 年三季度报告",
      date: "2026-10-30",
      timing: "收盘后披露",
      daysUntil: 82,
      epsEstimate: "2.86 元",
    },
    periodChips: {
      quarterly: ["26Q3", "26Q4", "27Q1", "27Q2"],
      annual: ["2026", "2027", "2028"],
    },
    consensus: {
      period: "26Q3",
      eps: "2.86 元",
      bandNote: "预期区间偏宽（离散度 31.2%）",
      analystCount: 26,
      low: "2.24",
      mid: "2.86",
      high: "3.48",
    },
    comparison: [
      {
        metric: "每股收益",
        reported: "3.05",
        consensus: "2.86",
        impliedGrowth: "-6.2%",
        uncertainty: "宽",
        analysts: 26,
      },
      {
        metric: "营业总收入",
        reported: "2,246.80亿",
        consensus: "2,486.40亿",
        impliedGrowth: "+10.7%",
        uncertainty: "中",
        analysts: 28,
      },
      {
        metric: "归母净利润",
        reported: "88.62亿",
        consensus: "83.24亿",
        impliedGrowth: "-6.1%",
        uncertainty: "宽",
        analysts: 24,
      },
      {
        metric: "EBITDA",
        reported: null,
        consensus: "342.86亿",
        impliedGrowth: "—",
        uncertainty: "宽",
        analysts: 11,
      },
    ],
    trackRecord: [
      { period: "2026-08", actual: "3.05", estimate: "3.42", surprise: "-10.8% 低于预期" },
      { period: "2026-04", actual: "2.74", estimate: "2.86", surprise: "-4.2% 低于预期" },
      { period: "2025-10", actual: "3.52", estimate: "3.38", surprise: "+4.1% 超预期" },
      { period: "2025-08", actual: "3.18", estimate: "3.24", surprise: "-1.9% 低于预期" },
    ],
  },

  ownership: {
    headline: "基金小幅减仓，陆股通净流出，董监高无变动。",
    subtitle: "谁在买卖这只股票？",
    quickRead:
      "三条资金线索方向一致偏弱：基金季报口径持股市值合计 1,246 亿元，环比 -184 亿元；董监高本期无增减持记录；陆股通持股比例 6.24%，季度下降 0.86 个百分点。",
    sections: [
      { id: "part1", part: "第 1 部分", label: "基金与机构持仓" },
      { id: "part2", part: "第 2 部分", label: "董监高增减持" },
      { id: "part3", part: "第 3 部分", label: "陆股通持股" },
    ],
    institutional: {
      stakeChange: "-184.2亿",
      ownershipPct: "16.58%",
      fundsReporting: "1,468 只基金披露",
      totalStake: "1,246.20亿",
      newCount: 124,
      increasedCount: 386,
      reducedCount: 742,
      closedCount: 216,
      netNote: "净活动：-448 只基金（按只数计，非金额）",
      holders: [
        { name: "香港中央结算有限公司（陆股通）", shares: "1.81 亿股", value: "467.70亿", change: "-12.1%" },
        { name: "比亚迪投资有限公司", shares: "5.42 亿股", value: "1,400.53亿", change: "0.0%" },
        { name: "王传福", shares: "5.24 亿股", value: "1,354.02亿", change: "0.0%" },
        { name: "易方达蓝筹精选混合", shares: "1,842 万股", value: "47.60亿", change: "-8.4%" },
        { name: "华夏新能源车 ETF", shares: "1,286 万股", value: "33.23亿", change: "+2.6%" },
      ],
    },
    insider: {
      buys: 0,
      sells: 0,
      netShares: "0",
      keyInsiders: [
        { initials: "王", name: "王传福", titles: "董事长、总裁", net: "无变动", filings: [] },
        { initials: "李", name: "李柯", titles: "执行副总裁", net: "无变动", filings: [] },
      ],
    },
    northbound: {
      label: "陆股通持股",
      holdingPct: "6.24%",
      changeNote: "季度 -0.86 个百分点",
      note:
        "陆股通持股为交易所每日披露的托管数据，反映境外资金通过互联互通机制的持股比例。该数据为事实披露，不构成投资建议。",
      rows: [
        { date: "2026-08-08", sharesPct: "6.24%", delta: "-0.06pct" },
        { date: "2026-08-07", sharesPct: "6.30%", delta: "-0.12pct" },
        { date: "2026-08-06", sharesPct: "6.42%", delta: "-0.04pct" },
        { date: "2026-08-05", sharesPct: "6.46%", delta: "+0.02pct" },
      ],
    },
  },

  health: {
    headline: "第三方模型给出 B− 的财务体检结果 —— 杠杆是主要压力点。",
    composite: {
      label: "综合评级",
      display: "B−",
      value: 62,
      min: 0,
      max: 100,
      bands: ["F–D", "C", "B", "A"],
      verdict: "中等",
      note: "估值便宜、杠杆偏高",
      explain:
        "由盈利能力、资产负债表与估值三组子分加权得到的字母评级。第三方模型把多项自动化检查折叠成一个 A–F 风格的等级，用于快速定位强项与压力点。",
    },
    piotroski: {
      label: "Piotroski F-Score",
      display: "5/9",
      value: 5,
      min: 0,
      max: 9,
      bands: ["脆弱", "偏弱", "中性", "稳健", "强"],
      verdict: "中性",
      note: "信号涨跌互现",
      explain:
        "由 9 项会计信号构成的评分，覆盖盈利性、杠杆与经营效率的同比改善方向。5 分意味着改善与恶化的项目数量接近。",
    },
    altman: {
      label: "Altman Z-Score",
      display: "1.86",
      value: 1.86,
      min: 0,
      max: 15,
      bands: ["危险区", "灰色区", "安全区"],
      verdict: "灰色区",
      note: "模型口径下需持续跟踪",
      explain:
        "1.81 至 2.99 之间为传统意义上的「灰色区」。该模型对资本密集、高负债的制造业普遍给出偏低数值，需结合行业中位数而非绝对阈值理解。",
    },
    subScores: [
      { label: "估值与模型比较", score: 4, max: 5, grade: "稳健", note: "市销率 0.9×，估值处于近五年低分位。" },
      { label: "净资产收益率", score: 4, max: 5, grade: "稳健", note: "18.42% 的净资产收益率，但部分来自高杠杆。" },
      { label: "总资产收益率", score: 2, max: 5, grade: "偏弱", note: "4.7% 的总资产收益率反映资产周转压力。" },
      { label: "盈利与价格匹配", score: 3, max: 5, grade: "合理", note: "盈利增速放缓，但估值已同步回落。" },
      { label: "债务负担", score: 1, max: 5, grade: "弱", note: "资产负债率 71.01%，流动比率 0.8×，缓冲较薄。" },
    ],
    methodology: [
      "取最近四个季度的定期报告数据，统一到可比口径。",
      "分别计算盈利能力、资产负债表与估值三组子分，每组 1–5 分。",
      "按固定权重加权，映射到 0–100 分与 A–F 字母评级。",
      "Piotroski F-Score 与 Altman Z-Score 独立计算，不参与加权，仅作为交叉验证。",
      "任一子项数据缺失时该项不计分，并在界面上标注为「—」。",
    ],
    caveat:
      "这些是第三方模型分，适合用来定位强项与压力点，不是信用评级，也不是买卖信号。资本密集型制造业的杠杆指标需与行业中位数对比，不宜直接套用通用阈值。",
  },
};
