import { spawnSync } from "node:child_process";

const result = spawnSync("npm", ["run", "eval:dsh-reply-quality", "-w", "alphax"], { cwd: process.cwd(), env: process.env, encoding: "utf8", stdio: "inherit" });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
