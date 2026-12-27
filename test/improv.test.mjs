// Run: node --test test/improv.test.mjs
// IMP (cine3d-improv.js): moves as scores. Every score of the library is written in words it knows, every new verb has one, a word nobody
// knows gets a move of its own (the same word the same one), what comes over the wire is cleaned, and the server's vocabulary is this one.
import test from "node:test"; import assert from "node:assert"; import fs from "node:fs"; import vm from "node:vm";
import { _test as srv } from "../worker/ai-worker.mjs";

const ctx = { console, document: { documentElement: { classList: { contains: () => false } }, querySelector: () => null } };
ctx.window = ctx; vm.createContext(ctx);
const load = f => vm.runInContext(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), ctx, { filename: f });
["icons.js", "js/01-data.js", "js/02a-lex.js"].forEach(load);
vm.runInContext(`const SSPEC={kindOf:w=>/^(?:ال)?(?:سيارة|سياره|باب|كرتون)$/.test(w)?"box":null};
 const PPL={POSE:{},newP:()=>({L:[0,0,0,0,0],Rr:[0,0,0,0,0],sp:[0,0,0],hd:[0,0,0]}),feet:(P,...a)=>{P.f=a}},CW={STROKE:{}},CF={VB:{use:{m:"touch",p:"give"},touch:{m:"touch",p:"press"}},FX2:{}};`, ctx);
load("cine3d-improv.js");
const { IMP, LEX, CF, PPL } = vm.runInContext("({IMP,LEX,CF,PPL})", ctx);
const words = k => k.split("/").flatMap(f => f.trim().split(/\s+/)).filter(Boolean);

test("every score of the library is written in the words the engine knows, lands a beat, and is a verb a player can write", () => {
  const bad = [];
  for (const [n, s] of Object.entries(IMP.BANK)) {
    for (const q of words(s.k)) { const m = /^[LRB]=(\w+)$/.exec(q); if (m ? !IMP.places.includes(m[1]) : q !== "!" && !/^x[\d.]+$/.test(q) && !IMP.body.includes(q)) bad.push(n + ": " + q); }
    if (!/!/.test(s.k)) bad.push(n + " never lands"); if (!LEX.byK[n]) bad.push(n + " is no verb of the dictionary"); if (!CF.VB[n] || !PPL.POSE["im_" + n] || !PPL.POSE["im_" + n + "_n"]) bad.push(n + " is not registered");
  }
  assert.deepEqual(bad, []); assert.ok(Object.keys(IMP.BANK).length >= 60);
});

test("every pose of every score is made of real numbers, all through it and again a round later", () => {
  for (const n of Object.keys(IMP.BANK)) for (const pose of ["im_" + n, "im_" + n + "_n"]) for (let t = 0; t < 6; t += .07) {
    const P = PPL.newP(); PPL.POSE[pose](P, t, null);
    const all = [...P.L, ...P.Rr, P.eL, P.eR, ...P.sp, ...P.hd, P.px, P.air, P.pw, ...P.f];
    assert.ok(all.every(Number.isFinite), pose + " at " + t); assert.ok(P.eL >= 0 && P.eL < 2.6 && P.eR >= 0 && P.eR < 2.6, pose + ": an elbow bends one way");
    if (/_n$/.test(pose)) assert.ok(!P.rx, pose + " turns no somersault where there is no room");
  }
});

test("a word nobody knows gets a move: always the same one, not the one of the next word, and its own word pops up", () => {
  const W = "نكشت حندست زنبقت طعبزت بهدلت كعبلت لخبطت شقلبتها فركشت طنبخت".split(" "), id = W.map(w => IMP.reg(IMP.guess(w, { key: "", per: false }))), G = W.map(w => IMP.guess(w, {}));
  assert.ok(id.every(Boolean)); assert.equal(new Set(id).size, W.length); assert.deepEqual(W.map(w => IMP.reg(IMP.guess(w, { key: "", per: false }))), id);
  G.forEach((g, i) => assert.ok(g.w[0].includes(W[i]), W[i])); assert.ok(new Set(G.map(g => g.k)).size >= 4, "they do not all look alike");
  assert.notEqual(IMP.guess("نكشت", { key: "hammer" }).k, IMP.guess("نكشت", { key: "towel" }).k, "a hammer is not swung like a towel");
});

test("what is a deed and what is not", () => {
  for (const w of ["نكشت", "حندستها", "وفركشته", "ادعبلها", "نلخبطه", "طعبزنا"]) assert.ok(IMP.verbish(w), w);
  for (const w of ["البيت", "السيارة", "وقت", "بنت", "كبريت", "لأنه", "بالمطرقة", "نفسي", "كرتون", "سويت", "انا", "يمين"]) assert.ok(!IMP.verbish(w), w);
});

test("a move off the wire: only known words get in, nothing usable is refused, and the server speaks this very language", () => {
  assert.equal(IMP.clean(null), null); assert.equal(IMP.clean({ k: "<img onerror=1> / rm -rf" }), null); assert.equal(IMP.made({ k: "" }, {}), null);
  const id = IMP.made({ at: "touch", k: "R=onl L=offl lean ! / R=offu explode L=moon back", h: "nuke", pop: "طك!" }, {}), M = IMP.get(id);
  assert.ok(M && CF.VB[id]); assert.equal(M.S.h, undefined); assert.deepEqual([...M.S.w], ["طك!"]); assert.equal(M.F.length, 2);
  assert.deepEqual(srv.ACT.hand.filter(p => !IMP.places.includes(p)), []); assert.deepEqual(srv.ACT.body.filter(p => !IMP.body.includes(p)), []); assert.deepEqual(srv.ACT.hit.filter(h => !IMP.HITS.test(h)), []);
  assert.deepEqual(srv.ACT.do.slice(srv.ACT.do.indexOf("massage")).filter(k => k !== "move" && !IMP.BANK[k]), []);
  const q = { steps: [{ do: "move", a: "ac", m: { at: "roof", k: "R=onl lean ! / r=moon / dance / L=offl  twistr !", h: "shake", pop: "تك تك!" } }, { do: "move", a: "ac", m: { k: "boom" } }, { do: "frobnicate", a: "ac", m: { at: "self", k: "B=up jump !" } }] };
  assert.equal(srv.validSteps(q, { text: "نكشت المكيف" }), null);
  assert.deepEqual(q.steps, [{ do: "move", m: { at: "touch", k: "R=onl lean ! / L=offl twistr !", h: "shake", pop: "تك تك!" }, a: "ac" }, { do: "touch", a: "ac" }, { do: "move", m: { at: "self", k: "B=up jump !" }, a: "ac" }]);
});
