/* Modelo de molécula como grafo: átomos, enlaces, valencias, hidrógenos implícitos, anillos y clave canónica. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});

  const METALS = new Set(['Li', 'Na', 'K', 'Rb', 'Cs', 'Ag', 'Mg', 'Ca', 'Ba', 'Sr', 'Zn', 'Cd', 'Al', 'Fe', 'Cu', 'Pb', 'Sn', 'Hg', 'Ni', 'Co', 'Mn', 'Cr', 'Au', 'Pt', 'Pd']);
  const HALOGENS = new Set(['F', 'Cl', 'Br', 'I']);

  // FNV-1a de 32 bits (dos semillas → 64 bits en texto) para colores canónicos.
  function hashStr(s) {
    let h1 = 0x811c9dc5, h2 = 0x01000193 ^ 0x5bd1e995;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 ^= c; h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= c; h2 = Math.imul(h2, 0x5bd1e995) >>> 0; h2 ^= h2 >>> 15;
    }
    return h1.toString(36) + h2.toString(36);
  }

  class Molecule {
    constructor() {
      this.atoms = [];
      this.bonds = [];
      this._next = 1;
      this._idx = new Map();
    }

    // ---------- construcción ----------
    addAtom(el, x = 0, y = 0, props = {}) {
      const a = Object.assign({ id: this._next++, el, x, y, charge: 0, radical: 0 }, props);
      if (props.id != null) { a.id = props.id; this._next = Math.max(this._next, props.id + 1); }
      this.atoms.push(a);
      this._idx.set(a.id, a);
      return a;
    }
    addBond(a, b, order = 1, props = {}) {
      const ida = typeof a === 'object' ? a.id : a;
      const idb = typeof b === 'object' ? b.id : b;
      if (ida === idb) return null;
      const ex = this.bondBetween(ida, idb);
      if (ex) { ex.order = order; return ex; }
      const bond = Object.assign({ id: this._next++, a: ida, b: idb, order }, props);
      if (props.id != null) { bond.id = props.id; this._next = Math.max(this._next, props.id + 1); }
      this.bonds.push(bond);
      return bond;
    }
    removeAtom(id) {
      this.atoms = this.atoms.filter(a => a.id !== id);
      this.bonds = this.bonds.filter(b => b.a !== id && b.b !== id);
      this._idx.delete(id);
    }
    removeBond(id) { this.bonds = this.bonds.filter(b => b.id !== id); }
    atom(id) { return this._idx.get(id); }
    bond(id) { return this.bonds.find(b => b.id === id); }
    bondBetween(a, b) { return this.bonds.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)); }
    other(bond, id) { return bond.a === id ? bond.b : bond.a; }
    bondsOf(id) { return this.bonds.filter(b => b.a === id || b.b === id); }
    neighbors(id) { return this.bondsOf(id).map(b => ({ atom: this.atom(this.other(b, id)), bond: b })); }
    neighborIds(id) { return this.bondsOf(id).map(b => this.other(b, id)); }
    degree(id) { return this.bondsOf(id).length; }
    bondOrderSum(id) { return this.bondsOf(id).reduce((s, b) => s + b.order, 0); }

    clone() {
      const m = new Molecule();
      this.atoms.forEach(a => { const c = Object.assign({}, a); m.atoms.push(c); m._idx.set(c.id, c); });
      this.bonds.forEach(b => m.bonds.push(Object.assign({}, b)));
      m._next = this._next;
      return m;
    }
    toJSON() {
      return { atoms: this.atoms.map(a => ({ id: a.id, el: a.el, x: Math.round(a.x * 10) / 10, y: Math.round(a.y * 10) / 10, charge: a.charge || 0, radical: a.radical || 0 })), bonds: this.bonds.map(b => ({ id: b.id, a: b.a, b: b.b, order: b.order })) };
    }
    static fromJSON(o) {
      const m = new Molecule();
      (o.atoms || []).forEach(a => m.addAtom(a.el, a.x, a.y, { id: a.id, charge: a.charge || 0, radical: a.radical || 0 }));
      (o.bonds || []).forEach(b => m.addBond(b.a, b.b, b.order, { id: b.id }));
      return m;
    }

    /** Une otra molécula (copias con ids nuevos). Devuelve el mapa idViejo→idNuevo. */
    merge(other, dx = 0, dy = 0) {
      const map = new Map();
      other.atoms.forEach(a => { const n = this.addAtom(a.el, a.x + dx, a.y + dy, { charge: a.charge, radical: a.radical }); map.set(a.id, n.id); });
      other.bonds.forEach(b => this.addBond(map.get(b.a), map.get(b.b), b.order));
      return map;
    }

    // ---------- valencia ----------
    static isMetal(el) { return METALS.has(el); }
    static isHalogen(el) { return HALOGENS.has(el); }

    allowedValence(atom) {
      const el = atom.el;
      const sum = this.bondOrderSum(atom.id);
      const q = atom.charge || 0;
      const rad = atom.radical || 0;
      let v;
      switch (el) {
        case 'C': case 'Si': v = 4 - Math.abs(q); break;
        case 'N': case 'P': {
          if (q > 0) v = 4; else if (q < 0) v = 2;
          else v = sum > 3 ? 5 : 3;
          break;
        }
        case 'O': case 'Se': v = q > 0 ? 3 : q < 0 ? 1 : 2; break;
        case 'S': v = q < 0 ? 1 : sum <= 2 ? 2 : sum <= 4 ? 4 : 6; break;
        case 'B': v = q < 0 ? 4 : 3; break;
        case 'H': v = q !== 0 ? 0 : 1; break;
        case '*': v = 1; break;
        default:
          if (HALOGENS.has(el)) v = q !== 0 ? 0 : 1;
          else if (METALS.has(el)) {
            const opts = (SQ.Elements && SQ.Elements.VALENCE[el]) || [1];
            v = opts.find(x => x >= sum) || opts[opts.length - 1];
            if (q > 0) v = Math.max(0, v - q);
          } else v = 4;
      }
      return Math.max(0, v - rad);
    }
    implicitH(id) {
      const a = typeof id === 'object' ? id : this.atom(id);
      if (!a || a.el === 'H' || a.el === '*' || METALS.has(a.el) || a.noH) return 0;
      return Math.max(0, this.allowedValence(a) - this.bondOrderSum(a.id));
    }
    totalH(id) {
      const explicit = this.neighbors(id).filter(n => n.atom.el === 'H').length;
      return this.implicitH(id) + explicit;
    }
    /** Lista de problemas de valencia. */
    validate() {
      const issues = [];
      for (const a of this.atoms) {
        const sum = this.bondOrderSum(a.id);
        const max = this.allowedValence(a);
        if (sum > max) issues.push({ atomId: a.id, msg: `${a.el} tiene ${sum} enlaces y su valencia máxima es ${max}` });
      }
      return issues;
    }

    // ---------- fórmula ----------
    formulaCounts() {
      const c = {};
      for (const a of this.atoms) {
        if (a.el === '*') continue;
        c[a.el] = (c[a.el] || 0) + 1;
        const h = this.implicitH(a);
        if (h) c.H = (c.H || 0) + h;
      }
      return c;
    }
    formula(opts) { return SQ.Formula.toString(this.formulaCounts(), opts); }
    molarMass() { return SQ.Formula.molarMass(this.formulaCounts()).value; }
    totalCharge() { return this.atoms.reduce((s, a) => s + (a.charge || 0), 0); }

    /** Grado de insaturación (anillos + enlaces pi). */
    unsaturation() {
      const c = this.formulaCounts();
      const C = (c.C || 0) + (c.Si || 0);
      const N = (c.N || 0) + (c.P || 0);
      const X = (c.H || 0) + ['F', 'Cl', 'Br', 'I'].reduce((s, k) => s + (c[k] || 0), 0);
      return (2 * C + 2 + N - X) / 2;
    }

    /** Copia con los H explícitos (unidos a un átomo pesado) convertidos en implícitos. */
    heavy() {
      const m = this.clone();
      const toRemove = [];
      for (const a of m.atoms) {
        if (a.el !== 'H' || a.charge) continue;
        const nb = m.neighbors(a.id);
        if (nb.length === 1 && nb[0].atom.el !== 'H' && nb[0].bond.order === 1) toRemove.push(a.id);
      }
      toRemove.forEach(id => m.removeAtom(id));
      return m;
    }

    /** Agrega H explícitos (para la fórmula desarrollada). */
    withExplicitH() {
      const m = this.clone();
      for (const a of [...m.atoms]) {
        const h = m.implicitH(a);
        for (let i = 0; i < h; i++) { const H = m.addAtom('H', a.x, a.y); H.autoH = true; m.addBond(a.id, H.id, 1); }
        if (h) a.noH = true;
      }
      return m;
    }

    // ---------- topología ----------
    components() {
      const seen = new Set(); const comps = [];
      for (const a of this.atoms) {
        if (seen.has(a.id)) continue;
        const stack = [a.id]; const comp = [];
        seen.add(a.id);
        while (stack.length) {
          const id = stack.pop(); comp.push(id);
          for (const n of this.neighborIds(id)) if (!seen.has(n)) { seen.add(n); stack.push(n); }
        }
        comps.push(comp);
      }
      return comps;
    }
    subMolecule(ids) {
      const set = new Set(ids); const m = new Molecule();
      this.atoms.filter(a => set.has(a.id)).forEach(a => { const c = Object.assign({}, a); m.atoms.push(c); m._idx.set(c.id, c); });
      this.bonds.filter(b => set.has(b.a) && set.has(b.b)).forEach(b => m.bonds.push(Object.assign({}, b)));
      m._next = this._next;
      return m;
    }
    splitComponents() { return this.components().map(c => this.subMolecule(c)); }

    _shortestPath(from, to, banned) {
      const prev = new Map([[from, null]]); const q = [from];
      while (q.length) {
        const u = q.shift();
        if (u === to) break;
        for (const b of this.bondsOf(u)) {
          if (b === banned) continue;
          const v = this.other(b, u);
          if (!prev.has(v)) { prev.set(v, u); q.push(v); }
        }
      }
      if (!prev.has(to)) return null;
      const path = []; let c = to;
      while (c != null) { path.push(c); c = prev.get(c); }
      return path.reverse();
    }

    /** Conjunto pequeño de anillos (aproximación SSSR suficiente para moléculas escolares). */
    rings() {
      if (this._ringsCache && this._ringsCacheKey === this._topoKey()) return this._ringsCache;
      const nComp = this.components().length;
      const cyclomatic = this.bonds.length - this.atoms.length + nComp;
      const found = []; const keys = new Set();
      if (cyclomatic > 0) {
        for (const b of this.bonds) {
          const p = this._shortestPath(b.a, b.b, b);
          if (!p) continue;
          const key = [...p].sort((x, y) => x - y).join(',');
          if (!keys.has(key)) { keys.add(key); found.push(p); }
        }
        found.sort((a, b) => a.length - b.length);
      }
      const res = found.slice(0, Math.max(cyclomatic, 0));
      this._ringsCache = res; this._ringsCacheKey = this._topoKey();
      return res;
    }
    _topoKey() { return this.atoms.length + ':' + this.bonds.map(b => b.a + '-' + b.b).join(','); }
    inRing(id) { return this.rings().some(r => r.includes(id)); }
    ringBond(bond) { return this.rings().some(r => { const i = r.indexOf(bond.a), j = r.indexOf(bond.b); return i >= 0 && j >= 0 && (Math.abs(i - j) === 1 || Math.abs(i - j) === r.length - 1); }); }

    /** ¿El anillo es un benceno (6 C con 3 dobles alternados)? */
    isBenzene(ring) {
      if (ring.length !== 6) return false;
      if (!ring.every(id => this.atom(id).el === 'C')) return false;
      let doubles = 0;
      for (let i = 0; i < 6; i++) {
        const b = this.bondBetween(ring[i], ring[(i + 1) % 6]);
        if (!b) return false;
        if (b.order === 2) doubles++;
        else if (b.order !== 1 && b.order !== 1.5) return false;
      }
      if (doubles === 3) {
        // alternancia
        for (let i = 0; i < 6; i++) {
          const b1 = this.bondBetween(ring[i], ring[(i + 1) % 6]);
          const b2 = this.bondBetween(ring[(i + 1) % 6], ring[(i + 2) % 6]);
          if (b1.order === b2.order) return false;
        }
        return true;
      }
      return false;
    }
    benzeneRings() { return this.rings().filter(r => this.isBenzene(r)); }
    isAromaticAtom(id) { return this.benzeneRings().some(r => r.includes(id)); }

    // ---------- propiedades por átomo ----------
    hybridization(id) {
      const a = this.atom(id);
      if (!a || a.el === 'H' || METALS.has(a.el) || HALOGENS.has(a.el)) return null;
      const bs = this.bondsOf(id);
      const triples = bs.filter(b => b.order === 3).length;
      const doubles = bs.filter(b => b.order === 2).length;
      if (triples || doubles >= 2) return 'sp';
      if (doubles === 1 || this.isAromaticAtom(id)) return 'sp2';
      if (a.el === 'C' && a.charge > 0) return 'sp2';
      return 'sp3';
    }
    geometry(id) {
      const h = this.hybridization(id);
      return h === 'sp' ? 'lineal' : h === 'sp2' ? 'trigonal plana' : h === 'sp3' ? 'tetraédrica' : '';
    }
    /** Clasificación de carbono: 1 primario, 2 secundario, 3 terciario, 4 cuaternario. */
    carbonClass(id) {
      const a = this.atom(id);
      if (!a || a.el !== 'C') return null;
      return this.neighbors(id).filter(n => n.atom.el === 'C').length;
    }

    // ---------- clave canónica (refinamiento de Weisfeiler-Lehman) ----------
    canonicalKey() {
      const m = this.heavy();
      if (!m.atoms.length) return 'vacio';
      const aro = new Set(); m.benzeneRings().forEach(r => { for (let i = 0; i < 6; i++) { const b = m.bondBetween(r[i], r[(i + 1) % 6]); if (b) aro.add(b.id); } });
      const ord = b => (aro.has(b.id) ? 1.5 : b.order);
      let color = new Map();
      for (const a of m.atoms) color.set(a.id, hashStr(`${a.el}|${a.charge || 0}|${a.radical || 0}|${m.implicitH(a)}|${m.degree(a.id)}`));
      let classes = new Set(color.values()).size;
      for (let it = 0; it < m.atoms.length + 1; it++) {
        const next = new Map();
        for (const a of m.atoms) {
          const nb = m.neighbors(a.id).map(n => ord(n.bond) + ':' + color.get(n.atom.id)).sort().join(',');
          next.set(a.id, hashStr(color.get(a.id) + '[' + nb + ']'));
        }
        const nc = new Set(next.values()).size;
        color = next;
        if (nc === classes && it > 1) break;
        classes = nc;
      }
      const atomsPart = [...color.values()].sort().join('.');
      const bondPart = m.bonds.map(b => { const x = color.get(b.a), y = color.get(b.b); return (x < y ? x + y : y + x) + ord(b); }).sort().join('.');
      return hashStr(atomsPart) + hashStr(bondPart) + ':' + m.atoms.length;
    }
    sameAs(other) { return this.canonicalKey() === other.canonicalKey(); }

    // ---------- geometría ----------
    bounds() {
      if (!this.atoms.length) return { minX: 0, minY: 0, maxX: 0, maxY: 0, w: 0, h: 0, cx: 0, cy: 0 };
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const a of this.atoms) { minX = Math.min(minX, a.x); minY = Math.min(minY, a.y); maxX = Math.max(maxX, a.x); maxY = Math.max(maxY, a.y); }
      return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
    }
    translate(dx, dy) { this.atoms.forEach(a => { a.x += dx; a.y += dy; }); return this; }
    hasCoords() { return this.atoms.length < 2 || this.atoms.some(a => a.x !== this.atoms[0].x || a.y !== this.atoms[0].y); }
  }

  SQ.Molecule = Molecule;
  SQ.hashStr = hashStr;
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ;
})(typeof window !== 'undefined' ? window : globalThis);
