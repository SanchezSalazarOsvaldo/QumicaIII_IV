/* Isomería: generación de isómeros estructurales a partir de una fórmula y clasificación del tipo de isomería. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const VAL = { C: 4, N: 3, O: 2, F: 1, Cl: 1, Br: 1, I: 1 };
  const ALKANE_COUNT = { 1: 1, 2: 1, 3: 1, 4: 2, 5: 3, 6: 5, 7: 9, 8: 18, 9: 35, 10: 75, 11: 159, 12: 355, 15: 4347, 20: 366319, 30: 4111846763 };

  function freeVal(m, id) { const a = m.atom(id); return VAL[a.el] - m.bondOrderSum(id); }
  const hetero = el => el !== 'C';

  /**
   * Genera isómeros estructurales de una fórmula (máx. 9 átomos pesados, insaturación ≤ 2).
   * Devuelve { ok, list:[{mol, name, family}], error, truncated }
   */
  function generate(formula, opts = {}) {
    let counts;
    try { counts = SQ.Formula.parse(formula); } catch (e) { return { ok: false, error: e.message }; }
    const allowed = Object.keys(counts).every(k => k === 'H' || VAL[k]);
    if (!allowed) return { ok: false, error: 'Solo se admiten C, H, O, N y halógenos.' };
    if (!counts.C) return { ok: false, error: 'La fórmula debe contener carbono.' };
    const heavy = [];
    Object.keys(counts).forEach(k => { if (k !== 'H') for (let i = 0; i < counts[k]; i++) heavy.push(k); });
    if (heavy.length > (opts.maxHeavy || 9)) return { ok: false, error: `Demasiados átomos (${heavy.length}). El generador trabaja hasta 9 átomos distintos de H.` };
    const H = counts.H || 0;
    const sumVal = heavy.reduce((s, e) => s + VAL[e], 0);
    const dou2 = sumVal - 2 * (heavy.length - 1) - H;
    if (dou2 < 0 || dou2 % 2) return { ok: false, error: 'La fórmula no corresponde a una molécula neutra válida (revisa el número de H).' };
    const dou = dou2 / 2;
    if (dou > 2) return { ok: false, error: `Grado de insaturación ${dou}: el generador trabaja hasta 2 (dobles/triples enlaces o un anillo).` };

    // 1) árboles
    const remainingOf = m => { const r = Object.assign({}, counts); delete r.H; m.atoms.forEach(a => r[a.el]--); return r; };
    let level = new Map();
    const start = new SQ.Molecule(); start.addAtom('C');
    level.set(start.canonicalKey(), start);
    const LIMIT = 6000;
    for (let step = 1; step < heavy.length; step++) {
      const next = new Map();
      for (const m of level.values()) {
        const rem = remainingOf(m);
        for (const el of Object.keys(rem)) {
          if (rem[el] <= 0) continue;
          for (const a of m.atoms) {
            if (freeVal(m, a.id) < 1) continue;
            if (hetero(el) && hetero(a.el)) continue;            // sin enlaces heteroátomo–heteroátomo
            const c = m.clone(); const n = c.addAtom(el); c.addBond(a.id, n.id, 1);
            const k = c.canonicalKey();
            if (!next.has(k)) next.set(k, c);
            if (next.size > LIMIT) return { ok: false, error: 'Demasiadas estructuras posibles; prueba con una fórmula más pequeña.' };
          }
        }
      }
      level = next;
    }
    // 2) insaturaciones
    let pool = new Map(level);
    for (let d = 0; d < dou; d++) {
      const next = new Map();
      for (const m of pool.values()) {
        // aumentar orden de enlace
        for (const b of m.bonds) {
          if (b.order >= 3) continue;
          if (freeVal(m, b.a) < 1 || freeVal(m, b.b) < 1) continue;
          const c = m.clone(); c.bondBetween(b.a, b.b).order++;
          const k = c.canonicalKey(); if (!next.has(k)) next.set(k, c);
        }
        // cerrar un anillo (solo uno)
        if (m.rings().length === 0) {
          for (let i = 0; i < m.atoms.length; i++) for (let j = i + 1; j < m.atoms.length; j++) {
            const a = m.atoms[i], b = m.atoms[j];
            if (a.el !== 'C' || b.el !== 'C') continue;
            if (freeVal(m, a.id) < 1 || freeVal(m, b.id) < 1 || m.bondBetween(a.id, b.id)) continue;
            const c = m.clone(); c.addBond(a.id, b.id, 1);
            const k = c.canonicalKey(); if (!next.has(k)) next.set(k, c);
          }
        }
      }
      pool = next;
    }
    // 3) filtros de estabilidad / alcance escolar
    const list = [];
    for (const m of pool.values()) {
      if (!acceptable(m)) continue;
      const nm = SQ.Namer.name(m);
      if (!nm.ok) continue;
      SQ.Layout.layout(m);
      const fam = nm.families.map(f => f.label).join(', ');
      list.push({ mol: m, name: nm.name, iupac: nm.iupac, common: nm.common, family: fam || 'Alcano', key: m.canonicalKey() });
    }
    list.sort((a, b) => a.family.localeCompare(b.family) || a.name.localeCompare(b.name));
    return { ok: true, list, dou, formula: SQ.Formula.toString(counts) };
  }

  function acceptable(m) {
    const rings = m.rings();
    if (rings.length > 1) return false;
    for (const r of rings) {
      if (r.some(id => m.atom(id).el !== 'C')) return false;
      for (let i = 0; i < r.length; i++) {
        const b = m.bondBetween(r[i], r[(i + 1) % r.length]);
        if (b.order === 3) return false;
        if (b.order === 2 && r.length < 4) return false;
      }
      for (const id of r) if (m.neighbors(id).some(n => !r.includes(n.atom.id) && n.bond.order > 1)) return false; // doble exocíclico
    }
    for (const a of m.atoms) {
      const bs = m.bondsOf(a.id);
      if (a.el === 'C') {
        if (bs.filter(b => b.order === 2).length >= 2) return false;               // alenos/cumulenos
        if (bs.some(b => b.order === 3) && bs.some(b => b.order === 2)) return false;
        const oSingle = m.neighbors(a.id).filter(n => n.atom.el === 'O' && n.bond.order === 1).length;
        if (oSingle >= 2) return false;                                            // acetales, gem-dioles
        const nSingle = m.neighbors(a.id).filter(n => (n.atom.el === 'N' || n.atom.el === 'O') && n.bond.order === 1).length;
        if (nSingle >= 2 && !m.neighbors(a.id).some(n => n.atom.el === 'O' && n.bond.order === 2)) return false;
        // enoles / enaminas
        const hasCC2 = m.neighbors(a.id).some(n => n.atom.el === 'C' && n.bond.order === 2);
        if (hasCC2 && m.neighbors(a.id).some(n => (n.atom.el === 'O' || n.atom.el === 'N') && n.bond.order === 1 && m.degree(n.atom.id) === 1)) return false;
        // halógeno o heteroátomo sobre carbono con doble enlace a O (haluros de acilo): fuera del temario
        if (m.neighbors(a.id).some(n => n.atom.el === 'O' && n.bond.order === 2) && m.neighbors(a.id).some(n => SQ.Molecule.isHalogen(n.atom.el))) return false;
      }
      if (a.el === 'N' && bs.some(b => b.order >= 2) && m.degree(a.id) > 1) return false; // iminas
      if (a.el === 'O' && bs.some(b => b.order === 2) && m.neighbors(a.id).some(n => n.atom.el !== 'C')) return false;
    }
    // iminas terminales C=N-H fuera de alcance
    if (m.bonds.some(b => b.order === 2 && (m.atom(b.a).el === 'N' || m.atom(b.b).el === 'N'))) return false;
    return true;
  }

  function skeletonKey(mol) {
    const m = mol.heavy().clone();
    m.atoms.filter(a => a.el !== 'C').forEach(a => m.removeAtom(a.id));
    m.bonds.forEach(b => { b.order = 1; });
    return m.canonicalKey();
  }
  function principalFamily(mol) {
    const nm = SQ.Namer.name(mol);
    if (!nm.ok) return null;
    const fams = nm.families.map(f => f.type).filter(t => !['alkane'].includes(t)).sort();
    return fams.join('+') || 'alkane';
  }

  /** Clasifica el tipo de isomería entre dos moléculas. */
  function classify(m1, m2) {
    const f1 = m1.formula(), f2 = m2.formula();
    if (f1 !== f2) return { type: 'ninguna', label: 'No son isómeros', detail: `Sus fórmulas moleculares son distintas (${f1} y ${f2}).` };
    if (m1.sameAs(m2)) return { type: 'mismo', label: 'Es el mismo compuesto', detail: 'Tienen la misma estructura (solo están dibujados distinto).' };
    const p1 = principalFamily(m1), p2 = principalFamily(m2);
    if (p1 !== p2) return { type: 'funcion', label: 'Isomería de función', detail: 'Misma fórmula molecular pero diferente grupo funcional (p. ej. alcohol ↔ éter, aldehído ↔ cetona, ácido ↔ éster, alqueno ↔ cicloalcano).' };
    if (skeletonKey(m1) !== skeletonKey(m2)) return { type: 'cadena', label: 'Isomería de cadena (esqueleto)', detail: 'Mismo grupo funcional pero distinto esqueleto carbonado (cadena lineal vs. ramificada).' };
    return { type: 'posicion', label: 'Isomería de posición', detail: 'Mismo esqueleto y mismo grupo funcional, pero en distinta posición (cambia el localizador del grupo, del doble/triple enlace o del radical).' };
  }

  SQ.Isomers = { generate, classify, ALKANE_COUNT, skeletonKey };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ;
})(typeof window !== 'undefined' ? window : globalThis);
