// Run: node --test test/goals.test.mjs
// What he is after («control the traffic», «أنظم الطابور»), when he does not say how: the film acts it (cine3d-goals.js), the card names it (js/02a-lex.js), the judge accepts it (js/02d-logic.js).
import { _test as srv } from "../worker/ai-worker.mjs";
import test from "node:test"; import assert from "node:assert"; import fs from "node:fs"; import vm from "node:vm";
const ctx = { console, location: { search: "" }, addEventListener() {}, localStorage: { getItem: () => null, setItem() {} }, document: { documentElement: { classList: { contains: () => false } }, querySelector: () => null, addEventListener() {} } };
ctx.window = ctx; vm.createContext(ctx);
const src = f => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), run = (s, f) => vm.runInContext(s, ctx, { filename: f });
for (const f of ["icons.js", "icongrid.js", "scenarios.js", "js/01-data.js", "js/02a-lex.js", "js/02c-sense.js", "js/02e-wish.js", "js/02d-logic.js", "js/02-ai-schema.js"]) run(src(f), f);
run("const N={late:0,nonce:'',code:''},I18N={en:()=>false,tr:x=>x};", "stubs");
{ const e = src("js/04-engine.js"), a = e.indexOf("if(window.ICG)"), b = e.indexOf("\n", e.indexOf("const GI={};function getItem")); run(e.slice(a, b), "engine"); }
{ const s = src("js/03-scene.js"), a = s.indexOf("const MD={"), b = s.indexOf("\n/* the local bank"); run(s.slice(a, b), "modes"); }
run("function envOf(){return 2}", "place"); run(src("js/05-case-ai.js"), "case");
for (const f of ["scenespec.js", "js/02b-who.js", "scenebank3d.js", "odds3d.js", "cine3d-world.js", "cine3d-cause.js", "cine3d-film.js", "cine3d-moves.js", "cine3d-tools.js", "cine3d-goals.js", "cine3d-rig.js"]) run(src(f), f);
const { CF, CGOAL, LEX, LOGIC, SSPEC, SCENES3D, SCN, getItem, AIDS, makeAi } = run("({CF,CGOAL,LEX,LOGIC,SSPEC,SCENES3D,SCN,getItem,AIDS,makeAi})", "x");
const BANK = Array.from({ length: SCN.bases }, (_, i) => makeAi(SCN.get(i, AIDS()), "b" + i)), sc = t => BANK.find(s => s.t.startsWith(t));
const ITEM = { flag: "flag", horn: "horn", drum: "cdrum", dates: "cdates", book: "cbook", torch: "cphonelight" }, items = s => s.split(" ").filter(Boolean).map(k => getItem(ITEM[k])), props = I => I.map(i => ({ id: i.id, label: i.n, icon: i.sp || i.id }));
const RED = "الإشارة علقت", LINE = "الكاشير سكّر", DARK = "الكهرب فصل";

test("the plan of the report and its brothers: he directs the traffic, and it is a full win", () => {
  for (const t of ["control the traffic using the flag and the speakerphone", "I will control the traffic with the white flag and the horn", "أتحكم بالمرور بالعلم والبوق", "أنظم السير بالراية والبوق", "انظم المرور باستخدام الراية ومكبر الصوت", "اسوي نفسي شرطي مرور", "اخلي السيارات تمشي بالدور", "اوقف في النص واوجه السيارات بالراية وانفخ البوق"]) {
    const I = items("flag horn"), u = CF.unread(sc(RED), t, props(I)), r = LOGIC.judge(sc(RED), I, t);
    assert.ok(u.goal && u.goal.includes("traffic"), "film: " + t); assert.deepEqual([...u.miss], [], t); assert.equal(LEX.read(t)[0], "g_traffic", "card: " + t); assert.equal(r.oc, "saved", "judge: " + t);
  }
});
test("other goals, in other words, over other problems", () => {
  for (const [s, it, t, film, card] of [[LINE, "flag", "انظم الطابور بالراية", "line", "g_line"], [LINE, "dates", "اوزع تمر على الناس", "serve", "g_serve"], [DARK, "drum", "اسلي الضيوف بالطبلة لين ترجع الكهرب", "amuse", "g_amuse"], [DARK, "book", "اقرا لهم قصة", "story", "g_amuse"], ["المصعد علق", "horn", "scream for help with the horn", "signal", "g_signal"]]) {
    const I = items(it), u = CF.unread(sc(s), t, props(I)); assert.ok(u.goal && u.goal.includes(film), t + " → " + u.goal); assert.ok(LEX.read(t).includes(card), t + " → " + LEX.read(t)); assert.match(LOGIC.judge(sc(s), I, t).oc, /saved|absurd_win/, t);
  }
});
test("a plan that says what his hands do has no goal to guess, and a silly one stays silly", () => {
  for (const [s, it, t] of [[RED, "flag", "رميت الراية على الإشارة"], ["الدلة انكبت", "book", "نظفت السجادة"], [DARK, "drum", "ضربت الطبلة برجلي"]]) assert.equal(CF.unread(sc(s), t, props(items(it))).goal, undefined, t);
  for (const t of ["اكلت الراية", "نمت في السيارة"]) { assert.deepEqual([...LEX.GOAL.of(LEX.norm(t))], [], t); assert.doesNotMatch(LOGIC.judge(sc(RED), items("flag"), t).oc, /^saved$/, t); }
});
test("the online director knows the same goals", () => {
  const K = Object.keys(CGOAL.STEP); assert.deepEqual(K.filter(k => !srv.ACT.do.includes(k)), []); assert.ok(srv.SYSTEM_STEPS.includes("GOALS"));
  for (const k of K) { const r = CGOAL.STEP[k](null, null); assert.ok(r.rig === "conduct" || r.rig === "crowd" && r.style, k); }
});
test("the stuck light stands at a junction, and brakes that fail stay at the roundabout", () => {
  const side = t => SSPEC.forScenario(sc(t)).side; assert.equal(side(RED), "junction"); assert.equal(side("الفرامل انقطعت"), "cross");
});
test("every goal has a name on the card, in English too", () => {
  const dict = new Map(new Function(src("js/i18n-en.js") + ";return EN_DICT")()); assert.deepEqual(LEX.GOAL.L.map(g => LEX.chip(g[0])).filter(s => !dict.has(s)), []);
});
