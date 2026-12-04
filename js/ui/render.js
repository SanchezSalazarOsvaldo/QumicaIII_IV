/* Dibujo de moléculas en SVG: semidesarrollada (curso), desarrollada (todos los H) y esqueleto. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const DEG = Math.PI / 180;
  const COLORS = { C: 'var(--atom-c)', H: 'var(--atom-h)', O: 'var(--atom-o)', N: 'var(--atom-n)', S: 'var(--atom-s)', F: 'var(--atom-x)', Cl: 'var(--atom-x)', Br: 'var(--atom-br)', I: 'var(--atom-i)', P: 'var(--atom-s)' };
  const color = el => COLORS[el] || (SQ.Molecule.isMetal(el) ? 'var(--atom-m)' : 'var(--atom-c)');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const SUPC = { '+': '+', '-': '−' };

  /** Coloca H explícitos alrededor de cada átomo (fórmula desarrollada). */
  function withPlacedH(mol, L) {
    const m = mol.clone();
    for (const a of [...m.atoms]) {
      if (a.el === 'H' || a.el === '*') continue;
      const h = m.implicitH(a);
      if (!h) continue;
      const used = m.neighbors(a.id).map(n => Math.atan2(n.atom.y - a.y, n.atom.x - a.x));
      const cand = [0, 90, 180, 270].map(x => x * DEG).filter(t => used.every(u => angDiff(u, t) > 50 * DEG));
      let angles = cand.slice(0, h);
      if (angles.length < h) angles = gapAngles(used, h);
      angles.forEach(t => {
        const H = m.addAtom('H', a.x + Math.cos(t) * L * 0.72, a.y + Math.sin(t) * L * 0.72);
        H.autoH = true;
        m.addBond(a.id, H.id, 1);
      });
      a.noH = true;
    }
    return m;
  }
  function angDiff(a, b) { let d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; }
  function gapAngles(placed, k) {
    if (!placed.length) return Array.from({ length: k }, (_, i) => i * 2 * Math.PI / k);
    const s = placed.map(a => (a + 2 * Math.PI) % (2 * Math.PI)).sort((a, b) => a - b);
    let bestGap = -1, bestStart = 0;
    for (let i = 0; i < s.length; i++) { const a = s[i], b = i + 1 < s.length ? s[i + 1] : s[0] + 2 * Math.PI; if (b - a > bestGap) { bestGap = b - a; bestStart = a; } }
    return Array.from({ length: k }, (_, i) => bestStart + bestGap * (i + 1) / (k + 1));
  }

  /** Etiqueta del átomo como lista de partes [{t, sub|sup}] */
  function labelParts(m, a, mode, aro) {
    if (a.el === '*') return [];
    if (aro && aro.has(a.id) && mode !== 'full' && !a.charge) return [];
    const nbs = m.neighbors(a.id);
    const h = mode === 'full' ? 0 : m.implicitH(a);
    const q = a.charge || 0;
    const showC = mode !== 'skeletal' || nbs.length === 0 || q || a.radical;
    if (a.el === 'C' && !showC) return [];
    const parts = [];
    const hPart = h ? [{ t: 'H' }].concat(h > 1 ? [{ t: String(h), sub: true }] : []) : [];
    const heavyNb = nbs.filter(n => n.atom.el !== 'H' || !n.atom.autoH);
    const leftward = h && heavyNb.length > 0 && heavyNb.every(n => n.atom.x > a.x + 1) && mode !== 'full';
    if (leftward) parts.push(...hPart, { t: a.el });
    else parts.push({ t: a.el }, ...hPart);
    if (q) parts.push({ t: (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−'), sup: true });
    if (a.radical) parts.push({ t: '•', sup: true });
    return parts;
  }
  function labelSize(parts, fs) {
    let w = 0;
    parts.forEach(p => { w += (p.sub || p.sup ? 0.5 : 0.64) * fs * p.t.length; });
    return { hw: w / 2 + 1.5, hh: fs * 0.55 };
  }
  function labelSVG(parts, x, y, fs, fill, cls = '') {
    if (!parts.length) return '';
    const { hw } = labelSize(parts, fs);
    let s = `<text class="atom-label ${cls}" x="${(x - hw + 1.5).toFixed(1)}" y="${(y + fs * 0.36).toFixed(1)}" font-size="${fs}" fill="${fill}">`;
    let shift = 0;
    for (const p of parts) {
      if (p.sub) { s += `<tspan dy="${(fs * 0.28 - shift).toFixed(1)}" font-size="${(fs * 0.72).toFixed(1)}">${esc(p.t)}</tspan>`; shift = fs * 0.28; }
      else if (p.sup) { s += `<tspan dy="${(-fs * 0.42 - shift).toFixed(1)}" font-size="${(fs * 0.68).toFixed(1)}">${esc(p.t)}</tspan>`; shift = -fs * 0.42; }
      else { s += `<tspan dy="${(-shift).toFixed(1)}">${esc(p.t)}</tspan>`; shift = 0; }
    }
    return s + '</text>';
  }

  /**
   * Dibuja la molécula. Devuelve {svg (cadena del grupo interno), bounds}
   * opts: mode, fontSize, interactive, numbering (ids en orden), annot (Map id→texto), highlight (Map id→clase), errors (Set)
   */
  function inner(mol, opts = {}) {
    const mode = opts.mode || 'condensed';
    const L0 = avgBond(mol) || 50;
    const fs = opts.fontSize || Math.max(11, Math.min(18, L0 * 0.3));
    let m = mode === 'full' ? withPlacedH(mol, L0) : mol;
    // Grupos nitro (–N⁺(=O)O⁻) se escriben como "NO₂" para que no se encimen las etiquetas.
    const nitro = new Map();
    if (mode !== 'full' && !opts.interactive) {
      m.atoms.forEach(a => {
        if (a.el !== 'N' || a.charge !== 1) return;
        const nb = m.neighbors(a.id);
        const os = nb.filter(n => n.atom.el === 'O' && m.neighbors(n.atom.id).length === 1);
        const rest = nb.filter(n => !os.includes(n));
        if (os.length === 2 && rest.length === 1 && os.some(n => n.atom.charge === -1)) nitro.set(a.id, { ox: os.map(n => n.atom.id), other: rest[0].atom });
      });
      if (nitro.size) { m = m.clone(); nitro.forEach(v => v.ox.forEach(id => m.removeAtom(id))); }
    }
    const labels = new Map();
    const aro = new Set(); m.benzeneRings().forEach(r => r.forEach(id => aro.add(id)));
    for (const a of m.atoms) labels.set(a.id, labelParts(m, a, mode, aro));
    nitro.forEach((v, id) => { const a = m.atom(id); labels.set(id, v.other.x > a.x + 1 ? [{ t: 'O' }, { t: '2', sub: true }, { t: 'N' }] : [{ t: 'N' }, { t: 'O' }, { t: '2', sub: true }]); });
    const sizes = new Map([...labels].map(([id, p]) => [id, labelSize(p, fs)]));
    let out = '';
    // anillos para dobles enlaces internos
    const rings = m.rings();
    const ringCenter = b => {
      const r = rings.find(rr => rr.includes(b.a) && rr.includes(b.b) && (Math.abs(rr.indexOf(b.a) - rr.indexOf(b.b)) === 1 || Math.abs(rr.indexOf(b.a) - rr.indexOf(b.b)) === rr.length - 1));
      if (!r) return null;
      let x = 0, y = 0; r.forEach(id => { x += m.atom(id).x; y += m.atom(id).y; });
      return { x: x / r.length, y: y / r.length };
    };
    const clip = (a, ux, uy) => {
      const p = labels.get(a.id);
      if (!p || !p.length) return 0;
      const s = sizes.get(a.id);
      const ax = Math.abs(ux) < 1e-6 ? Infinity : s.hw / Math.abs(ux);
      const ay = Math.abs(uy) < 1e-6 ? Infinity : s.hh / Math.abs(uy);
      return Math.min(ax, ay) + 2;
    };
    // enlaces
    for (const b of m.bonds) {
      const A = m.atom(b.a), B = m.atom(b.b);
      const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const ca = clip(A, ux, uy), cb = clip(B, ux, uy);
      const x1 = A.x + ux * ca, y1 = A.y + uy * ca, x2 = B.x - ux * cb, y2 = B.y - uy * cb;
      const nx = -uy, ny = ux;
      const hl = opts.highlightBonds && opts.highlightBonds.has(b.id) ? ' hl' : '';
      let g = `<g class="bond${hl}" data-bond="${b.id}">`;
      if (opts.interactive) g += `<line class="hit" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/>`;
      const line = (ox, oy, s1 = 0, s2 = 0) => `<line x1="${(x1 + ox + ux * s1).toFixed(1)}" y1="${(y1 + oy + uy * s1).toFixed(1)}" x2="${(x2 + ox - ux * s2).toFixed(1)}" y2="${(y2 + oy - uy * s2).toFixed(1)}"/>`;
      const off = Math.max(2.6, L0 * 0.06);
      if (A.el === '*' || B.el === '*') {
        // corchete del polímero
        const S = A.el === '*' ? A : B, O = A.el === '*' ? B : A;
        g += `<line x1="${O.x}" y1="${O.y}" x2="${S.x}" y2="${S.y}" class="bond-line"/>`;
        if (opts.stub) { out += g + '</g>'; continue; }
        const mx = O.x + (S.x - O.x) * 0.6, my = O.y + (S.y - O.y) * 0.6;
        g += `<line class="bracket" x1="${(mx + nx * 14).toFixed(1)}" y1="${(my + ny * 14).toFixed(1)}" x2="${(mx - nx * 14).toFixed(1)}" y2="${(my - ny * 14).toFixed(1)}"/>`;
        if (S.x > O.x) g += `<text class="poly-n" x="${(mx + 4).toFixed(1)}" y="${(my + 22).toFixed(1)}" font-size="${fs}">n</text>`;
      } else if (b.order === 1) g += line(0, 0);
      else if (b.order === 2) {
        const rc = (mode === 'skeletal' || (aro.has(b.a) && aro.has(b.b))) && ringCenter(b);
        if (rc && (mode === 'skeletal' || (aro.has(b.a) && aro.has(b.b)))) {
          const sgn = ((rc.x - A.x) * nx + (rc.y - A.y) * ny) > 0 ? 1 : -1;
          g += line(0, 0) + line(nx * off * 2 * sgn, ny * off * 2 * sgn, len * 0.12, len * 0.12);
        } else g += line(nx * off, ny * off) + line(-nx * off, -ny * off);
      } else if (b.order === 3) g += line(0, 0) + line(nx * off * 1.6, ny * off * 1.6) + line(-nx * off * 1.6, -ny * off * 1.6);
      else g += line(0, 0);
      out += g + '</g>';
    }
    // átomos
    for (const a of m.atoms) {
      const parts = labels.get(a.id);
      const err = opts.errors && opts.errors.has(a.id) ? ' err' : '';
      const hl = opts.highlight && opts.highlight.get(a.id) ? ' ' + opts.highlight.get(a.id) : '';
      let g = `<g class="atom${err}${hl}" data-atom="${a.id}" data-el="${a.el}">`;
      if (opts.interactive) g += `<circle class="hit" cx="${a.x}" cy="${a.y}" r="${Math.max(12, L0 * 0.28)}"/>`;
      if (err || hl) g += `<circle class="halo" cx="${a.x}" cy="${a.y}" r="${Math.max(10, (sizes.get(a.id).hw || 8) + 3)}"/>`;
      if (parts.length) {
        if (opts.interactive || mode !== 'skeletal') g += `<rect class="label-bg" x="${(a.x - sizes.get(a.id).hw).toFixed(1)}" y="${(a.y - sizes.get(a.id).hh).toFixed(1)}" width="${(sizes.get(a.id).hw * 2).toFixed(1)}" height="${(sizes.get(a.id).hh * 2).toFixed(1)}" rx="3"/>`;
        g += labelSVG(parts, a.x, a.y, fs, color(a.el), a.autoH ? 'h-auto' : '');
      } else if (opts.interactive) g += `<circle class="dot" cx="${a.x}" cy="${a.y}" r="2.2"/>`;
      out += g + '</g>';
    }
    // numeración
    if (opts.numbering) {
      opts.numbering.forEach((id, i) => {
        const a = m.atom(id); if (!a) return;
        const nb = m.neighbors(id);
        let ang = gapAngles(nb.map(n => Math.atan2(n.atom.y - a.y, n.atom.x - a.x)), 1)[0];
        const r = Math.max(16, sizes.get(id).hw + 9);
        const x = a.x + Math.cos(ang) * r, y = a.y + Math.sin(ang) * r;
        out += `<g class="num"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${fs * 0.55}"/><text x="${x.toFixed(1)}" y="${(y + fs * 0.25).toFixed(1)}" font-size="${(fs * 0.7).toFixed(1)}" text-anchor="middle">${i + 1}</text></g>`;
      });
    }
    if (opts.annot) {
      for (const [id, txt] of opts.annot) {
        const a = m.atom(id); if (!a || !txt) continue;
        const nb = m.neighbors(id);
        const ang = gapAngles(nb.map(n => Math.atan2(n.atom.y - a.y, n.atom.x - a.x)), 1)[0] + 0.6;
        const r = Math.max(18, sizes.get(id).hw + 12);
        out += `<text class="annot" x="${(a.x + Math.cos(ang) * r).toFixed(1)}" y="${(a.y + Math.sin(ang) * r + 4).toFixed(1)}" font-size="${(fs * 0.68).toFixed(1)}" text-anchor="middle">${esc(txt)}</text>`;
      }
    }
    // límites
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const a of m.atoms) {
      const s = sizes.get(a.id);
      minX = Math.min(minX, a.x - s.hw); maxX = Math.max(maxX, a.x + s.hw);
      minY = Math.min(minY, a.y - s.hh); maxY = Math.max(maxY, a.y + s.hh);
    }
    if (!m.atoms.length) { minX = minY = 0; maxX = maxY = 10; }
    return { svg: out, bounds: { minX, minY, maxX, maxY }, fs };
  }
  function avgBond(m) {
    const bs = m.bonds.filter(b => m.atom(b.a).el !== '*' && m.atom(b.b).el !== '*');
    if (!bs.length) return 50;
    return bs.reduce((s, b) => { const a = m.atom(b.a), c = m.atom(b.b); return s + Math.hypot(a.x - c.x, a.y - c.y); }, 0) / bs.length;
  }

  /** SVG completo y autocontenido. opts: mode, maxW, maxH, pad, numbering, annot */
  function svg(mol, opts = {}) {
    if (!mol || !mol.atoms.length) return '<svg class="mol empty" viewBox="0 0 10 10"></svg>';
    if (!mol.hasCoords()) SQ.Layout.layout(mol);
    const mode = opts.mode || (SQ.App && SQ.App.settings ? SQ.App.settings.mode : 'condensed');
    let m = mol;
    if (mode === 'skeletal' && opts.relayout !== false && !opts.keepCoords) { m = mol.clone(); SQ.Layout.layout(m, { style: 'zigzag' }); }
    else if (opts.relayout && !opts.keepCoords) { m = mol.clone(); SQ.Layout.layout(m, { style: 'ortogonal' }); }
    const r = inner(m, Object.assign({}, opts, { mode }));
    const pad = opts.pad != null ? opts.pad : 22;
    const w = r.bounds.maxX - r.bounds.minX + pad * 2, h = r.bounds.maxY - r.bounds.minY + pad * 2;
    const scale = Math.min(1, (opts.maxW || 1e9) / w, (opts.maxH || 1e9) / h);
    const style = opts.natural ? `width="${(w * scale).toFixed(0)}" height="${(h * scale).toFixed(0)}"` : `style="max-width:${(w * Math.max(scale, 0.5)).toFixed(0)}px"`;
    return `<svg class="mol ${mode}" xmlns="http://www.w3.org/2000/svg" viewBox="${(r.bounds.minX - pad).toFixed(1)} ${(r.bounds.minY - pad).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" ${style}>${r.svg}</svg>`;
  }

  /** HTML de una ecuación química (resultado del motor de reacciones). */
  function reaction(res, opts = {}) {
    if (!res) return '';
    if (!res.ok) return `<div class="alert error">${esc(res.error)}</div>`;
    const hid = opts.hide || {};
    const sp = (s, isProduct, idx) => {
      const coef = s.coef && s.coef !== 1 ? `<span class="coef">${esc(s.coef)}</span>` : '';
      if ((isProduct ? hid.products : hid.reactants) && (isProduct ? hid.products : hid.reactants).includes(idx)) return `<div class="species hidden-product"><div class="q">?</div></div>`;
      if (s.text) return `<div class="species text">${coef}<span class="formula">${SQ.Formula.htmlize(esc(s.text))}</span></div>`;
      if (isProduct && opts.hideProducts) return `<div class="species hidden-product"><div class="q">?</div></div>`;
      let name = '';
      if (s.polymer) name = s.label;
      else { const n = SQ.Namer.name(s.mol); name = n.ok ? n.name : ''; }
      const tag = s.label && !s.polymer ? `<div class="tag">${esc(s.label)}</div>` : '';
      return `<div class="species" data-key="${s.mol.canonicalKey()}">${coef}<div class="pic">${svg(s.mol, { maxW: opts.maxW || 260, maxH: opts.maxH || 190 })}</div><div class="nm">${esc(name)}</div>${tag}${s.note ? `<div class="note">${esc(s.note)}</div>` : ''}</div>`;
    };
    const plus = '<div class="plus">+</div>';
    const arrow = `<div class="arrow"><span class="above">${SQ.Formula.htmlize(esc(res.conditions && res.conditions.above || ''))}</span><span class="line"></span><span class="below">${SQ.Formula.htmlize(esc(res.conditions && res.conditions.below || ''))}</span></div>`;
    let html = (opts.strip === false ? '' : condStrip(res, hid)) + `<div class="equation">${res.reactants.map((s, i) => sp(s, false, i)).join(plus)}${arrow}${res.products.map((s, i) => sp(s, true, i)).join(plus)}</div>`;
    if (opts.hideProducts) return html;
    if (res.intermediate && res.intermediate.length) html += `<div class="sub-eq"><b>Intermedio:</b> ${res.intermediate.map(s => sp(s)).join('')}</div>`;
    if (res.minor && res.minor.length) html += `<div class="sub-eq"><b>Productos minoritarios:</b> ${res.minor.map(s => sp(s)).join('')}</div>`;
    return html;
  }

  /** Franja que dice directamente con qué reacciona y bajo qué condiciones (lo que va sobre/bajo la flecha). */
  function condStrip(res, hid = {}) {
    if (!res || !res.ok) return '';
    const h = t => SQ.Formula.htmlize(esc(t));
    const reag = [];
    res.reactants.forEach((s, i) => {
      if ((hid.reactants || []).includes(i)) return;
      if (s.text) reag.push((s.coef && s.coef !== 1 ? s.coef + ' ' : '') + s.text);
      else if (i > 0 && s.mol) { const n = SQ.Namer.name(s.mol); if (n.ok) reag.push(n.name); }
    });
    const c = res.conditions || {};
    const chips = [];
    if (res.type) chips.push(`<span class="cchip type"><small>Tipo</small><span>${esc(res.type)}</span></span>`);
    if (reag.length) chips.push(`<span class="cchip reag"><small>Reacciona con</small><span>${reag.map(h).join(' + ')}</span></span>`);
    if (c.above) chips.push(`<span class="cchip cat"><small>Sobre la flecha</small><span>${h(c.above)}</span></span>`);
    if (c.below) chips.push(`<span class="cchip cond"><small>Bajo la flecha</small><span>${h(c.below)}</span></span>`);
    return chips.length ? `<div class="cond-strip">${chips.join('')}</div>` : '';
  }

  /** Descarga un SVG o PNG de una molécula. */
  function download(mol, type = 'svg', filename = 'molecula', mode) {
    const s = svg(mol, { mode, natural: true }).replace('<svg ', '<svg style="background:#fff;font-family:Arial,sans-serif" ');
    const css = '.label-bg{fill:#fff}.hit,.halo,.dot{display:none}line{stroke:#222;stroke-width:1.8;stroke-linecap:round}.num circle{fill:#e8f0ff}.num text{fill:#1d4ed8}';
    const cssVars = { 'var(--atom-c)': '#1f2937', 'var(--atom-h)': '#555', 'var(--atom-o)': '#dc2626', 'var(--atom-n)': '#2563eb', 'var(--atom-s)': '#b45309', 'var(--atom-x)': '#15803d', 'var(--atom-br)': '#9a3412', 'var(--atom-i)': '#7e22ce', 'var(--atom-m)': '#7c3aed' };
    let full = s.replace('>', `><style>${css}</style>`);
    Object.keys(cssVars).forEach(k => { full = full.split(k).join(cssVars[k]); });
    if (type === 'svg') return saveBlob(new Blob([full], { type: 'image/svg+xml' }), filename + '.svg');
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); const k = 2;
      c.width = img.width * k; c.height = img.height * k;
      const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.scale(k, k); ctx.drawImage(img, 0, 0);
      c.toBlob(b => saveBlob(b, filename + '.png'));
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(full);
  }
  function saveBlob(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }

  SQ.Render = { svg, inner, reaction, condStrip, download, saveBlob, color, esc };
})(typeof window !== 'undefined' ? window : globalThis);
