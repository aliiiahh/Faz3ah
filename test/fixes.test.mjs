// Run: node --test test/fixes.test.mjs
// A thousand fixes go through the whole road a player's words take: the reader, the judge, and the director of the film. And every name people here have for every thing.
import test from "node:test"; import assert from "node:assert";
import { DUO, TIDY, IMP, WIT, CT, CRG, CF, LEX, SSPEC, LOGIC, BANK, getItem, CGOAL } from "./engine.mjs";
import FIXES from "./fixtures-fixes.mjs"; import NAMES from "./fixtures-names.mjs";

const L = []; { let n = 0; for (const l of FIXES.split("\n")) { if (l[0] === "#") { n = parseInt(l.slice(2)); assert.ok(l.endsWith(BANK[n].t), "the problems moved: " + l + " / " + BANK[n].t); } else if (l) { const [k, t] = l.split("|"); L.push({ n, I: k.split(" ").map(x => getItem("c" + x)), t: t.replace(/^\+/, ""), good: t[0] === "+" }); } } }
const world = sc => { const spec = SSPEC.forScenario({ t: sc.t, s: sc.s }), W = { A: spec.objects.map((o, i) => ({ i, k: o.k, fam: SSPEC.FAMOF[o.k], per: SSPEC.FAMOF[o.k] === "person", ani: SSPEC.FAMOF[o.k] === "animal", st0: o.st })), spec, hero: null }; W.focus = W.A[spec.focus | 0]; return W; };
// the same steps as CF.fix takes before anything is staged
const direct = (sc, its, text, win) => { text = TIDY.tidy(text, sc, its); const props = its.map(i => ({ id: i.id, label: i.n, icon: i.sp || i.id })), W = world(sc), f = W.focus, plan = { text, props, outcome: win ? "saved" : "chaotic_fail" }, rp = (t, P) => CF.readPlan({ text: t, outcome: plan.outcome, props: P }, W, P), n0 = W.A.length;
  let ops = CGOAL.read(plan, W, props, { sc, win, rp }); const goal = !!ops; if (!ops) { W.A.length = n0; ops = CF.readPlan(plan, W, props); } const said = ops.said; ops = IMP.refine(goal ? ops : IMP.fill(ops, text, W, props)); ops.said = said;
  const M = WIT.mind(ops, { W, f, win, sc, plan, props, read: rp }); if (M && M.length) { ops = M; ops.said = said; } ops = DUO.pair(ops, { W, f, win, sc, plan, props, read: rp }); ops.said = said; CRG.ropes(ops); return CT.meet(CT.lost(ops, { W, f, win }), { W, f, win }); };
const WIN = /saved|absurd/, wins = q => WIN.test(LOGIC.judge(BANK[q.n], q.I, q.t).oc), say = q => q.n + " " + q.t;

test("a thousand of them, ten for every problem", () => { assert.ok(L.length >= 1000, "" + L.length); const c = {}; L.forEach(q => c[q.n] = (c[q.n] || 0) + 1); assert.equal(Object.keys(c).length, 100); assert.ok(L.every(q => q.I.every(Boolean))); });
test("a sound answer never loses", () => assert.deepEqual(L.filter(q => q.good && !wins(q)).map(say), []));
test("the film has a deed for each of them, shows what he picked, and nobody comes twice", () => {
  const empty = [], unseen = [], made = [], twice = [];
  for (const q of L) { const O = direct(BANK[q.n], q.I, q.t, wins(q)); if (!O.length) empty.push(say(q));
    for (const p of q.I) if (!/camel|colleague/.test(p.id) && !O.some(o => [o.it, o.it2, o.a, o.b, o.tgt, o.th].some(x => x && (x.id === p.id || "c" + (x.k || x) === p.id || String(x.id || "").replace("x:", "c") === p.id)))) unseen.push(say(q));
    if (O.some(o => /^im/.test(o.k))) made.push(say(q)); const cs = O.filter(o => o.k === "come").map(o => String(o.cs)); if (new Set(cs).size < cs.length) twice.push(say(q)); }
  assert.deepEqual(empty, []); assert.deepEqual(twice, []);
  // (a bag that is only named as what something goes into, a pose made up on the spot: a few, and no more than there were)
  assert.ok(unseen.length <= 21, unseen.length + "\n" + unseen.join("\n")); assert.ok(made.length <= 2, made.join("\n"));
});
test("every Saudi name of every thing in the bag is known, whatever stands around it", () => {
  const lost = []; let n = 0;
  for (const k in NAMES) { const it = getItem("c" + k) || { n: k }; for (const w of NAMES[k]) for (const c of ["حطيت W هنا", "استخدمت W بسرعة", "جبت W من البيت"]) { n++; if (LEX.item(LEX.norm(c.replace("W", w)), it) < 0 && LEX.item(c.replace("W", w), it) < 0) lost.push(k + ": " + c.replace("W", w)); } }
  assert.ok(n > 2500, "" + n); assert.deepEqual(lost.slice(0, 20), []);
});
test("what he does is done with the right thing, to the right one", () => {
  // problem | things | plan | the step the film must have (kind @ whom + things) | a kind it must not have
  const T = `الثلاجة ما تبرد|bucket|حطيت الأكل في سطل ثلج|put
السكين انزلقت|yarn|لفيت الخيط على صبعي|tape@man
المكبس انحشر|ice|حطيت ثلج على يدي لين خف الورم|heal@man
الزميل يطلب منك|onion|قربت البصل من عيوني وبكيت له|smell
البالونة فرقعت|horn|زمرت بالبوري في أذنها|sing@bride
ريحة البخور|cotton|حطيت قطن بخشومهم|heal@guest
الشاي انسكب|shoe|دعست النمل بالجزمة|hit@ants|kick
الجوال طاح في البالوعة|phone|دقيت على جوالي عشان أعرف وينه|call|come
الستارة طاحت على|mask|قلت لأبو سعود أنت شبح|say@elder
الكيكة طاحت|umb|غطيت الكيكة عن الكاميرا بالشمسية|shade|cover
موظف المحل|umb|حطيت الشمسية بيني وبينه|shade|put
الإطار ثقب|knife|نفست الكفرات عشان تمشي على الرمل|hiss:hiss|blow`;
  const bad = []; for (const l of T.split("\n")) { const [p, k, t, want, not] = l.split("|"), sc = BANK.find(s => s.t.startsWith(p)), I = [getItem("c" + k)]; assert.ok(sc && I[0], l);
    const S = direct(sc, I, t, true).map(o => o.k + (o.rig ? ":" + o.rig : "") + (o.tgt && o.tgt.k ? "@" + o.tgt.k : "")); if (!S.some(s => s === want || s.startsWith(want) && /[@:]/.test(s[want.length] || "")) || not && S.some(s => s.split(/[@:]/)[0] === not)) bad.push(l + " → " + S); }
  assert.deepEqual(bad, []);
});

// the same thousand the way thumbs type them: what they do in the film must stay what it was
const deed = (q, t) => direct(BANK[q.n], q.I, t, true).map(o => o.k + (o.tgt && o.tgt.k ? "@" + o.tgt.k : "")), rnd = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })();
const slip = (min, f) => t => { const W = t.split(" "), c = W.map((w, i) => i).filter(i => W[i].length >= min); if (!c.length) return t; const i = c[Math.floor(rnd() * c.length)], k = 2 + Math.floor(rnd() * (W[i].length - 4)); W[i] = f(W[i], k); return W.join(" "); };
const TYPED = [["filler in front and behind", 0, t => "طيب يا شباب أول شي " + t + " إن شاء الله تضبط"], ["an oath and a laugh", 0, t => "والله أنا بصراحة " + t + " وخلاص 😂😂"], ["عالـ", 0, t => t.replace(/ على ال/g, " عال")], ["ة ى أ", 0, t => t.replace(/ة/g, "ه").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي")], ["ض for ظ", .1, t => t.replace(/ض/g, "ظ")],
  ["two letters the wrong way round", .12, slip(6, (w, k) => w.slice(0, k) + w[k + 1] + w[k] + w.slice(k + 2))], ["a letter twice", .13, slip(5, (w, k) => w.slice(0, k) + w[k] + w.slice(k))], ["a letter missing", .33, slip(6, (w, k) => w.slice(0, k) + w.slice(k + 1))]];
for (const [name, most, f] of TYPED) test("typed: " + name, () => { let n = 0; const bad = []; L.forEach((q, i) => { if (most && i % 3) return; const t = f(q.t); if (t === q.t) return; n++; const have = deed(q, t); if (deed(q, q.t).some(k => !have.includes(k))) bad.push(t); }); assert.ok(bad.length <= n * most, bad.length + " of " + n + "\n" + bad.slice(0, 12).join("\n")); });
test("what is written right stays as it is", () => { const c = L.filter(q => TIDY.tidy(q.t, BANK[q.n], q.I) !== q.t && !/ وبس$|حصاة|نا(?= |$|ها)/.test(q.t)); assert.deepEqual(c.map(say), []); });
test("a joke at the end takes nothing away", () => assert.ok(L.filter(q => wins(q) && !wins({ n: q.n, I: q.I, t: q.t + " وبعدها رحت أشرب قهوة وأضحك عليهم" })).length <= 3));
// a real word is never «mended» into another one
test("words it does not know stay what they are", () => { for (const t of ["القرد جاب الحذاء الثاني", "ركبت على ظهر النسر", "رميت سنارة وصدت الجوال", "أدوره بالدربيل", "أخيطه بالإبرة والخيط", "بنيت جسر وعديت", "أوقف تاكسي وألحق الباص", "بدلت الكفر بعوامة", "أستعين بالجمل ليسحب السيارة", "أقول نكتة"]) assert.equal(TIDY.tidy(t, { t: "", s: "" }, []), t); });
