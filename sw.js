/* faz3ah's service worker: the game opens with no internet once it has been opened with it (playing alone works; a party needs the net).
   - The page itself: always from the network when there is one, so nobody is ever stuck on an old version. The copy is for no network.
   - Files with ?v= in their address, fonts, pictures: they never change under the same address, so the kept copy is used first.
   - Everything else (the AI, the rooms, other sites) is never touched here.
   scripts/set-version.mjs writes the version, and a new version drops the copies of the one before it. */
const V = "6.11.1", C = "faz3ah-" + V;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("faz3ah-") && k !== C) await caches.delete(k);
  await self.clients.claim();
})()));
const keep = async (key, res) => { if (res && res.ok && res.type === "basic") { try { await (await caches.open(C)).put(key, res.clone()); } catch (e) {} } return res; };
const HOME = new URL("./", self.location).href;
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== "GET" || u.origin !== self.location.origin || !u.href.startsWith(HOME) || q.headers.has("range") || u.pathname.endsWith("/sw.js")) return;
  if (q.mode === "navigate") {   // the page: ?debug=1, ?tv=1 and the room code are the same page
    if (u.pathname !== new URL(HOME).pathname && !u.pathname.endsWith("/index.html")) return;
    e.respondWith((async () => {
      const old = caches.match(HOME, { cacheName: C }), net = fetch(q).then(r => keep(HOME, r));
      const slow = new Promise(r => setTimeout(r, 6000)).then(() => old).then(r => r || net);   // a connection that hangs is no connection
      try { return await Promise.race([net, slow]); } catch (x) { return (await old) || Response.error(); }
    })()); return;
  }
  if (!/[?&]v=|\/fonts\/|\/art\/|\/vendor\/|\.webmanifest$/.test(u.href)) return;
  e.respondWith((async () => (await caches.match(q, { cacheName: C })) || keep(q, await fetch(q)))());
});
/* the page tells us what it has already loaded (the first visit loads everything before this worker is in charge) */
self.addEventListener("message", e => {
  if (!e.data || e.data.t !== "keep" || !Array.isArray(e.data.l)) return;
  e.waitUntil((async () => { const c = await caches.open(C);
    for (const x of [HOME].concat(e.data.l)) { if (typeof x !== "string" || !x.startsWith(HOME)) continue; try { if (!(await c.match(x))) { const r = await fetch(x); if (r.ok) await c.put(x, r); } } catch (y) {} } })());
});
