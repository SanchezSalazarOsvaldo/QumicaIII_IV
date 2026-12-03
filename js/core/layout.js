/* Acomodo automático de coordenadas 2D.
 * style 'zigzag'    → cadena en zigzag (fórmula de esqueleto)
 * style 'ortogonal' → cadena horizontal con ramas verticales (fórmula semidesarrollada del curso) */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const DEG = Math.PI / 180;

  function layout(m, opts = {}) {
    const style = opts.style || 'ortogonal';
    const L = opts.bond || (style === 'ortogonal' ? 62 : 50);
    if (!m.atoms.length) return m;
    const comps = m.components();
    let offsetX = 0;
    for (const comp of comps) {
      layoutComponent(m, comp, style, L);
      const ids = new Set(comp);
      const atoms = m.atoms.filter(a => ids.has(a.id));
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      atoms.forEach(a => { minX = Math.min(minX, a.x); maxX = Math.max(maxX, a.x); minY = Math.min(minY, a.y); maxY = Math.max(maxY, a.y); });
      const cy = (minY + maxY) / 2;
      atoms.forEach(a => { a.x += offsetX - minX; a.y -= cy; });
      offsetX += (maxX - minX) + L * 1.6;
    }
    return m;
  }

  function layoutComponent(m, comp, style, L) {
    const set = new Set(comp);
    const pos = new Map();
    const sign = new Map();
    const rings = m.rings().filter(r => r.every(id => set.has(id)));
    const ringOf = new Map();
    rings.forEach(r => r.forEach(id => { if (!ringOf.has(id)) ringOf.set(id, []); ringOf.get(id).push(r); }));
    const ringCenters = new Map();
    const mainSet = new Set();

    const placeRing = (ring, anchorId, anchorPos, dirAngle) => {
      const n = ring.length;
      const R = L / (2 * Math.sin(Math.PI / n));
      const cx = anchorPos.x + Math.cos(dirAngle) * R, cy = anchorPos.y + Math.sin(dirAngle) * R;
      const start = ring.indexOf(anchorId);
      const base = Math.atan2(anchorPos.y - cy, anchorPos.x - cx);
      for (let k = 0; k < n; k++) {
        const id = ring[(start + k) % n];
        if (pos.has(id)) continue;
        const ang = base + k * 2 * Math.PI / n;
        pos.set(id, { x: cx + Math.cos(ang) * R, y: cy + Math.sin(ang) * R });
      }
      ringCenters.set(ring, { x: cx, y: cy });
    };

    const queue = [];
    const heavy = comp.filter(id => m.atom(id).el !== 'H');
    if (rings.length) {
      const r = rings[0];
      placeRing(r, r[0], { x: 0, y: 0 }, 0);
      r.forEach(id => queue.push(id));
    } else {
      let main = null;
      // preferir la cadena principal del nombre (como se dibuja en clase)
      if (SQ.Namer && comp.length === m.atoms.length) {
        try { const r = SQ.Namer.name(m); if (r.ok && r.parent && r.parent.type === 'cadena' && r.numbering && r.numbering.length > 1) main = r.numbering.slice().reverse(); } catch (e) { main = null; }
      }
      if (!main) main = longest(m, heavy.length ? heavy : comp, set);
      main.forEach((id, i) => {
        mainSet.add(id);
        if (style === 'ortogonal') pos.set(id, { x: i * L, y: 0 });
        else pos.set(id, { x: i * L * Math.cos(30 * DEG), y: (i % 2) * L * 0.5 });
        sign.set(id, i % 2 ? 1 : -1);
        queue.push(id);
      });
      // triples: alinear (sp)
      if (style !== 'ortogonal') straightenLinear(m, main, pos, L);
    }

    const clash = (p, ignore) => {
      let s = 0;
      for (const [id, q] of pos) {
        if (id === ignore) continue;
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < L * 0.75) s += (L * 0.75 - d) * 10 + 5;
        else if (d < L * 1.3) s += (L * 1.3 - d) * 0.5;
      }
      return s;
    };

    let guard = 0;
    while (queue.length && guard++ < 10000) {
      const u = queue.shift();
      const pu = pos.get(u);
      const nbs = m.neighbors(u).filter(n => set.has(n.atom.id));
      const unplaced = nbs.filter(n => !pos.has(n.atom.id));
      if (!unplaced.length) continue;
      // ramas más grandes primero
      unplaced.sort((a, b) => subtreeSize(m, b.atom.id, u, set) - subtreeSize(m, a.atom.id, u, set));
      const placedAngles = nbs.filter(n => pos.has(n.atom.id)).map(n => { const q = pos.get(n.atom.id); return Math.atan2(q.y - pu.y, q.x - pu.x); });
      const linear = nbs.some(n => n.bond.order === 3) || nbs.filter(n => n.bond.order === 2).length >= 2;
      let cands;
      const myRings = ringOf.get(u);
      if (myRings && myRings.some(r => ringCenters.has(r))) {
        const r = myRings.find(rr => ringCenters.has(rr));
        const c = ringCenters.get(r);
        const out = Math.atan2(pu.y - c.y, pu.x - c.x);
        cands = unplaced.length === 1 ? [[out]] : [[out - 35 * DEG, out + 35 * DEG, out + Math.PI]];
      } else if (style === 'ortogonal') {
        cands = orthoCandidates(placedAngles, unplaced.length, mainSet.has(u));
      } else {
        cands = zigzagCandidates(placedAngles, unplaced.length, linear, sign.get(u) || 1);
      }
      // elegir la combinación con menos choques
      let best = null;
      for (const angles of cands) {
        let score = 0; const tmp = [];
        angles.slice(0, unplaced.length).forEach((ang, k) => {
          const p = { x: pu.x + Math.cos(ang) * L, y: pu.y + Math.sin(ang) * L };
          score += clash(p, u) + tmp.reduce((s, t) => s + (Math.hypot(t.x - p.x, t.y - p.y) < L * 0.7 ? 50 : 0), 0);
          tmp.push(p);
        });
        if (!best || score < best.score) best = { score, angles };
      }
      unplaced.forEach((n, k) => {
        const id = n.atom.id;
        const ang = best.angles[k] != null ? best.angles[k] : best.angles[0] + k * 0.6;
        const p = { x: pu.x + Math.cos(ang) * L, y: pu.y + Math.sin(ang) * L };
        const rs = ringOf.get(id);
        if (rs && rs.some(r => !ringCenters.has(r))) {
          pos.set(id, p);
          const r = rs.find(rr => !ringCenters.has(rr));
          placeRing(r, id, p, ang);
          r.forEach(x => queue.push(x));
        } else {
          pos.set(id, p);
          sign.set(id, -(sign.get(u) || 1));
          queue.push(id);
        }
      });
    }
    for (const id of comp) {
      const a = m.atom(id);
      const p = pos.get(id) || { x: 0, y: 0 };
      a.x = p.x; a.y = p.y;
    }
  }

  function zigzagCandidates(placed, k, linear, sg) {
    if (!placed.length) {
      const out = [];
      for (let i = 0; i < k; i++) out.push(i * 2 * Math.PI / Math.max(k, 1) - 30 * DEG);
      return [out];
    }
    if (placed.length === 1) {
      const t = placed[0];
      if (linear) return [[t + Math.PI]];
      if (k === 1) return [[t + 120 * DEG * sg], [t - 120 * DEG * sg], [t + Math.PI]];
      if (k === 2) return [[t + 120 * DEG, t - 120 * DEG]];
      return [[t + 90 * DEG, t + Math.PI, t - 90 * DEG]];
    }
    return [gapAngles(placed, k)];
  }

  function orthoCandidates(placed, k, onMain) {
    const R = [0, 90, 180, 270].map(x => x * DEG);
    const free = R.filter(a => !placed.some(p => angDiff(p, a) < 30 * DEG));
    if (!placed.length) return [free.slice(0, k)];
    if (onMain) {
      // ramas de la cadena principal: arriba / abajo
      const up = -90 * DEG, down = 90 * DEG;
      const ud = free.filter(a => angDiff(a, up) < 1e-6 || angDiff(a, down) < 1e-6);
      const opts = [ud, ud.slice().reverse()];
      const rest = free.filter(a => !ud.includes(a));
      return opts.map(o => o.concat(rest)).concat([gapAngles(placed, k)]);
    }
    if (placed.length === 1) {
      const straight = placed[0] + Math.PI;
      const perp = [placed[0] + 90 * DEG, placed[0] - 90 * DEG];
      if (k === 1) return [[straight], [perp[0]], [perp[1]]];
      return [[straight, perp[0], perp[1]], [straight, perp[1], perp[0]], [perp[0], perp[1], straight]];
    }
    return [free.length >= k ? free : gapAngles(placed, k), gapAngles(placed, k)];
  }

  function gapAngles(placed, k) {
    const s = placed.map(a => (a + 2 * Math.PI) % (2 * Math.PI)).sort((a, b) => a - b);
    let bestGap = -1, bestStart = 0;
    for (let i = 0; i < s.length; i++) {
      const a = s[i], b = i + 1 < s.length ? s[i + 1] : s[0] + 2 * Math.PI;
      if (b - a > bestGap) { bestGap = b - a; bestStart = a; }
    }
    const out = [];
    for (let i = 1; i <= k; i++) out.push(bestStart + bestGap * i / (k + 1));
    return out;
  }
  function angDiff(a, b) { let d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; }

  function subtreeSize(m, start, from, set) {
    const seen = new Set([start, from]); const st = [start]; let c = 0;
    while (st.length) { const u = st.pop(); c++; for (const v of m.neighborIds(u)) if (!seen.has(v) && set.has(v)) { seen.add(v); st.push(v); } if (c > 200) break; }
    return c;
  }

  function longest(m, ids, set) {
    const allowed = new Set(ids);
    const bfs = s => {
      const prev = new Map([[s, null]]); const q = [s]; let last = s;
      while (q.length) { const u = q.shift(); last = u; for (const v of m.neighborIds(u)) if (allowed.has(v) && !prev.has(v)) { prev.set(v, u); q.push(v); } }
      return { last, prev };
    };
    const a = bfs(ids[0]).last; const r = bfs(a);
    const out = []; let c = r.last; while (c != null) { out.push(c); c = r.prev.get(c); }
    return out;
  }

  function straightenLinear(m, main, pos, L) {
    // si hay triple enlace en la cadena, se enderezan los átomos sp
    for (let i = 1; i < main.length - 1; i++) {
      const id = main[i];
      const lin = m.bondsOf(id).some(b => b.order === 3);
      if (!lin) continue;
      const p0 = pos.get(main[i - 1]);
      const p = pos.get(id);
      const ang = Math.atan2(p.y - p0.y, p.x - p0.x);
      // re-colocar el resto de la cadena en línea recta y luego seguir zigzag
      let cur = { x: p.x, y: p.y };
      for (let j = i + 1; j < main.length; j++) {
        const prevLin = m.bondsOf(main[j - 1]).some(b => b.order === 3);
        const a = prevLin ? ang : ang + ((j - i) % 2 ? -1 : 1) * 60 * DEG;
        cur = { x: cur.x + Math.cos(a) * L, y: cur.y + Math.sin(a) * L };
        pos.set(main[j], cur);
      }
      break;
    }
  }

  /** Normaliza la escala para que el enlace medio mida L. */
  function normalizeScale(m, L = 50) {
    if (m.bonds.length === 0) return m;
    const avg = m.bonds.reduce((s, b) => { const a = m.atom(b.a), c = m.atom(b.b); return s + Math.hypot(a.x - c.x, a.y - c.y); }, 0) / m.bonds.length;
    if (avg > 0) { const k = L / avg; m.atoms.forEach(a => { a.x *= k; a.y *= k; }); }
    return m;
  }

  SQ.Layout = { layout, normalizeScale };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ;
})(typeof window !== 'undefined' ? window : globalThis);
