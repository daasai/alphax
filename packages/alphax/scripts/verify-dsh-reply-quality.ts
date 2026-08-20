import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { dshGoldenCases } from "@/lib/evals/dsh/cases";
import { buildQualityReport } from "@/lib/evals/dsh/report";
import { runQualityEvaluation } from "@/lib/evals/dsh/runner";
import { buildAutomatedReviewProof } from "@/lib/evals/dsh/automatedReview";
import { composeEtfAnswer } from "@/lib/agent/composeAnswer";
import { ManagedPiAdapter } from "@/lib/runtime/managedPiAdapter";
import { ProcessPiWorkerTransport } from "@/lib/runtime/pi/processTransport";

async function main() {
  const root = resolve(process.cwd(), "../..");
  const output = resolve(root, "artifacts/agentic/004-managed-dsh-runtime/reply-quality");
  const versions = { commit: process.env.GIT_COMMIT ?? "working-tree", runtime: "runtime-double+managed-pi@0.84.2", profile: "alpha-readonly@1", model: "fixture@1", prompt: "runtime-eval@2", rubric: "reply-quality@1", data: "etf-fixture@1", evaluator: "alpha-eval@1" };
  const doubleEvaluation = await runQualityEvaluation(dshGoldenCases, versions);
  const piEvaluation = await runQualityEvaluation(dshGoldenCases, versions, ({ testCase, artifactId }) => {
    const secret = `eval-secret-${testCase.id}-004`;
    const transport = new ProcessPiWorkerTransport({
      workerEntrypoint: resolve(process.cwd(), "runtime-workers/pi-worker.mjs"),
      nodeExecutable: process.execPath,
      environment: { ALPHA_PI_ATTESTATION_SECRET: secret },
      toolHandler: async (request) => {
        if (request.toolId !== "compare_etf") throw new Error("TOOL_NOT_GRANTED");
        if (testCase.fault === "tool-failure") throw new Error("TOOL_FAILED");
        const answer = composeEtfAnswer(testCase.context as never, artifactId);
        const proposed = testCase.fault === "invalid-proposal"
          ? { ...answer, components: [{ type: "unknown" }] }
          : answer;
        return { content: "AlphaX Fixture 计算完成。", answer: proposed, evidence: { source: "etf-fixture@1" } };
      },
    });
    return new ManagedPiAdapter({ transport, attestationSecret: secret });
  });
  const evaluation = {
    ...doubleEvaluation,
    generatedAt: new Date().toISOString(),
    results: [...doubleEvaluation.results, ...piEvaluation.results],
    hardGatePassed: doubleEvaluation.hardGatePassed && piEvaluation.hardGatePassed,
  };
  evaluation.automatedReview = buildAutomatedReviewProof(evaluation.results, evaluation.hardGatePassed, evaluation.generatedAt);
  const { manifest, html } = buildQualityReport(evaluation);
  await mkdir(output, { recursive: true });
  await writeFile(resolve(output, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  await writeFile(resolve(output, "report.html"), html, "utf8");
  console.log(JSON.stringify({ ok: manifest.automatedReview.approvalReady, hardGatePassed: manifest.hardGatePassed, automatedReview: manifest.automatedReview, runtimeKinds: [...new Set(manifest.results.map((item) => item.runtimeKind))], cases: manifest.results.length, output }, null, 2));
  if (!manifest.automatedReview.approvalReady) process.exitCode = 1;
}

void main();
