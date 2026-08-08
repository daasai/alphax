import { askResearch } from "../lib/runtime/ask";

async function main() {
  const q = process.argv.slice(2).join(" ") || "通信设备里市盈率低于40的股票";
  const { runId, result, stages } = await askResearch(q);
  console.log(
    JSON.stringify(
      {
        runId,
        stages,
        planBlocks: result.blocks.map((b) => b.type),
        facts: result.facts,
        claims: result.claims,
        warnings: result.warnings,
        table:
          result.blocks.find((b) => b.type === "result_table") &&
          (result.blocks.find((b) => b.type === "result_table") as { rows: unknown[] }).rows.slice(
            0,
            5,
          ),
      },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
