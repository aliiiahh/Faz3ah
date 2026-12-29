// Run: node test/layers.js  (how much graphics memory the page asks a phone for)
// A phone with a sharp screen that runs out of it drops pieces of the page: half a button, a whole card, the sky under a line. So every moving layer is counted here.
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const TY = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const srv = http.createServer((q, s) => { const f = q.url.split("?")[0] === "/" ? "index.html" : q.url.slice(1).split("?")[0]; try { s.setHeader("content-type", TY[path.extname(f)] || "application/octet-stream"); s.end(fs.readFileSync(path.join(root, f))); } catch (e) { s.statusCode = 404; s.end(); } });
const BUDGET = { home: 90, home_ny: 90, settings: 170, achievements: 150, dev: 150, plan: 70, board: 70 };   // MB at three pixels a point (7.0 asked for 245 to 356)
(async () => {
  await new Promise(r => srv.listen(0, r)); const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 360, height: 646 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: "block" }), pg = await c.newPage();
  await pg.route(/^https?:\/\/(?!127\.)/, r => r.abort()); await pg.goto("http://127.0.0.1:" + srv.address().port + "/"); await pg.waitForSelector("#sky.on", { timeout: 15000 });
  const cdp = await c.newCDPSession(pg); let L = []; cdp.on("LayerTree.layerTreeDidChange", e => { if (e.layers) L = e.layers; }); await cdp.send("DOM.enable"); await cdp.send("LayerTree.enable");
  const go = { home: () => tabTo("play"), home_ny: () => { SKY.style("newyear"); }, settings: () => tabTo("set"), achievements: () => tabTo("ach"), dev: () => { document.querySelectorAll(".scr.on").forEach(s => s.classList.remove("on")); document.querySelector("#tdv").classList.add("on"); }, plan: () => { document.querySelector("#tdv").classList.remove("on"); tabTo("play"); show(3); }, board: () => show(5) };
  for (const k of Object.keys(go)) { await pg.evaluate(go[k]); await pg.waitForTimeout(1700); const D = L.filter(l => l.drawsContent), mb = Math.round(D.reduce((a, l) => a + l.width * l.height, 0) * 36 / 1048576), ok = mb <= BUDGET[k] && D.length <= 60;
    console.log((ok ? "ok  " : "FAIL") + ": " + k + " asks for " + mb + " MB in " + D.length + " layers (at most " + BUDGET[k] + ")"); if (!ok) process.exitCode = 1; }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
