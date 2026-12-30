// The reader, the judge and the film director without a browser: every file of theirs in one box. Used by test/fixes.test.mjs.
import fs from "node:fs"; import vm from "node:vm";
const ctx = { console, location: { search: "" }, addEventListener() {}, localStorage: { getItem: () => null, setItem() {} }, document: { documentElement: { classList: { contains: () => false } }, querySelector: () => null, addEventListener() {} } };
ctx.window = ctx; vm.createContext(ctx);
const src = f => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), run = (s, f) => vm.runInContext(s, ctx, { filename: f });
for (const f of ["icons.js", "icongrid.js", "scenarios.js", "js/01-data.js", "js/02a-lex.js", "js/02f-tidy.js", "js/02c-sense.js", "js/02e-wish.js", "js/02d-logic.js", "js/02-ai-schema.js"]) run(src(f), f);
run("const N={late:0,nonce:'',code:''},I18N={en:()=>false,tr:x=>x};", "stubs");
{ const e = src("js/04-engine.js"), a = e.indexOf("if(window.ICG)"), b = e.indexOf("\n", e.indexOf("const GI={};function getItem")); run(e.slice(a, b), "engine"); }
{ const s = src("js/03-scene.js"), a = s.indexOf("const MD={"), b = s.indexOf("\n/* the local bank"); run(s.slice(a, b), "modes"); }
run("function envOf(){return 2}", "place");run("const PPL={POSE:new Proxy({},{get:(t,k)=>t[k]||(t[k]=Object.assign(()=>{},{})),set:(t,k,v)=>{t[k]=v;return true}}),RIG:{},VB:{},feet(){},newP(){return {}}};","ppl"); run(src("js/05-case-ai.js"), "case");
for (const f of ["scenespec.js", "js/02b-who.js", "scenebank3d.js", "odds3d.js", "cine3d-world.js", "cine3d-cause.js", "cine3d-read.js", "cine3d-mean.js", "cine3d-film.js", "cine3d-moves.js", "cine3d-tools.js", "cine3d-improv.js", "cine3d-lure.js", "cine3d-wits.js", "cine3d-goals.js", "cine3d-rig.js", "cine3d-duo.js"]) run(src(f), f);
export const { READ, DUO, TIDY, WHO, CMN, IMP, WIT, CT, CRG, CAT, WISH, SENSE, ikey, fits, AI, CF, CGOAL, LEX, LOGIC, SSPEC, SCENES3D, SCN, getItem, AIDS, makeAi } = run("({READ,DUO,TIDY,WHO,CMN,IMP,WIT,CT,CRG,CAT:IC.cat,WISH,SENSE,ikey,fits,AI,CF,CGOAL,LEX,LOGIC,SSPEC,SCENES3D,SCN,getItem,AIDS,makeAi})", "x");
export const BANK = Array.from({ length: SCN.bases }, (_, i) => makeAi(SCN.get(i, AIDS()), "b" + i)), sc = t => BANK.find(s => s.t.startsWith(t));
