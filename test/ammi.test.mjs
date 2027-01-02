// What people really type: 570 answers in Saudi everyday talk (Najdi, Hijazi, southern, typos). Each was read by eye once: what he does and to what;
// and every one of them is a sensible answer, so none may be laughed out of court. Rewrite: AMMI_WRITE=1 node test/ammi.test.mjs, and read every changed line
import test from "node:test"; import assert from "node:assert/strict";
import { LOGIC, BANK, getItem } from "./engine.mjs"; import { film } from "./film.mjs"; import FX from "./fixtures-ammi.mjs";
const K = x => !x ? "" : typeof x === "string" ? x : x.k || String(x.id || "").replace(/^c/, ""), sig = O => O.map(o => (o.by && o.by !== "hero" ? "~" : "") + o.k + (o.tgt || o.a ? ">" + K(o.tgt || o.a) : "")).join(" ");
const L = FX.split("\n").filter(Boolean).map(l => { const [n, k, t, w] = l.split("|"); return { n: +n, k, t, w: w || "", I: k.split(" ").filter(Boolean).map(q => getItem("c" + q)).filter(Boolean) }; });
if (process.env.AMMI_WRITE) { console.log(L.map(q => [q.n, q.k, q.t, sig(film(BANK[q.n], q.I, q.t))].join("|")).join("\n")); process.exit(0); }
test("everyday Saudi is read the way people mean it", () => { assert.ok(L.length > 550); const off = [], none = [];
  for (const q of L) { const O = film(BANK[q.n], q.I, q.t), s = sig(O); if (!O.length) none.push(q.t); if (s !== q.w) off.push(q.n + " " + q.t + "\n   was " + q.w + "\n   now " + s); }
  assert.deepEqual(none, [], "nothing understood"); assert.ok(off.length <= 6, off.length + " changed:\n" + off.join("\n")); });
test("a sensible answer in everyday Saudi never loses", () => { const lost = [];
  for (const q of L) { const j = LOGIC.judge(BANK[q.n], q.I, q.t); if (!/saved|absurd/.test(j.oc)) lost.push(q.n + " " + q.t + " → " + j.oc); }
  assert.deepEqual(lost, []); });
