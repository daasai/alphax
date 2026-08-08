import { createDeterministicPlanner } from "@/lib/ai/deterministicPlanner";
import { createLlmPlanner } from "@/lib/ai/llmPlanner";
import { createResearchEngine } from "@/lib/engine/researchEngine";
import { createMemoryRunStore } from "@/lib/runtime/runStore";
import { formatCompiledCriteria } from "@/lib/formatCriteria";
import {
  PROMPT_VERSION,
  type QueryPlan,
  type ResearchContext,
  type ResearchResult,
} from "@/lib/domain/types";
import { sha256 } from "@/lib/utils/hash";

export interface AskResearchResult {
  runId: string;
  result: ResearchResult;
  stages: string[];
  plan: QueryPlan;
  compiledCriteria: string[];
  providerMode: string;
}

export async function askResearch(
  input: string,
  context: ResearchContext = {},
): Promise<AskResearchResult> {
  const useLlm = process.env.USE_LLM_PLANNER === "true";
  const planner = useLlm ? createLlmPlanner() : createDeterministicPlanner();
  const engine = createResearchEngine();
  const runs = createMemoryRunStore();
  const stages: string[] = [];
  const started = Date.now();
  const stageTimings = { fetching: 0, calculating: 0 };

  const { runId } = await runs.create({
    userInput: input,
    userInputHash: sha256(input),
    promptVersion: PROMPT_VERSION,
    model: useLlm ? process.env.DEEPSEEK_MODEL ?? "deepseek-chat" : "deterministic",
  });

  stages.push("解析意图与对象");
  await runs.update(runId, {
    status: "planning",
    timelineEvent: { at: new Date().toISOString(), status: "planning" },
  });

  const plan = await planner.plan(input, context);
  const planningMs = Date.now() - started;
  await runs.update(runId, {
    planJson: plan,
    status: plan.kind === "clarify" ? "needs_clarification" : "executing",
    stageLatencies: { planning: planningMs },
    timelineEvent: {
      at: new Date().toISOString(),
      status: plan.kind === "clarify" ? "needs_clarification" : "executing",
      note: plan.kind,
    },
  });

  if (plan.kind !== "clarify") stages.push("执行确定性查询");
  stages.push(plan.kind === "clarify" ? "请求澄清" : "生成可核查结果");

  await runs.update(runId, {
    status: "composing",
    timelineEvent: { at: new Date().toISOString(), status: "composing" },
  });

  const result = await engine.execute(plan, { ...context, stageTimings });
  const totalMs = Date.now() - started;
  await runs.update(runId, {
    status: "completed",
    resultHash: sha256(JSON.stringify(result.facts)),
    latencyMs: totalMs,
    stageLatencies: {
      planning: planningMs,
      fetching: stageTimings.fetching,
      calculating: stageTimings.calculating,
      total: totalMs,
    },
    timelineEvent: { at: new Date().toISOString(), status: "completed" },
  });

  const providerMode = process.env.MARKET_DATA_PROVIDER ?? "fixture";

  return {
    runId,
    result: { ...result, runId },
    stages,
    plan,
    compiledCriteria: formatCompiledCriteria(plan),
    providerMode,
  };
}
