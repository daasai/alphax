import { QUICK_ANSWERS, RESEARCH_STAGES } from "./mockData";
import type { AskIntent, MonitorDraft, QuickAnswer, ResearchPlan } from "./types";

export function classifyIntent(text: string): AskIntent {
  const q = text.trim().toLowerCase();
  if (q.includes("引导") || q.includes("guide") || q.includes("好股票") || q.includes("不知道")) {
    return "guide";
  }
  if (q.includes("复核") || q.includes("今天有哪些变化") || q.includes("新证据")) {
    return "review";
  }
  if (
    q.includes("提醒") ||
    q.includes("低于") ||
    q.includes("超过") ||
    q.includes("以后") ||
    q.includes("条件") ||
    (q.includes("时") && (q.includes("下滑") || q.includes("下降")))
  ) {
    return "monitor";
  }
  if (
    q.includes("毛利率") ||
    q.includes("四季度") ||
    q.includes("几季") ||
    q.includes("趋势") ||
    q.includes("公告") ||
    q.includes("讲了什么") ||
    q.includes("暴露") ||
    q.includes("多少") ||
    q.includes("中报")
  ) {
    return "quick";
  }
  if (q.includes("比较") || q.includes("vs") || q.includes("对照")) {
    return "compare";
  }
  if (
    q.includes("验证") ||
    q.includes("叙事") ||
    q.includes("是否") ||
    q.includes("为什么") ||
    q.includes("假设") ||
    q.includes("框架") ||
    q.includes("反方") ||
    q.includes("研究")
  ) {
    return "plan";
  }
  if (q.includes("新易盛") || q.includes("中际旭创") || q.includes("寒武纪") || q.includes("300502")) {
    return "quick";
  }
  if (q.length > 12) return "plan";
  return "generic";
}

export function getStages(intent: AskIntent): string[] | null {
  if (intent === "generic" || intent === "guide") return ["回顾你的目标", "准备澄清问题"];
  if (intent === "quick") return ["识别对象与时间", "核对数据口径", "生成核查组件"];
  if (intent === "monitor") return ["编译关注条件", "检查可监测性"];
  return RESEARCH_STAGES;
}

export function buildQuickAnswer(text: string): QuickAnswer | null {
  const hit = QUICK_ANSWERS.find((a) => a.match(text));
  return hit?.answer ?? null;
}

export function buildMonitorDraft(text: string): MonitorDraft {
  if (text.includes("毛利率")) {
    return {
      rawText: text,
      object: "新易盛 · 高速率产品线",
      metric: "毛利率环比",
      threshold: "连续两季下滑 或 单季下滑 > 2pct",
      sourceScope: "公司定期报告附注",
      unmonitorable: "同业可比口径需人工核对；管理层口头解释不可自动监测",
    };
  }
  return {
    rawText: text,
    object: "根据问题识别的公司/主题",
    metric: "待确认指标",
    threshold: "待用户确认阈值",
    sourceScope: "公开披露优先",
    unmonitorable: "未指定明确数值口径时无法自动监测",
  };
}

export function buildPlan(question: string): ResearchPlan {
  if (question.includes("高股息") || question.includes("金融能源")) {
    return {
      understanding: "在沪深 300 高股息公司中，建立一个剔除金融、能源集中暴露的持续研究框架。",
      objects: "沪深 300 股息率前 50；剔除金融、能源",
      premisesToVerify: ["股息来自自由现金流而非举债", "行业集中度未被隐性放大"],
      sourceScope: "公司定期报告、股息公告；公开披露优先",
      gaps: "自由现金流行业中位数基准尚未建立",
      artifacts: ["当前结论", "支持证据", "反方与限制", "未知项", "穿透对照表"],
      strategyLens: "未选择（可新建「高股息纪律」草稿）",
    };
  }
  if (question.includes("新易盛") || question.includes("高速")) {
    return {
      understanding: "验证新易盛盈利兑现是否仍支持你关注的高速互连叙事。",
      objects: "新易盛；对照：中际旭创；上游：云厂商资本开支",
      premisesToVerify: [
        "高速率光模块需求仍在扩张",
        "毛利率维持既定区间",
        "供给格局未恶化",
        "CSP 资本开支指引未被下修",
      ],
      sourceScope: "公司定期披露、电话会纪要、已授权行业研究",
      gaps: "1.6T 切换对毛利率的中期影响数据不足",
      artifacts: ["当前结论", "支持证据", "反方与限制", "未知项", "同业比较表"],
      strategyLens: "可关联「高速互联持仓方法」",
    };
  }
  return {
    understanding: `将你的问题理解为一项可持续维护的研究：${question.slice(0, 80)}`,
    objects: "根据上下文识别的主题/公司；发送前可在对象抽屉调整",
    premisesToVerify: ["核心驱动仍成立", "关键盈利/经营指标未系统性恶化", "集中暴露可控"],
    sourceScope: "公开披露 + 已授权来源；排除未授权转载",
    gaps: "部分第三方估算口径未公开",
    artifacts: ["当前结论", "支持证据", "反方与限制", "未知项"],
    strategyLens: "本次可不使用研究方法，或以探索草稿开始",
  };
}

export function buildGuideReply() {
  return {
    clarification:
      "你的问题偏含混。请先确认：是快速核查一个事实/趋势，验证已有主题假设，还是设置一条关注条件？",
    followUps: [
      "过去四季度新易盛毛利率怎样？",
      "验证国产 AI 算力增长假设是否仍成立",
      "毛利率连续两季下滑时提醒我",
      "今天有哪些变化值得我复核？",
    ],
  };
}
