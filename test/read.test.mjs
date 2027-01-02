// Plans written before the reader (cine3d-read.js, cine3d-mean.js) ever saw them, each read by eye once: what he does, and to what
import test from "node:test"; import assert from "node:assert/strict";
import { LOGIC, BANK, getItem } from "./engine.mjs"; import { film } from "./film.mjs"; import RF from "./fixtures-read.mjs";
const K = x => !x ? "" : typeof x === "string" ? x : x.k || String(x.id || "").replace(/^c/, ""), sig = O => O.map(o => (o.by && o.by !== "hero" ? "~" : "") + o.k + (o.tgt || o.a ? ">" + K(o.tgt || o.a) : "")).join(" ");
const L = RF.split("\n").filter(Boolean).map(l => { const [n, k, t, w] = l.split("|"); return { n: +n, k, t, w, I: k.split(" ").map(q => getItem("c" + q)).filter(Boolean) }; }), see = (n, k, t, win) => film(BANK[n], k.split(" ").map(q => getItem("c" + q)), t, win);
if (process.env.READ_WRITE) { console.log(L.map(q => [q.n, q.k, q.t, sig(film(BANK[q.n], q.I, q.t))].join("|")).join("\n")); process.exit(0); }
test("every plan is acted the way it was read by eye", () => { assert.ok(L.length > 380); const off = [], un = [];
  for (const q of L) { const O = film(BANK[q.n], q.I, q.t), s = sig(O); assert.ok(O.length, q.t); if (s !== q.w) off.push(q.n + " " + q.t + "\n   was " + q.w + "\n   now " + s); if (O.some(o => o.un)) un.push(q.t); }
  assert.ok(off.length <= 6, off.length + " changed:\n" + off.join("\n")); assert.deepEqual(un, [], "deeds nobody wrote"); });
test("what he says is what he wrote", () => { for (const [n, k, t, w] of [[3, "alarm", "رن المنبه وقلت لازم أمشي", "لازم أمشي!"], [8, "water", "قلت لهم الموية أصح وعطيتهم", "الموية أصح!"], [10, "flower", "عطيت المدير وردة وقلت له سامحني", "سامحني!"]]) { const o = see(n, k, t).find(o => o.say); assert.equal(o && o.say, w, t); } });
test("the bucket under the dripping air conditioner stands on the table that gets wet", () => { const o = see(72, "bucket", "حطيت السطل تحت المكيف")[0]; assert.deepEqual([o.k, K(o.tgt), o.rel], ["put", "table", "on"]); });
test("sand is poured over a spill", () => { const o = see(64, "sand", "رميت رمل على الصبغة")[0]; assert.deepEqual([o.k, K(o.tgt), o.rel || null], ["pour", "paint_can", null]); });
test("a helper that does the job counts; metal is safe once the power is off", () => { const j = (n, k, t) => LOGIC.judge(BANK[n], k.split(" ").map(q => getItem("c" + q)), t).oc, win = /saved|absurd/;
  assert.match(j(38, "balloon pump", "نفخت بالونة جديدة وعطيتها العروس"), win); assert.match(j(95, "knife", "فصلت الكهرب وطلعت الخبز بالسكين"), win); assert.doesNotMatch(j(95, "knife", "طلعت الخبز بالسكين"), win);
  const c = BANK.findIndex(s => s.t.startsWith("القهوة انكبت على ثوب")); assert.match(j(c, "flower", "شبكت وردة على مكان البقعة"), win); });
test("up the ladder and it is in his hands: one deed, done up there", () => { const O = see(60, "ladder", "طلعت السلم ومسكت البالون"); assert.deepEqual([...O].map(o => [o.k, o.then, K(o.aim), K(o.it)]), [["climb", "hold", "balloon", "ladder"]]); });
