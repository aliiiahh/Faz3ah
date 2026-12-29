// The words people say in the game → lines-ar.js + lines-en.js (loaded after the first screen by js/00b-lines.js).
// Source: scripts/lines/*.txt. "# place" opens a place where somebody talks, "# place@a b" lines that fit only the deeds or jokes a and b,
// then one line of speech per row: Arabic|English. test/lines.test.mjs keeps every place at 80 lines or more and every line different.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), DIR = path.join(ROOT, "scripts/lines");
export function read() {
  const P = new Map(); let cur = null;
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith(".txt")).sort()) for (const raw of fs.readFileSync(path.join(DIR, f), "utf8").split("\n")) {
    const l = raw.trim(); if (!l) continue;
    if (l[0] === "#") { cur = l.slice(1).trim(); if (!P.has(cur)) P.set(cur, []); continue; }
    const [ar, en, more] = l.split("|"); if (!cur || !ar || !en || more != null) throw Error(f + ": " + l); P.get(cur).push([ar.trim(), en.trim()]);
  }
  return P;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const P = read(), out = i => "{\n" + [...P].map(([k, v]) => JSON.stringify(k) + ":" + JSON.stringify(v.map(p => p[i]).join("|"))).join(",\n") + "\n}";
  const head = "/* made by scripts/build-lines.mjs from scripts/lines/*.txt: do not edit */\n";
  fs.writeFileSync(path.join(ROOT, "lines-ar.js"), head + "LINES.put(" + out(0) + ");\n"); fs.writeFileSync(path.join(ROOT, "lines-en.js"), head + "LINES.eng(" + out(1) + ");\n");
  console.log([...P.values()].reduce((n, v) => n + v.length, 0) + " lines, " + new Set([...P.keys()].map(k => k.split("@")[0])).size + " places");
}
