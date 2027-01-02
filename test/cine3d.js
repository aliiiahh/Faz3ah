// Run: node test/cine3d.js [part…]   (parts: intro fix verbs1 verbs2 places helpers literal steps1 steps2 steps3 looks sides1 sides2 sides3 sense deeds story motion clip1 clip2 sets traffic crowd1 crowd2 duo1 duo2 duo3; all of them, side by side, when none is named)
// The 3D films, watched by a machine. Every disaster of the bank is played as an intro, every one gets a fix film, and every action a plan can
// name is acted at least once. A film fails when: anything goes through anything, somebody walks or floats through the scenery, an item flies
// although the plan never said throw, an action or an item of the plan is not shown, the film is shorter than 10 s or longer than 50 s,
// somebody jerks, slides or freezes while he moves, the camera sits inside something or cuts off the head of the person it is about, or a thobe does not follow the legs under it.
const { chromium } = require("playwright"); const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const TYPE = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html" };
const srv = http.createServer((q, s) => { const f = q.url.split("?")[0] === "/" ? "index.html" : q.url.slice(1).split("?")[0]; try { const b = fs.readFileSync(path.join(root, f)); s.setHeader("content-type", TYPE[path.extname(f)] || "application/octet-stream"); s.end(b); } catch (e) { s.statusCode = 404; s.end(); } });
const PARTS = ["intro", "fix", "verbs1", "verbs2", "places", "helpers", "literal", "steps1", "steps2", "steps3", "looks", "sides1", "sides2", "sides3", "sense", "deeds", "story", "motion", "clip1", "clip2", "sets", "traffic", "crowd1", "crowd2", "duo1", "duo2", "duo3"], want = process.argv.slice(2).filter(a => PARTS.includes(a)), RUN = want.length ? want : PARTS;

/* runs in the page */
async function watch(part) {
  await V3.load();
  const titles = Object.keys(SCENES3D), bad = [], T = MD3.T, cat = Object.keys(IC.cat).map(k => getItem("c" + k)).filter(Boolean), OC = ["saved", "chaotic_fail", "backfire", "absurd_win"];
  const find = re => { const it = cat.find(i => re.test(i.n)); if (!it) throw new Error("no item " + re); return { id: it.id, label: it.n, icon: it.sp }; };
  const scene = t => Object.assign({}, D.sc[0], { t, s: "" }); let n = 0;
  const film = (t, plan, opt) => { n++; try { const v = V3.make(V3.stub(), plan, scene(t), opt || {}); if (!v) bad.push(t + ": no film"); else if (!(plan && plan.steps)) for (const q of v.film.tries || []) if (q.lost) bad.push(`«${plan && plan.text || ""}» on «${t}»: he found no place to do it (${q.k}) and only pretends`); return v; } catch (e) { bad.push(t + ": " + e.message); return null; } };
  const box = new T.Box3(), p = new T.Vector3();
  // hands lie on what they work on, so the boxes the film is staged with do meet: only what is really inside, triangle by triangle, is wrong
  const real = (a, b) => { const m = M3.into(M3.soup(a.I.g), M3.soup(b.I.g), 160, .4); return m ? m.d : 0; };   // (feet may be in the loose sand round a car that is stuck)
  // the camera, four times a second: never in or against anything, never past the head of the person the shot is about
  const camera = v => {
    const F = v.film, W = v.W, cam = v.cam, all = W.A.slice(); if (W.hero && !all.includes(W.hero.A)) all.push(W.hero.A);
    for (let t = 0; t < F.dur; t += .25) {
      v.at(t); v.scene.updateMatrixWorld(true); cam.aspect = 16 / 9; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const sh = F.shots.filter(s => s.t0 <= t).pop() || F.shots[0], who = new Set(sh.who || []), fol = sh.fol || sh.a.fol; if (fol) who.add(fol.A);
      const tv = Math.tan(cam.fov * Math.PI / 360), th = tv * 16 / 9;
      for (const A of all) {
        if (W.FLAT.test(A.k)) continue; let near = 9;
        A.I.g.traverseVisible(o => { if (!o.isMesh) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); near = Math.min(near, box.distanceToPoint(cam.position)); });
        if (near < .12) return "the camera is inside " + A.k + " at " + t.toFixed(1);
        if (who.has(A) && A.per && A.I.g.visible && A.I.R && A.I.R.head) { A.I.R.head.getWorldPosition(p); p.y += .75; p.applyMatrix4(cam.matrixWorldInverse); const y = p.z < -.1 ? p.y / (-p.z * tv) : 9, x = p.z < -.1 ? p.x / (-p.z * th) : 9; if (y > .9 || Math.abs(x) > 1.02) return "the head of " + A.k + " is cut off at " + t.toFixed(1); }
      }
    } return ""; };
  const THROW = /^(throw|shoot|roll|kick)$/;
  // one fix film, everything about it
  const check = (t, plan, o) => {
    const v = film(t, plan); if (!v) return; const F = v.film, name = "«" + plan.text + "» on «" + t + "» [" + plan.outcome + "]: ", ks = F.ops.map(x => x.k).concat(F.ops.map(x => x.v0).filter(k => k === "sing")), out = v.audit(.25, real);   // (he sings to call the lost boy: v0)
    if (F.dur < 10 || F.dur > 50) out.push(F.dur.toFixed(1) + " s long");
    if ((F.items || []).some(x => x.keys.some(k => k.m === "fly")) && !ks.some(k => THROW.test(k))) out.push("an item is thrown, nobody said throw");
    (o && o.verbs || []).forEach(k => { if (!ks.includes(k) && !(k === "fetch" && ks.some(q => /^(put|give|bring)$/.test(q))) && !(k === "spin" && ks.includes("seek")) && !(k === "rub" && ks.some(q => /^(dry|wash|wipe)$/.test(q)))) out.push("the action " + k + " is not acted (" + ks.join(",") + ")"); });
    plan.props.forEach(q => { if (!(F.items || []).some(x => x.p.id === q.id)) out.push("the item " + q.label + " is not shown"); });
    if (o && o.cam) { const c = camera(v); if (c) out.push(c); }
    if (out.length) bad.push(name + out.slice(0, 3).join("; ")); v.dispose(); };

  // (whoever was only in the first film, the cat that took the shoe: in that film the others stand as they would without it, and it is not in the film of the fix)
  const thief = (t, v) => { const sp = SSPEC.forScenario({ t, s: "" }); if (!sp.objects.some(o => o.v === "thief")) return ""; const w = film(t, null, { intro: 1, spec: SSPEC.after(sp) }), x = film(t, { outcome: "saved", props: [], text: "شي" }); if (!w || !x) return "";
    const e = w.W.A.some((A, i) => { const B = v.W.A[i]; return A.k !== B.k || Math.hypot(A.x - B.x, A.z - B.z) > .02; }) ? "the thief moves the others" : x.W.A.some(A => A.ghost) ? "the thief is still there in the film of the fix" : ""; w.dispose(); x.dispose(); return e; };
  if (part === "intro") for (const t of titles) {
    const v = film(t, null, { intro: 1 }); if (!v) continue; const a = v.audit(.25, real); if (v.W.lost && v.W.lost.length) a.push("left out: " + v.W.lost.join(",")); if (v.film.skip && v.film.skip.length) a.push("no room for its cause: " + v.film.skip.join(", ")); { const e = thief(t, v); if (e) a.push(e); } if (a.length) bad.push("the intro of «" + t + "»: " + a.slice(0, 3).join("; ")); v.dispose(); }

  if (part === "fix") {
    // the plan of the bug report, word for word
    const REPORT = { props: [find(/^جوال/), find(/^يد سوني/), find(/^ساندويتش/)], text: "الارتفاع بأستعمال الجوال ويد الالعاب وكل السنودويتش" };
    const PL = [{ props: [find(/^لزق/), find(/قارورة موية/)], text: "لزقته باللزق ثم رشيت عليه ماء" }, { props: [find(/^شاكوش/), find(/^كورة/)], text: "ضربته بالمطرقة وبعدين رميت عليه الكرة" }, { props: [find(/^حبل/), find(/^شمسية/)], text: "" }, { props: [find(/^سلّم/)], text: "صعدت على السلم وصلحته" }];
    titles.forEach((t, i) => { const q = PL[i % 4]; check(t, Object.assign({ outcome: OC[(i >> 2) % 4] }, q), { cam: i % 5 === 0 }); if (i % 4 === 0) check(t, Object.assign({ outcome: OC[(i >> 2) % 4] }, REPORT), { verbs: ["rise", "eat"], cam: i % 8 === 0 }); });
  }

  // played at sixty pictures a second: what is pulled at or lifted shakes in its place, and stands just where it stood when that is over
  if (part === "fix") for (const [t, text] of [["الطابعة علقت", "سحبت الطابعة ورفعتها"], ["الكنب انفتق", "رفعت الكنب ودفيته"], ["المكيف مات", "شلت المكيف وسحبته"]]) {
    const v = film(titles.find(x => x.startsWith(t)), { outcome: "backfire", props: [], text }); if (!v) continue;
    for (const w of v.film.wob || []) {
      const m = w.A.I.model; v.at(Math.max(0, w.t0 - .1)); const y0 = m.position.y, x0 = m.position.x; let up = 0;
      for (let q = w.t0 - .05; q < w.t1; q += 1 / 60) { v.at(q); up = Math.max(up, m.position.y - y0); }
      v.at(w.t1 + .02); if (up > .5 || Math.abs(m.position.y - y0) > .15 || Math.abs(m.position.x - x0) > .15) bad.push("«" + text + "»: " + w.A.k + " goes up " + up.toFixed(2) + " and stays at " + (m.position.y - y0).toFixed(2)); }
    v.dispose(); }

  if (part === "verbs1" || part === "verbs2") {
    const acts = Object.keys(LEX.byK), half = part === "verbs1" ? 0 : 1, SAID = { grow: "كبرت", shrink: "صغرت", stretch: "مديت", melt: "ذوبت", copy: "نسخت", sink: "غرقت", freeze: "جمدت", flip: "قلبت", vanish: "اخفيت", spinme: "درت حول نفسي", kiss: "بست", lecture: "حاضرت", whisper: "همست", poke: "نغزت", lick: "لحست", rps: "لعبت حجرة ورقة مقص" };
    acts.forEach((k, i) => { if (i % 2 !== half) return; const a = LEX.byK[k], it = cat.find((x, j) => LEX.afford(x.id) === k && j % 3 === i % 3) || cat[(i * 37) % cat.length];
      check(titles[(i * 7 + 5) % titles.length], { outcome: OC[i % 4], props: [{ id: it.id, label: it.n, icon: it.sp }], text: (SAID[k] || a.x[0]) + " " + it.n }, { verbs: k === "use" ? [] : [k], cam: 1 }); });
  }

  // «حط اللوح تحت الكفر» puts it under the tire: whatever the item, the place he says is where it ends up, on the floor or on something, never in the air
  if (part === "places") {
    const S = [["الكفر انفجر", "السيارة"], ["الكفر انفجر", "الكفر"], ["السيارة غرزت", "السيارة"], ["المكيف", "المكيف"], ["الثلاجة", "الثلاجة"], ["الكيكة طاحت", "الطاولة"], ["الكل نايم", "النايم"], ["الطابعة", "الطابعة"], ["الضيف جلس", "الضيف"]];
    const I = [/^لوح خشب/, /^بلكة/, /^مخدة/, /^كرسي/, /^سطل/, /^كتاب/, /^شاكوش/, /^كورة/, /^فانوس/], R = [["تحت", "under"], ["فوق", "on"], ["جنب", "beside"], ["قدام", "front"], ["ورا", "behind"]];
    S.forEach(([t, th], i) => R.forEach(([w, rel], j) => {
      const it = find(I[(i * 2 + j) % I.length]), plan = { props: [it], text: "حط " + it.label + " " + w + " " + th, outcome: OC[(i + j) % 4] }, name = "«" + plan.text + "» on «" + t + "»: ";
      const v = film(titles.find(x => x.startsWith(t)), plan); if (!v) return; const out = v.audit(.25, real), F = v.film, W = v.W, o = F.ops.find(o => o.it) || {}, ks = ((F.items[0] || {}).keys || []);
      if (o.rel !== rel || !o.tgt) out.push("read as " + o.rel + " of " + (o.tgt ? o.tgt.k : "nothing"));
      else if (!(o.tgt.per && rel === "on")) {   // (on somebody's head it is worn)
        const k = ks.filter(k => k.m === "at").pop(), b = W.box(o.tgt);
        if (!k) out.push("it is not put anywhere"); else {
          const under = b.y0 > 2.6 && rel !== "on" && W.A.filter(a => a !== o.tgt && !a.help && !W.FLAT.test(a.k)).map(a => W.box(a.sup || a)).sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z))[0];
          const d = Math.min(W.cdist(b, k.p[0], k.p[2]), under ? W.cdist(under, k.p[0], k.p[2]) : 99);   // (what hangs on the wall over somebody or something: on the floor right by him, under it, beside it or in front of it: nobody can stand a lantern in the air)
          if (d > (rel === "on" ? .3 : b.y0 > 1.9 ? 2.2 : 1.9)) out.push("it is " + d.toFixed(1) + " away from " + o.tgt.k);
          if (rel === "on" ? !k.rs : k.p[1] > (o.tgt.sup ? b.y0 : 0) + .9) out.push("it hangs at " + k.p[1].toFixed(1)); } }
      if (out.length) bad.push(name + out.slice(0, 3).join("; ")); v.dispose(); }));
    // what is put on top of something that moves goes with it, and is still up there at the end
    [["الباص فات", "الباص"], ["الخيمة طارت", "الخيمة"], ["السيارة غرزت", "السيارة"]].forEach(([t, th]) => ["saved", "backfire"].forEach(oc => { const it = find(/^دبدوب/), plan = { props: [it], text: "حط " + it.label + " فوق " + th, outcome: oc };
      const v = film(titles.find(x => x.startsWith(t)), plan); if (!v) return; const out = v.audit(.2, real), k = v.film.items[0].keys.slice(-1)[0]; if (k.m !== "at" || !k.rs) out.push("it is not on top any more at the end (" + k.m + ")");
      if (out.length) bad.push("«" + plan.text + "» on «" + t + "» [" + oc + "]: " + out.slice(0, 3).join("; ")); v.dispose(); }));
    // every item of the game is a real thing in the hand, not its picture
    for (const k of Object.keys(IC.cat)) { n++; const M = ITEM3D.make("c_" + k), b = M && M.box; if (!M || !(b.x1 - b.x0 > .05) || !(b.y1 - b.y0 > .01) || b.y0 < -.07 || Math.max(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0) > 3.2) bad.push("the item " + IC.cat[k][0] + " has no good model"); }
  }

  // the others who come when they are called, or who are there, and do what the plan says
  if (part === "helpers") {
    const H = [["السيارة غرزت", "اتصلت على السطحة وسحبت السيارة"], ["السيارة غرزت", "جا الهليكوبتر وشال السيارة"], ["السيارة غرزت", "ركبت الجمل ورحت للبقالة وجبت موية"], ["السيارة غرزت", "ناديت الشباب ودفينا السيارة"], ["المكيف", "طلبت من العامل يصلح المكيف"],
      ["المكيف", "صرخت على الضيف وطردته"], ["الكل نايم", "صحيت الكل"], ["الضيف جلس", "اعتذرت من الضيف وبست راسه"], ["الثلاجة", "وصل الدفاع المدني ورش الموية"], ["العروس", "العروس رقصت والكل صفق"], ["الجوال طاح", "جا الجني وطلع الجوال"], ["الكفر انفجر", "طلبت تاكسي ورحت الفندق"],
      ["الكنب", "كتبت رسالة وعلقتها على الجدار"], ["الشاي", "مسحت السفرة وضحكت"], ["الدراجة", "طرت فوق السجادة"], ["المصعد", "ضربت المصعد وبكيت"]];
    H.forEach(([t, text], i) => check(titles.find(x => x.startsWith(t)), { outcome: OC[i % 4], props: [], text }, { cam: i % 2 === 0 }));
  }

  // every side of every place: it is drawn, what is built into its wall stands there, nobody walks into that wall and no camera looks from behind it
  if (/^sides/.test(part)) {
    const PLANS = ["دفيته بيدي", "ناديت العامل يصلحه", "شلته وحطيته بعيد"];
    Object.keys(SSPEC.SIDES).filter((p, i) => i % 3 === +part[5] - 1).forEach(p => {
      if (Object.keys(MD3.SIDES[p] || {}).sort().join() !== SSPEC.SIDES[p].slice().sort().join()) bad.push("the sides of " + p + " in scenespec.js and env3d-sides.js differ");
      SSPEC.SIDES[p].forEach((d, j) => {
        const mine = titles.filter(t => { const h = SCENES3D[t].split(" ")[0].split("/"); return h[0] === p && (h[1] || "").split("+").includes(d); }); if (!mine.length) bad.push("nothing happens at " + p + "/" + d);
        const other = titles.filter(t => SCENES3D[t].startsWith(p) && !mine.includes(t));
        mine.concat(other.slice(j * 2, j * 2 + 2)).forEach((t, i) => ["intro", "fix"].forEach(m => {
          const spec = SSPEC.forScenario(scene(t)); spec.side = d; if (i % 3 === 1) spec.time = "night";
          const v = film(t, m === "intro" ? null : { outcome: OC[i % 4], props: [], text: PLANS[(i + j) % 3] }, { intro: m === "intro", spec }); if (!v) return; const W = v.W, E = W.env, F = v.film, out = v.audit(.25, real), name = m + " of «" + t + "» at " + p + "/" + d + ": ";
          if (E.view !== d) out.push("another side is shown");
          if (mine.includes(t) && W.lost && W.lost.length) out.push("left out: " + W.lost.join(","));
          if (E.wall != null) { W.A.concat(W.hero ? [W.hero.A] : []).forEach(A => { if (!A.slot && !A.sup && A.z < E.wall + (A.per ? .5 : 0)) out.push(A.k + " stands in the wall (" + A.z.toFixed(1) + ")"); });
            for (let t = 0; t < Math.min(F.dur, 50); t += .5) { v.at(t); if (v.cam.position.z < E.wall + .3) { out.push("the camera is behind the wall at " + t.toFixed(1)); break; } const g = W.hero && W.hero.A.I.g; if (g && g.visible && g.position.z < E.wall + .35 && g.position.y < 1) { out.push("he is in the wall at " + t.toFixed(1)); break; } } }
          if (m === "intro" && mine.includes(t) && E.slots) W.A.forEach(A => { if (A.k in E.slots && !A.o.v && !A.sup && !/^(fallen|flying)$/.test(A.st0) && !A.slot) out.push(A.k + " is not in its place in the wall"); });
          if (out.length) bad.push(name + out.slice(0, 3).join("; ")); v.dispose(); })); }); });
    // (the stolen shoe is stolen where shoes are left: at the door of the diwaniya, from outside)
    const sp = SSPEC.forScenario(scene(titles.find(t => t.startsWith("الحذاء اختفى")))); if (sp.place !== "majlis" || sp.side !== "door") bad.push("the shoe does not disappear at the door");
  }

  // whatever the in-game AI answers, there is a film, and it plays to the end: every verb it may use, done to him, to something new, with it and by it
  if (/^steps/.test(part)) {
    const ODDS = ["robot", "tree", "giraffe", "chair", "ball", "ant", "king", "moon"], SC = [["السيارة غرزت", "pickup"], ["الثلاجة", "fridge"], ["الكيكة طاحت", "cake"]];
    const run = (t, steps, text, i, clean) => { const v = film(titles.find(x => x.startsWith(t)), { outcome: OC[i % 4], props: [], text, steps, ai: 1 }); if (!v) return; if (steps && v.film.ops.length === 0) bad.push("nothing is acted: " + JSON.stringify(steps)); try { const a = clean ? v.audit(.2, real) : v.audit(.6); if (clean && a.length) bad.push(text + ": " + a[0]); } catch (e) { bad.push(JSON.stringify(steps || text) + ": " + e.message); } };
    window.__DO.forEach((d, i) => { if (i % 2 !== +part[5] - 1) return; /* (steps3: only what follows) */ const [t, f] = SC[i % 3], o = ODDS[i % 8], fx = d === "fx" ? { fx: "rain" } : {};
      run(t, [{ do: d, a: "me", ...fx }, { do: d, a: o, ...fx }], "سويت شي ما ينفهم", i); run(t, [{ do: d, a: f, b: o, rel: "on", ...fx }, { do: "go", b: "house", by: o }], "سويت شي ما ينفهم", i); run(t, [{ do: "copy", a: o, n: 3 }, { do: d, b: f, by: o, ...fx }], "سويت شي ما ينفهم", i); });
    if (part !== "steps3") return { n, bad };
    // (what it did answer once: a thing first acted upon, that then acts itself)
    run("السيارة غرزت", [{ do: "copy", a: "ant", n: 9 }, { do: "carry", a: "car", b: "ant", rel: "on" }, { do: "go", b: "house", by: "ant" }], "خليت مية نملة تشيل السيارة", 0, 1);
    run("الثلاجة", [{ do: "put", a: "fridge", b: "ac", rel: "on" }, { do: "put", a: "robot", b: "icecream", rel: "on" }, { do: "push", a: "icecream", b: "neighbors", by: "robot" }], "سويت روبوت يوزع آيس كريم", 0, 1);
    // (whoever was told goes on doing it, also where the answer does not say so again; and he sets it down where he was told to)
    const ends = (t, text, steps, who, what, on) => { const v = film(titles.find(x => x.startsWith(t)), { outcome: "saved", props: [], text, steps, ai: 1 }); if (!v) return; const o = v.film.ops.filter(o => o.tgt2).pop(), a = v.audit(.2, real); if (!o || o.a.k !== who || o.b.k !== what || o.tgt2.k !== on) bad.push(text + ": " + v.film.ops.map(o => o.k + (o.a && o.a.k || "")).join(" ")); else if (!o.b.sup && !(o.b.x !== undefined && /^(sea|pool)$/.test(on) && Math.abs(o.b.x - o.tgt2.x) < 3)) bad.push(text + ": it does not end up there"); if (a.length) bad.push(text + ": " + a[0]); };
    ends("الكيكة طاحت", "خليت الديناصور يحضن الكيكة ويرجعها على الطاولة", [{ do: "come", by: "dino", cap: "خليت الديناصور" }, { do: "carry", a: "cake", b: "round_table", cap: "يحضن الكيكة" }, { do: "put", a: "cake", b: "round_table", rel: "on" }], "dino", "cake", "round_table");
    ends("الثلاجة", "قلت للروبوت يشيل الثلاجة ويحطها فوق السيارة", [{ do: "say", a: "robot", say: "شيلها", cap: "قلت للروبوت" }, { do: "put", a: "fridge", b: "car", rel: "on", cap: "يشيل الثلاجة ويحطها فوق السيارة" }], "robot", "fridge", "sedan");
    ends("السيارة غرزت", "الأخطبوط يرمي السيارة في البحر", [{ do: "throw", a: "pickup", b: "sea", by: "octopus", rel: "in", cap: "الأخطبوط يرمي السيارة في البحر" }], "octopus", "pickup", "sea");
    // (and the same for whoever comes when he is called, as the game reads it by itself and as the AI answers it)
    const heft = (t, text, steps, who, what, on) => { const v = film(titles.find(x => x.startsWith(t)), Object.assign({ outcome: "saved", props: [], text }, steps ? { steps, ai: 1 } : {})); if (!v) return; const i = v.film.ops.findIndex(o => o.rig === "heft"), o = v.film.ops[i], a = v.audit(.2, real); if (!o || o.who.c !== who || o.a.k !== what || o.b.k !== on) bad.push(text + ": " + v.film.ops.map(o => o.k).join(" ")); else if (!v.film.tries.some(t => t.rig === "heft" && t.ok)) bad.push(text + ": it could not be shown"); if (a.length) bad.push(text + ": " + a[0]); };
    heft("الثلاجة", "ناديت روبوت يشيل الثلاجة ويحطها فوق السيارة وبعدين يرقص", null, "robot", "fridge", "sedan");
    heft("الثلاجة", "ناديت العامل يحط الثلاجة فوق السيارة", null, "worker", "fridge", "sedan");
    heft("السيارة غرزت", "جا العملاق ورمى السيارة في البحر", null, "giant", "pickup", "sea");
    heft("الثلاجة", "جا العملاق ورمى الثلاجة في البحر", null, "giant", "fridge", "sea");
    ends("الثلاجة", "الأخطبوط يرمي الثلاجة في البحر", null, "octopus", "fridge", "sea");
    heft("الثلاجة", "سويت شي ما ينفهم", [{ do: "put", a: "fridge", b: "car", rel: "on", by: "worker" }], "worker", "fridge", "sedan");
    // (and what is done to a thing shows on it, whoever does it: it melts, freezes, turns into something else; into the hole he goes)
    const done = (t, text, steps, ks) => { const v = film(titles.find(x => x.startsWith(t)), Object.assign({ outcome: "saved", props: [], text }, steps ? { steps, ai: 1 } : {})); if (!v) return; const O = v.film.ops, a = v.audit(.2, real); if (O.map(o => o.k + ":" + (o.rig || "")).filter(k => ks.includes(k)).length !== ks.length) bad.push(text + ": " + O.map(o => o.k + ":" + (o.rig || "")).join(" ")); else if (v.film.tries.some(t => t.rig && !t.ok)) bad.push(text + ": not shown"); const f = v.W.focus, c = v.film.cueOf(f); if (/ذوب/.test(text) && f.fp.y1 > 1.5) bad.push(text + ": it did not melt"); if (/حول/.test(text) && !c.skin) bad.push(text + ": it is what it was"); if (/جمد/.test(text) && !v.film.tints.some(t => t.A === f && t.col === 0xa8e4ff)) bad.push(text + ": no ice"); if (a.length) bad.push(text + ": " + a[0]); };
    done("الكيكة طاحت", "استدعيت تنين يذوب الكيكة", [{ do: "come", by: "dragon", cap: "استدعيت تنين" }, { do: "melt", a: "cake", cap: "يذوب الكيكة" }], ["melt:act"]);
    done("السيارة غرزت", "الروبوت حول السيارة إلى ديناصور", [{ do: "become", a: "pickup", b: "dino", by: "robot", cap: "الروبوت حول السيارة" }], ["become:works"]);
    done("الثلاجة", "جا الجني وجمد الثلاجة", null, ["freeze:works"]);
    done("الجوال طاح", "خليت البطريق ينزل البالوعة ويجيب الجوال ويحطه فوق الكرسي", [{ do: "come", by: "penguin", cap: "خليت البطريق" }, { do: "enter", b: "manhole", cap: "ينزل البالوعة" }, { do: "lift", a: "phone", cap: "ويجيب الجوال" }, { do: "put", a: "phone", b: "chair", rel: "on", cap: "ويحطه فوق الكرسي" }], ["enter:act", "lift:act", "put:act"]);
    ["جمدت نفسي", "لونت نفسي احمر", "ذوبت نفسي"].forEach((x, i) => run("السيارة غرزت", null, x, i, 1));
  }

  // literally what he wrote: the rope goes from the car to the pole, and whatever is named is changed, moved or danced as said
  if (part === "literal") {
    const HOLE1 = "الجوال طاح", TIRE = "الكفر انفجر", CAKE = "الكيكة طاحت", CAR = "السيارة غرزت", FR = "الثلاجة", AC = "المكيف", L = [[CAR, "اربط السيارة بالعمود", "tie", "pole"], [CAR, "سوف أقوم بربط المركبة بالشجرة", "tie", "tree"], [CAR, "اربط السيارة بالجمل وخليه يسحبها", 0, "camel"], [FR, "اربط الثلاجة بالعمود", "tie", "column"],
      [CAR, "شلت السيارة وحطيتها فوق القارب", "bring", "boat"], [FR, "صغّر الثلاجة وحطها في جيبي", "size"], [CAR, "حوّل السيارة إلى ديناصور", "become"], [CAR, "اقلب السيارة", "flip"], [CAR, "قسمت السيارة نصين", "split"], [AC, "كبّر المكيف", "size"], [FR, "ارم الثلاجة في المسبح", "toss", "pool"],
      [CAR, "خليت السيارة ترقص", "act"], [CAR, "انسخ السيارة", "dup"], [FR, "جمّد الثلاجة", "colour"], [AC, "اخفِ المكيف", "vanish"], ["الكيكة طاحت", "ضع الكعكة فوق المائدة", "bring", "round_table"], [CAR, "ادفعوا السيارة نحو البحر", 0, "sea"],
      [CAR, "جا إعصار وشال السيارة", "act", "tornado"], [CAR, "جبت زرافة ترفع السيارة", "act", "giraffe"], [CAR, "خليت الدب يدف السيارة", "act", "bear"], [HOLE1, "نزلت فار يجيب الجوال", "act", "mouse"], [CAR, "ركبت على الديناصور", "mount", "dino"], [FR, "طلعت فوق البيت", "mount", "house"], [CAR, "السيارة تطيح", "act"], [CAR, "نفخت عليها وطارت السيارة", 0], [CAR, "ركبت النخلة", "mount", "palm"], [FR, "طلعت الثلاجة فوق السطح", "bring", "house"], [FR, "خليت الثلاجة تركض في البيت", "act"],
      // the missing one of the pair is found where he said (or fetched), and set down on its dotted outline
      ["الحذاء اختفى", "دورت على الفردة الثانية ولقيتها ورا الباب", "found"], ["الحذاء اختفى", "لقيت الحذاء الثاني تحت الدولاب", "found"], ["الحذاء اختفى", "جبت الفردة الضايعة", "found"], ["الحذاء اختفى", "لحقت الحرامي وأخذت الحذاء منه", "found"], ["الحذاء اختفى", "found the other shoe behind the door", "found"], ["الحذاء اختفى", "القط سرق الحذاء ورجعته منه", "thief"], ["الحذاء اختفى", "القرد جاب الحذاء الثاني", "found"], ["الحذاء اختفى", "الجني سرق الحذاء", "thief"],
      // whoever he gives to, rides or hits stands there from the start, and does his part
      ["الحذاء اختفى", "اعطي القطة السمكة وترجع الحذاء", "found", "cat"], ["الحذاء اختفى", "اعطي الببغاء السمكة عشان يرجع الحذاء", "found", "parrot"], ["الحذاء اختفى", "اخبط الببغاء اللي سرق الحذاء", "thief"], ["الحذاء اختفى", "ركبت الببغاء", "mount", "bigparrot"], ["البالونة فرقعت", "حضنت العروس وهديتها"],
      // whatever has a name: things to eat, tools, toys, people of tales, and the moon up in the sky
      [CAR, "حطيت زلاجة تحت السيارة ودفيتها", "bring", "skate"], [CAR, "ناديت الملك يدف السيارة", 0, "king"], [CAR, "طيرت طيارة ورقية وربطتها بالسيارة", "moor", "kite"], [TIRE, "بدلت الكفر بدونات", "become"], [CAKE, "اكلت الكيكة وحطيت برقر مكانها", "pocket"], [FR, "رميت الثلاجة للقمر", "toss", "moon"], [TIRE, "جاء رائد فضاء واخذ السيارة للقمر", "voyage", "astronaut"], [FR, "طرت للقمر", "voyage", "moon"], [FR, "سكرت الباب", "shut"], [CAR, "عطيت الكنغر السيارة يشيلها", "act", "kangaroo"], [CAR, "حطيت دونات عملاقة فوق السيارة", "bring", "donut"], [CAR, "حولت السيارة الى بيتزا وأكلتها", "become"], [AC, "رميت القمر على المكيف", "toss", "moon"], [CAKE, "عزفت على القيثارة ورقصت", 0, 0, "x:guitar"], [FR, "قصيت السلك بالمقص", 0, 0, "x:scissors"], [CAR, "كبرت المظلة", "size", "umbrella"], [CAKE, "قسمت البيتزا نصين", "split", "pizza"], [AC, "كسرت التلفزيون", 0, "tv"], [HOLE1, "ارسلت قطة تجيب الجوال", 0, "cat"], [FR, "حطيت الثلاجة فوق جبل ثلج", "bring", "mountain"]];
    L.forEach(([t, text, rig, k, item], i) => {
      const name = "«" + text + "»: ", v = film(titles.find(x => x.startsWith(t)), { outcome: OC[i % 2 ? 3 : 0], props: [], text }); if (!v) return; const out = v.audit(.2, real), F = v.film, W = v.W;
      if (rig && !F.ops.some(o => o.rig === rig)) out.push("acted as " + F.ops.map(o => o.rig || o.k)); const B = k && W.A.find(a => a.k === k); if (k && !B) out.push("there is no " + k); if (item && !F.items.some(q => q.p.id === item)) out.push("no " + item + " in his hand");
      if (F.dur < 10 || F.dur > 50) out.push(F.dur.toFixed(1) + " s long");
      if (rig === "tie") { const r = F.ropes.find(r => r.keep); if (!r) out.push("no rope is left between them"); else { const A = r.a.A || r.a, C = r.b.A; if (C !== B) out.push("the other end is not on the " + k); if (!A || A === B) out.push("both ends are on the " + k); } }
      if (out.length) bad.push(name + out.slice(0, 3).join("; ")); v.dispose(); });
    // the steps the server writes are acted as they are, with something it drew itself
    const T0 = [{ n: "penguin", parts: [{ g: "ball", s: [1, 1.5, 1], p: [0, .75, 0], c: "#222222" }, { g: "ball", s: [.6, .6, .6], p: [0, 1.7, 0], c: "#ffffff" }] }];
    [[CAR, [{ do: "tie", a: "pickup", b: "pole", cap: "اربطها" }, { do: "tow", a: "pickup" }]], [AC, [{ do: "put", a: "penguin", b: "ac", rel: "under", cap: "بطريق تحت المكيف" }]], [FR, [{ do: "swallow", by: "dino", a: "fridge" }, { do: "dance", by: "dino" }, { do: "fx", fx: "fireworks" }]], [CAR, [{ do: "fly", by: "pickup" }, { do: "say", say: "وداعاً" }]], [FR, [{ do: "wear", a: "fridge", with: "hat" }, { do: "sleep", by: "fridge" }]], [CAR, [{ do: "hit", by: "lightning", a: "pickup" }, { do: "ride", a: "bear" }, { do: "dance", by: "bear" }]]].forEach(([t, steps], i) => {
      const v = film(titles.find(x => x.startsWith(t)), { outcome: OC[i % 4], props: [], text: "كلام ما ينفهم أبداً", steps, things: T0 }); if (!v) return; const out = v.audit(.2, real); if (v.film.ops.length < steps.length) out.push("only " + v.film.ops.length + " of " + steps.length + " steps");
      if (out.length) bad.push("steps " + JSON.stringify(steps).slice(0, 60) + ": " + out.slice(0, 3).join("; ")); v.dispose(); });
    // what the game's AI answered to hard sentences: a board under the car is really under it (and goes with it), what was swapped is there and is ridden,
    // a rope holds both things, soup is poured, a crown stays on top of a cake that is set back on its feet
    const SK = [{ n: "hoverboard", parts: [{ g: "box", s: [1.5, .1, .5], p: [0, .25, 0], c: "#e0402f" }, { g: "cyl", s: [.2, .2, .6], p: [-.5, .1, 0], c: "#22262e" }, { g: "cyl", s: [.2, .2, .6], p: [.5, .1, 0], c: "#22262e" }] }], DN = [{ n: "donut", parts: [{ g: "ring", s: [1.8, .6, 1.8], p: [0, 0, 0], c: "#d99a55" }, { g: "ring", s: [1.7, .4, 1.7], p: [0, .3, 0], c: "#ff7ab8" }] }], at = (v, k, t) => { const c = v.film.cues.find(c => c.A.k === k); return CF.posAt(c, t); };
    [[CAR, [{ do: "put", a: "hoverboard", b: "pickup", rel: "under" }, { do: "push", a: "hoverboard", by: "fan" }], SK, v => { const t = v.film.hit - .4, a = at(v, "custom", t), b = at(v, "pickup", t), b0 = at(v, "pickup", 1); return Math.hypot(a.x - b.x, a.z - b.z) > .3 ? "the board is not under the car" : (b.y || 0) < .1 ? "the car is not up on the board" : Math.hypot(b.x - b0.x, b.z - b0.z) < .5 ? "the car did not roll" : ""; }],
      ["الكفر انفجر", [{ do: "swap", a: "tire", b: "donut" }, { do: "pour", a: "chocolate", b: "donut" }], DN, v => !v.film.ops.some(o => o.rig === "become") ? "no swap" : !v.film.ops.some(o => o.k === "pour" && o.tint) ? "no chocolate" : ""],
      [CAR, [{ do: "swap", a: "pickup", b: "camel" }, { do: "climb", a: "camel" }], [], v => v.film.ops[1].rig === "mount" && v.film.cues.some(c => c.A === v.W.hero.A && c.P.some(p => p.y > .8)) ? "" : "he is not up on the camel"],
      [AC, [{ do: "tie", a: "balloon", b: "ac" }], [], v => { const r = v.film.ropes.find(r => r.keep); return !r ? "no rope" : [r.a.A.k, r.b.A.k].sort().join() === "ac,balloon" ? "" : "the rope is on " + r.a.A.k; }],
      ["الكيكة طاحت", [{ do: "stick", a: "cake", b: "glue" }, { do: "put", a: "crown", b: "cake", rel: "on" }, { do: "sorry", b: "bride" }], [], v => { v.at(v.film.dur - .2); /* (measured on the cake as it stands at the end) */ const c = v.film.cueOf(v.W.A.find(a => a.k === "cake")), k = v.film.items.find(i => i.p.id === "x:crown").keys.filter(k => k.m === "at").pop(); return c.S[0].v !== "fallen" ? "the cake did not fall" : c.S[c.S.length - 1].v === "fallen" ? "the cake is not set back on its feet" : !k || k.t < (c.S.find(q => q.v !== "fallen") || { t: 1e9 }).t || k.p[1] < 1.2 || Math.abs(v.W.overAt(c.A, k.p[0], k.p[2]) - k.p[1]) > .12 ? "no crown on the cake at the end" : ""; }],
      [FR, [{ do: "put", a: "soup", b: "fridge", rel: "on" }], [], v => v.film.ops[0].k === "pour" ? "" : "not poured"], ["الدلة", [{ do: "flip", a: "carpet" }, { do: "sit", a: "carpet" }], [], v => v.film.tints && v.film.tints.length ? "" : "the carpet is not turned over"]].forEach(([t, steps, things, ok], i) => {
      const v = film(titles.find(x => x.startsWith(t)), { outcome: OC[0], props: [], text: "كلام ما ينفهم أبداً", steps, things }); if (!v) return; const w = ok(v), out = v.audit(.2, real); if (w) out.unshift(w);
      if (out.length) bad.push("answer " + JSON.stringify(steps).slice(0, 60) + ": " + out.slice(0, 3).join("; ")); v.dispose(); });
  }

  // every deed has a result anyone would expect of it
  if (part === "sense") {
    const st = (F, A, t) => { const c = F.cueOf(A), s = c && c.S.filter(q => q.t <= t).pop(); return s ? s.v : A.st0; }, look = (t, text, o, fn) => {
      const v = film(titles.find(x => x.startsWith(t)), { outcome: o, props: [], text }); if (!v) return; const F = v.film, W = v.W, out = v.audit(.2, real), ops = F.ops.map(q => q.k).join(); fn(F, W, (ok, what) => { if (!ok) out.push(what + " (" + ops + ")"); });
      if (out.length) bad.push("«" + text + "» " + o + ": " + out.slice(0, 3).join("; ")); v.dispose(); };
    // it works: it comes right while he is at it, not a while after, and nobody cheers before that
    for (const [t, text] of [["الدلة انكبت", "نشفت القهوة بالمناديل"], ["الكنب انفتق", "لزقت الفتق باللزق"], ["الأنبوب يقطر", "لفيت الأنبوب باللزق"]]) look(t, text, "saved", (F, W, no) => {
      no(F.mode === "ok", "mode " + F.mode); no(st(F, W.focus, F.hit - 3) !== st(F, W.focus, F.hit + 1.2), "nothing changes when it is solved"); const h = F.cueOf(W.hero.A), /* (glad in whichever way) */ c = h.Q.find(q => /^(cheer|yes|ardah|khashm|dance2?|thumb|heart|clap|laugh|selfie)$/.test(q.v)); no(c && c.t > F.hit, c ? "he cheers before it is solved" : "he is never glad"); });
    // it does not hold: right for a moment, then wrong again
    look("الكنب انفتق", "لزقت الفتق باللزق", "chaotic_fail", (F, W, no) => { no(F.mode === "fake" || F.mode === "worse", "mode " + F.mode); no(F.cueOf(W.hero.A).Q.some(q => /^(oops|cry)$/.test(q.v)), "he is not sorry"); });
    look("الأطفال حطوا لعبة", "طلعت اللعبة بالملعقة", "saved", (F, W, no) => { const A = W.A.find(a => a.k === "toy"); no(A && !A.sup, "the toy is still in the rice"); });
    look("الجوال طاح", "نزلت المغناطيس وطلعت الجوال", "saved", (F, W, no) => no(F.ops[0].k === "remove" && F.ops[0].it && (F.ops.length === 1 || F.ops.length === 2 && F.ops[1].k === "give" /* back to whoever lost it */), "the magnet does not pull it out"));
    look("الإشارة علقت", "اتصلت على البلدية", "saved", (F, W, no) => no(W.A.some(a => a.help), "nobody comes"));
    look("البالون الكبير", "طلعت السلم ومسكت البالون", "saved", (F, W, no) => no(F.ops.length === 1 && F.ops[0].then && F.items.some(q => /ladder/.test(q.p.id)), "no ladder under him"));
    look("الدبكة ما تمشي", "نشفت الأرض بالمنشفة", "saved", (F, W, no) => { const c = F.cueOf(W.A.find(a => a.k === "puddle")); no((c.hid || []).length, "the puddle is still there"); });
    look("الكهرب فصل", "شغلت الكشاف ونورت المجلس", "saved", (F, W, no) => no(F.dim.length && F.dim[F.dim.length - 1][1] === 0, "it is still dark"));
    look("الكلاب ركضت", "رميت العظمة للكلاب", "saved", (F, W, no) => { const c = F.cueOf(W.A.find(a => a.k === "dog")); no(c.Q.filter(q => q.t <= F.hit + 1.2).pop().v === "eat", "it does not eat the bone"); });
    look("القهوة الباردة", "شبيت النار بالحطب وسخنت القهوة", "saved", (F, W, no) => no(st(F, W.A.find(a => a.k === "fire_pit"), F.hit) === "on", "no fire"));
    look("الباص فات", "اتصلت على صاحبي يوصلني", "saved", (F, W, no) => no(F.ops.some(o => o.k === "ride") && !F.ops.some(o => o.k === "push"), "nobody drives him"));
    look("ماطر والشارع", "فتحت المظلة ومشيت", "saved", (F, W, no) => { const i = F.items.find(q => q.keys.some(k => k.m === "shade")); no(i && !i.keys.slice(i.keys.findIndex(k => k.m === "shade")).some(k => /^(hand|poof)$/.test(k.m)), "the umbrella shuts by itself"); });
    // he goes straight to where he does it: he does not walk past it, stop, turn round and come back
    for (const [t, text] of [["الثلاجة ما تبرد", "ضربته بالمطرقة"], ["ماطر والشارع", "صلحته"], ["الحذاء اختفى", "ضربته بالمطرقة"]]) look(t, text, "saved", (F, W, no) => { const c = F.cueOf(W.hero.A), w = F.works.find(w => w.c === c), P = c.P, e = CF.posAt(c, w.t0 + .05);
      const go = P.findIndex((p, i) => p.t > 6 && P[i + 1] && Math.hypot(P[i + 1].x - p.x, P[i + 1].z - p.z) > .5); no(go > 0 && !P.some((p, i) => i > go && P[i + 1] && P[i + 1].t < w.t0 && P[i + 1].t - p.t > .4 && Math.hypot(P[i + 1].x - p.x, P[i + 1].z - p.z) < .05 && Math.hypot(p.x - e.x, p.z - e.z) > .3), "he stops on the way and walks again"); });
    // the boy is lost: he is not there. His mother cries beside his chalk outline; what is held up for him brings him running, and it ends up in HIS hands
    for (const [text, it, icon] of [["اسحب الولد بالبالونات والدبدوب", "cballoon,cteddy", 1], ["أعطيه علكة", "cgum", 1], ["ناديت الولد", "", 0], ["كشيت بالمفتاح", "cwrench", 0]]) {
      const props = it ? it.split(",").map(id => getItem(id)).map(i => ({ id: i.id, label: i.n, icon: i.sp })) : [], v = film(titles.find(x => x.startsWith("الطفل ضاع")), { outcome: "saved", props, text }); if (!v) continue;
      const F = v.film, W = v.W, out = v.audit(.2, real), kid = W.A.find(a => a.k === "boy"), mum = W.A.find(a => a.k === "woman"), c = F.cueOf(kid), no = (ok, what) => { if (!ok) out.push(what); };
      const back = (c.hid[0] || [])[1]; no(c.hid[0] && c.hid[0][0] === 0 && back > 8 && back < F.hit, "he is there all the time"); no(F.gone && F.gone.A === kid && F.gone.e, "no chalk outline"); no(F.cueOf(mum).Q[0].v === "cry", "his mother does not cry");
      const end = CF.posAt(c, F.dur - .5), m = CF.posAt(F.cueOf(mum), F.dur - .5); no(Math.hypot(end.x - m.x, end.z - m.z) < 2.6, "he does not come back to her"); const h = F.cueOf(W.hero.A); no(!h.Q.some(q => /^(eat|drink)$/.test(q.v)) && !F.ops.some(o => /^(eat|tie|pull)$/.test(o.k)), "he eats it, or ties it to him");
      if (icon) no(F.items.length && F.items.every(i => i.keys.some(k => k.m === "hand" && k.c === h) && i.keys[i.keys.length - 1].c === c), "he does not get it"); if (out.length) bad.push("«" + text + "»: " + out.slice(0, 3).join("; ")); v.dispose(); }
    // words nobody taught the engine: he makes something up, with his own body or on the thing, and it is neither a throw nor a stare
    for (const [t, text, self] of [["المكيف مات", "نكشت المكيف بالمفتاح", 0], ["المصعد علق", "تشقلبت", 1], ["الباب انخلع", "فركشت الباب", 0], ["المكيف مات", "كندشت المكيف", 0], ["الباص فات", "سويت شقلبة ولعبت خفة بالكرات", 1]]) look(t, text, "absurd_win", (F, W, no) => { const h = F.cueOf(W.hero.A), im = h.Q.filter(q => /^im_/.test(q.v)), wk = F.works.some(w => /^im_/.test(w.p || "") && w.t1 - w.t0 > .8);
      no(wk || im.some(q => (h.Q[h.Q.indexOf(q) + 1] || { t: 99 }).t - q.t > .8), "he makes nothing up"); no(!F.ops.some(o => /^(throw|use|shout)$/.test(o.k)), "it became a throw, a stare or a shout"); if (!self) no(F.works.some(w => /^im_/.test(w.p || "")), "his hands do not reach it"); });
    // what goes into the socket is a plug, and the fridge is plugged in, not stirred
    look("الثلاجة ما تبرد", "وصلت الثلاجة بالكهرباء", "saved", (F, W, no) => no(F.ops[0].k === "plug" && F.works.some(w => w.k === "plug" && w.kind === "press"), "it is not plugged in"));
  }
  // the end of the story: what was fixed is used again, whoever is given something has it, and everybody looks where it happens
  // deeds that need more than "stand at it and work": each is acted the way it is really done
  if (part === "deeds") {
    const look = (t, text, fn) => { const v = film(titles.find(x => x.startsWith(t)), { outcome: "saved", props: [], text }); if (!v) return; const F = v.film, W = v.W, out = v.audit(.2, real), h = F.cueOf(W.hero.A);
      try { fn(F, W, (ok, what) => { if (!ok) out.push(what + " (" + F.ops.map(q => q.k).join() + ")"); }, h, v); } catch (e) { out.push(e.message); } if (F.dur > 50) out.push(F.dur.toFixed(1) + " s long"); if (out.length) bad.push("«" + text + "»: " + out.slice(0, 3).join("; ")); v.dispose(); };
    const faces = (c, t, x, z) => { const q = CF.posAt(c, t), y = CF.yawAt(c, t), dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz) || 1; return (Math.sin(y) * dx + Math.cos(y) * dz) / d; }, poses = (c, re) => c.Q.some(q => re.test(q.v));
    // a tent peg: set on its point, driven in blow by blow (once, however it was said), a rope from the tent to it
    for (const text of ["أدق وتد للخيمة", "أثبت أطراف الخيمة بأوتاد قوية وأدقها بالشاكوش", "أغرز الأوتاد في الرمل"]) look("الخيمة طارت", text, (F, W, no, h) => {
      const A = W.A.find(a => a.k === "peg"), c = A && F.cueOf(A); no(A && c, "no peg"); if (!c) return; const y = (c.tf || []).map(q => q.y); no(y.length > 4 && y.every((q, i) => !i || q <= y[i - 1] + 1e-6) && y[y.length - 1] < -.3, "it does not go in"); no(F.ropes.some(r => r.b.A === A), "no rope to it");
      no(F.works.filter(w => w.c === h && w.k === "hammer").length === 1, "hammered twice"); const w = F.works.find(w => w.k === "hammer"); no(w && faces(h, w.t0 + .6, c.P[0].x, c.P[0].z) > .5, "he does not look at it"); });
    // a car is pushed from behind, on its feet and with both hands on it, not from beside
    look("السيارة غرزت", "أدف السيارة", (F, W, no, h) => { const w = F.works.find(w => w.c === h && w.kind === "push" || w.c === h && w.k === "push"), A = W.focus, b = W.box(A), p = w && CF.posAt(h, w.t0 + .3); no(w, "nobody pushes"); if (w) { const u = W.ext(b, 1, 0), v = Math.abs(p.x - b.x); no(v > u * .8, "he pushes from the side"); no(faces(h, w.t0 + .4, b.x, b.z) > .9, "he does not face it"); } });
    // the people in the elevator walk out of it when the door is open
    look("المصعد علق", "أفتح الباب بالعتلة", (F, W, no) => { const L = F.cues.filter(c => c.A.per && c.A.sup && c.A !== W.hero.A), e = W.focus, b = W.box(e); no(L.length, "nobody was in it"); no(L.filter(c => CF.posAt(c, F.dur - .5).z > b.z + W.ext(b, 0, 1)).length >= 1, "they stay in it"); });
    // the civil defence brings no hose to what does not burn, and does to what does
    look("المصعد علق", "أتصل على الدفاع المدني", (F, W, no) => no(!F.ops.some(o => /^(spray|extinguish)$/.test(o.k)), "they hose the elevator"));
    look("الرز احترق", "أتصل على الدفاع المدني", (F, W, no) => no(F.ops.some(o => /^(spray|extinguish)$/.test(o.k)), "they do not put it out"));
    // he looks at what he sweeps and puts the cream on
    look("الكيكة طاحت", "أجمع الكيكة وأزينها بالكريمة", (F, W, no, h) => { const L = F.works.filter(w => w.c === h), c = F.cueOf(W.focus); no(L.length, "no work"); for (const w of L) { const t = (w.t0 + w.t1) / 2, q = CF.posAt(c, t), f = faces(h, t, q.x, q.z); no(f > .1, "his back to it while he does " + w.k + " " + f.toFixed(2)); } });
    // a boat, a bicycle and a taxi carry him; what is lifted out of the drain is lifted out by hand; clothes go back into the bag
    look("ماطر والشارع", "أركب القارب وأعدي", (F, W, no) => no(W.A.some(a => a.k === "boat") && F.ops[0].k === "ride", "no boat"));
    look("الباص فات", "أوقف تاكسي وألحق الباص", (F, W, no) => no(W.A.some(a => a.k === "taxi") && F.ops.some(o => o.k === "ride"), "no taxi"));
    look("الباص فات", "ألحقه بالدراجة", (F, W, no) => no(W.A.some(a => a.k === "bike"), "no bicycle"));
    look("الشنطة طاحت", "ألم الملابس وأرجعها في الشنطة", (F, W, no) => no(F.ops.some(o => o.rig === "pack"), "nothing goes back into it"));
    look("الجوال طاح", "أدخل البالوعة وأطلعه", (F, W, no) => no(F.ops[0].rig === "into" && F.ops.some(o => o.k === "give"), "he does not go in"));
    // (whatever is fixed is fixed by hand: up a ladder in a narrow room, right in front of the open fridge, and a locked car says so)
    for (const t of ["صلحت المكيف", "ضربت المكيف بالمطرقة"]) look("المكيف مات", t, (F, W, no, h) => { no(F.gear.some(g => /ladder/.test(g.gk || g.k)), "no ladder"); no(h.P.some(p => p.y > .9), "he stays on the floor"); });
    look("الثلاجة ما تبرد", "صلحت الثلاجة", (F, W, no, h) => { const b = W.box(W.focus), far = p => Math.hypot(Math.max(Math.abs(p.x - b.x) - b.hx, 0), Math.max(Math.abs(p.z - b.z) - b.hz, 0)); no(Math.min(...h.P.map(far)) < 1.3, "far from it"); });
    // (when it says solved his hand is out of the press, and he stands away from it)
    for (const t of ["زلقت يدي بالزيت", "رفعت المكبس وطلعت يدي", "فصلت الكهرب وناديت الاسعاف"]) look("المكبس انحشر", t, (F, W, no) => { const A = W.A.find(a => a.st0 === "trapped"), c = F.cueOf(A), p = CF.posAt(c, F.hit + 1.5), q = CF.posAt(c, .1); no(!c.Q.some(k => k.t > F.hit && k.v === "trapped") && Math.hypot(p.x - q.x, p.z - q.z) > .5, "his hand is still in there"); });
    // (what has a scene of its own gets it: the thing itself grows, goes, flies, turns over; no plain gesture in its place)
    for (const [t, x] of [["المكيف مات", "كبّر المكيف"], ["المكيف مات", "اخفِ المكيف"], ["الثلاجة ما تبرد", "ارم الثلاجة في المسبح"], ["الثلاجة ما تبرد", "رميت الثلاجة للقمر"], ["الخبز علق", "فصلت المحمصة وسحبت الخبز بالزرادية"], ["الماء انسكب على الكيبورد", "قلبت الكيبورد ونفضته"], ["الباص فات", "ركضت ورا الباص وانا ادق عليه"], ["جوالك رن", "رميت الجوال من الدريشة"]])
      look(t, x, (F, W, no) => no(F.ops.some(o => o.rig) && !(F.fell || []).length, "its own scene is not staged: " + (F.fell || []).map(q => q.k + "/" + q.rig).join()));
    // (who is built there gets up there and goes to work: one robot, no wall of bricks, and a new fridge is seen going up)
    for (const [t, x] of [["القهوة انكبت", "صنعت روبوت ينظف ثوبه"], ["الطفل ضاع", "اخترعت روبوت يدور عليه"]]) look(t, x, (F, W, no) => { const R = F.cues.filter(c => /robot/.test(c.A.k + " " + c.A.help)); no(!F.gear.some(g => g.k === "bricks"), "a wall of bricks"); no(R.length === 2 && Math.abs(R[0].on[1] - R[1].on[0]) < .01 && Math.hypot(R[0].P[0].x - R[1].P[0].x, R[0].P[0].z - R[1].P[0].z) < .01, "it is not the robot he built that goes to work"); });
    look("الثلاجة ما تبرد", "بنيت ثلاجة جديدة", (F, W, no) => no(F.gear.some(g => g.k === "fridge") && F.tries.every(q => q.sp), "no new fridge goes up"));
    look("الخيمة طارت", "أثبت الخيمة بالصخرة", (F, W, no) => no(F.items.some(i => /rock|stone|صخر/.test(i.p.id + i.p.label)), "no rock"));
    // life in the set is only looked at: nobody ever stands higher, wider or elsewhere because of it, and it is the same at the same moment
    look("الخيمة طارت", "أربط الخيمة بالحبل", (F, W, no, h, v) => { const snap = t => { v.at(t); v.scene.updateMatrixWorld(true); const o = []; v.scene.traverseVisible(m => { if (m.isMesh && !m.isInstancedMesh) { const e = m.matrixWorld.elements; o.push(e[12] + e[13] * 7 + e[14] * 13 + e[0]); } }); return o; };
      for (const t of [F.hit - 1, 9, F.dur - 1]) { const a = snap(t); snap(2); snap(F.dur - .1); const b = snap(t); no(a.length === b.length && a.every((q, i) => Math.abs(q - b[i]) < 1e-3), "not the same picture at " + t.toFixed(1) + " when he comes back to it"); } });
  }
  if (part === "story") {
    const posA = (F, A, t) => CF.posAt(F.cueOf(A), t), look = (t, text, o, fn) => {
      const v = film(titles.find(x => x.startsWith(t)), { outcome: o, props: [], text }); if (!v) return; const F = v.film, W = v.W, out = v.audit(.2, real); fn(F, W, (ok, what) => { if (!ok) out.push(what); }, v);
      if (F.dur < 10 || F.dur > 50) out.push(F.dur.toFixed(1) + " s long"); if (out.length) bad.push("«" + text + "» " + o + ": " + out.slice(0, 3).join("; ")); v.dispose(); };
    // the car comes out of the sand, and is driven off
    look("السيارة غرزت", "حفرت الرمل ودفيت السيارة", "saved", (F, W, no) => { const a = posA(F, W.focus, F.hit - .3), b = posA(F, W.focus, F.dur); no(Math.hypot(a.x - b.x, a.z - b.z) > 1, "the car never moves"); no((F.wob || []).some(w => w.k === "pay"), "nothing happens to the car when it is solved"); });
    // they come out of the lift
    look("المصعد", "فتحت باب المصعد وطلعت الناس", "saved", (F, W, no) => { const E = W.A.find(a => a.k === "elevator"), b = W.box(E), L = W.A.filter(a => a.per && a.on === E || (E.riders || []).includes(a) && a.per); no(L.length, "nobody was in the lift"); no(L.some(a => posA(F, a, F.dur).z > b.z + b.hz + .5), "they are still in the lift"); });
    // the cat gets the fish (and there is no fish as big as a man on the carpet)
    look("الحذاء اختفى", "عطيت القطة سمكة", "saved", (F, W, no) => { const g = F.ops.find(o => o.k === "give" || o.k === "feed"); no(g && g.tgt && g.tgt.k === "cat", "given to " + (g && g.tgt && g.tgt.k)); no(!W.A.some(a => a.k === "fish"), "a giant fish stands there"); const c = F.cueOf(W.A.find(a => a.k === "cat")); no(c && c.Q.some(q => q.v === "eat"), "the cat does not eat"); });
    // the guest sits on the cushion he is given
    look("الضيف جلس على دلة", "عطيت الضيف مخدة يجلس عليها", "saved", (F, W, no) => { no(!W.A.some(a => a.k === "pillow" && a.ext), "the cushion stands there by itself"); const G = F.cues.find(c => c.A.k === "guest"); no(G && G.Q.some(q => /^sit/.test(q.v) && q.t > 3), "nobody sits down on it"); });
    // while he works everybody who can looks at it, and he himself at his hands
    look("الكفر انفجر", "بدلت الكفر", "saved", (F, W, no, v) => {
      const T0 = F.eye && F.eye[0]; no(T0, "nobody is told where to look"); if (!T0) return; const t = (T0.t0 + T0.t1) / 2, c = T0.c ? CF.posAt(T0.c, t) : { x: T0.p[0], z: T0.p[2] }; v.at(t); v.scene.updateMatrixWorld(true); const q = new T.Quaternion(), f = new T.Vector3(); let all = 0, yes = 0;
      for (const A of W.A.concat(W.hero.A)) { if (!A.per || !A.I.R || !A.I.R.head) continue; A.I.R.head.getWorldPosition(p); A.I.R.head.getWorldQuaternion(q); f.set(0, 0, 1).applyQuaternion(q); const d = Math.hypot(c.x - p.x, c.z - p.z) || 1; all++; if ((f.x * (c.x - p.x) + f.z * (c.z - p.z)) / d > .3) yes++; }
      no(all && yes >= all * .6, yes + " of " + all + " look at it"); });
    // it goes wrong: we see his face
    look("الكنب انفتق", "ضربت الكنب بالمطرقة", "backfire", (F, W, no) => { const h = F.cueOf(W.hero.A), y = CF.yawAt(h, F.dur - .3); no(Math.cos(y) > -.2, "he ends with his back to us"); });
  }
  // how they move, thirty times a second: no hand, head or foot is ever suddenly somewhere else, nobody spins round in one frame, a standing foot
  // stays where it stands, nobody is one pose for ever, whoever leaves the ground went into his knees first
  // ---- nothing goes into anything: bodies, sleeves, what is held, the set. Triangle by triangle, over the disasters (clip1) and the fixes (clip2).
  // Not counted: who sits in, on or under a thing (a cushion gives, a driver is in his cab), somebody getting into a car or a boat, what is flat on the
  // floor, water, and a tool in the thing it works on. A sample that is wrong only once is somebody passing by: it has to last
  if (part === "clip1" || part === "clip2") {
    const FIX = [["الشاي كرك", "أذوق الشاي وأزيد هيل", "chaotic_fail"], ["الشاي انسكب", "أكنس الأرض بالمكنسة", "chaotic_fail"], ["السيارة غرزت", "أحفر الرمل بالمجرفة", "absurd_win"], ["الطابعة علقت", "أسحب الورقة بشويش", "chaotic_fail"], ["المصعد علق", "أنزلهم بالسلم", "saved"],
      ["الخيمة طارت", "أربطها بالسيارة", "saved"], ["المصعد علق", "أفتح الباب بالعتلة", "backfire"], ["الكفر انفجر", "أرفع السيارة بالجك وأركب الكفر الجديد", "saved"], ["الضيف جلس على دلة", "أمسح ثوبه بالمنديل وأعتذر", "saved"], ["الكنب انفتق", "أخيطه بالإبرة والخيط", "saved"],
      ["الألعاب النارية", "أطفيها بالطفاية", "saved"], ["السكين انزلقت", "ألف الجرح بالشاش", "saved"], ["المكيف يقطر", "أحط سطل تحت المكيف", "saved"], ["الطفل ضاع", "أدوره بالدربيل", "saved"], ["الكلاب ركضت", "سحبت الخروف بالحبل", "saved"], ["الرز احترق", "غطيت القدر", "saved"], ["المغسلة انسدت", "أسلكها بالشفاط", "saved"], ["الإضاءة تعطلت", "أغير اللمبة", "saved"]];
    const IN = /^(sedan|suv|pickup|taxi|bus|truck|boat|police_car|ambulance|firetruck|bike|motorbike|cart|elevator|escalator|tent|house|curtain|blanket|carpet|dune|manhole)$/, SOFT = /^(sofa|cushion|bed|mattress|chair|airballoon|balloon|puddle|plant|bush|tree|palm)$/;
    const run = (name, v, end, st) => {
      const W = v.W, seen = new Map(); let SET = null; const up = (a, b) => { for (let q = a.A; q; q = q.sup) if (q === b.A) return true; return false; };
      for (let t = .3; t < end; t += st) {
        v.at(t); v.scene.updateMatrixWorld(true); const { L, env } = M3.parts(v), X = L.map(o => Object.assign({ S: M3.soup(o.root, null, !!o.x) }, o)).filter(o => o.S.n); if (env) { SET = SET || M3.soup(env, true); if (SET.n) X.push({ k: "the set", S: SET, env: 1 }); }
        for (let i = 0; i < X.length; i++) for (let j = i + 1; j < X.length; j++) {
          const a = X[i], b = X[j], pa = a.A && a.A.per && !a.x, pb = b.A && b.A.per && !b.x; if (a.A && a.A === b.A || !pa && !pb && !a.env && !b.env || a.x || b.x) continue;   // (one of the two is a person or the set)
          if (a.A && W.FLAT.test(a.k) || b.A && W.FLAT.test(b.k) || up(a, b) || up(b, a) || IN.test(a.k) && !b.env || IN.test(b.k) && !a.env || SOFT.test(a.k) || SOFT.test(b.k) || /^sink$/.test(a.k + b.k) || (a.env || b.env) && /^(sink|stove|escalator|elevator|dune|curtain)$/.test(a.env ? b.k : a.k)) continue;
          const m = M3.into(a.S, b.S, 140); if (!m || m.d < .2) continue; const key = a.k + " in " + b.k, o = seen.get(key) || { n: 0, d: 0, t }; o.n++; if (m.d > o.d) { o.d = m.d; o.t = t; } seen.set(key, o); }
      }
      for (const [key, o] of seen) if (o.n > 1) bad.push(name + ": " + key + ", " + o.d.toFixed(2) + " deep at " + o.t.toFixed(1) + " s");
      v.dispose(); };
    if (part === "clip1") for (const t of titles) { const v = film(t, null, { intro: 1 }); if (v) run("«" + t + "» (intro)", v, v.film.acted + 1, 1.5); }
    else for (const [t0, text, outcome] of FIX) { const t = titles.find(x => x.startsWith(t0)); if (!t) { bad.push("no scene " + t0); continue; } const v = film(t, { outcome, props: [], text }); if (v) run("«" + text + "» on «" + t + "»", v, v.film.dur, 1); }
  }
  // ---- the things of a set do not stand in one another: every place and every side of it, box by box (a leaf against a leaf may touch)
  // the street behind them: it is alive, nobody drives through the story or through another car, and a queue at the light goes when he says so
  if (part === "traffic") {
    const drive = (t, plan) => {
      const v = film(t, plan, plan ? {} : { intro: 1 }), name = "«" + t + "» " + (plan ? "«" + plan.text + "» " + plan.outcome : "(intro)"); if (!v) return null; const TR = v.W.traf, F = v.film; if (!TR || TR.cars.length < 3) { if (/^(junction|cross|highway|)$/.test(v.W.spec.side || "")) bad.push(name + ": the street is empty"); v.dispose(); return null; }
      const D = Math.min(F.dur || 14, 40), says = new Set(); let moved = 0;
      for (let t = 0; t < D; t += .2) {
        const C = TR.where(t); if (t < .1) C.forEach(c => { c.c0 = 1; });
        for (const c of C) {
          for (const q of F.cues) { const A = q.A; if (A.sup && !q.off || q.gone && t > q.gone) continue; const P = CF.posAt(q, t); if (P.y > 3) continue; const V = A.fam === "vehicle", y = CF.yawAt(q, t); for (const o of V ? [-1.5, 0, 1.5] : [0]) { const dx = P.x + o * Math.cos(y) - c.x, dz = P.z - o * Math.sin(y) - c.z, co = Math.cos(c.a), si = Math.sin(c.a), r = V ? 1 : .4; if (Math.abs(dx * co - dz * si) < c.l + r && Math.abs(dx * si + dz * co) < 1.05 + r) says.add("a " + c.k + " drives through " + A.k + " at " + t.toFixed(1)); } }
          for (const d of C) if (d !== c && d.road === c.road && d.i > c.i && Math.hypot(c.x - d.x, c.z - d.z) < (c.l + d.l) * .8) says.add("a " + c.k + " drives into a " + d.k + " at " + t.toFixed(1));
        } }
      const red = u => TR.where(u).filter(c => c.road.red).map(c => c.i + ":" + c.s.toFixed(1)).join(); moved = red(0) !== red(D - .3); if (says.size) bad.push(name + ": " + [...says].slice(0, 3).join("; ")); const r = { moved, ops: (F.ops || []).map(o => o.rig || o.k), items: (F.items || []).map(x => x.p.id) }; v.dispose(); return r; };
    for (const t of titles) if (/^(street|parking)$/.test(SSPEC.forScenario({ t, s: "" }).place)) drive(t, null);
    const RED = titles.find(t => t.startsWith("الإشارة علقت")), P = [getItem("flag"), getItem("horn")].map(i => ({ id: i.id, label: i.n, icon: i.sp })), SAY = "control the traffic using the flag and the speakerphone";
    for (const [text, outcome, go] of [[SAY, "saved", 1], ["أتحكم بالمرور بالعلم والبوق", "saved", 1], [SAY, "chaotic_fail", 0]]) { const r = drive(RED, { outcome, props: P, text, summary: "" }); if (!r) { bad.push(text + ": no traffic"); continue; } if (!r.ops.includes("conduct")) bad.push(text + ": he does not direct the traffic (" + r.ops + ")"); if (r.moved !== !!go) bad.push(text + " " + outcome + ": the queue " + (go ? "never goes" : "goes all the same")); P.forEach(q => { if (!r.items.includes(q.id)) bad.push(text + ": without his " + q.label); }); }
    for (const [text, it] of [["صلحت الإشارة", 1], ["ضربت الإشارة", 0], ["اتصلت على المرور", 1], ["شربت شاي مع السواقين", 0]]) drive(RED, { outcome: it ? "saved" : "chaotic_fail", props: [], text, summary: "" });
  }
  // who is about behind them: every place outside has people in it, they are never where the story is, and the film says so at every moment
  if (part === "crowd1" || part === "crowd2") {
    const SAY = [["اتصلت على الدفاع المدني", "phone"], ["ربطتها بالحبل وسحبتها", "rope"], ["ركضت وجبت مويه", "water"]], NEED = { street: 8, parking: 8, mall: 8, desert: 5 };
    titles.forEach((t, i) => {
      if (i % 2 !== (part === "crowd1" ? 0 : 1)) return; const sp = SSPEC.forScenario({ t, s: "" }), q = SAY[(i >> 1) % 3], it = getItem(q[1]);
      for (const plan of i % 4 < 2 && NEED[sp.place] ? [null, { outcome: "saved", props: [{ id: it.id, label: it.n, icon: it.sp }], text: q[0], summary: "" }] : [null]) {
        const v = film(t, plan, plan ? {} : { intro: 1 }), name = "«" + t + "» " + (plan ? "«" + plan.text + "»" : "(intro)"), need = sp.side === "market" ? 3 : /^(lane|bank)$/.test(sp.side || "") ? 4 : NEED[sp.place]; if (!v) continue; const C = v.W.crowd, F = v.film, says = new Set(); let most = 0;
        for (let u = 0; C && u < Math.min(F.dur || 14, 45); u += .5) { const L = C.where(u); most = Math.max(most, L.length);
          for (const p of L) { if (!isFinite(p.x + p.y + p.z)) says.add("somebody is nowhere at " + u); if (p.y > 1.2) continue; for (const c of F.cues) { const A = c.A; if (A.sup && !c.off || c.gone && u > c.gone || !A.per && !A.ani && A.fam !== "vehicle") continue; const P = CF.posAt(c, u), V = A.fam === "vehicle", y = V ? CF.yawAt(c, u) : 0; if (P.y > 2) continue; for (const o of V ? [-1.5, 0, 1.5] : [0]) if (Math.hypot(P.x + o * Math.cos(y) - p.x, P.z - o * Math.sin(y) - p.z) < (V ? .9 : .45)) says.add("a passer-by stands in " + A.k + " at " + u.toFixed(1)); } } }
        if (need && most < need) bad.push(name + ": only " + most + " people about in " + sp.place + "/" + (sp.side || "")); if (says.size) bad.push(name + ": " + [...says].slice(0, 3).join("; ")); v.dispose();
      } });
  }
  // two things he picked, used on each other: one in each hand, before our eyes, and the film holds up like any other
  if (/^duo/.test(part)) {
    window.__DUO.forEach((q, i) => {
      if (i % 3 !== +part[3] - 1) return; const it = q.k.map(getItem), win = i % 7 !== 3, plan = { outcome: win ? "saved" : "chaotic_fail", props: it.map(i => ({ id: i.id, label: i.n, icon: i.sp })), text: q.text, summary: "" }, v = film(q.t, plan), name = "«" + q.text + "» on «" + q.t + "»" + (win ? "" : " (fails)") + ": "; if (!v) return;
      const F = v.film, d = F.ops.find(o => o.rig === "duo"), K = id => (F.items.find(x => x.p.id === id) || { keys: [] }).keys, out = i % 9 < 3 ? v.audit(.25, real) : [];
      if (d) { const a = K(d.it.id).find(k => k.m === "hand" && (k.h === "R" || d.link === "cook")), b = K(d.it2.id).find(k => k.m === "hand" && (k.h === "L" || d.link === "cook")); if (!a || !b || Math.abs(a.t - b.t) > 1.2) out.push(d.link + " was not acted"); } else if (/^(reflect|drive|tip|bang|wet|fan|loud)$/.test(q.want)) out.push("no " + q.want);
      if (F.dur < 10 || F.dur > 50) out.push(F.dur.toFixed(1) + " s long"); if (out.length) bad.push(name + out.slice(0, 3).join("; ")); v.dispose(); });
  }
  if (part === "sets") {
    V3.renderer(); MD3.init(T); const LET = /(bush|grass|tree|palm|rock|plant|x_sand|x_bed).* x .*(bush|grass|tree|palm|rock|plant|x_sand|bench|play)|lines x|room x x_|x_mill|tent x x_sand|#sedan x car/, all = [...new Set(Object.keys(MD3.RICH).map(q => q.split("/")[0]))].map(q => [q, null]).concat(Object.keys(MD3.RICH).filter(q => q.includes("/")).map(q => q.split("/")));
    for (const k of Object.keys(MD3.KB)) { const f = MD3.KB[k]; MD3.KB[k] = function () { const R = f.apply(this, arguments); if (R && R.g) R.g.userData.lab = R.g.userData.lab || "#" + k; return R; }; }
    const vv = new T.Vector3();
    for (const [place, view] of all) {
      n++; const sc = new T.Scene(), E = MD3.env(sc, place, "day", "", { emit() { } }, false, new Set(), view), C = []; if (E.update) E.update(1.3); sc.updateMatrixWorld(true);
      sc.traverse(m => {
        if (!m.isMesh || !m.visible || !m.geometry.index || /^(Plane|Sphere|Cylinder)Geometry$/.test(m.geometry.type)) return; let lab = "", o = m, top = m; while (o && o !== sc) { if (o.userData.lab) lab = o.userData.lab; else if (o.name && !lab) lab = o.name; top = o.parent === sc || o.parent && o.parent.parent === sc ? top : o; o = o.parent; }
        // (its parts: what hangs together, corner by corner)
        const q = m.geometry.attributes.position, ix = m.geometry.index, c = q.count, F = new Int32Array(c), M = new Map(), P = new Float32Array(c * 3), w = new Int32Array(c), up = i => { while (F[i] !== i) { F[i] = F[F[i]]; i = F[i]; } return i; };
        for (let i = 0; i < c; i++) { vv.fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld); P[i * 3] = vv.x; P[i * 3 + 1] = vv.y; P[i * 3 + 2] = vv.z; const h = Math.round(vv.x * 500) + "," + Math.round(vv.y * 500) + "," + Math.round(vv.z * 500); if (!M.has(h)) M.set(h, i); w[i] = M.get(h); F[i] = i; }
        for (let i = 0; i < ix.count; i += 3) { const a = up(w[ix.getX(i)]); F[a] = up(w[ix.getX(i + 1)]); F[up(a)] = up(w[ix.getX(i + 2)]); }
        const G = new Map(); for (let i = 0; i < c; i++) { const r = up(w[i]); let g = G.get(r); if (!g) G.set(r, g = { lab, own: top.uuid, b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], P: [] }); for (let k = 0; k < 3; k++) { const x = P[i * 3 + k]; if (x < g.b[k]) g.b[k] = x; if (x > g.b[k + 3]) g.b[k + 3] = x; } if (g.P.length < 900) g.P.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); }
        for (const g of G.values()) if (Math.max(g.b[3] - g.b[0], g.b[4] - g.b[1], g.b[5] - g.b[2]) < 9 && g.b[4] > .09) C.push(g); });
      const said = new Set(); for (const a of C) for (const b of C) {
        if (a === b || a.lab === b.lab || a.own === b.own || a.lab[0] !== "#" && b.lab[0] !== "#" && !/x_/.test(a.lab + b.lab)) continue; let d = 9; for (let k = 0; k < 3 && d > .22; k++) d = Math.min(d, Math.min(a.b[k + 3], b.b[k + 3]) - Math.max(a.b[k], b.b[k])); if (d < .22 || Math.abs(a.b[0]) > 14 && Math.abs(a.b[3]) > 14) continue;
        let k = 0; for (let i = 0; i < a.P.length; i += 3) { let ok = 1; for (let u = 0; u < 3; u++) { const x = a.P[i + u], s = Math.min(.05, (b.b[u + 3] - b.b[u]) * .2); if (x < b.b[u] + s || x > b.b[u + 3] - s) { ok = 0; break; } } k += ok; } if (k < 2) continue;
        const key = [a.lab, b.lab].sort().join(" x "); if (said.has(key) || LET.test(key)) continue; said.add(key); bad.push(place + (view ? "/" + view : "") + ": " + key + ", " + d.toFixed(2) + " at " + [0, 1, 2].map(k => ((Math.min(a.b[k + 3], b.b[k + 3]) + Math.max(a.b[k], b.b[k])) / 2).toFixed(1)).join(" ")); }
      if (E.dispose) E.dispose(); }
  }
  if (part === "motion") {
    const FIX = [["الكلب طارد", "أرمي له عظمة"], ["السيارة غرزت", "أدف السيارة"], ["الكفر انفجر", "أنفخ الكفر بالمنفاخ", /منفاخ/], ["الباص", "أركض ورا الباص وأوقفه"], ["الميكروفون", "أطلع فوق السلم وأنزله"], ["المكيف مات", "أهوي عليهم بالمروحة", /مهف/], ["الشنطة طاحت", "أصلحه بالمفك"], ["الكيك احترق", "أرمي عليه موية"], ["الجوال طاح", "أسحبه بالحبل"], ["عربة التسوق", "أدفها بقوة"], ["الطفل ضاع", "أرقص وأصفق"]], INTRO = ["الدبكة", "موظف المحل", "الأطفال حطوا", "الخيمة", "الكيكة"];
    const dt = 1 / 30, V = () => new T.Vector3(), sum = { stand: 0, skate: 0 };
    for (const [t0, x, it] of FIX.concat(INTRO.map(t => [t]))) {
      const t = titles.find(k => k.startsWith(t0)); if (!t) { bad.push("no scene " + t0); continue; }
      const v = film(t, x ? { outcome: "saved", props: it ? [find(it)] : [], text: x } : null, x ? {} : { intro: 1 }); if (!v) continue;
      const F = v.film, D = x ? F.dur : Math.min(16, F.acted + 3), P = F.cues.filter(c => c.A.per && c.A.I.R && c.A.I.R.hand), H = new Map(), say = (c, w, at) => bad.push(t.slice(0, 22) + (x ? " (" + x + ")" : " intro") + " at " + at.toFixed(2) + ": " + c.A.k + " " + w);
      for (let at = 0; at < D; at += dt) {
        v.at(at); v.scene.updateMatrixWorld(true);
        for (const c of P) {
          const I = c.A.I, R = I.R; if (!I.g.visible) { H.delete(c); continue; } let h = H.get(c); if (!h) H.set(c, h = []);
          h.push({ t: at, head: R.head.getWorldPosition(V()), "right hand": R.hand.getWorldPosition(V()), "left hand": R.handL.getWorldPosition(V()), hips: R.body.getWorldPosition(V()), "left foot": R.gL.a.getWorldPosition(V()), "right foot": R.gR.a.getWorldPosition(V()), yaw: I.g.rotation.y, v: (CF.stepAt(c.Q, at) || {}).v }); if (h.length > 4) h.shift(); if (h.length < 4) continue; const [a, b, q, r] = h;
          for (const k of ["head", "hips", "right hand", "left hand", "left foot", "right foot"]) { const d0 = a[k].distanceTo(b[k]), d1 = b[k].distanceTo(q[k]), d2 = q[k].distanceTo(r[k]); if (d1 > (/hand|foot/.test(k) ? .45 : .22) && d1 > 3 * Math.max(d0, d2, .02)) say(c, "(" + b.v + " > " + q.v + "): the " + k + " jumps " + d1.toFixed(2), q.t); }
          let y = q.yaw - b.yaw, y0 = b.yaw - a.yaw; y = Math.atan2(Math.sin(y), Math.cos(y)); y0 = Math.atan2(Math.sin(y0), Math.cos(y0)); if (Math.abs(y) > .6 && Math.abs(y) > 3 * Math.abs(y0)) say(c, "is turned round in one frame", q.t);
          const g = I.g.scale.x; if (!c.A.sup && !(c.ride && c.ride.length)) for (const [k, o] of [["left foot", "right foot"], ["right foot", "left foot"]]) if (q[k].y < .16 * g + .02 && q[k].y <= q[o].y + .015 && b[k].y < .16 * g + .02) { sum.stand += dt; if (Math.hypot(q[k].x - b[k].x, q[k].z - b[k].z) / dt > .45) sum.skate += dt; }
        }
      }
      // animals and things too: no head that is on the ground from one frame to the next, no car that is out of the sand all at once
      { const Z = F.cues.filter(c => !c.A.per && c.A.I.g), H2 = new Map(), dz = 1 / 60;
        for (let at = 0; at < D; at += dz) { v.at(at); v.scene.updateMatrixWorld(true);
          for (const c of Z) { const I = c.A.I, o = c.A.ani ? I.R.head : I.model; if (!o || !I.g.visible || I.st === "exploded") { H2.delete(c); continue; } let h = H2.get(c); if (!h) H2.set(c, h = []); h.push(o.getWorldPosition(V())); if (h.length > 4) h.shift(); if (h.length < 4) continue;
            const d0 = h[0].distanceTo(h[1]), d1 = h[1].distanceTo(h[2]), d2 = h[2].distanceTo(h[3]); if (d1 > .5 && d1 > 4 * Math.max(d0, d2, .02)) say(c, "(" + (I.mood || I.st) + ") jumps " + d1.toFixed(2), at - dz); } } }
      // the last picture: nobody stands right behind the hero (two men would look like one with four arms)
      if (x && v.W.hero) { const H = v.W.hero.A, sh = F.shots[F.shots.length - 1], X = V(), Z = V(), at3 = A => A.I.g.getWorldPosition(V()).sub(v.cam.position); let all = 0, two = 0;
        for (let at = sh.t0 + .3; at < F.dur - .2; at += .25) { v.at(at); v.scene.updateMatrixWorld(true); v.cam.updateMatrixWorld(); X.setFromMatrixColumn(v.cam.matrixWorld, 0); Z.setFromMatrixColumn(v.cam.matrixWorld, 2).negate(); const h = at3(H), zh = h.dot(Z), xh = h.dot(X) / zh; all++;
          if (P.some(c => { if (c.A === H || c.A.sup || !c.A.I.g.visible || /^(faint|sleep)$/.test((CF.stepAt(c.Q, at) || {}).v)) return false; const p = at3(c.A), z = p.dot(Z); return z > zh && z < zh + 8 && Math.abs(p.dot(X) / z - xh) * zh < .44 + .34 * zh / z; })) two++; }
        if (two > all * .4) bad.push(t.slice(0, 22) + " (" + x + "): somebody stands right behind the hero in the last picture"); }
      for (const c of P) {
        const Q = c.Q; if (!c.A.sup) for (let i = 0; i < Q.length; i++) { const e = Math.min(D, i + 1 < Q.length ? Q[i + 1].t : D); if (/^(panic|laugh|angry|shocked|cheer|clap)$/.test(Q[i].v) && !Q[i].lock && e - Q[i].t > 14) say(c, "does nothing but " + Q[i].v + " for " + (e - Q[i].t).toFixed(0) + " s", Q[i].t); }
      }
      v.dispose();
    }
    if (sum.skate / sum.stand > .07) bad.push("feet slide over the floor " + (100 * sum.skate / sum.stand).toFixed(1) + "% of the time they stand on it");
    // a leap has a crouch before it, a flight and a landing, and they are as long as gravity makes them
    n++; { const J = PPL.jumps([.4], .24); let up = 0, low = 0, h0 = 0; for (let x = 0; x < J.T; x += .01) { const j = PPL.jump(J, x); up = Math.max(up, j.h); low = Math.max(low, j.c); if (Math.abs(j.h - h0) > .08) bad.push("a leap is not smooth"); h0 = j.h; } if (Math.abs(up - .4) > .01) bad.push("a leap of .4 is " + up.toFixed(2)); if (low < .08) bad.push("nobody crouches before a leap"); }
  }
  if (part === "looks") {
    // every person, walking and running: the thobe (or gown) swings with the stride and holds both legs. And nothing of anybody is missing or broken.
    const sc = new T.Scene(), fx = MD3.FXSys(sc), v3 = new T.Vector3();
    for (const k of Object.keys(PPL.LOOK)) {
      n++; const I = MD3.inst({ k, st: "stand", x: 0, z: 0, seed: 3 }, { scene: sc, fx }); sc.add(I.g); const R = I.R; if (!R.skirt) { sc.remove(I.g); continue; }
      for (const run of [0, 1]) {
        const l = run ? 1.5 : 1.08, hem = [[1e9, -1e9], [1e9, -1e9]]; let out = 0, at = 0;
        const G = tt => { const s = 1 + tt * 2.4, o = {}; return { s, n: 1e6, l, run, first: 1, v: l * 2.4, at: (i, sd) => { o.x = sd * (run ? .1 : .13); o.z = (i - s) * l; o.yaw = 0; return o; } }; };
        for (let q = 0; q < 24; q++) {
          const t = q * .035 + .2; R.G = G(t); R.G2 = G(t - .085); R._ps = run ? "run" : "walk"; PPL.pose(R, R._ps, t, 0); I.g.updateMatrixWorld(true);
          // the lower half of the cloth, seen in the world: how far it reaches forward and back
          const m = R.skirt.isMesh ? R.skirt : R.skirt.m || R.skirt.mesh, pos = m.geometry.attributes.position; let y0 = 1e9, z0 = 1e9, z1 = -1e9;
          for (let i = 0; i < pos.count; i++) { v3.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); if (v3.y < y0) y0 = v3.y; }
          for (let i = 0; i < pos.count; i++) { v3.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); if (v3.y < y0 + .3) { z0 = Math.min(z0, v3.z); z1 = Math.max(z1, v3.z); } }
          hem[0] = [Math.min(hem[0][0], z0), Math.max(hem[0][1], z0)]; hem[1] = [Math.min(hem[1][0], z1), Math.max(hem[1][1], z1)];
          if (!isFinite(z0) || !isFinite(z1)) { out = 9; at = t; }
        }
        const swing = Math.max(hem[0][1] - hem[0][0], hem[1][1] - hem[1][0]); if (out || !(swing > .12)) bad.push(k + (run ? " running" : " walking") + ": the cloth stands still (" + swing.toFixed(2) + ")" + (out ? " and is broken at " + at.toFixed(2) : ""));
      }
      sc.remove(I.g);
    }
    // every object of the game can be built in every state it can be in, and stands on the ground
    for (const k of SSPEC.KINDS) { n++; try { const I = MD3.inst({ k, st: "idle", x: 0, z: 0, seed: 5 }, { scene: sc, fx }); sc.add(I.g); I.g.updateMatrixWorld(true); box.setFromObject(I.g); if (box.isEmpty() || !isFinite(box.max.y)) bad.push(k + ": nothing to see"); sc.remove(I.g); } catch (e) { bad.push(k + ": " + e.message); } }
    // everything that has a name and is not of the scenes: it stands up, and what fits in a hand has a model for the hand too
    for (const k of ODD.KINDS) { n++; try { const I = MD3.inst({ k, st: "idle", x: 0, z: 0, seed: 5 }, { scene: sc, fx }); sc.add(I.g); if (I.tick) I.tick(0); I.g.updateMatrixWorld(true); box.setFromObject(I.g); if (box.isEmpty() || !isFinite(box.max.y) || box.max.y - box.min.y < .03) bad.push(k + ": nothing to see"); sc.remove(I.g); } catch (e) { bad.push(k + ": " + e.message); } }
    for (const k of ITEM3D.keys()) { n++; try { const g = ITEM3D.make(k), m = g && (g.g || g); if (!m) { bad.push("in the hand, " + k + ": nothing"); continue; } sc.add(m); m.updateMatrixWorld(true); box.setFromObject(m); if (box.isEmpty() || !isFinite(box.max.y)) bad.push("in the hand, " + k + ": nothing to see"); sc.remove(m); } catch (e) { bad.push("in the hand, " + k + ": " + e.message); } }
    // every place at every time of day
    for (const place of SSPEC.PLACES || ["majlis", "home", "street", "office", "party", "mall", "workshop", "desert", "kitchen", "park", "beach", "school", "farm", "parking"]) for (const time of ["day", "sunset", "night"]) { n++; try { const E = MD3.env(sc, place, time, "clear", fx, false); E.update(1); E.dim(1); E.dim(0); E.dispose(); } catch (e) { bad.push(place + " " + time + ": " + e.message); } }
  }
  return { n, bad };
}

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = "http://127.0.0.1:" + srv.address().port + "/", t0 = Date.now();
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); let fail = 0;
  const one = async part => {
    const pg = await (await b.newContext()).newPage(), errs = [];
    pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (/NaN|cine3d:|3D|^(rig|help|moves|tools|who|cast|labels|patch|rope|top|traffic|goals|improv|duo):/.test(m.text()) && /warn|error/.test(m.type())) errs.push(m.text().slice(0, 300)); });
    await pg.route(/cdn\.jsdelivr|fonts\.g|vendor\/peerjs|workers\.dev/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
    await pg.goto(base, { waitUntil: "load" }); await pg.waitForFunction(() => typeof V3 !== "undefined" && typeof LEX !== "undefined"); await pg.addScriptTag({ path: path.join(__dirname, "lib", "measure3d.js") });
    if (/^steps/.test(part)) await pg.evaluate(L => { window.__DO = L; }, (await import("../worker/ai-worker.mjs"))._test.ACT.do);
    if (/^duo/.test(part)) { let n = 0; const T = Object.values((await import("./engine.mjs")).BANK).map(b => b.t); await pg.evaluate(L => { window.__DUO = L; }, (await import("./fixtures-duo.mjs")).default.split("\n").flatMap(l => { if (l[0] === "#") { n = parseInt(l.slice(2)); return []; } if (!l) return []; const [k, want, text] = l.split("|"); return [{ t: T[n], k: k.split(" ").map(k => "c" + k), want, text }]; })); }
    const r = await pg.evaluate("(" + watch.toString() + ")(" + JSON.stringify(part) + ")"); r.bad.push(...errs); if (r.bad.length) fail = 1;
    console.log((r.bad.length ? "FAIL  " : "ok    ") + part + ": " + r.n + " checked, " + r.bad.length + " wrong (" + Math.round((Date.now() - t0) / 1000) + " s)"); r.bad.slice(0, 20).forEach(x => console.log("      " + x)); await pg.close(); };
  // four at a time
  const q = RUN.slice(); await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await one(q.shift()); }));
  await b.close(); srv.close(); console.log(fail ? "CINE3D FAIL" : "CINE3D OK"); process.exit(fail);
})().catch(e => { console.error(e); process.exit(1); });
