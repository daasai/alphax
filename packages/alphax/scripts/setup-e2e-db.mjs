import { readFileSync, readdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

const prismaDir = resolve(process.cwd(), "prisma");
const databasePath = resolve(prismaDir, "e2e.db");
rmSync(databasePath, { force: true });
const database = new DatabaseSync(databasePath);
try {
  database.exec("PRAGMA foreign_keys=ON;");
  for (const directory of readdirSync(resolve(prismaDir, "migrations")).filter((name) => /^\d/.test(name)).sort()) {
    database.exec(readFileSync(resolve(prismaDir, "migrations", directory, "migration.sql"), "utf8"));
  }
} finally {
  database.close();
}
console.log(JSON.stringify({ ok: true, database: "prisma/e2e.db" }));
