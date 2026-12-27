// Run: node --test test/judge.test.mjs
// The game's own judge (AI.gen / Gem.plan) without a browser: a right item that the plan really uses never loses to the dice, and the card says the true reason when it does lose.
import test from "node:test"; import assert from "node:assert"; import fs from "node:fs"; import vm from "node:vm";

const ctx = { console, setTimeout, clearTimeout, AbortController, Response, performance, location: { search: "" }, addEventListener() {}, localStorage: { getItem: () => null, setItem() {} }, document: { documentElement: { classList: { contains: () => false } }, querySelector: () => null } };
ctx.window = ctx; vm.createContext(ctx);
const src = f => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), run = (s, f) => vm.runInContext(s, ctx, { filename: f });
for (const f of ["icons.js", "icongrid.js", "scenarios.js", "js/01-data.js", "js/02a-lex.js", "js/02-ai-schema.js"]) run(src(f), f);
run("const N={late:0,nonce:'',code:''},I18N={en:()=>false,tr:x=>x};", "stubs");
{ const e = src("js/04-engine.js"), a = e.indexOf("if(window.ICG)"), b = e.indexOf("\n", e.indexOf("const GI={};function getItem")); run(e.slice(a, b), "engine"); }
{ const s = src("js/03-scene.js"), a = s.indexOf("const MD={"), b = s.indexOf("\n/* the local bank"); run(s.slice(a, b), "modes"); }
run("function envOf(){return 2}", "place"); run(src("js/05-case-ai.js"), "case");
const { AI, LEX, D, N, Gem, SCN, getItem, fits, enc, dec, AIDS, makeAi } = run("({AI,LEX,D,N,Gem,SCN,getItem,fits,enc,dec,AIDS,makeAi})", "x");
const WIN = /saved|absurd_win/, MODES = ["one", "two", "hard", "timed", "luck"];
const BANK = Array.from({ length: SCN.bases }, (_, i) => makeAi(SCN.get(i, AIDS()), "b" + i));
// how people write it: the item's own work with it, or simply «استخدمت»
const SAY = { blow: ["هويت بـ", "نفخت بـ", "حركت الهوا بـ"], pour: ["صبيت ", "كبيت "], tie: ["ربطته بـ", "سحبته بـ"], tape: ["لزقته بـ", "ثبته بـ"], cover: ["غطيته بـ", "لفيته بـ"], dry: ["مسحته بـ", "نشفته بـ"], give: ["أعطيته ", "حطيت له "], hit: ["ضربته بـ", "دفيته بـ"], call: ["اتصلت بـ"], switch: ["شغلت "], pull: ["سحبته بـ"], lift: ["رفعته بـ"], repair: ["صلحته بـ"], sweep: ["كنسته بـ"], cool: ["بردته بـ"], cut: ["قصيته بـ"], climb: ["طلعت على "], hammer: ["دقيته بـ"], put: ["حطيت "], wear: ["لبست "], extinguish: ["طفيته بـ"] };
const plans = it => (SAY[LEX.afford(it)] || []).concat("استخدمت ").map(s => (s + it.n).replace(/ـ(?=ال)/, ""));

test("a right item, used: it works in every kind of round, whatever the dice say", () => {
  const lost = []; let n = 0;
  for (const sc0 of BANK) for (const mode of MODES) for (const id of sc0.good) { const it = getItem(id); for (const t of plans(it)) for (const nonce of ["a", "b"]) { N.nonce = nonce; n++; const r = AI.gen(Object.assign({}, sc0, { mode }), [it], t); if (!WIN.test(r.outcome)) lost.push(mode + ": " + sc0.t + " / " + t); } }
  assert.ok(n > 3000, "" + n); assert.deepEqual([...new Set(lost)].slice(0, 10), []);
});
test("with a second item that has nothing to do with it: still works, except where the round asks for right things only", () => {
  const lost = [];
  for (const sc0 of BANK) { const it = getItem(sc0.good[0]), odd = D.it.find(x => !fits(sc0, x.id) && !(sc0.bad || []).includes(x.id)); for (const mode of ["two", "timed", "luck"]) for (const t of plans(it)) { const r = AI.gen(Object.assign({}, sc0, { mode }), [it, odd], t); if (!WIN.test(r.outcome)) lost.push(mode + ": " + sc0.t + " / " + t); }
    const h = AI.gen(Object.assign({}, sc0, { mode: "hard" }), [it, odd], plans(it)[0]); assert.ok(!WIN.test(h.outcome)); assert.equal(h.rs, "mix"); }
  assert.deepEqual(lost.slice(0, 10), []);
});
test("the round of the report: incense, a hand fan, «نفض بمروحة اليد الهواء»", () => {
  const sc = Object.assign({}, BANK.find(s => s.t === "ريحة البخور خنقت المجلس"), { mode: "luck" }), fan = getItem(sc.good[0]); assert.match(fan.n, /مروحة/);
  for (const t of ["نفض بمروحة اليد الهواء", "هويت بالمروحة", "هفيت الدخان بالمروحة", "حركت المروحة يمين ويسار", "طردت الدخان بالمروحة"]) for (const nonce of "abcdefgh") { N.nonce = nonce; const r = AI.gen(sc, [fan], t); assert.match(r.outcome, WIN, t); assert.ok(!/رميت|طارت/.test(r.summary_ar), "he threw nothing: " + r.summary_ar); }
});
test("a right thing that is not used wins nothing by itself, and the reason is told", () => {
  const sc = Object.assign({}, BANK.find(s => s.t === "ريحة البخور خنقت المجلس"), { mode: "two" }), fan = getItem(sc.good[0]), hat = D.it.find(x => !fits(sc, x.id));
  const why = (t, items, m) => { let w = 0; const R = new Set(); for (let i = 0; i < 60; i++) { N.nonce = String(i * 7919 % 9973); const r = AI.gen(Object.assign({}, sc, { mode: m || "two" }), items, t); if (WIN.test(r.outcome)) w++; else R.add(r.rs || "-"); } return [w, [...R].join()]; };
  for (const [t, rs] of [["أكلت المروحة", "else"], ["رقصت ونمت", "else"], ["هههههه والله", "say"], ["", "blank"]]) { const [w, r] = why(t, [fan]); assert.ok(w < (rs === "else" ? 20 : 50), t + " " + w); assert.equal(r, rs, t); }
  assert.equal(why("استخدمت " + hat.n, [fan, hat])[1], "else");
  N.late = 1; const [w, r] = why("هويت بالمروحة", [fan]); N.late = 0; assert.equal(w, 0); assert.equal(r, "late");
});
test("the reason travels with the plan, and nothing else can come in its place", () => {
  const sc = Object.assign({}, BANK[0], { mode: "hard" }), v = AI.validate(Object.assign(AI.gen(sc, [getItem(sc.good[0])], "نمت", "chaotic_fail"), { rs: "else" })), back = AI.validate(dec(JSON.parse(JSON.stringify(enc(v)))));
  assert.equal(back.rs, "else"); assert.equal(AI.validate(Object.assign(AI.gen(sc, [], ""), { rs: "<b>" })).rs, undefined);
});
/* ----- with the server's judge ----- */
const plan = async (reply, sc, items, text) => { let n = 0; ctx.fetch = async (u, o) => { const b = JSON.parse(o.body); if (b.mode !== "plan") return new Response("{}", { status: 502 }); const r = reply(n++); return new Response(JSON.stringify(r.st ? { ok: false, error: r.e || "providers_failed" } : { ok: true, data: r, diag: {} }), { status: r.st || 200 }); }; Gem.off = 0; Gem.rt = 5; const v = await Gem.plan(sc, items, text); return { v, n }; };
const INC = Object.assign({}, BANK.find(s => s.t === "ريحة البخور خنقت المجلس"), { mode: "luck" }), FAN = getItem(INC.good[0]);
test("the server's judge cannot turn a right item used for its own work into a failure; a plan that has nothing to do with it still fails by it", async () => {
  for (const verdict of ["illogical", "empty_plan"]) { const { v } = await plan(() => ({ verdict, comment: "المروحة بالشنطة والبخور خنق الضيوف… وين الخطة؟", understanding: "ما كتب خطة" }), INC, [FAN], "هويت بالمروحة"); assert.match(v.outcome, WIN); assert.match(v.verdict, /logical|patch/); assert.ok(!/وين الخطة/.test(v.summary)); assert.equal(v.understanding, undefined); }
  const { v } = await plan(() => ({ verdict: "illogical", comment: "أكل المروحة والبخور للحين يخنق المجلس!", understanding: "يأكل المروحة" }), INC, [FAN], "أكلت المروحة"); assert.equal(v.outcome, "chaotic_fail"); assert.equal(v.rs, "else"); assert.match(v.summary, /أكل المروحة/);
});
test("a comment that cannot be shown does not throw the verdict away", async () => {
  const hat = D.it.find(x => !fits(INC, x.id)), { v } = await plan(() => ({ verdict: "logical", comment: "Nice!!", understanding: "يفتح الباب ويطرد الدخان" }), Object.assign({}, INC, { mode: "two" }), [hat], "فتحت الباب وطردت الدخان"); assert.match(v.outcome, WIN); assert.equal(v.verdict, "logical"); assert.ok(!/Nice/.test(v.summary));
});
test("a busy server is asked once more, not given up on; one that is not there at all is not", async () => {
  const good = { verdict: "logical", comment: "المروحة طردت الدخان والكل تنفّس من جديد!", understanding: "يهوي بالمروحة" };
  const a = await plan(i => i ? good : { st: 502 }, INC, [FAN], "هويت بالمروحة"); assert.equal(a.n, 2); assert.equal(a.v.verdict, "logical"); assert.match(a.v.summary, /تنفّس/);
  const b = await plan(() => ({ st: 429, e: "rate" }), INC, [FAN], "هويت بالمروحة"); assert.equal(b.n, 2); assert.equal(b.v, null);
  const c = await plan(() => ({ st: 404 }), INC, [FAN], "هويت بالمروحة"); assert.equal(c.n, 1);
});
