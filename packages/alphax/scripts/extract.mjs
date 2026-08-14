/** Print a slice of a capture dump's bodyText, anchored on a marker. */
import fs from "fs";
import path from "path";

const OUT = path.resolve(import.meta.dirname, "../../docs/research/magnifi-transcript/capture-output");
const [file, marker, lenArg] = process.argv.slice(2);
const len = Number(lenArg || 3000);
const d = JSON.parse(fs.readFileSync(path.join(OUT, file.endsWith(".json") ? file : `${file}.json`), "utf8"));
const t = d.bodyText || "";
const i = marker ? t.indexOf(marker) : 0;
console.log(`URL ${d.url}`);
console.log(t.slice(i < 0 ? 0 : i, (i < 0 ? 0 : i) + len));
