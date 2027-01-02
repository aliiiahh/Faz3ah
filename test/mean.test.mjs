// Run: node --test test/mean.test.mjs
// What he means, deed by deed (cine3d-mean.js): who does it, to what, with what, where it goes and to whom. And how that reading is set against the older one.
import test from "node:test"; import assert from "node:assert"; import fs from "node:fs"; import vm from "node:vm";

const ctx = { console, document: { documentElement: { classList: { contains: () => false } }, querySelector: () => null } };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ["icons.js", "js/01-data.js", "js/02a-lex.js", "js/02e-wish.js", "scenespec.js", "js/02b-who.js", "scenebank3d.js", "odds3d.js", "cine3d-world.js", "cine3d-cause.js", "cine3d-read.js", "cine3d-mean.js", "cine3d-film.js", "cine3d-moves.js", "cine3d-tools.js", "cine3d-rig.js"]) vm.runInContext(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), ctx, { filename: f });
vm.runInContext("function getItem(id){return D.it.find(i=>i.id===id)||null}", ctx);
const { CF, SSPEC, D, SCENES3D, CMN } = vm.runInContext("({CF, SSPEC, D, SCENES3D, CMN})", ctx);

function read(title, text, items) {
  const t = Object.keys(SCENES3D).find(x => x.startsWith(title)); assert.ok(t, "no scene " + title);
  const spec = SSPEC.forScenario(D.sc.find(s => s.t === t) || { t, s: "" });
  const W = { A: spec.objects.map((o, i) => ({ i, k: o.k, o, fam: SSPEC.FAMOF[o.k], per: SSPEC.FAMOF[o.k] === "person", ani: SSPEC.FAMOF[o.k] === "animal", st0: o.st })), spec, hero: null }; W.focus = W.A[spec.focus | 0];
  const props = (items || []).map((n, i) => { const it = D.it.find(q => q.n === n) || D.it.find(q => q.n.startsWith(n)); return { id: it ? it.id : "x" + i, label: n, icon: it ? it.sp : "" }; });
  return CF.readPlan({ text, props }, W, props).map(o => (o.by ? "[" + (o.by.k || (o.by.i != null ? W.A[o.by.i].k : o.by.c) || o.by) + "] " : "") + (o.rig || o.k) + (o.tgt ? " " + o.tgt.k : "") + (o.to ? ">" + o.to.k : "") + (o.it ? " +" + o.it.label : "") + (o.rel ? " @" + o.rel : "")).join(" · ");
}
const CASES = [
  ["الشاحن ما معك", "حطيت الجوال على الشاحن واتصلت", ["شاحن"], "put phone +شاحن @under · call"],
  ["الفاتورة وصلت", "قصيت الفاتورة بالمقص ورميتها بالزبالة", ["مقص"], "cut money +مقص · toss papers @in"],
  ["القهوة العربية خلصت", "صبيت شاي كرك بالفناجيل ووزعته على الضيوف", ["شاي كرك"], "pour finjan +شاي كرك · give guest +شاي كرك"],
  ["الأطفال ركضوا", "رميت الكورة للعيال وربطت الطاولة بالحبل", ["كورة", "حبل"], "throw boy +كورة · tie round_table +حبل"],
  ["الكاميرا انتهت", "بدلت بطارية الكاميرا وصورت العروس", ["بطاري"], "put camera +بطاري @in · film bride"],
  ["الحذاء الجديد", "حطيت لزق على رجلي ولبست النعال", ["لزق"], "wrap +لزق @self · wear shoe"],
  ["الباركنق فاضي", "حجزت الموقف بالكرتون وركنت السيارة", ["كرتون"], "put +كرتون @floor · put sedan"],
  ["الكلاب ركضت", "سحبت الخروف بالحبل", ["حبل"], "tow sheep +حبل"],
  ["الرز احترق", "غطيت القدر", [], "cover pot +غطا"],
  ["الجيب غرز", "ربطت الجيب بالحبل وسحبته بالجمل", ["حبل"], "drag suv +حبل"],
  ["الكلاب ركضت", "رميت عظمة للكلاب ومسكت الخروف", ["عظم"], "throw dog +عظم · hold sheep"],
  ["السماء غيمت", "غطيت الخيمة بالشمسية وربطتها بالحبل", ["حبل", "شمسية"], "cover tent +شمسية · tie tent +حبل"],
  // the plain (dictionary) form is a deed too, and with a fan in the hand shaking, driving off and spreading are all fanning, at what smokes
  ["ريحة البخور خنقت", "نفض بمروحة اليد الهواء", ["مروحة يد"], "blow incense +مروحة يد"],
  ["ريحة البخور خنقت", "هزيت المروحة", ["مروحة يد"], "blow incense +مروحة يد"],
  ["ريحة البخور خنقت", "طردت الدخان بالمروحة", ["مروحة يد"], "blow incense +مروحة يد"],
  ["الإطار ثقب", "رقعت الكفر باللزق ونفخته بالمنفاخ", ["لزق", "منفاخ"], "tape tire +لزق · blow tire +منفاخ"],
  ["الكل نايم", "رشيت عليهم موية وضربت الطبلة", ["موي", "طبل"], "spray man +موي @on · sing +طبل"],
  ["الغاز خلص", "شبيت النار بالحطب وحطيت القدر فوقها", ["حطب"], "switch stove +حطب · bring pot @on"],
  ["الطباخ ضاعت", "قريت الوصفة من الجوال وطبخت الرز", ["جوال"], "read +جوال · cook pot"],
  ["الشاي كرك ما ضبط", "حطيت سكر في الشاي وحركته بالملعقة", ["سكر", "ملعقة"], "put teapot +سكر @in · shake teapot +ملعقة"],
  ["الدلة انكبت", "I wiped the coffee with the towel and sprayed perfume on the carpet", ["منشفة", "عطر"], "dry dallah +منشفة · spray carpet +عطر @on"],
  ["المكيف يقطر", "I put the bucket under the AC and turned it off with the remote", ["دلو", "ريموت"], "put ac +دلو @under · switch ac +ريموت"],
  ["الستارة طاحت", "I lifted the curtain and nailed it with the hammer", ["مطرقة", "مسمار"], "raise curtain · hammer curtain +مطرقة · hammer +مسمار"],
  ["السيارة غرزت", "I put the plank under the wheel and pushed the car", ["لوح"], "fit pickup +لوح @under · push pickup"],
  ["الباص فات", "I ran after the bus and blew the horn", ["بوق"], "sing bus +بوق"],
  ["الكيكة", "I covered the cake with cream and put a candle on it", ["كريمة", "شمعة"], "cover cake +كريمة · put cake +شمعة @on"],
  ["الدلة انكبت", "كبيت الماء على السجادة ونشفتها بالمنشفة", ["ماء", "منشفة"], "pour carpet +ماء @on · dry carpet +منشفة"],
  ["المكيف يقطر", "طلعت السلم وسديت المكيف باللزق", ["سلّم", "لزق"], "climb +سلّم · tape ac +لزق"],
  ["السيارة غرزت", "حفرت الرمل بالملعقة وحطيت الجرايد تحت الكفر ودفيت السيارة", ["ملعقة", "جرايد"], "dig pickup +ملعقة · fit pickup +جرايد @under · push pickup"],
  ["السيارة غرزت", "عبيت الكفر رمل ونمت تحت السيارة", ["رمل"], "fill pickup +رمل · sleep pickup"],
  ["الكفر انفجر", "فكيت الكفر بالمفتاح وركبت الكفر الاحتياطي", ["مفتاح"], "remove tire +مفتاح · swap tire"],
  ["الكفر انفجر", "حط اللوح تحت الكفر", ["لوح"], "put tire +لوح @under"],
  ["الفرامل انقطعت", "اربط السيارة بالعمود", ["حبل"], "tie sedan +حبل"],
  ["الفرامل انقطعت", "حطيت طوبة قدام الكفر ونزلت من السيارة", ["طوب"], "fit sedan +طوب @front · run"],
  ["المصعد علق", "فتحت باب المصعد بالمفتاح وطلعت الرجال بالحبل", ["مفتاح", "حبل"], "open elevator +مفتاح · pull man +حبل"],
  ["الدلة انكبت", "غطيت الدلة بالمنشفة", [], "cover dallah +فوطة"],
  ["السيارة غرزت", "حفرت الرمل ودفيت السيارة", [], "dig pickup · push pickup"],
  ["الكفر انفجر", "بدلت الكفر", [], "swap tire"],
  ["الضيف جلس على دلة", "حطيت وسادة تحت الضيف", [], "bring cushion @under"],
  ["الضيف جلس على دلة", "عطيت الضيف مخدة يجلس عليها", [], "bring cushion @beside · [guest] sit"],
  // (tools and household things that are in no bag: in his hand all the same)
  ["المغسلة انسدت", "نظفت المغسلة بالاسفنجة", [], "wash sink +إسفنجة"],
  ["المغسلة انسدت", "مسحت الأرض بالممسحة", [], "dry puddle +ممسحة"],
  ["السيارة غرزت", "حفرت تحت الكفر بالمجرفة", [], "dig +مجرفة"],
  ["السيارة غرزت", "فرشت السجادة تحت الكفرات ودفيت السيارة", [], "fit pickup +سجادة @under · push pickup"],
  ["المكيف يقطر", "حطيت قدر تحت المكيف", [], "put ac +قدر طبخ @under"],
  ["الستارة طاحت", "غطيت الشباك بالبطانية", [], "cover curtain +بطانية"],
  ["الدلة انكبت", "مسحت القهوة بالاسفنجة ورشيت معطر", [], "dry dallah +إسفنجة · spray +عطر"],
  ["الدلة انكبت", "نظفت السجادة بالمكنسة الكهربائية", [], "wash carpet +مكنسة كهربائية"],
  ["الدي جي نسي", "مسكت المايك وغنيت", [], "sing +مايك"],
  ["الثلاجة", "وصلت الثلاجة بالكهرباء ورميت الأكل الخربان", [], "plug fridge +فيش كهرباء · toss food"],
  ["القهوة انكبت", "عطيته ثوب ثاني", [], "give groom +جاكيت"],
  ["القهوة انكبت", "غسلت الثوب بالصابون", [], "wash groom +صابون"],
];
if (process.argv.includes("--print")) { for (const [t, x, it] of JSON.parse(process.env.CASES)) console.log(x + " → " + read(t, x, it)); process.exit(0); }
test("every deed is read as anybody would read it", () => { for (const [t, x, it, want] of CASES) assert.equal(read(t, x, it), want, "«" + x + "» on «" + t + "»"); });
test("what is handed over is an item, and it goes to whoever he names, not to a beast of its own", () => {
  const t = Object.keys(SCENES3D).find(x => x.startsWith("الحذاء اختفى")), spec = SSPEC.forScenario(D.sc.find(s => s.t === t)), W = { A: spec.objects.map((o, i) => ({ i, k: o.k, o, fam: SSPEC.FAMOF[o.k], per: SSPEC.FAMOF[o.k] === "person", ani: SSPEC.FAMOF[o.k] === "animal", st0: o.st })), spec, hero: null }; W.focus = W.A[spec.focus | 0];
  CF.readPlan({ text: "عطيت القطة سمكة", props: [] }, W, []); assert.ok(!W.A.some(a => a.k === "fish"), "a giant fish stands in the scene"); });
test("every built-in problem is directed by hand, and what sinks in sand sinks in the desert", () => {
  assert.ok(D.sc.length >= 5, "" + D.sc.length); assert.deepEqual([...D.sc].filter(s => !SCENES3D[s.t]).map(s => s.t), []);
  for (const t of Object.keys(SCENES3D)) if (/رمل|غرز/.test(t)) assert.equal(SSPEC.forScenario({ t, s: "" }).place, "desert", t);
});
