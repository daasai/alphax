import { mkdirSync, writeFileSync } from "fs";
import path from "path";
import OpenAI from "openai";

async function main() {
  const outDir = path.join(process.cwd(), "scripts", "out");
  mkdirSync(outDir, { recursive: true });
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    const report = {
      status: "skipped",
      reason: "DEEPSEEK_API_KEY not set",
      fallback: "deterministic planner",
    };
    writeFileSync(path.join(outDir, "deepseek-probe.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  const client = new OpenAI({
    apiKey,
    baseURL: process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com/beta",
  });

  try {
    const completion = await client.chat.completions.create({
      model: process.env.DEEPSEEK_MODEL ?? "deepseek-chat",
      messages: [
        { role: "system", content: "Return tool call only." },
        { role: "user", content: "筛选通信设备 PE 低于 40" },
      ],
      tools: [
        {
          type: "function",
          function: {
            name: "emit_query_plan",
            strict: true,
            description: "Emit plan",
            parameters: {
              type: "object",
              additionalProperties: false,
              required: ["kind", "limit"],
              properties: {
                kind: { type: "string", enum: ["screen", "clarify"] },
                limit: { type: "integer" },
              },
            },
          },
        },
      ],
      tool_choice: { type: "function", function: { name: "emit_query_plan" } },
    });

    const call = completion.choices[0]?.message?.tool_calls?.[0];
    const report = {
      status: "ok",
      strictToolCalling: Boolean(call),
      model: process.env.DEEPSEEK_MODEL ?? "deepseek-chat",
      sampleArguments: call && call.type === "function" ? call.function.arguments : null,
    };
    writeFileSync(path.join(outDir, "deepseek-probe.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  } catch (e) {
    const report = {
      status: "failed",
      error: e instanceof Error ? e.message : String(e),
      fallback: "deterministic planner",
    };
    writeFileSync(path.join(outDir, "deepseek-probe.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    process.exitCode = 2;
  }
}

main();
