import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import {
  ROOT,
  changedPaths,
  deliveryFor,
  featureIdFromArgs,
  git,
  projectConfig,
  reportPath,
  run,
  scopePaths,
  writeJson,
} from "./lib.mjs";

const featureId = featureIdFromArgs();
if (!featureId) throw new Error("Feature ID is required.");
const { feature, value: delivery } = deliveryFor(featureId);
const classify = run("risk", process.execPath, ["scripts/agentic/classify-change.mjs", feature.id], { capture: true });
if (![0, 4].includes(classify.exitCode)) throw new Error(classify.stderr || "Risk classification failed.");
const risk = JSON.parse(classify.stdout);
const config = projectConfig();
const evidenceDir = resolve(ROOT, config.paths.artifacts, feature.id);
const reports = existsSync(evidenceDir)
  ? readdirSync(evidenceDir)
      .filter((name) => name.startsWith("verify-") && name.endsWith(".json"))
      .map((name) => JSON.parse(readFileSync(resolve(evidenceDir, name), "utf8")))
  : [];
const replyQualityManifestPath = resolve(evidenceDir, "reply-quality/manifest.json");
const replyQualityReportPath = resolve(evidenceDir, "reply-quality/report.html");
const replyQuality = existsSync(replyQualityManifestPath)
  ? JSON.parse(readFileSync(replyQualityManifestPath, "utf8"))
  : null;
const liveModelFixtureManifestPath = resolve(evidenceDir, "live-model-fixture/manifest.json");
const liveModelFixtureReportPath = resolve(evidenceDir, "live-model-fixture/report.html");
const liveModelFixture = existsSync(liveModelFixtureManifestPath)
  ? JSON.parse(readFileSync(liveModelFixtureManifestPath, "utf8"))
  : null;
const metricsPath = resolve(evidenceDir, "metrics.json");
const schedulePath = resolve(feature.dir, "schedule.json");

const manifest = {
  schemaVersion: 1,
  featureId: feature.id,
  generatedAt: new Date().toISOString(),
  git: {
    commit: git(["rev-parse", "HEAD"]).trim(),
    branch: git(["branch", "--show-current"]).trim(),
    changedPaths: scopePaths(changedPaths(), delivery),
  },
  risk: risk.effective,
  plannedRisk: risk.planned,
  actualRisk: risk.actual,
  specArtifacts: ["spec.md", "plan.md", "tasks.md", "context.md", "delivery.json"].map((name) => ({
    name,
    present: existsSync(resolve(feature.dir, name)),
  })),
  reports: reports.map((report) => ({
    mode: report.mode,
    ok: report.ok,
    generatedAt: report.generatedAt,
    path: reportPath(feature.id, report.mode),
  })),
  replyQuality: {
    manifestPresent: Boolean(replyQuality),
    reportPresent: existsSync(replyQualityReportPath),
    hardGatePassed: replyQuality?.hardGatePassed ?? false,
    judgePassed: replyQuality?.automatedReview?.judgePassed ?? false,
    financialEngineeringPassed: replyQuality?.automatedReview?.financialEngineering?.passed ?? false,
    productQualityPassed: replyQuality?.automatedReview?.productQuality?.passed ?? false,
    approvalReady: replyQuality?.automatedReview?.approvalReady ?? false,
    automatedReviewGeneratedAt: replyQuality?.automatedReview?.generatedAt ?? null,
    cases: replyQuality?.results?.length ?? 0,
    runtimeKinds: [...new Set((replyQuality?.results ?? []).map((result) => result.runtimeKind))],
    manifestPath: `${config.paths.artifacts}/${feature.id}/reply-quality/manifest.json`,
    reportPath: `${config.paths.artifacts}/${feature.id}/reply-quality/report.html`,
  },
  liveModelFixture: {
    manifestPresent: Boolean(liveModelFixture),
    reportPresent: existsSync(liveModelFixtureReportPath),
    passed: liveModelFixture?.passed ?? false,
    lane: liveModelFixture?.lane ?? null,
    provider: liveModelFixture?.provider ?? null,
    configuredModel: liveModelFixture?.configuredModel ?? null,
    model: liveModelFixture?.model ?? null,
    modelAliasApplied: liveModelFixture?.modelAliasApplied ?? false,
    modelAvailabilityVerified: liveModelFixture?.modelAvailabilityVerified ?? false,
    rounds: liveModelFixture?.rounds ?? 0,
    cases: liveModelFixture?.caseCount ?? 0,
    runs: liveModelFixture?.runCount ?? 0,
    fixtureOnly: liveModelFixture?.fixtureOnly ?? false,
    productionDataUsed: liveModelFixture?.productionDataUsed ?? true,
    credentialsRecorded: liveModelFixture?.credentialsRecorded ?? true,
    manifestPath: `${config.paths.artifacts}/${feature.id}/live-model-fixture/manifest.json`,
    reportPath: `${config.paths.artifacts}/${feature.id}/live-model-fixture/report.html`,
  },
  limitations: delivery.limitations ?? [],
  rollback: delivery.rollback ?? "Revert the Feature commit before release.",
  approvals: delivery.approvals ?? {},
  orchestration: {
    policy: ".agentic/orchestration-policy.json",
    executionProfile: delivery.executionProfile ?? { tasks: [] },
    parallelPolicy: delivery.parallelPolicy ?? { mode: "single-writer-readonly-parallel", maxWriters: 1 },
    modelOverrides: delivery.modelOverrides ?? [],
    schedule: existsSync(schedulePath) ? `${config.paths.specs}/${feature.id}/schedule.json` : null,
    metrics: existsSync(metricsPath) ? `${config.paths.artifacts}/${feature.id}/metrics.json` : null,
  },
};

writeJson(`${config.paths.artifacts}/${feature.id}/evidence.json`, manifest);
console.log(JSON.stringify(manifest, null, 2));
