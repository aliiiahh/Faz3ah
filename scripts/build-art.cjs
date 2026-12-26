/* The app icon and the share picture, taken from the game's own 3D scenes (art/).
   NODE_PATH=/opt/node-tools/node_modules node scripts/build-art.cjs        (needs playwright; about 15 s)
   icon: the shocked man of «الستارة طاحت على أبو سعود» alone in front of rays. share: the same disaster, with the name of the game. */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), out = path.join(root, "art"); fs.mkdirSync(out, { recursive: true });
const TY = { ".css": "text/css", ".js": "text/javascript", ".html": "text/html", ".woff2": "font/woff2" };
const srv = http.createServer((q, s) => { const f = q.url.split("?")[0] === "/" ? "index.html" : q.url.slice(1).split("?")[0]; try { s.setHeader("content-type", TY[path.extname(f)] || "application/octet-stream"); s.end(fs.readFileSync(path.join(root, f))); } catch (e) { s.statusCode = 404; s.end(); } });
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = "http://127.0.0.1:" + srv.address().port + "/";
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await pg.route(/^https:\/\//, r => r.fulfill({ status: 503, body: "" })); await pg.goto(base); await pg.waitForTimeout(500); await pg.evaluate(() => V3.load());
  const r = await pg.evaluate(async () => {
    const T = THREE, raw = SCN.get(12, AIDS()), sc = makeAi(Object.assign(cleanAi(raw), { env: raw.env }), "p"), v = V3.make(V3.stub(), null, sc, { spec: SSPEC.forScenario(sc), intro: true }), D = v.film.dur > 1e8 ? v.film.acted + 3 : v.film.dur;
    const cv = document.createElement("canvas"), draw = (cam, w, h) => { cv.width = w; cv.height = h; const c = cv.getContext("2d"); V3.frame(v.scene, cam, c, { flash: 0, exp: .8 }); }, o = {};
    // the share picture: everybody to the left, room for the title on the right
    v.at(D * .3); v.cam.setViewOffset(1200, 675, 236, 4, 1200, 675); draw(v.cam, 1200, 675); o.share = cv.toDataURL("image/png"); v.cam.clearViewOffset();
    // the icon
    v.at(D * .45); const A = v.W.A.find(a => a.o.k === "man"), g = A.I.g, keep = new Set(); g.updateWorldMatrix(true, true); const bb = new T.Box3().setFromObject(g), H = bb.max.y - bb.min.y; g.traverse(x => keep.add(x));
    v.scene.traverse(x => { if ((x.isMesh || x.isPoints || x.isSprite || x.isLine) && !keep.has(x)) x.visible = false; }); g.traverse(x => { if (x.isMesh && new T.Box3().setFromObject(x).min.y > bb.min.y + H * .8) x.visible = false; });   // (the «!» over his head)
    const tc = document.createElement("canvas"); tc.width = tc.height = 256; const c2 = tc.getContext("2d"); c2.fillStyle = "#7a2bd6"; c2.fillRect(0, 0, 256, 256); c2.fillStyle = "#9a4bf0";
    for (let k = 0; k < 10; k++) { const a = (k + .5) / 10 * Math.PI * 2, e = a + Math.PI / 10; c2.beginPath(); c2.moveTo(128, 128); c2.lineTo(128 + 300 * Math.cos(a), 128 + 300 * Math.sin(a)); c2.lineTo(128 + 300 * Math.cos(e), 128 + 300 * Math.sin(e)); c2.fill(); }
    const tx = new T.CanvasTexture(tc); tx.magFilter = tx.minFilter = T.NearestFilter; tx.colorSpace = T.SRGBColorSpace || ""; const pl = new T.Mesh(new T.PlaneGeometry(9, 9), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); v.scene.add(pl);
    const cam = new T.PerspectiveCamera(20, 16 / 9, .1, 100), a = g.rotation.y, f = new T.Vector3(Math.sin(a), 0, Math.cos(a)), QW = V3.QW;
    const ic = (h, d, n) => { const tg = new T.Vector3((bb.min.x + bb.max.x) / 2, bb.min.y + H * h, (bb.min.z + bb.max.z) / 2); cam.position.copy(tg).addScaledVector(f, d); cam.position.y += .1; cam.lookAt(tg); cam.updateMatrixWorld(); pl.position.copy(tg).addScaledVector(f, -2.2); pl.quaternion.copy(cam.quaternion);
      V3.QW = [227, 227, 227]; draw(cam, 1820, 1024); V3.QW = QW; const q = document.createElement("canvas"); q.width = q.height = 1024; const c = q.getContext("2d"); c.drawImage(cv, -398, 0); o[n] = q.toDataURL("image/png"); };
    ic(.6, 6.1, "icon"); ic(.6, 7.7, "mask"); ic(.7, 3.5, "face"); return o; });
  const SZ = [["icon-512.png", "icon", 512], ["icon-192.png", "icon", 192], ["icon-180.png", "icon", 180], ["icon-maskable-512.png", "mask", 512], ["icon-64.png", "face", 64]];
  for (const [f, k, n] of SZ) fs.writeFileSync(path.join(out, f), Buffer.from((await pg.evaluate(async ([u, n]) => { const i = new Image(); i.src = u; await i.decode(); let s = i, w = 1024; while (w / 2 >= n) { const c = document.createElement("canvas"); c.width = c.height = w /= 2; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(s, 0, 0, w, w); s = c; } const c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(s, 0, 0, n, n); return c.toDataURL("image/png"); }, [r[k], n])).split(",")[1], "base64"));
  await pg.setContent(`<!doctype html><html lang="ar" dir="rtl"><base href="${base}"><link rel="stylesheet" href="app.css"><style>
   html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#07070b}.s{position:absolute;inset:0;background:url(${r.share}) 0 -20px/1200px 675px;image-rendering:pixelated}
   .g{position:absolute;inset:0;background:linear-gradient(270deg,rgba(7,7,14,.96) 0,rgba(7,7,14,.9) 34%,rgba(7,7,14,.5) 47%,transparent 60%)}
   .t{position:absolute;right:44px;top:0;bottom:0;width:500px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;font-family:PX,Tajawal,sans-serif;color:#fff}
   .t b{font-size:190px;line-height:1.2;color:#ffe14d;text-shadow:0 7px 0 #b0521a,0 12px 0 #000,0 0 60px rgba(255,200,60,.35)}.t i{font-style:normal;font-size:52px;line-height:1;color:#22e6ff;letter-spacing:3px;margin-top:26px;text-shadow:0 4px 0 #000}
   .t p{font-size:35px;line-height:1.45;margin:20px 0 0;font-weight:700;text-shadow:0 3px 0 #000}.t em{font-style:normal;margin-top:24px;padding:9px 24px;background:#ffe14d;color:#0a0a0f;font-size:28px;font-weight:700;box-shadow:0 5px 0 #000}</style>
   <div class="s"></div><div class="g"></div><div class="t"><b>فزعة</b><i dir="ltr">faz3ah</i><p>كارثة عشوائية، شنطة،<br>وخطة بسطر واحد</p><em>العبها من المتصفح، بدون تحميل</em></div></html>`);
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400); await pg.screenshot({ path: path.join(out, "share.jpg"), type: "jpeg", quality: 82 });
  await b.close(); srv.close(); for (const f of fs.readdirSync(out)) console.log(f, fs.statSync(path.join(out, f)).size);
})();
