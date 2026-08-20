import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT, run } from "./lib.mjs";

if (!process.env.DEEPSEEK_API_KEY) throw new Error("DEEPSEEK_API_KEY_REQUIRED: export the key or load an ignored .env before running this explicit network lane");
const script = resolve(ROOT, "packages/alphax/scripts/verify-live-model-fixture.mts");
if (!existsSync(script)) throw new Error("LIVE_MODEL_FIXTURE_SCRIPT_MISSING");
const result = run("live-model-fixture", "npm", ["exec", "-w", "alphax", "--", "tsx", "scripts/verify-live-model-fixture.mts"], { env: { MARKET_DATA_PROVIDER: "fixture" } });
if (result.exitCode !== 0) process.exitCode = result.exitCode;
