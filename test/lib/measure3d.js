"use strict";
/* ===== MEASURE3D: what is really inside what, in a 3D film =====
   Loaded into the page by test/cine3d.js (and by hand while working on a scene). It knows nothing of the boxes the film was staged with: it takes the
   triangles of the models as they stand at a moment, and asks three plain questions, with no exceptions for anybody:
   - is a part of one thing inside another (and how deep)?
   - do the hands, or the tool in them, touch the thing that is being worked on?
   - does anything hang in the air with nothing under it?
   A point is inside a closed shape when the surfaces a straight line crosses on its way out say so (a winding number, so shapes made of many
   overlapping parts, and a thobe that is open at the hem, are fine). */
const M3 = (() => {
  const CELL = .22, V = new Float64Array(9);
  /* the triangles of an object as it stands now: one flat array of nine numbers each, and its box */
  function soup(root, skip, all) {
    const out = [], b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; const roots = Array.isArray(root) ? root : [root];
    const walk = o => { if (!o.visible) return; if (o.isMesh && o.geometry && (all || !o.userData.nb) && !o.userData.wet) mesh(o); for (const c of o.children) walk(c); };
    const mesh = o => { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.visible === false || m.transparent && m.opacity < .6 || m.isShaderMaterial) return; if (o.isInstancedMesh) return;
      const g = o.geometry, p = g.attributes.position, ix = g.index, e = o.matrixWorld.elements, n = ix ? ix.count : p.count, flip = o.matrixWorld.determinant() < 0; if (!p) return;
      const X = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); X[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; X[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; X[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
      if (skip === true) { let q = [1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < X.length; i += 3) { q[0] = Math.min(q[0], X[i]); q[1] = Math.max(q[1], X[i]); q[2] = Math.min(q[2], X[i + 2]); q[3] = Math.max(q[3], X[i + 2]); } if (q[1] - q[0] > 9 && q[3] - q[2] > 3.2) return; }   // (the sky, the ground, the dunes: open shapes)
      const dr = g.drawRange, s0 = dr.start || 0, s1 = Math.min(n, dr.count === Infinity ? n : s0 + dr.count);
      for (let i = s0; i + 2 < s1; i += 3) { let a = ix ? ix.getX(i) : i, c = ix ? ix.getX(i + 1) : i + 1, d = ix ? ix.getX(i + 2) : i + 2; if (flip) { const q = c; c = d; d = q; }
        for (const k of [a, c, d]) { const x = X[k * 3], y = X[k * 3 + 1], z = X[k * 3 + 2]; out.push(x, y, z); if (x < b[0]) b[0] = x; if (x > b[1]) b[1] = x; if (y < b[2]) b[2] = y; if (y > b[3]) b[3] = y; if (z < b[4]) b[4] = z; if (z > b[5]) b[5] = z; } } };
    roots.forEach(r => { let p = r.parent, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (vis) { r.updateMatrixWorld(true); walk(r); } });
    return { t: out, n: out.length / 9, b, g: [null, null, null] };
  }
  /* triangles sorted into the squares of the plane across axis a (0 x, 1 y, 2 z) */
  const OT = [[1, 2], [0, 2], [0, 1]];
  function grid(S, a) { if (S.g[a]) return S.g[a]; const [u, v] = OT[a], G = new Map(), t = S.t; for (let i = 0; i < S.n; i++) { const o = i * 9, u0 = Math.floor(Math.min(t[o + u], t[o + 3 + u], t[o + 6 + u]) / CELL), u1 = Math.floor(Math.max(t[o + u], t[o + 3 + u], t[o + 6 + u]) / CELL), v0 = Math.floor(Math.min(t[o + v], t[o + 3 + v], t[o + 6 + v]) / CELL), v1 = Math.floor(Math.max(t[o + v], t[o + 3 + v], t[o + 6 + v]) / CELL);
      if ((u1 - u0 + 1) * (v1 - v0 + 1) > 6000) continue; for (let x = u0; x <= u1; x++) for (let y = v0; y <= v1; y++) { const k = x * 100003 + y; let L = G.get(k); if (!L) G.set(k, L = []); L.push(i); } } return S.g[a] = G; }
  /* what a line through p along axis a crosses: [how far, +1 out of a shape going up the axis / −1 into one] */
  function cross(S, a, p) { const [u, v] = OT[a], pu = p[u] + 1.7e-5, pv = p[v] + 2.3e-5, L = grid(S, a).get(Math.floor(pu / CELL) * 100003 + Math.floor(pv / CELL)), t = S.t, out = []; if (!L) return out;
    for (const i of L) { const o = i * 9, ax = t[o + u] - pu, ay = t[o + v] - pv, bx = t[o + 3 + u] - pu, by = t[o + 3 + v] - pv, cx = t[o + 6 + u] - pu, cy = t[o + 6 + v] - pv, d0 = ax * by - ay * bx, d1 = bx * cy - by * cx, d2 = cx * ay - cy * ax;
      if (d0 > 0 && d1 > 0 && d2 > 0 || d0 < 0 && d1 < 0 && d2 < 0) { const s = d0 + d1 + d2, h = (d1 * t[o + a] + d2 * t[o + 3 + a] + d0 * t[o + 6 + a]) / s; out.push([h - p[a], (s > 0) === (a !== 1) ? 1 : -1]); } } return out; }
  /* how deep p is inside S (0: it is outside): the shortest way out along the axes */
  function depth(S, p) { const b = S.b; if (p[0] < b[0] || p[0] > b[1] || p[1] < b[2] || p[1] > b[3] || p[2] < b[4] || p[2] > b[5]) return 0; let best = 9, votes = 0;
    for (const a of [0, 2, 1]) { const C = cross(S, a, p); for (const d of [1, -1]) { let w = 0; const L = []; for (const c of C) if (c[0] * d > 0) { w += c[1] * d; L.push(c); } if (a !== 1 && w >= 1) votes++; if (a !== 1 && w < 1) return 0; if (w >= 1) { L.sort((x, y) => Math.abs(x[0]) - Math.abs(y[0])); let k = w; for (const c of L) { k -= c[1] * d; if (k <= 0) { best = Math.min(best, Math.abs(c[0])); break; } } } } }
    return votes >= 4 && best < 9 ? best : 0; }
  const meet = (a, b, e) => a.b[0] - e < b.b[1] && a.b[1] + e > b.b[0] && a.b[2] - e < b.b[3] && a.b[3] + e > b.b[2] && a.b[4] - e < b.b[5] && a.b[5] + e > b.b[4];
  /* points on the skin of A that are within the box of B: the corners and the middles of its triangles, not more than n of them */
  function skin(A, B, n) { const t = A.t, b = B.b, L = [], inb = (x, y, z) => x > b[0] && x < b[1] && y > b[2] && y < b[3] && z > b[4] && z < b[5]; for (let i = 0; i < A.n; i++) { const o = i * 9, x = (t[o] + t[o + 3] + t[o + 6]) / 3, y = (t[o + 1] + t[o + 4] + t[o + 7]) / 3, z = (t[o + 2] + t[o + 5] + t[o + 8]) / 3; if (inb(x, y, z)) L.push([x, y, z]); if (inb(t[o], t[o + 1], t[o + 2])) L.push([t[o], t[o + 1], t[o + 2]]); }
    if (L.length <= n) return L; const s = L.length / n, R = []; for (let k = 0; k < n; k++) R.push(L[Math.floor(k * s)]); return R; }
  /* how far A and B are into each other: {d: depth, n: how many of the points tried, p: where} */
  function into(A, B, n, y0) { if (!A.n || !B.n || !meet(A, B, 0)) return null; let r = null, c = 0, m = 0; for (const [X, Y] of [[A, B], [B, A]]) for (const p of skin(X, Y, n || 260)) { if (y0 != null && p[1] < y0) continue; m++; const d = depth(Y, p); if (d > 0) { c++; if (!r || d > r.d) r = { d, p }; } } if (r) { r.n = c; r.m = m; } return r; }
  /* the distance from a point to a triangle, squared */
  function pt2(p, t, o) { const ax = t[o], ay = t[o + 1], az = t[o + 2], bx = t[o + 3] - ax, by = t[o + 4] - ay, bz = t[o + 5] - az, cx = t[o + 6] - ax, cy = t[o + 7] - ay, cz = t[o + 8] - az, px = p[0] - ax, py = p[1] - ay, pz = p[2] - az; const d1 = bx * px + by * py + bz * pz, d2 = cx * px + cy * py + cz * pz, bb = bx * bx + by * by + bz * bz, cc = cx * cx + cy * cy + cz * cz, bc = bx * cx + by * cy + bz * cz, D = bb * cc - bc * bc || 1e-12; let v = (cc * d1 - bc * d2) / D, w = (bb * d2 - bc * d1) / D; const cl = x => x < 0 ? 0 : x > 1 ? 1 : x;
    if (v < 0 || w < 0 || v + w > 1) { let best = 1e9, bv = 0, bw = 0; const tr = (v, w) => { const x = bx * v + cx * w - px, y = by * v + cy * w - py, z = bz * v + cz * w - pz, d = x * x + y * y + z * z; if (d < best) { best = d; bv = v; bw = w; } }; tr(cl(d1 / (bb || 1e-9)), 0); tr(0, cl(d2 / (cc || 1e-9))); const ex = cx - bx, ey = cy - by, ez = cz - bz, k = cl(((px - bx) * ex + (py - by) * ey + (pz - bz) * ez) / (ex * ex + ey * ey + ez * ez || 1e-9)); tr(1 - k, k); return best; }
    const x = bx * v + cx * w - px, y = by * v + cy * w - py, z = bz * v + cz * w - pz; return x * x + y * y + z * z; }
  /* the shortest way between A and B (A small: a hand, a tool); 0 if they are into each other */
  function gap(A, B) { if (!A.n || !B.n) return 9; const P = [], t = A.t, st = Math.max(1, Math.floor(A.n / 90)); for (let i = 0; i < A.n; i += st) P.push([t[i * 9], t[i * 9 + 1], t[i * 9 + 2]]); let best = 81; const u = B.t, bx = A.b, near = []; for (let i = 0; i < B.n; i++) { const o = i * 9, e = Math.sqrt(best); if (Math.min(u[o], u[o + 3], u[o + 6]) > bx[1] + e || Math.max(u[o], u[o + 3], u[o + 6]) < bx[0] - e || Math.min(u[o + 1], u[o + 4], u[o + 7]) > bx[3] + e || Math.max(u[o + 1], u[o + 4], u[o + 7]) < bx[2] - e || Math.min(u[o + 2], u[o + 5], u[o + 8]) > bx[5] + e || Math.max(u[o + 2], u[o + 5], u[o + 8]) < bx[4] - e) continue; for (const p of P) { const d = pt2(p, u, o); if (d < best) best = d; } } return Math.sqrt(best); }
  /* everything of a film at the moment it stands at: every actor, every item, the scenery */
  function parts(v) {
    const L = [], seen = new Set(), H = v.W.hero && v.W.hero.A, own = new Set(), put = (o, r) => { if (!r || seen.has(r)) return; seen.add(r); own.add(r); L.push(Object.assign({ root: r }, o)); };
    v.film.cues.forEach(c => put({ k: c.A === H ? "hero" : c.A.k, A: c.A, c }, c.A.I.g)); v.W.A.forEach(A => put({ k: A.k, A }, A.I.g)); (v.items || []).forEach(x => put({ k: "item:" + x.id.replace(/^c_/, ""), x }, x.g));
    if (!v._env) { const cnt = o => { let n = 0; o.traverse(m => { if (m.isMesh) n++; }); return n; }; const C = v.scene.children.filter(o => !own.has(o) && o.isGroup); C.sort((a, b) => cnt(b) - cnt(a)); v._env = C[0] || null; }
    const env = v._env;
    return { L, env };
  }
  return { soup, depth, into, gap, parts, meet };
})();
if (typeof module !== "undefined") module.exports = M3;
