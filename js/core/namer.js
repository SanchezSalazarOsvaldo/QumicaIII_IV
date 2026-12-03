/* Motor de nomenclatura: estructura → nombre.
 * Implementa las reglas del curso (La Liga Química / IPN) y genera variantes IUPAC y nombres comunes.
 * Estilos:
 *   'curso' : radicales alquilo en orden alfabético (sin contar iso/sec/ter/neo) y al final el radical
 *             de la función (halo, alcoxi, amino); localizador antes del nombre base ("2-penteno", "2-butanol").
 *   'iupac' : todos los prefijos en orden alfabético y localizadores pegados al sufijo ("pent-2-eno", "butan-2-ol").
 */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const Molecule = () => SQ.Molecule;

  // ------------------------------------------------------------------ raíces numéricas
  const SMALL = ['', 'met', 'et', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'];
  const UNIT = ['', 'hen', 'do', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona'];
  const TENS = ['', 'deca', 'icosa', 'triaconta', 'tetraconta', 'pentaconta', 'hexaconta', 'heptaconta', 'octaconta', 'nonaconta'];
  const HUND = ['', 'hecta', 'dihecta', 'trihecta', 'tetrahecta', 'pentahecta', 'hexahecta', 'heptahecta', 'octahecta', 'nonahecta'];

  function stem(n, opts = {}) {
    if (n <= 10) return SMALL[n];
    if (n === 11) return 'undec';
    const u = n % 10, t = Math.floor(n / 10) % 10, h = Math.floor(n / 100);
    let tens = TENS[t];
    if (t === 2 && opts.eicosa !== false) tens = 'eicosa';
    let unit = UNIT[u];
    if (t === 2 && u === 1) unit = 'hen';
    let s = unit;
    if (tens) {
      if (t === 2 && s && /[aeiou]$/.test(s) && tens === 'icosa') tens = 'cosa';
      if (t === 2 && s && tens === 'eicosa' && u !== 1) tens = 'cosa';
      s += tens;
    }
    s += HUND[h];
    return s.replace(/a$/, '');
  }
  const MULT = ['', '', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca', 'undeca', 'dodeca'];
  const MULTX = ['', '', 'bis', 'tris', 'tetrakis', 'pentakis', 'hexakis', 'heptakis', 'octakis'];

  const HALO = { F: 'fluoro', Cl: 'cloro', Br: 'bromo', I: 'yodo' };
  const HALIDE = { F: 'fluoruro', Cl: 'cloruro', Br: 'bromuro', I: 'yoduro' };

  // Radicales con nombre especial (árbol enraizado canónico → nombre)
  const KNOWN_RADICALS = {
    'C': 'metil',
    'C(C)': 'etil',
    'C(C(C))': 'propil',
    'C(C,C)': 'isopropil',
    'C(C(C(C)))': 'butil',
    'C(C,C(C))': 'secbutil',
    'C(C(C,C))': 'isobutil',
    'C(C,C,C)': 'terbutil',
    'C(C(C(C,C)))': 'isopentil',
    'C(C(C,C,C))': 'neopentil',
    'C(C,C,C(C))': 'terpentil',
    'C(C,C(C(C)))': 'secpentil',
    'C(=C)': 'vinil',
    'C(C(=C))': 'alil',
    'C(#C)': 'etinil',
    'C(=C,C)': 'isopropenil'
  };
  const RADICAL_IUPAC = { secbutil: 'sec-butil', terbutil: 'terc-butil', terpentil: 'terc-pentil', secpentil: '(1-metilbutil)', vinil: 'etenil', alil: '(prop-2-en-1-il)', isopropenil: '(prop-1-en-2-il)' };
  // adjetivo para alcoholes comunes: alcohol metílico...
  const ALCOHOL_ADJ = { metil: 'metílico', etil: 'etílico', propil: 'propílico', isopropil: 'isopropílico', butil: 'butílico', secbutil: 'secbutílico', isobutil: 'isobutílico', terbutil: 'terbutílico', pentil: 'amílico', isopentil: 'isoamílico', neopentil: 'neoamílico', terpentil: 'teramílico', secpentil: 'secamílico', hexil: 'hexílico', vinil: 'vinílico', alil: 'alílico', bencil: 'bencílico' };
  const COMMON_ACID = { 1: 'fórmico', 2: 'acético', 3: 'propiónico', 4: 'butírico', 5: 'valérico', 6: 'caproico', 8: 'caprílico', 10: 'cáprico', 12: 'láurico', 14: 'mirístico', 16: 'palmítico', 18: 'esteárico' };
  const COMMON_ACID_ANION = { 1: 'formiato', 2: 'acetato', 3: 'propionato', 4: 'butirato', 5: 'valerato', 16: 'palmitato', 18: 'estearato' };
  const COMMON_ALDEHYDE = { 1: ['formaldehído', 'formol', 'aldehído fórmico'], 2: ['acetaldehído', 'aldehído acético'], 3: ['propionaldehído'], 4: ['butiraldehído'], 5: ['valeraldehído'] };

  // ------------------------------------------------------------------ utilidades
  const SCHOOL_PREFIX_RANK = ['', 'iso', 'neo', 'sec', 'ter'];
  function schoolAlpha(name) {
    // nombre base sin iso/sec/ter/neo (regla 5 del curso) + rango del prefijo
    const clean = name.replace(/[()]/g, '').replace(/^[\d,]+-/, '');
    const m = /^(iso|neo|sec|ter|terc|tert)-?(.+)$/.exec(clean);
    if (m && !/^(isopropenil)$/.test(clean)) {
      const pref = m[1].startsWith('ter') ? 'ter' : m[1];
      return m[2] + '\u0001' + SCHOOL_PREFIX_RANK.indexOf(pref);
    }
    return stripLeadingDigits(clean) + '\u0001' + 0;
  }
  function iupacAlpha(name) {
    let clean = name.replace(/[()]/g, '');
    clean = clean.replace(/^(sec|ter|terc|tert)-?/, '');
    return stripLeadingDigits(clean);
  }
  function stripLeadingDigits(s) { return s.replace(/[\d,\-]/g, ''); }
  function cmpArr(a, b) {
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++) {
      if (a[i] < b[i]) return -1;
      if (a[i] > b[i]) return 1;
    }
    return a.length - b.length;
  }
  function locStr(arr) { return arr.join(','); }
  function startsWithDigit(s) { return /^[\dNnOoMmPp]?[\d]/.test(s) || /^[Nn]-/.test(s) || /^[omp]-/.test(s); }

  // ------------------------------------------------------------------ percepción de grupos funcionales
  const PRIORITY = { acid: 1, sulfonic: 1.2, salt: 1.5, ester: 2, amide: 3, nitrile: 3.5, aldehyde: 4, ketone: 5, alcohol: 6, amine: 7 };
  const TERMINAL = new Set(['acid', 'salt', 'ester', 'amide', 'aldehyde', 'nitrile']);
  const FUNC_LABEL = {
    acid: 'Ácido carboxílico', salt: 'Sal orgánica', ester: 'Éster', amide: 'Amida', aldehyde: 'Aldehído', ketone: 'Cetona',
    alcohol: 'Alcohol', phenol: 'Fenol', nitrile: 'Nitrilo', amine: 'Amina', ether: 'Éter', halide: 'Halogenuro de alquilo', arylhalide: 'Halogenuro de arilo', nitro: 'Nitrocompuesto',
    alkene: 'Alqueno', alkyne: 'Alquino', alkane: 'Alcano', aromatic: 'Aromático (benceno)', cycloalkane: 'Cicloalcano', sulfonic: 'Ácido sulfónico'
  };

  function perceive(m) {
    const groups = [];
    const isC = id => m.atom(id) && m.atom(id).el === 'C';
    const benz = new Set(); m.benzeneRings().forEach(r => r.forEach(i => benz.add(i)));
    const usedEtherO = new Set();
    for (const a of m.atoms) {
      if (a.el !== 'C') continue;
      const nb = m.neighbors(a.id);
      const oD = nb.find(n => n.atom.el === 'O' && n.bond.order === 2);
      const oS = nb.filter(n => n.atom.el === 'O' && n.bond.order === 1);
      const nS = nb.filter(n => n.atom.el === 'N' && n.bond.order === 1 && !isNitro(m, n.atom.id));
      const cN = nb.filter(n => n.atom.el === 'C').length;
      if (oD) {
        const hydroxyl = oS.find(n => m.degree(n.atom.id) === 1 && m.implicitH(n.atom) === 1);
        const metalO = oS.find(n => (n.atom.charge === -1 && m.degree(n.atom.id) === 1) || m.neighbors(n.atom.id).some(x => Molecule().isMetal(x.atom.el)));
        const esterO = oS.find(n => m.neighbors(n.atom.id).some(x => x.atom.id !== a.id && x.atom.el === 'C'));
        if (hydroxyl) groups.push({ type: 'acid', c: a.id, atoms: [oD.atom.id, hydroxyl.atom.id] });
        else if (metalO) {
          const metalNb = m.neighbors(metalO.atom.id).find(x => Molecule().isMetal(x.atom.el));
          groups.push({ type: 'salt', c: a.id, atoms: [oD.atom.id, metalO.atom.id], o: metalO.atom.id, metal: metalNb ? metalNb.atom.id : null });
        } else if (esterO) {
          const alk = m.neighbors(esterO.atom.id).find(x => x.atom.id !== a.id && x.atom.el === 'C');
          groups.push({ type: 'ester', c: a.id, atoms: [oD.atom.id, esterO.atom.id], o: esterO.atom.id, alk: alk.atom.id });
          usedEtherO.add(esterO.atom.id);
        } else if (nS.length) {
          groups.push({ type: 'amide', c: a.id, atoms: [oD.atom.id, nS[0].atom.id], n: nS[0].atom.id });
        } else if (cN <= 1 && m.implicitH(a) >= 1) {
          groups.push({ type: 'aldehyde', c: a.id, atoms: [oD.atom.id] });
        } else if (cN === 2) {
          groups.push({ type: 'ketone', c: a.id, atoms: [oD.atom.id] });
        }
      } else {
        for (const o of oS) {
          if (m.degree(o.atom.id) === 1 && m.implicitH(o.atom) === 1) groups.push({ type: 'alcohol', c: a.id, atoms: [o.atom.id], phenol: benz.has(a.id) });
        }
        for (const n of nS) {
          const nnb = m.neighbors(n.atom.id);
          if (nnb.some(x => x.atom.el === 'C' && x.atom.id !== a.id && isCarbonyl(m, x.atom.id))) continue; // es amida
          groups.push({ type: 'amine', c: a.id, atoms: [n.atom.id], n: n.atom.id });
        }
      }
      // nitrilo
      const nT = nb.find(n => n.atom.el === 'N' && n.bond.order === 3);
      if (nT) groups.push({ type: 'nitrile', c: a.id, atoms: [nT.atom.id] });
      // sulfónico
      for (const s of nb.filter(n => n.atom.el === 'S')) {
        const snb = m.neighbors(s.atom.id);
        const dO = snb.filter(x => x.atom.el === 'O' && x.bond.order === 2).length;
        const oh = snb.filter(x => x.atom.el === 'O' && x.bond.order === 1 && m.degree(x.atom.id) === 1);
        if (dO === 2 && oh.length === 1) groups.push({ type: 'sulfonic', c: a.id, atoms: [s.atom.id, ...snb.filter(x => x.atom.el === 'O').map(x => x.atom.id)] });
      }
    }
    // éteres
    for (const o of m.atoms) {
      if (o.el !== 'O' || usedEtherO.has(o.id)) continue;
      const cs = m.neighbors(o.id).filter(n => n.atom.el === 'C' && n.bond.order === 1);
      if (cs.length === 2 && !cs.some(c => isCarbonyl(m, c.atom.id))) groups.push({ type: 'ether', o: o.id, cs: cs.map(c => c.atom.id), atoms: [o.id] });
    }
    // halógenos / nitro
    for (const a of m.atoms) {
      if (HALO[a.el]) {
        const c = m.neighbors(a.id).find(n => n.atom.el === 'C');
        if (c) groups.push({ type: benz.has(c.atom.id) ? 'arylhalide' : 'halide', c: c.atom.id, atoms: [a.id] });
      }
      if (a.el === 'N' && isNitro(m, a.id)) {
        const c = m.neighbors(a.id).find(n => n.atom.el === 'C');
        if (c) groups.push({ type: 'nitro', c: c.atom.id, atoms: [a.id] });
      }
    }
    return groups;
  }
  function isNitro(m, nId) {
    const os = m.neighbors(nId).filter(n => n.atom.el === 'O');
    return os.length === 2 && os.every(o => m.degree(o.atom.id) === 1);
  }
  function isCarbonyl(m, cId) { return m.neighbors(cId).some(n => n.atom.el === 'O' && n.bond.order === 2); }

  /** Clasificación general de la molécula (familias presentes). */
  function families(m0) {
    const m = m0.heavy();
    const g = perceive(m);
    const set = new Set(g.map(x => x.type === 'alcohol' && x.phenol ? 'phenol' : x.type));
    if (m.benzeneRings().length) set.add('aromatic');
    const cc = m.bonds.filter(b => m.atom(b.a).el === 'C' && m.atom(b.b).el === 'C' && !m.isAromaticAtom(b.a));
    if (cc.some(b => b.order === 2 && !(m.isAromaticAtom(b.a) && m.isAromaticAtom(b.b)))) set.add('alkene');
    if (cc.some(b => b.order === 3)) set.add('alkyne');
    if (m.rings().some(r => !m.isBenzene(r))) set.add('cycloalkane');
    if (!set.size && m.atoms.every(a => a.el === 'C')) set.add('alkane');
    return [...set].map(t => ({ type: t, label: FUNC_LABEL[t] || t }));
  }

  // ------------------------------------------------------------------ árbol enraizado de radicales
  function branchAtoms(m, start, from) {
    const seen = new Set([start]); const stack = [start];
    while (stack.length) {
      const id = stack.pop();
      for (const n of m.neighborIds(id)) if (n !== from && !seen.has(n)) { seen.add(n); stack.push(n); }
    }
    return seen;
  }
  function rootedString(m, id, from) {
    const kids = m.neighbors(id).filter(n => n.atom.id !== from).map(n => (n.bond.order === 2 ? '=' : n.bond.order === 3 ? '#' : '') + rootedString(m, n.atom.id, id));
    kids.sort();
    return 'C' + (kids.length ? '(' + kids.join(',') + ')' : '');
  }

  // ------------------------------------------------------------------ nombres de sustituyentes
  /**
   * Nombra el sustituyente que empieza en `att` y se une al padre por `from`.
   * Devuelve {name, iupac, complex, functional, kind}
   */
  function substituentName(m, att, from, ctx) {
    if (ctx) {
      const cache = ctx.cache || (ctx.cache = new Map());
      const k = 's' + att + '|' + from;
      if (cache.has(k)) return cache.get(k);
      const r = substituentNameRaw(m, att, from, ctx);
      cache.set(k, r);
      return r;
    }
    return substituentNameRaw(m, att, from, ctx);
  }
  function substituentNameRaw(m, att, from, ctx) {
    const a = m.atom(att);
    const bond = m.bondBetween(att, from);
    if (HALO[a.el]) return { name: HALO[a.el], iupac: HALO[a.el], functional: true, kind: 'halo' };
    if (a.el === 'O') {
      if (bond.order === 2) return { name: 'oxo', iupac: 'oxo', functional: true, kind: 'oxo' };
      const others = m.neighbors(att).filter(n => n.atom.id !== from);
      if (!others.length) return { name: 'hidroxi', iupac: 'hidroxi', functional: true, kind: 'hidroxi' };
      const r = others[0].atom;
      if (r.el === 'C' && isCarbonyl(m, r.id)) {
        const acyl = branchAtoms(m, r.id, att);
        const cs = [...acyl].filter(x => m.atom(x).el === 'C');
        const lin = cs.every(x => m.neighbors(x).filter(n => n.atom.el === 'C').length <= 2) && cs.length === acyl.size - 1;
        if (lin) { const nm = stem(cs.length) + 'anoiloxi'; return { name: nm, iupac: nm, functional: true, kind: 'aciloxi' }; }
      }
      if (r.el === 'C') {
        const rad = radicalName(m, r.id, att, ctx);
        const ox = n => n.complex ? '(' + n.inner.replace(/il$/, 'oxi') + ')' : n.name.replace(/il$/, 'oxi');
        return { name: ox(rad), iupac: ox({ complex: rad.complex, inner: rad.iupacInner || rad.inner, name: rad.iupac }), complex: rad.complex, functional: true, kind: 'alcoxi' };
      }
      return { name: 'oxi', iupac: 'oxi', functional: true, kind: 'otro' };
    }
    if (a.el === 'N') {
      if (m.bondBetween(att, from).order === 3) return { name: 'nitrilo', iupac: 'nitrilo', functional: true, kind: 'otro' };
      if (isNitro(m, att)) return { name: 'nitro', iupac: 'nitro', functional: true, kind: 'nitro' };
      const others = m.neighbors(att).filter(n => n.atom.id !== from && n.atom.el === 'C');
      if (!others.length) return { name: 'amino', iupac: 'amino', functional: true, kind: 'amino' };
      const rads = others.map(o => radicalName(m, o.atom.id, att, ctx));
      const inner = groupedRadicals(rads, 'name');
      const innerI = groupedRadicals(rads, 'iupac');
      return { name: '(' + inner + 'amino)', iupac: '(' + innerI + 'amino)', complex: true, functional: true, kind: 'amino' };
    }
    if (a.el === 'S') {
      const os = m.neighbors(att).filter(n => n.atom.el === 'O');
      if (os.length === 3) return { name: 'sulfo', iupac: 'sulfo', functional: true, kind: 'sulfo' };
      return { name: 'mercapto', iupac: 'sulfanil', functional: true, kind: 'mercapto' };
    }
    if (a.el === 'C' && bond.order === 2) {
      const sz = branchAtoms(m, att, from).size;
      const nm = sz === 1 ? 'metilen' : stem(sz) + 'iliden';
      return { name: nm, iupac: sz === 1 ? 'metiliden' : nm, functional: false, kind: 'alquilideno' };
    }
    if (a.el === 'C') {
      // grupos carbonilo como sustituyentes
      const nb = m.neighbors(att).filter(n => n.atom.id !== from);
      const oD = nb.find(n => n.atom.el === 'O' && n.bond.order === 2);
      if (oD) {
        const oS = nb.filter(n => n.atom.el === 'O' && n.bond.order === 1);
        const nN = nb.find(n => n.atom.el === 'N');
        const cs = nb.filter(n => n.atom.el === 'C');
        if (oS.length && m.degree(oS[0].atom.id) === 1) return { name: 'carboxi', iupac: 'carboxi', functional: true, kind: 'carboxi' };
        if (oS.length) {
          const r = m.neighbors(oS[0].atom.id).find(x => x.atom.id !== att);
          if (r && r.atom.el === 'C') { const rad = radicalName(m, r.atom.id, oS[0].atom.id, ctx); return { name: '(' + rad.inner.replace(/il$/, 'oxi') + 'carbonil)', iupac: '(' + rad.inner.replace(/il$/, 'oxi') + 'carbonil)', complex: true, functional: true, kind: 'ester' }; }
        }
        if (nN) return { name: 'carbamoil', iupac: 'carbamoil', functional: true, kind: 'amida' };
      }
      if (nb.some(n => n.atom.el === 'N' && n.bond.order === 3)) return { name: 'ciano', iupac: 'ciano', functional: true, kind: 'ciano' };
      {
        const nb2 = nb; const oD2 = nb2.find(n => n.atom.el === 'O' && n.bond.order === 2);
        if (oD2 && !nb2.some(n => n.atom.el === 'C') && !nb2.some(n => n.atom.el === 'O' && n.bond.order === 1) && !nb2.some(n => n.atom.el === 'N')) return { name: 'formil', iupac: 'formil', functional: true, kind: 'formil' };
      }
      return radicalName(m, att, from, ctx);
    }
    return { name: a.el.toLowerCase(), iupac: a.el.toLowerCase(), functional: true, kind: 'otro' };
  }

  function groupedRadicals(rads, key) {
    const map = new Map();
    rads.forEach(r => { const k = r[key]; map.set(k, (map.get(k) || 0) + 1); });
    return [...map.entries()].sort((x, y) => (key === 'name' ? schoolAlpha(x[0]) : iupacAlpha(x[0])).localeCompare(key === 'name' ? schoolAlpha(y[0]) : iupacAlpha(y[0])))
      .map(([n, c]) => (c > 1 ? MULT[c] : '') + n).join('');
  }

  /** Nombre de un radical carbonado (alquilo, arilo, cicloalquilo). */
  function radicalName(m, att, from, ctx) {
    if (ctx) {
      const cache = ctx.cache || (ctx.cache = new Map());
      const k = 'r' + att + '|' + from;
      if (cache.has(k)) return cache.get(k);
      const r = radicalNameRaw(m, att, from, ctx);
      cache.set(k, r);
      return r;
    }
    return radicalNameRaw(m, att, from, ctx);
  }
  function radicalNameRaw(m, att, from, ctx) {
    const atoms = branchAtoms(m, att, from);
    const ringsHere = m.rings().filter(r => r.includes(att));
    if (ringsHere.length) {
      const ring = ringsHere[0];
      const arom = m.isBenzene(ring);
      const base = arom ? 'fenil' : 'ciclo' + stem(ring.length) + 'il';
      // sustituyentes del anillo relativos al punto de unión
      const subs = [];
      const order = ringOrderFrom(m, ring, att);
      const best = bestRingNumbering(m, ring, att, from, ctx);
      if (!best.subs.length) return { name: base, iupac: base, inner: base, complex: false, kind: arom ? 'arilo' : 'cicloalquilo' };
      const pre = assemblePrefixes(best.subs, 'iupac');
      const nm = '(' + pre + base + ')';
      return { name: nm, iupac: nm, inner: pre + base, complex: true, kind: arom ? 'arilo' : 'cicloalquilo' };
    }
    const onlyC = [...atoms].every(id => m.atom(id).el === 'C');
    if (onlyC && !m.rings().some(r => r.some(id => atoms.has(id)))) {
      const rs = rootedString(m, att, from);
      if (KNOWN_RADICALS[rs]) {
        const n = KNOWN_RADICALS[rs];
        return { name: n, iupac: RADICAL_IUPAC[n] || n, inner: n, iupacInner: RADICAL_IUPAC[n] || n, complex: false, kind: 'alquilo' };
      }
      // cadena lineal saturada
      const linear = [...atoms].every(id => m.neighbors(id).filter(n => n.atom.id !== from).length <= 2) && isPath(m, att, from, atoms);
      const saturated = [...atoms].every(id => m.bondsOf(id).every(b => b.order === 1));
      if (linear && saturated) { const n = stem(atoms.size) + 'il'; return { name: n, iupac: n, inner: n, complex: false, kind: 'alquilo' }; }
    }
    // radical complejo: cadena más larga desde el punto de unión
    const r = complexRadical(m, att, from, atoms, ctx);
    return r;
  }
  function isPath(m, att, from, atoms) {
    let cur = att, prev = from, count = 1;
    while (true) {
      const nx = m.neighborIds(cur).filter(x => x !== prev && atoms.has(x));
      if (nx.length === 0) return count === atoms.size;
      if (nx.length > 1) return false;
      prev = cur; cur = nx[0]; count++;
    }
  }

  function complexRadical(m, att, from, atoms, ctx) {
    // todas las cadenas de carbono que empiezan en att
    const paths = [];
    const walk = (id, prev, path) => {
      const nx = m.neighbors(id).filter(n => n.atom.id !== prev && atoms.has(n.atom.id) && n.atom.el === 'C' && !m.inRing(n.atom.id));
      if (!nx.length) { paths.push(path.slice()); return; }
      for (const n of nx) { path.push(n.atom.id); walk(n.atom.id, id, path); path.pop(); }
      paths.push(path.slice());
    };
    walk(att, from, [att]);
    let best = null;
    for (const p of paths) {
      const info = chainInfo(m, p, { from, ctx, isRadical: true });
      const key = [-info.multCount, -p.length, -info.dblCount, ...[], -info.subs.length];
      const cand = { p, info, key };
      if (!best || compareCandidates(cand, best) < 0) best = cand;
    }
    const { p, info } = best;
    const pre = assemblePrefixes(info.subs, 'iupac');
    const preS = assemblePrefixes(info.subs, 'curso');
    const unsatI = unsaturationText(p.length, info.dbl, info.tri, 'iupac', 'il');
    const unsatS = unsaturationText(p.length, info.dbl, info.tri, 'curso', 'il');
    const innerI = joinPrefix(pre, unsatI);
    const innerS = joinPrefix(preS, unsatS);
    return { name: '(' + innerS + ')', iupac: '(' + innerI + ')', inner: innerS, iupacInner: innerI, complex: true, kind: 'alquilo' };
  }
  function compareCandidates(a, b) {
    const ka = [-a.info.multCount, -a.p.length, -a.info.dblCount];
    const kb = [-b.info.multCount, -b.p.length, -b.info.dblCount];
    let c = cmpArr(ka, kb); if (c) return c;
    c = cmpArr(a.info.multLocs, b.info.multLocs); if (c) return c;
    c = b.info.subs.length - a.info.subs.length; if (c) return c;
    return cmpArr(a.info.substLocs, b.info.substLocs);
  }

  /** Texto de la parte insaturada para radicales o padres. */
  function unsaturationText(n, dbl, tri, style, ending) {
    const st = stem(n);
    if (!dbl.length && !tri.length) return st + (ending === 'il' ? 'il' : 'ano');
    let s = '';
    if (style === 'iupac') {
      s = st;
      if (dbl.length) s += (dbl.length > 1 ? 'a' : '') + '-' + locStr(dbl) + '-' + MULT[dbl.length] + 'en';
      if (tri.length) s += (dbl.length ? '' : (tri.length > 1 ? 'a' : '')) + '-' + locStr(tri) + '-' + MULT[tri.length] + 'in';
      return s + (ending === 'il' ? 'il' : 'o');
    }
    // curso: localizadores al inicio
    if (dbl.length && !tri.length) return locStr(dbl) + '-' + st + (dbl.length > 1 ? 'a' + MULT[dbl.length] : '') + 'en' + (ending === 'il' ? 'il' : 'o');
    if (tri.length && !dbl.length) return locStr(tri) + '-' + st + (tri.length > 1 ? 'a' + MULT[tri.length] : '') + 'in' + (ending === 'il' ? 'il' : 'o');
    return locStr(dbl) + '-' + st + (dbl.length > 1 ? 'a' + MULT[dbl.length] : '') + 'en-' + locStr(tri) + '-' + MULT[tri.length] + 'in' + (ending === 'il' ? 'il' : 'o');
  }

  // ------------------------------------------------------------------ información de una cadena padre
  /**
   * p: arreglo de ids en orden de numeración (p[0] = C1).
   * Devuelve localizadores y sustituyentes.
   */
  function chainInfo(m, p, opt) {
    const { ctx } = opt;
    const inP = new Set(p);
    const pos = new Map(p.map((id, i) => [id, i + 1]));
    const isRing = !!opt.ring;
    const dbl = [], tri = [];
    const nb = p.length;
    for (let i = 0; i < nb - 1 || (isRing && i < nb); i++) {
      const a = p[i], b = p[(i + 1) % nb];
      const bond = m.bondBetween(a, b);
      if (!bond) continue;
      if (bond.order === 2) dbl.push(i + 1);
      if (bond.order === 3) tri.push(i + 1);
    }
    // grupos principales
    const P = ctx && ctx.P;
    const pLocs = [];
    const suffixAtoms = new Set();
    if (P && !opt.isRadical) {
      for (const g of ctx.groups) {
        if (g.type !== P) continue;
        let at = g.c;
        if (opt.ring && !inP.has(g.c) && !(opt.ringTerminal && TERMINAL.has(g.type))) continue;
        if (opt.ring && opt.ringTerminal && !inP.has(g.c)) {
          // grupo terminal unido al anillo (ácido ciclohexanocarboxílico, benzoico…)
          const ringAtom = m.neighborIds(g.c).find(x => inP.has(x));
          if (ringAtom == null) continue;
          at = ringAtom;
          suffixAtoms.add(g.c); g.atoms.forEach(x => suffixAtoms.add(x));
          if (g.type === 'ester' || g.type === 'salt') suffixAtoms.add(g.o);
        }
        if (!pos.has(at)) continue;
        pLocs.push(pos.get(at));
        if (P !== 'amine') g.atoms.forEach(x => suffixAtoms.add(x));
      }
    }
    pLocs.sort((x, y) => x - y);
    // sustituyentes
    const subs = [];
    for (const id of p) {
      for (const n of m.neighbors(id)) {
        const nid = n.atom.id;
        if (inP.has(nid) || nid === opt.from || suffixAtoms.has(nid)) continue;
        if (ctx && ctx.excludeAtoms && ctx.excludeAtoms.has(nid)) continue;
        const s = substituentName(m, nid, id, ctx);
        // amina como función principal en estilo curso: prefijo "amino" pero es la función
        const isP = P === 'amine' && m.atom(nid).el === 'N' && ctx.groups.some(g => g.type === 'amine' && g.n === nid);
        subs.push(Object.assign({ pos: pos.get(id), principal: isP, attach: nid }, s));
      }
    }
    const nonP = subs.filter(s => !s.principal);
    const substLocs = nonP.map(s => s.pos).sort((x, y) => x - y);
    const multLocs = [...dbl, ...tri].sort((x, y) => x - y);
    const funcLocs = (!P || P === 'amine') ? nonP.filter(s => s.kind === 'halo' || s.kind === 'alcoxi').map(s => s.pos).sort((x, y) => x - y) : [];
    return { funcLocs, p, dbl, tri, multLocs, dblLocs: dbl.slice(), multCount: dbl.length + tri.length, dblCount: dbl.length, pLocs, pCount: pLocs.length, subs, substLocs, nSubst: nonP.length };
  }

  function alphaLocs(info, style) {
    const key = style === 'curso' ? (s => schoolAlpha(s.name)) : (s => iupacAlpha(s.iupac));
    return info.subs.slice().sort((x, y) => key(x).localeCompare(key(y)) || x.pos - y.pos).map(s => s.pos);
  }

  /** Orden de criterios IUPAC 1979 / curso. */
  function compareParents(A, B, style) {
    const a = A.info, b = B.info;
    let c;
    c = b.pCount - a.pCount; if (c) return c;
    c = b.multCount - a.multCount; if (c) return c;
    c = B.p.length - A.p.length; if (c) return c;
    c = b.dblCount - a.dblCount; if (c) return c;
    c = cmpArr(a.pLocs, b.pLocs); if (c) return c;
    c = cmpArr(a.multLocs, b.multLocs); if (c) return c;
    c = cmpArr(a.dblLocs, b.dblLocs); if (c) return c;
    c = b.nSubst - a.nSubst; if (c) return c;
    if (style === 'curso' && (a.funcLocs || []).length === (b.funcLocs || []).length) { c = cmpArr(a.funcLocs || [], b.funcLocs || []); if (c) return c; }
    c = cmpArr(a.substLocs, b.substLocs); if (c) return c;
    c = cmpArr(alphaLocs(a, style), alphaLocs(b, style)); if (c) return c;
    return 0;
  }

  // ------------------------------------------------------------------ ensamblado de prefijos
  function groupSubs(subs, style) {
    const map = new Map();
    for (const s of subs) {
      const nm = style === 'curso' ? s.name : s.iupac;
      if (!map.has(nm)) map.set(nm, { name: nm, locs: [], complex: nm.startsWith('('), functional: !!s.functional, principal: !!s.principal, kind: s.kind });
      map.get(nm).locs.push(s.pos);
    }
    const groups = [...map.values()];
    groups.forEach(g => g.locs.sort((x, y) => (x === 'N' ? 0 : x) - (y === 'N' ? 0 : y)));
    return groups;
  }
  function assemblePrefixes(subs, style, opts = {}) {
    const groups = groupSubs(subs, style);
    const key = style === 'curso' ? (g => schoolAlpha(g.name)) : (g => iupacAlpha(g.name));
    groups.sort((x, y) => {
      if (style === 'curso' && opts.functionalLast) {
        const fx = x.functional ? 1 : 0, fy = y.functional ? 1 : 0;
        if (fx !== fy) return fx - fy;
        const px = x.principal ? 1 : 0, py = y.principal ? 1 : 0;
        if (px !== py) return px - py;
      }
      return key(x).localeCompare(key(y));
    });
    return groups.map(g => {
      const n = g.locs.length;
      const mult = n > 1 ? (g.complex ? MULTX[n] : MULT[n]) : '';
      const loc = opts.noLocants ? '' : locStr(g.locs) + '-';
      return loc + mult + g.name;
    }).join(opts.noLocants ? '' : '-');
  }
  function joinPrefix(pre, rest) {
    if (!pre) return rest;
    if (/^[\d]/.test(rest)) return pre + '-' + rest;
    // evitar dobles vocales raras: "tetra" + "a..." se deja igual (español)
    return pre + rest;
  }

  // ------------------------------------------------------------------ nombre del padre (cadena)
  const SUFFIX = {
    alcohol: { s: 'ol', m: true },
    ketone: { s: 'ona', m: true },
    aldehyde: { s: 'al', m: true, terminal: true },
    acid: { s: 'oico', m: true, terminal: true },
    amide: { s: 'amida', m: true, terminal: true },
    amine: { s: 'amina', m: true },
    nitrile: { s: 'nitrilo', m: true, terminal: true },
    ester: { s: 'oato', m: true, terminal: true },
    salt: { s: 'oato', m: true, terminal: true },
    sulfonic: { s: 'sulfónico', m: true }
  };

  /** Construye la parte "raíz + insaturación + sufijo". */
  function parentText(n, info, P, style, opts = {}) {
    const st = (opts.cyclo ? 'ciclo' : '') + stem(n, { eicosa: style === 'curso' });
    const dbl = opts.ringOmit ? info.dbl : info.dbl, tri = info.tri;
    let pl = info.pLocs.slice();
    const suf = P && SUFFIX[P] && !(P === 'amine' && style === 'curso') ? SUFFIX[P] : null;
    const k = pl.length;
    let sufText = '';
    let sufLocText = '';
    if (suf) {
      let s = suf.s;
      if (P === 'amide' && style === 'curso') s = 'oamida';
      if (P === 'ester' || P === 'salt') s = 'oato';
      if (P === 'sulfonic') s = 'sulfónico';
      const multS = k > 1 ? MULT[k] : '';
      sufText = multS + s;
      const omitLoc = suf.terminal || opts.omitSuffixLoc || (style === 'curso' && k === 1 && pl[0] === 1 && !opts.keepOne);
      sufLocText = omitLoc ? '' : locStr(pl);
    }
    const dblOmit = opts.omitUnsatLoc;
    const unsat = dbl.length || tri.length;
    const vowelStart = /^[aeiouó]/.test(sufText);
    if (style === 'iupac') {
      let s = st;
      if (!unsat) s += 'an';
      else {
        if (dbl.length) s += (dbl.length > 1 ? 'a' : '') + (dblOmit ? '' : '-' + locStr(dbl) + '-') + MULT[dbl.length] + 'en';
        if (tri.length) s += (!dbl.length && tri.length > 1 ? 'a' : '') + (dblOmit ? '' : '-' + locStr(tri) + '-') + MULT[tri.length] + 'in';
      }
      if (!sufText) return s + 'o';
      if (!vowelStart) s += 'o';
      if (sufLocText) s += '-' + sufLocText + '-';
      return s + sufText;
    }
    // estilo curso
    let lead = '';
    let s = st;
    if (!unsat) {
      s += 'an';
    } else {
      if (dbl.length && !tri.length) { lead = dblOmit ? '' : locStr(dbl); s += (dbl.length > 1 ? 'a' + MULT[dbl.length] : '') + 'en'; }
      else if (tri.length && !dbl.length) { lead = dblOmit ? '' : locStr(tri); s += (tri.length > 1 ? 'a' + MULT[tri.length] : '') + 'in'; }
      else { lead = locStr(dbl); s += (dbl.length > 1 ? 'a' + MULT[dbl.length] : '') + 'en-' + locStr(tri) + '-' + MULT[tri.length] + 'in'; }
    }
    if (!sufText) { s += 'o'; return lead ? lead + '-' + s : s; }
    if (!unsat) {
      // "2-butanol", "butanodiol", "1,2-etanodiol"
      if (!vowelStart) s += 'o';
      const body = s + sufText;
      return sufLocText ? sufLocText + '-' + body : body;
    }
    // insaturado con sufijo: "3-buten-2-ol", "2-buteno-1,4-diol", "2-butenal"
    if (!vowelStart) s += 'o';
    if (sufLocText) return (lead ? lead + '-' : '') + s + '-' + sufLocText + '-' + sufText;
    return (lead ? lead + '-' : '') + s + sufText;
  }

  // ------------------------------------------------------------------ anillos
  function ringOrderFrom(m, ring, start) {
    const i = ring.indexOf(start);
    return ring.slice(i).concat(ring.slice(0, i));
  }
  function ringNumberings(ring) {
    const out = [];
    for (let i = 0; i < ring.length; i++) {
      const fw = ring.slice(i).concat(ring.slice(0, i));
      out.push(fw);
      out.push([fw[0]].concat(fw.slice(1).reverse()));
    }
    return out;
  }
  function bestRingNumbering(m, ring, att, from, ctx) {
    let best = null;
    for (const order of ringNumberings(ring)) {
      if (order[0] !== att) continue;
      const info = chainInfo(m, order, { ring: true, from, ctx, isRadical: true });
      if (!best || cmpArr(info.substLocs, best.substLocs) < 0 || (cmpArr(info.substLocs, best.substLocs) === 0 && cmpArr(alphaLocs(info, 'iupac'), alphaLocs(best, 'iupac')) < 0)) best = info;
    }
    return best;
  }

  // ------------------------------------------------------------------ benceno
  const BENZ_PARENTS = [
    // [tipo, prueba(m, ringAtom, attachId), nombre, permiteDerivados]
    { key: 'sulfonic', name: 'ácido bencensulfónico', base: 'bencensulfónico', acid: true },
    { key: 'acid', name: 'ácido benzoico', base: 'benzoico', acid: true },
    { key: 'salt', name: 'benzoato', base: 'benzoato', salt: true },
    { key: 'ester', name: 'benzoato', base: 'benzoato', ester: true },
    { key: 'amide', name: 'benzamida', base: 'benzamida' },
    { key: 'aldehyde', name: 'benzaldehído', base: 'benzaldehído' },
    { key: 'phenol', name: 'fenol', base: 'fenol' },
    { key: 'aniline', name: 'anilina', base: 'anilina' },
    { key: 'toluene', name: 'tolueno', base: 'tolueno' },
    { key: 'styrene', name: 'estireno', base: 'estireno', monoOnly: true },
    { key: 'cumene', name: 'cumeno', base: 'cumeno', monoOnly: true },
    { key: 'nitro', name: 'nitrobenceno', base: 'nitrobenceno', alt: true }
  ];

  function classifyRingSub(m, ringAtom, att, groups) {
    const a = m.atom(att);
    if (a.el === 'S') return groups.some(g => g.type === 'sulfonic' && g.c === ringAtom) ? 'sulfonic' : null;
    if (a.el === 'O' && m.degree(att) === 1 && m.bondBetween(ringAtom, att).order === 1) return 'phenol';
    if (a.el === 'N') {
      if (isNitro(m, att)) return 'nitro';
      if (m.degree(att) === 1) return 'aniline';
      return null;
    }
    if (a.el === 'C') {
      const g = groups.find(x => x.c === att && TERMINAL.has(x.type));
      if (g && m.neighbors(att).filter(n => n.atom.el === 'C').length === 1) return g.type;
      const rs = rootedStringLimited(m, att, ringAtom);
      if (rs === 'C') return 'toluene';
      if (rs === 'C(=C)') return 'styrene';
      if (rs === 'C(C,C)') return 'cumene';
    }
    return null;
  }
  function rootedStringLimited(m, att, from) {
    const atoms = branchAtoms(m, att, from);
    if (![...atoms].every(id => m.atom(id).el === 'C') || atoms.size > 6) return null;
    return rootedString(m, att, from);
  }

  function nameBenzene(m, ring, ctx) {
    const groups = ctx.groups;
    const ringSet = new Set(ring);
    const att = [];
    for (const r of ring) for (const n of m.neighbors(r)) if (!ringSet.has(n.atom.id)) att.push({ ring: r, at: n.atom.id, cls: classifyRingSub(m, r, n.atom.id, groups) });
    const results = { names: [], primary: null, alternatives: [] };
    const subsFor = (order, parentAttach) => {
      // sustituyentes excluyendo el que da nombre
      const excl = new Set();
      if (parentAttach) branchAtoms(m, parentAttach.at, parentAttach.ring).forEach(x => excl.add(x));
      const ctx2 = Object.assign({}, ctx, { excludeAtoms: excl, P: null });
      return chainInfo(m, order, { ring: true, ctx: ctx2, isRadical: true });
    };
    const pick = (cands, style) => {
      let best = null;
      for (const c of cands) {
        if (!best) { best = c; continue; }
        let d = cmpArr(c.info.substLocs, best.info.substLocs);
        if (!d) d = cmpArr(alphaLocs(c.info, style), alphaLocs(best.info, style));
        if (d < 0) best = c;
      }
      return best;
    };
    const omp = locs => (locs.length === 2 ? { 2: 'o', 3: 'm', 4: 'p' }[locs[1] - locs[0] + 1] || { 6: 'o', 5: 'm' }[locs[1] - locs[0] + 1] : null);

    // 1) como derivado del benceno
    const allOrders = ringNumberings(ring).map(o => ({ order: o, info: subsFor(o, null) }));
    const nameAsBenzene = style => {
      const best = pick(allOrders, style);
      const subs = best.info.subs;
      if (!subs.length) return { name: 'benceno' };
      if (subs.length === 1) return { name: subs[0][style === 'curso' ? 'name' : 'iupac'].replace(/^\((.*)\)$/, '$1') + 'benceno', info: best.info };
      const pre = assemblePrefixes(subs, style);
      const out = { name: joinPrefix(pre, 'benceno'), info: best.info };
      if (subs.length === 2) {
        const locs = subs.map(s => s.pos).sort((a, b) => a - b);
        const letter = omp(locs);
        if (letter) out.omp = letter + '-' + assemblePrefixes(subs, style, { noLocants: true }) + 'benceno';
      }
      return out;
    };
    const asBenz = nameAsBenzene('curso');
    const asBenzI = nameAsBenzene('iupac');

    // 2) como derivado de un nombre común
    let common = null;
    for (const par of BENZ_PARENTS) {
      const hits = att.filter(x => x.cls === par.key);
      if (hits.length !== 1) continue;
      if (par.monoOnly && att.length !== 1) continue;
      const h = hits[0];
      const cands = ringNumberings(ring).filter(o => o[0] === h.ring).map(o => ({ order: o, info: subsFor(o, h) }));
      const best = pick(cands, 'curso');
      const bestI = pick(cands, 'iupac');
      let base = par.base;
      const g = groups.find(x => x.c === h.at && x.type === par.key);
      const mk = (info, style) => {
        const subs = info.subs;
        const pre = assemblePrefixes(subs, style);
        let nm = joinPrefix(pre, base);
        let ompName = null;
        if (subs.length === 1) {
          const letter = { 2: 'o', 3: 'm', 4: 'p', 6: 'o', 5: 'm' }[subs[0].pos];
          if (letter) ompName = letter + '-' + assemblePrefixes(subs, style, { noLocants: true }) + base;
        }
        const wrap = s => {
          if (par.acid) return 'ácido ' + s;
          if (par.salt) return s + ' de ' + metalText(m, g, 'stock');
          if (par.ester) return s + ' de ' + esterAlkyl(m, g, ctx) + 'o';
          return s;
        };
        return { name: wrap(nm), omp: ompName ? wrap(ompName) : null };
      };
      common = { parent: par, curso: mk(best.info, 'curso'), iupac: mk(bestI.info, 'iupac'), info: best.info, order: best.order };
      break;
    }
    // xileno, catecol…
    const specials = [];
    const methyls = att.filter(x => x.cls === 'toluene');
    if (att.length === 2 && methyls.length === 2) {
      const best = pick(allOrders, 'curso');
      const l = omp(best.info.subs.map(s => s.pos).sort((a, b) => a - b));
      if (l) specials.push(l + '-xileno');
    }
    const ohs = att.filter(x => x.cls === 'phenol');
    if (att.length === 2 && ohs.length === 2) {
      const best = pick(allOrders, 'curso');
      const l = omp(best.info.subs.map(s => s.pos).sort((a, b) => a - b));
      specials.push({ o: 'catecol', m: 'resorcinol', p: 'hidroquinona' }[l]);
    }
    if (common && !common.parent.alt) {
      results.primary = common.curso.name;
      results.iupac = common.iupac.name;
      results.alternatives.push(common.curso.omp, common.iupac.name, common.iupac.omp);
      if (!['acid', 'sulfonic', 'salt', 'ester', 'amide', 'aldehyde'].includes(common.parent.key)) results.alternatives.push(asBenz.name, asBenz.omp, asBenzI.name);
      results.info = common.info; results.order = common.order;
    } else {
      results.primary = asBenz.name;
      results.iupac = asBenzI.name;
      results.alternatives.push(asBenz.omp, asBenzI.omp);
      if (common) results.alternatives.push(common.curso.name, common.curso.omp);
      results.info = asBenz.info;
      results.order = pick(allOrders, 'curso').order;
    }
    results.common = specials.filter(Boolean);
    const cres = { '2-metilfenol': 'o-cresol', '3-metilfenol': 'm-cresol', '4-metilfenol': 'p-cresol', 'ácido 2-hidroxibenzoico': 'ácido salicílico', '1-feniletanona': 'acetofenona' }[results.primary];
    if (cres) results.common.push(cres);
    if (att.length === 1 && att[0].cls === 'cumene') results.alternatives.push('isopropilbenceno');
    if (att.length === 1 && att[0].cls === 'toluene') results.alternatives.push('metilbenceno');
    if (att.length === 1 && att[0].cls === 'styrene') results.alternatives.push('vinilbenceno', 'etenilbenceno');
    if (att.length === 1 && att[0].cls === 'phenol') results.alternatives.push('hidroxibenceno');
    if (att.length === 1 && att[0].cls === 'aniline') results.alternatives.push('aminobenceno');
    const tnt = asBenz.name === '2,4,6-trinitro-1-metilbenceno' || results.primary === '2,4,6-trinitrotolueno';
    if (tnt) results.common.push('TNT');
    results.alternatives = [...new Set(results.alternatives.filter(x => x && x !== results.primary))];
    return results;
  }

  function metalText(m, g, style) {
    if (!g || g.metal == null) return 'ion';
    const metal = m.atom(g.metal);
    const nox = m.bondsOf(metal.id).length + (metal.charge || 0);
    return SQ.Elements.metalName(metal.el, nox, style);
  }
  function esterAlkyl(m, g, ctx) {
    const rad = radicalName(m, g.alk, g.o, ctx);
    return rad.complex ? rad.inner : rad.name;
  }

  // ------------------------------------------------------------------ nombre principal
  function nameComponent(m, opts = {}) {
    const groups = perceive(m);
    const issues = m.validate();
    if (issues.length) return { ok: false, error: 'Valencia incorrecta: ' + issues[0].msg, issues };
    if (!m.atoms.some(a => a.el === 'C')) return { ok: false, error: 'No es un compuesto orgánico (no hay carbono).' };

    // sulfato ácido de alquilo (intermedio de hidratación/deshidratación)
    const Sx = m.atoms.find(a => a.el === 'S' && m.neighbors(a.id).filter(n => n.atom.el === 'O' && n.bond.order === 2).length === 2);
    if (Sx) {
      const os = m.neighbors(Sx.id).filter(n => n.atom.el === 'O' && n.bond.order === 1);
      const oC = os.find(o => m.neighbors(o.atom.id).some(x => x.atom.el === 'C'));
      const oH = os.find(o => m.degree(o.atom.id) === 1);
      if (oC && oH && os.length === 2) {
        const c = m.neighbors(oC.atom.id).find(x => x.atom.el === 'C').atom;
        const rad = radicalName(m, c.id, oC.atom.id, { groups });
        const r = rad.complex ? rad.inner : rad.name;
        return { ok: true, name: 'sulfato ácido de ' + r + 'o', iupac: 'hidrogenosulfato de ' + (rad.complex ? rad.iupacInner || rad.inner : rad.iupac) + 'o', alternatives: [], common: [], families: [{ type: 'sulfato', label: 'Sulfato ácido de alquilo' }], parent: { type: 'otro' } };
      }
    }
    // función principal
    let P = null;
    for (const g of groups) if (PRIORITY[g.type] && (!P || PRIORITY[g.type] < PRIORITY[P])) P = g.type;
    const ctx = { groups, P };
    const rings = m.rings();
    const ringCands = rings.filter(r => r.every(id => m.atom(id).el === 'C'));
    if (rings.length > ringCands.length) return { ok: false, error: 'Anillos con heteroátomos (heterociclos) fuera del alcance de Química III.' };
    if (rings.length > 2) return { ok: false, error: 'Por ahora solo se nombran compuestos con uno o dos anillos independientes.' };
    const ringAtoms = new Set(); rings.forEach(r => r.forEach(x => ringAtoms.add(x)));
    if (rings.length === 2 && rings[0].some(x => rings[1].includes(x))) return { ok: false, error: 'Anillos fusionados (naftaleno, etc.) fuera del alcance.' };

    // cadenas candidatas
    const chainC = m.atoms.filter(a => a.el === 'C' && !ringAtoms.has(a.id)).map(a => a.id);
    const chainSet = new Set(chainC);
    const adj = id => m.neighborIds(id).filter(x => chainSet.has(x) && m.atom(x).el === 'C');
    const leaves = chainC.filter(id => adj(id).length <= 1);
    const candidates = [];
    const pathBetween = (s, t) => {
      const prev = new Map([[s, null]]); const q = [s];
      while (q.length) { const u = q.shift(); if (u === t) break; for (const v of adj(u)) if (!prev.has(v)) { prev.set(v, u); q.push(v); } }
      if (!prev.has(t)) return null;
      const out = []; let c = t; while (c != null) { out.push(c); c = prev.get(c); } return out.reverse();
    };
    // carbonos de la parte alcohólica de ésteres no pueden ser cadena padre
    const esterAlk = new Set();
    groups.filter(g => g.type === 'ester').forEach(g => {
      const st = [g.alk]; esterAlk.add(g.alk);
      while (st.length) { const u = st.pop(); for (const v of m.neighborIds(u)) if (!esterAlk.has(v) && m.atom(v).el === 'C') { esterAlk.add(v); st.push(v); } }
    });
    for (let i = 0; i < leaves.length; i++) {
      for (let j = i; j < leaves.length; j++) {
        const p = i === j ? [leaves[i]] : pathBetween(leaves[i], leaves[j]);
        if (!p) continue;
        if (p.some(x => esterAlk.has(x)) && P === 'ester') continue;
        candidates.push(p);
        if (p.length > 1) candidates.push(p.slice().reverse());
      }
    }
    const style = 'curso';
    let bestChain = null;
    for (const p of candidates) {
      const info = chainInfo(m, p, { ctx });
      const c = { p, info };
      if (!bestChain || compareParents(c, bestChain, style) < 0) bestChain = c;
    }
    const bestChainI = candidates.reduce((best, p) => {
      const c = { p, info: chainInfo(m, p, { ctx }) };
      return !best || compareParents(c, best, 'iupac') < 0 ? c : best;
    }, null);

    // ¿anillo como padre?
    let useRing = null;
    for (const r of ringCands) {
      const benz = m.isBenzene(r);
      const rInfo = chainInfo(m, r, { ring: true, ringTerminal: true, ctx });
      const chainP = bestChain ? bestChain.info.pCount : 0;
      let pick = false;
      if (rInfo.pCount > chainP) pick = true;
      else if (rInfo.pCount === chainP) {
        if (benz) pick = true;
        else if (!bestChain || r.length >= bestChain.p.length) pick = true;
      }
      if (rings.length === 2 && chainP === 0 && rInfo.pCount === 0 && bestChain) pick = false;
      if (pick && (!useRing || rInfo.pCount > useRing.pCount)) useRing = { ring: r, benz, pCount: rInfo.pCount };
    }
    if (rings.length === 2 && !useRing && !bestChain) return { ok: false, error: 'Compuesto con dos anillos unidos directamente: fuera del alcance.' };

    const out = { ok: true, P, groups, families: families(m) };
    if (useRing && useRing.benz) {
      const b = nameBenzene(m, useRing.ring, ctx);
      out.name = b.primary; out.iupac = b.iupac || b.primary;
      out.alternatives = b.alternatives; out.common = b.common || [];
      out.parent = { type: 'benceno', atoms: b.order, length: 6 };
      out.locants = b.info ? b.info.subs.map(s => s.pos) : [];
      out.numbering = b.order;
      return finish(out, m, ctx);
    }
    if (useRing) {
      const r = useRing.ring;
      let best = null, bestI = null;
      const terminalP = P && TERMINAL.has(P);
      for (const o of ringNumberings(r)) {
        const info = chainInfo(m, o, { ring: true, ringTerminal: true, ctx });
        const c = { p: o, info };
        if (!best || compareParents(c, best, 'curso') < 0) best = c;
        if (!bestI || compareParents(c, bestI, 'iupac') < 0) bestI = c;
      }
      const mk = (c, st) => {
        const info = c.info;
        const nSub = info.subs.length;
        const onlyOne = nSub + info.pCount + info.multCount <= 1;
        const omitUnsat = info.dbl.length === 1 && !info.tri.length && info.dbl[0] === 1;
        let pre = assemblePrefixes(info.subs, st, { functionalLast: st === 'curso', noLocants: onlyOne && nSub === 1 && !info.pCount });
        let parent;
        const ringSuffixP = terminalP;
        if (ringSuffixP) {
          const word = { acid: 'carboxílico', aldehyde: 'carbaldehído', amide: 'carboxamida', ester: 'carboxilato', salt: 'carboxilato' }[P];
          const base = 'ciclo' + stem(r.length) + (info.multCount ? (info.dbl.length ? 'eno' : 'ino') : 'ano');
          const locs = info.pLocs.length > 1 || nSub ? '' : '';
          parent = base + locs + word;
        } else {
          parent = parentText(r.length, info, P, st, { cyclo: true, omitSuffixLoc: info.pCount === 1 && info.pLocs[0] === 1, omitUnsatLoc: omitUnsat });
        }
        let nm = joinPrefix(pre, parent);
        if (P === 'acid' || P === 'sulfonic') nm = 'ácido ' + nm;
        if (P === 'ester') { const g = groups.find(x => x.type === 'ester'); nm += ' de ' + esterAlkyl(m, g, ctx) + 'o'; }
        if (P === 'salt') { const g = groups.find(x => x.type === 'salt'); nm += ' de ' + metalText(m, g, 'stock'); }
        return nm;
      };
      out.name = mk(best, 'curso'); out.iupac = mk(bestI, 'iupac');
      out.alternatives = []; out.common = [];
      out.parent = { type: 'ciclo', atoms: best.p, length: r.length };
      out.numbering = best.p;
      out.locants = best.info.subs.map(s => s.pos);
      return finish(out, m, ctx);
    }
    if (!bestChain) return { ok: false, error: 'No se encontró una cadena principal.' };

    const shortOpts = (c) => {
      const info = c.info, n = c.p.length;
      return {
        noLocants: n === 1 || (n === 2 && info.subs.length + info.pCount <= 1),
        omitUnsatLoc: n <= 3 && info.multCount === 1 && (!P || n <= 2),
        omitSuffixLoc: info.pCount === 1 && ((n <= 2 && P !== 'ketone') || (P === 'ketone' && n >= 3 && n <= 4))
      };
    };
    const build = (c, st) => {
      const info = c.info;
      const n = c.p.length;
      const so = shortOpts(c);
      const pre = assemblePrefixes(info.subs, st, { functionalLast: st === 'curso', noLocants: so.noLocants });
      let parent = parentText(n, info, P, st, so);
      // amina en estilo IUPAC: sustituyentes en N
      let nm = joinPrefix(pre, parent);
      if (P === 'acid' || P === 'sulfonic') nm = 'ácido ' + nm;
      if (P === 'ester') { const g = groups.find(x => x.type === 'ester' && c.p.includes(x.c)); nm += ' de ' + esterAlkyl(m, g, ctx) + 'o'; }
      if (P === 'salt') {
        const g = groups.find(x => x.type === 'salt' && c.p.includes(x.c));
        nm += ' de ' + metalText(m, g, 'stock');
      }
      return nm;
    };
    // amina estilo IUPAC: N-sustituyentes como prefijos "N-"
    let iupacName;
    if (P === 'amine') {
      const c = bestChainI; const info = c.info;
      const subs = info.subs.filter(s => !s.principal).map(s => Object.assign({}, s));
      const nGroups = groups.filter(g => g.type === 'amine' && c.p.includes(g.c));
      nGroups.forEach(g => m.neighbors(g.n).filter(x => x.atom.el === 'C' && x.atom.id !== g.c).forEach(x => {
        const r = radicalName(m, x.atom.id, g.n, ctx);
        subs.push(Object.assign({ pos: 'N', attach: x.atom.id }, r));
      }));
      const so = shortOpts(c);
      const pre = assemblePrefixes(subs, 'iupac', { noLocants: so.noLocants && !subs.some(x => x.pos === 'N') });
      iupacName = joinPrefix(pre, parentText(c.p.length, info, P, 'iupac', so));
    } else iupacName = build(bestChainI, 'iupac');

    out.name = build(bestChain, 'curso');
    out.iupac = iupacName;
    out.alternatives = [];
    // variante con "1-" explícito
    if (P && ['alcohol', 'amine'].includes(P) && bestChain.p.length > 2 && bestChain.info.pLocs.length === 1 && bestChain.info.pLocs[0] === 1) {
      const info = bestChain.info;
      const pre = assemblePrefixes(info.subs, 'curso', { functionalLast: true });
      out.alternatives.push(joinPrefix(pre, parentText(bestChain.p.length, info, P, 'curso', { keepOne: true })));
    }
    // variante "todo alfabético" en estilo curso
    {
      const info = bestChain.info;
      const so = shortOpts(bestChain);
      const pre = assemblePrefixes(info.subs, 'curso', { functionalLast: false, noLocants: so.noLocants });
      let nm = joinPrefix(pre, parentText(bestChain.p.length, info, P, 'curso', so));
      if (P === 'acid') nm = 'ácido ' + nm;
      if (P === 'ester') { const g = groups.find(x => x.type === 'ester' && bestChain.p.includes(x.c)); nm += ' de ' + esterAlkyl(m, g, ctx) + 'o'; }
      if (P === 'salt') { const g = groups.find(x => x.type === 'salt' && bestChain.p.includes(x.c)); nm += ' de ' + metalText(m, g, 'stock'); }
      out.alternatives.push(nm);
    }
    // sal: nombre tradicional (cúprico, plumboso)
    if (P === 'salt') {
      const g = groups.find(x => x.type === 'salt' && bestChain.p.includes(x.c));
      if (g && g.metal != null) {
        const metal = m.atom(g.metal);
        const opts2 = SQ.Elements.METAL_NOX[metal.el] || [];
        if (opts2.length > 1) out.alternatives.push(out.name.replace(/ de .*$/, ' ' + metalText(m, g, 'tradicional')));
      }
    }
    out.parent = { type: 'cadena', atoms: bestChain.p, length: bestChain.p.length };
    out.numbering = bestChain.p;
    out.locants = bestChain.info.subs.map(s => s.pos);
    out.pLocs = bestChain.info.pLocs;
    out.subs = bestChain.info.subs.map(x => ({ pos: x.pos, name: x.name, principal: !!x.principal, functional: !!x.functional }));
    out.unsat = { dbl: bestChain.info.dbl, tri: bestChain.info.tri };
    out.common = commonNames(m, ctx, bestChain, out);
    return finish(out, m, ctx);
  }

  function finish(out, m, ctx) {
    out.alternatives = [...new Set((out.alternatives || []).filter(x => x && x !== out.name))];
    if (out.iupac && out.iupac !== out.name && !out.alternatives.includes(out.iupac)) out.alternatives.unshift(out.iupac);
    out.common = [...new Set(out.common || [])];
    return out;
  }

  // ------------------------------------------------------------------ nombres comunes
  function commonNames(m, ctx, chain, out) {
    const names = [];
    const { groups, P } = ctx;
    const n = chain.p.length;
    const info = chain.info;
    const unsat = info.multCount;
    const nSub = info.subs.length;
    const formula = m.formula();
    const fixed = { C2H4: 'etileno', C3H6: 'propileno', C2H2: 'acetileno', CHCl3: 'cloroformo', CCl4: 'tetracloruro de carbono', CH2Cl2: 'cloruro de metileno', C4H8: null };
    const key = out.name;
    const table = {
      'eteno': ['etileno'], 'propeno': ['propileno'], 'etino': ['acetileno'], '2-metilpropeno': ['isobutileno'], '1-metilpropeno': [],
      'propanona': ['acetona', 'dimetil cetona'], '2-propanona': ['acetona', 'dimetil cetona'], 'butanona': ['etil metil cetona'], '2-butanona': ['etil metil cetona', 'metiletilcetona (MEK)'],
      '1,2-etanodiol': ['etilenglicol'], '1,2,3-propanotriol': ['glicerol', 'glicerina'], 'triclorometano': ['cloroformo'], 'tetraclorometano': ['tetracloruro de carbono'], 'diclorometano': ['cloruro de metileno'],
      'cloroeteno': ['cloruro de vinilo'], 'ácido etanodioico': ['ácido oxálico'], 'ácido propanodioico': ['ácido malónico'], 'propenonitrilo': ['acrilonitrilo'], '2-propenonitrilo': ['acrilonitrilo'], 'ácido 2-propenoico': ['ácido acrílico'], 'ácido 2-metil-2-propenoico': ['ácido metacrílico'], '2-metil-2-propenoato de metilo': ['metacrilato de metilo', 'metilmetacrilato'], '2-propenoato de metilo': ['acrilato de metilo'], 'etanonitrilo': ['acetonitrilo'], 'feniletenο': [],
      '1,3-butadieno': ['butadieno'], '2-metil-1,3-butadieno': ['isopreno'], 'tetrafluoroeteno': ['tetrafluoroetileno'], 'ácido propenoico': ['ácido acrílico'], 'ácido 2-metilpropenoico': ['ácido metacrílico'],
      '2-metilpropenoato de metilo': ['metacrilato de metilo'], 'propenoato de metilo': ['acrilato de metilo'], 'etanoato de vinilo': ['acetato de vinilo']
    };
    if (table[key]) names.push(...table[key]);
    if (key === '1-feniletanona') names.push('acetofenona');
    if (key === 'fenilmetanol') names.push('alcohol bencílico');
    // triglicéridos: tri…ato de glicerilo
    const est = groups.filter(g => g.type === 'ester');
    if (est.length === 3) {
      const alks = new Set(est.map(g => g.alk));
      const acidKeys = est.map(g => rootedString(m, g.c, g.o));
      if (alks.size === 3 && new Set(acidKeys).size === 1) {
        const nC = [...branchAtoms(m, est[0].c, est[0].o)].filter(x => m.atom(x).el === 'C').length;
        const anion = COMMON_ACID_ANION[nC] || stem(nC) + 'anoato';
        names.push('tri' + anion + ' de glicerilo');
        const tri = { 16: 'tripalmitina', 18: 'triestearina', 4: 'tributirina' }[nC];
        if (tri) names.push(tri);
      }
    }
    // sales de metales polivalentes con ácidos comunes
    const sl = groups.filter(g => g.type === 'salt');
    if (sl.length > 1 && sl.every(g => g.metal === sl[0].metal) && !unsat && !nSub && COMMON_ACID_ANION[n]) names.push(COMMON_ACID_ANION[n] + ' de ' + metalText(m, sl[0], 'stock'));
    if (fixed[formula] && n <= 2 && !groups.length && fixed[formula]) names.push(fixed[formula]);

    // alcoholes R-OH
    const simpleOneGroup = (type) => groups.length === 1 && groups[0].type === type;
    if (simpleOneGroup('alcohol') && !unsat) {
      const g = groups[0];
      const rad = radicalName(m, g.c, g.atoms[0], ctx);
      if (ALCOHOL_ADJ[rad.name]) names.push('alcohol ' + ALCOHOL_ADJ[rad.name]);
    }
    if (simpleOneGroup('aldehyde') && !unsat && !nSub && COMMON_ALDEHYDE[n]) names.push(...COMMON_ALDEHYDE[n]);
    if (simpleOneGroup('acid') && !unsat && !nSub && COMMON_ACID[n]) names.push('ácido ' + COMMON_ACID[n]);
    if ((simpleOneGroup('ester') || simpleOneGroup('salt')) && !unsat && !nSub && COMMON_ACID_ANION[n]) {
      const g = groups[0];
      if (g.type === 'ester') names.push(COMMON_ACID_ANION[n] + ' de ' + esterAlkyl(m, g, ctx) + 'o');
      else names.push(COMMON_ACID_ANION[n] + ' de ' + metalText(m, g, 'stock'));
    }
    // halogenuros: "cloruro de metilo"
    const hal = groups.filter(g => g.type === 'halide');
    if (hal.length === 1 && groups.length === 1) {
      const g = hal[0];
      const X = m.atom(g.atoms[0]).el;
      const rad = radicalName(m, g.c, g.atoms[0], ctx);
      if (!rad.complex) names.push(HALIDE[X] + ' de ' + rad.name + 'o');
    }
    // éteres: "dietil éter", "etil metil éter"
    if (simpleOneGroup('ether')) {
      const g = groups[0];
      const r1 = radicalName(m, g.cs[0], g.o, ctx), r2 = radicalName(m, g.cs[1], g.o, ctx);
      if (!r1.complex && !r2.complex) {
        if (r1.name === r2.name) { names.push('di' + r1.name + ' éter'); names.push('éter di' + r1.name.replace(/il$/, 'ílico')); }
        else { const s = [r1.name, r2.name].sort((a, b) => schoolAlpha(a).localeCompare(schoolAlpha(b))); names.push(s.join(' ') + ' éter'); }
      }
    }
    // cetonas: "etil metil cetona"
    if (simpleOneGroup('ketone')) {
      const g = groups[0];
      const cs = m.neighbors(g.c).filter(x => x.atom.el === 'C');
      const r = cs.map(x => radicalName(m, x.atom.id, g.c, ctx));
      if (r.every(x => !x.complex)) {
        if (r[0].name === r[1].name) names.push('di' + r[0].name + ' cetona');
        else names.push(r.map(x => x.name).sort((a, b) => schoolAlpha(a).localeCompare(schoolAlpha(b))).join(' ') + ' cetona');
      }
    }
    // aminas: "etilmetilamina"
    const am = groups.filter(g => g.type === 'amine');
    if (am.length && groups.length === am.length) {
      const nId = am[0].n;
      if (am.every(g => g.n === nId)) {
        const r = m.neighbors(nId).filter(x => x.atom.el === 'C').map(x => radicalName(m, x.atom.id, nId, ctx));
        if (r.every(x => !x.complex)) names.push(groupedRadicals(r, 'name') + 'amina');
      }
    }
    return names;
  }

  // ------------------------------------------------------------------ API pública
  /**
   * Nombra una molécula. Devuelve:
   * { ok, name (estilo curso), iupac, alternatives[], common[], families[], parent{}, numbering[], error }
   */
  function name(mol) {
    if (!mol || !mol.atoms.length) return { ok: false, error: 'Lienzo vacío' };
    const m = mol.heavy();
    const comps = m.splitComponents();
    // sal dibujada como iones separados: R-COO⁻ + Na⁺
    if (comps.length > 1) {
      const cation = comps.find(c => c.atoms.length === 1 && Molecule().isMetal(c.atoms[0].el));
      const anion = comps.find(c => c.atoms.some(a => a.el === 'O' && a.charge === -1));
      if (comps.length === 2 && cation && anion) {
        const merged = anion.clone();
        const o = merged.atoms.find(a => a.el === 'O' && a.charge === -1);
        o.charge = 0;
        const met = merged.addAtom(cation.atoms[0].el, o.x + 40, o.y);
        merged.addBond(o.id, met.id, 1);
        const r = nameComponent(merged);
        if (r.ok) { r.note = 'Sal representada como iones.'; return r; }
      }
      const parts = comps.map(c => nameComponent(c));
      if (parts.every(p => p.ok)) return { ok: true, name: parts.map(p => p.name).join(' + '), iupac: parts.map(p => p.iupac).join(' + '), alternatives: [], common: [], families: [].concat(...parts.map(p => p.families)), multi: parts };
      const bad = parts.find(p => !p.ok);
      return { ok: false, error: bad.error };
    }
    try {
      return nameComponent(m);
    } catch (e) {
      return { ok: false, error: 'No se pudo nombrar: ' + e.message };
    }
  }

  // ------------------------------------------------------------------ normalización y fórmula semidesarrollada
  function normalize(s) {
    return String(s || '').toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[´`'’]/g, '')
      .replace(/\s+/g, ' ').trim()
      .replace(/\bfluor(?!o)/g, 'fluoro')
      .replace(/iodo/g, 'yodo')
      .replace(/\b(terc|tert)\b-?/g, 'ter')
      .replace(/(^|[\d,\-\s(])t-?(?=butil|pentil|butoxi)/g, '$1ter')
      .replace(/(^|[\d,\-\s(])(sec|ter|iso|neo)[\s\-]+/g, '$1$2')
      .replace(/(\d)\s*,\s*(\d)/g, '$1,$2')
      .replace(/\s*-\s*/g, '-')
      .replace(/[()\[\]]/g, '')
      .replace(/-/g, '')
      .replace(/acido\s+/g, 'acido ')
      .replace(/\s+de\s+/g, ' de ')
      .replace(/cobreii/g, 'cobreii');
  }

  /** Fórmula semidesarrollada en una línea, p. ej. CH3-CH(CH3)-CH2-OH */
  function condensed(mol) {
    const m = mol.heavy();
    if (!m.atoms.length) return '';
    if (m.rings().length) return '';
    const res = name(m);
    let main = res.ok && res.numbering ? res.numbering.slice().reverse() : null;
    if (!main || res.parent.type !== 'cadena') {
      // camino más largo
      main = longestPath(m);
    }
    const inMain = new Set(main);
    const label = (id, from) => {
      const a = m.atom(id);
      const h = m.implicitH(a);
      let s = a.el + (h ? 'H' + (h > 1 ? h : '') : '');
      if (a.charge) s += a.charge > 0 ? '+' : '-';
      return s;
    };
    const branch = (id, from) => {
      // texto de una rama
      const kids = m.neighbors(id).filter(n => n.atom.id !== from);
      let s = label(id, from);
      kids.forEach((k, i) => {
        const bs = k.bond.order === 2 ? '=' : k.bond.order === 3 ? '≡' : '';
        const sub = branch(k.atom.id, id);
        if (i < kids.length - 1) s += '(' + bs + sub + ')';
        else s += (bs || '-') + sub;
      });
      return s;
    };
    let out = '';
    main.forEach((id, i) => {
      let s = label(id);
      let subs = m.neighbors(id).filter(n => !inMain.has(n.atom.id));
      let tail = '';
      if (i === main.length - 1 && i > 0) {
        // grupo terminal escrito en línea: CH2-OH, CH2-Cl, CH2-NH2
        const t = subs.filter(n => n.atom.el !== 'C' && n.bond.order === 1 && m.degree(n.atom.id) === 1);
        if (subs.length === 1 && t.length === 1) { tail = '-' + label(t[0].atom.id); subs = []; }
      }
      for (const k of subs) {
        const bs = k.bond.order === 2 ? '=' : k.bond.order === 3 ? '≡' : '';
        const txt = branch(k.atom.id, id);
        if (k.atom.el === 'O' && k.bond.order === 2) s = s.replace(/^C/, 'C') + '';
        s += '(' + bs + txt + ')';
      }
      if (i > 0) {
        const b = m.bondBetween(main[i - 1], id);
        out += b.order === 2 ? '=' : b.order === 3 ? '≡' : '-';
      }
      out += s + tail;
    });
    // simplificaciones habituales
    out = out.replace(/C\(=O\)\(O-(.+)\)$/, 'COO-$1');
    return out.replace(/C\(=O\)\(OH\)/g, 'COOH').replace(/C\(=O\)OH/g, 'COOH').replace(/CH\(=O\)/g, 'CHO').replace(/C\(OH\)\(=O\)/g, 'COOH').replace(/\(=O\)/g, 'O');
  }
  function longestPath(m) {
    const far = s => {
      const dist = new Map([[s, 0]]); const prev = new Map([[s, null]]); const q = [s]; let last = s;
      while (q.length) { const u = q.shift(); last = u; for (const v of m.neighborIds(u)) if (!dist.has(v)) { dist.set(v, dist.get(u) + 1); prev.set(v, u); q.push(v); } }
      return { last, prev };
    };
    const start = (m.atoms.find(a => a.el === 'C') || m.atoms[0]).id;
    const a = far(start).last; const r = far(a);
    const out = []; let c = r.last; while (c != null) { out.push(c); c = r.prev.get(c); }
    return out;
  }

  SQ.Namer = { name, perceive, families, stem, normalize, condensed, FUNC_LABEL, PRIORITY, radicalName, substituentName, KNOWN_RADICALS, MULT, HALO, schoolAlpha, iupacAlpha, longestPath };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ;
})(typeof window !== 'undefined' ? window : globalThis);
