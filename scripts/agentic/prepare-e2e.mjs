import { existsSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { ROOT } from "./lib.mjs";

const databasePath = resolve(ROOT, "packages/alphax/prisma/agentic-e2e.db");
if (existsSync(databasePath)) rmSync(databasePath);
const migrationsPath = resolve(ROOT, "packages/alphax/prisma/migrations");
const started = Date.now();
let error = null;
const database = new DatabaseSync(databasePath);
try {
  database.exec("PRAGMA foreign_keys=ON;");
  for (const directory of readdirSync(migrationsPath).filter((name) => /^\d/.test(name)).sort()) {
    database.exec(readFileSync(resolve(migrationsPath, directory, "migration.sql"), "utf8"));
  }
} catch (caught) {
  error = caught instanceof Error ? caught.message : String(caught);
} finally {
  database.close();
}
const output = {
  schemaVersion: 1,
  ok: error === null && existsSync(databasePath),
  databasePath,
  databaseUrl: "file:./agentic-e2e.db",
  durationMs: Date.now() - started,
  error
};
console.log(JSON.stringify(output, null, 2));
if (!output.ok) process.exitCode = 1;
