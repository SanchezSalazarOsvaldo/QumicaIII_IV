/* Analizador de nombres: nombre (español, estilo del curso o IUPAC, o común) → estructura.
 * También contiene el validador de nombres escritos por el alumno. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const N = () => SQ.Namer;

  // ------------------------------------------------------------------ normalización conservando la sintaxis
  function prep(s) {
    return String(s || '').replace(/(^|[\d\-(,\s])n-(?=[a-z])/g, '$1').toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[´`'’]/g, '')
      .replace(/[–—−]/g, '-')
      .replace(/\s*-\s*/g, '-')
      .replace(/\s*,\s*/g, ',')
      .replace(/\s+/g, ' ').trim()
      .replace(/\bfluor(?!o|u)/g, 'fluoro')
      .replace(/iodo/g, 'yodo')
      .replace(/\borto-/g, 'o-').replace(/\bmeta-/g, 'm-').replace(/\bpara-/g, 'p-')
      .replace(/(^|[\d\-(,\s])(terc|tert|t)-(?=[a-z])/g, '$1ter')
      .replace(/(^|[\d\-(,\s])terc(?=[a-z])/g, '$1ter')
      .replace(/(^|[\d\-(,\s])tert(?=[a-z])/g, '$1ter')
      .replace(/(^|[\d\-(,\s])(sec|iso|neo)-/g, '$1$2')
      .replace(/\bamil/g, 'pentil').replace(/isopentil/g, 'isopentil')
      .replace(/teramil|terpentil/g, 'terpentil')
      .replace(/secamil/g, 'secpentil')
      .replace(/isoamil/g, 'isopentil')
      .replace(/neoamil/g, 'neopentil')
      .replace(/icos/g, 'icos')
      .replace(/\s*\(\s*/g, '(').replace(/\s*\)\s*/g, ')');
  }

  // ------------------------------------------------------------------ léxico
  const ROOTS = [];
  for (let n = 1; n <= 60; n++) {
    const a = N().stem(n, { eicosa: true }), b = N().stem(n, { eicosa: false });
    ROOTS.push([a, n]); if (b !== a) ROOTS.push([b, n]);
  }
  ROOTS.push(['un' + 'pentacont', 51]);
  ROOTS.sort((x, y) => y[0].length - x[0].length);

  const MULTS = [['tetrakis', 4], ['tris', 3], ['bis', 2], ['deca', 10], ['nona', 9], ['octa', 8], ['hepta', 7], ['hexa', 6], ['penta', 5], ['tetra', 4], ['tri', 3], ['di', 2]];

  // radicales simples → SMILES (el primer átomo es el punto de unión)
  const SUBS = {
    isopropil: 'C(C)C', isobutil: 'CC(C)C', secbutil: 'C(C)CC', terbutil: 'C(C)(C)C', isopentil: 'CCC(C)C', neopentil: 'CC(C)(C)C',
    terpentil: 'C(C)(C)CC', secpentil: 'C(C)CCC', isohexil: 'CCCC(C)C', vinil: 'C=C', etenil: 'C=C', alil: 'CC=C', etinil: 'C#C', isopropenil: 'C(=C)C',
    fenil: 'c1ccccc1', bencil: 'Cc1ccccc1', fluoro: 'F', cloro: 'Cl', bromo: 'Br', yodo: 'I', nitro: '[N+](=O)[O-]', amino: 'N', hidroxi: 'O', oxo: '=O',
    formil: 'C=O', ciano: 'C#N', nitrilo: '#N', carboxi: 'C(=O)O', sulfo: 'S(=O)(=O)O', mercapto: 'S', sulfanil: 'S', carbamoil: 'C(=O)N',
    isopropoxi: 'OC(C)C', isobutoxi: 'OCC(C)C', secbutoxi: 'OC(C)CC', terbutoxi: 'OC(C)(C)C', isopentoxi: 'OCCC(C)C', neopentoxi: 'OCC(C)(C)C', terpentoxi: 'OC(C)(C)CC',
    fenoxi: 'Oc1ccccc1', benciloxi: 'OCc1ccccc1', metilen: '=C'
  };
  for (let n = 1; n <= 40; n++) {
    const c = 'C'.repeat(n);
    SUBS[N().stem(n) + 'il'] = c;
    SUBS[N().stem(n, { eicosa: false }) + 'il'] = c;
    if (n <= 12) {
      SUBS[N().stem(n) + 'oxi'] = 'O' + c;
      SUBS[N().stem(n) + 'iloxi'] = 'O' + c;
    }
    if (n <= 24) SUBS[N().stem(n) + 'anoiloxi'] = 'OC(=O)' + 'C'.repeat(n - 1);
    if (n >= 3 && n <= 8) SUBS['ciclo' + N().stem(n) + 'il'] = 'C1' + 'C'.repeat(n - 1) + '1';
  }
  const SUB_NAMES = Object.keys(SUBS).sort((a, b) => b.length - a.length);
  const ALKYL_NAMES = SUB_NAMES.filter(k => /il$/.test(k) && !/^(fenil|bencil|formil|carbamoil|sulfanil)$/.test(k));

  const METALS = { litio: ['Li', 1], sodio: ['Na', 1], potasio: ['K', 1], plata: ['Ag', 1], amonio: ['N', 1], magnesio: ['Mg', 2], calcio: ['Ca', 2], bario: ['Ba', 2], zinc: ['Zn', 2], cinc: ['Zn', 2], aluminio: ['Al', 3],
    cuproso: ['Cu', 1], cuprico: ['Cu', 2], ferroso: ['Fe', 2], ferrico: ['Fe', 3], plumboso: ['Pb', 2], plumbico: ['Pb', 4], estannoso: ['Sn', 2], estannico: ['Sn', 4], mercurioso: ['Hg', 1], mercurico: ['Hg', 2],
    auroso: ['Au', 1], aurico: ['Au', 3], niqueloso: ['Ni', 2], niquelico: ['Ni', 3], cobaltoso: ['Co', 2], cobaltico: ['Co', 3] };
  const STOCK = { cobre: 'Cu', hierro: 'Fe', plomo: 'Pb', estano: 'Sn', mercurio: 'Hg', oro: 'Au', niquel: 'Ni', cobalto: 'Co', manganeso: 'Mn', cromo: 'Cr', platino: 'Pt', paladio: 'Pd' };
  const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6 };

  const COMMON = {
    'acetona': 'CC(C)=O', 'dimetil cetona': 'CC(C)=O', 'formaldehido': 'C=O', 'formol': 'C=O', 'aldehido formico': 'C=O', 'acetaldehido': 'CC=O', 'aldehido acetico': 'CC=O', 'propionaldehido': 'CCC=O', 'butiraldehido': 'CCCC=O', 'valeraldehido': 'CCCCC=O',
    'etileno': 'C=C', 'propileno': 'CC=C', 'acetileno': 'C#C', 'isobutileno': 'CC(C)=C', 'butadieno': 'C=CC=C', 'isopreno': 'CC(=C)C=C', 'tetrafluoroetileno': 'FC(F)=C(F)F', 'acrilonitrilo': 'C=CC#N',
    'glicerol': 'OCC(O)CO', 'glicerina': 'OCC(O)CO', 'etilenglicol': 'OCCO', 'cloroformo': 'ClC(Cl)Cl', 'tetracloruro de carbono': 'ClC(Cl)(Cl)Cl', 'cloruro de metileno': 'ClCCl', 'cloruro de vinilo': 'ClC=C',
    'acido formico': 'OC=O', 'acido acetico': 'CC(O)=O', 'acido propionico': 'CCC(O)=O', 'acido butirico': 'CCCC(O)=O', 'acido valerico': 'CCCCC(O)=O', 'acido caproico': 'CCCCCC(O)=O', 'acido caprilico': 'CCCCCCCC(O)=O', 'acido caprico': 'CCCCCCCCCC(O)=O',
    'acido laurico': 'CCCCCCCCCCCC(O)=O', 'acido miristico': 'CCCCCCCCCCCCCC(O)=O', 'acido palmitico': 'CCCCCCCCCCCCCCCC(O)=O', 'acido estearico': 'CCCCCCCCCCCCCCCCCC(O)=O', 'acido oxalico': 'OC(=O)C(O)=O', 'acido malonico': 'OC(=O)CC(O)=O',
    'acido acrilico': 'C=CC(O)=O', 'acido metacrilico': 'CC(=C)C(O)=O', 'acido benzoico': 'OC(=O)c1ccccc1', 'acido bencensulfonico': 'OS(=O)(=O)c1ccccc1', 'acido salicilico': 'OC(=O)c1ccccc1O',
    'benceno': 'c1ccccc1', 'tolueno': 'Cc1ccccc1', 'fenol': 'Oc1ccccc1', 'anilina': 'Nc1ccccc1', 'estireno': 'C=Cc1ccccc1', 'cumeno': 'CC(C)c1ccccc1', 'benzaldehido': 'O=Cc1ccccc1', 'benzamida': 'NC(=O)c1ccccc1', 'benzonitrilo': 'N#Cc1ccccc1', 'fenilmetanol': 'OCc1ccccc1',
    'o-xileno': 'Cc1ccccc1C', 'm-xileno': 'Cc1cccc(C)c1', 'p-xileno': 'Cc1ccc(C)cc1', 'catecol': 'Oc1ccccc1O', 'resorcinol': 'Oc1cccc(O)c1', 'hidroquinona': 'Oc1ccc(O)cc1', 'tnt': 'Cc1c(cc(cc1[N+](=O)[O-])[N+](=O)[O-])[N+](=O)[O-]',
    'acetofenona': 'CC(=O)c1ccccc1', 'o-toluidina': 'Cc1ccccc1N', 'm-toluidina': 'Cc1cccc(N)c1', 'p-toluidina': 'Cc1ccc(N)cc1', 'o-cresol': 'Cc1ccccc1O', 'm-cresol': 'Cc1cccc(O)c1', 'p-cresol': 'Cc1ccc(O)cc1', 'alcohol bencilico': 'OCc1ccccc1', 'tripalmitina': 'CCCCCCCCCCCCCCCC(=O)OCC(OC(=O)CCCCCCCCCCCCCCC)COC(=O)CCCCCCCCCCCCCCC', 'triestearina': 'CCCCCCCCCCCCCCCCCC(=O)OCC(OC(=O)CCCCCCCCCCCCCCCCC)COC(=O)CCCCCCCCCCCCCCCCC',
    'metacrilato de metilo': 'CC(=C)C(=O)OC', 'acrilato de metilo': 'C=CC(=O)OC', 'acetato de vinilo': 'CC(=O)OC=C', 'nitrobenceno': '[O-][N+](=O)c1ccccc1', 'urea': 'NC(N)=O'
  };
  const COMMON_ANION = { formiato: 1, acetato: 2, propionato: 3, butirato: 4, valerato: 5, palmitato: 16, estearato: 18, benzoato: 'b' };
  const ALCOHOL_ADJ = { metilico: 'metil', etilico: 'etil', propilico: 'propil', isopropilico: 'isopropil', butilico: 'butil', secbutilico: 'secbutil', isobutilico: 'isobutil', terbutilico: 'terbutil', pentilico: 'pentil', isopentilico: 'isopentil', neopentilico: 'neopentil', terpentilico: 'terpentil', secpentilico: 'secpentil', hexilico: 'hexil', vinilico: 'vinil', alilico: 'alil', bencilico: 'bencil' };
  const HAL = { fluoruro: 'F', cloruro: 'Cl', bromuro: 'Br', yoduro: 'I' };

  // ------------------------------------------------------------------ utilidades de construcción
  function frag(smi) { return SQ.Smiles.parse(smi, { layout: false }); }
  function attach(m, atomId, smi) {
    const ord = smi.startsWith('=') ? 2 : smi.startsWith('#') ? 3 : 1;
    const f = frag(ord > 1 ? smi.slice(1) : smi);
    const map = m.merge(f);
    const first = map.get(f.atoms[0].id);
    m.addBond(atomId, first, ord);
    return first;
  }
  function err(msg) { const e = new Error(msg); e.userMsg = true; return e; }

  // ------------------------------------------------------------------ cola del padre: raíz + insaturación + sufijo
  const TAIL_RE = /^(a)?(?:-?([\d,]+)-)?(di|tri|tetra)?(an|en|in)(?:(?:-?([\d,]+)-)?(di|tri)?(in))?(o)?(?:-?([\d,]+)-)?(di|tri|tetra)?(ol|al|ona|oico|amida|amina|oato|nitrilo|carboxilico|carbaldehido|carboxamida|carboxilato|sulfonico)?$/;

  function parseTail(rest) {
    const m = TAIL_RE.exec(rest);
    if (!m) return null;
    const [, , locU1, multU1, u1, locU2, multU2, u2, , locS, multS, suf] = m;
    const t = { dbl: [], tri: [], dblN: 0, triN: 0, suffix: suf || null, sufLocs: null, sufN: 1, rawUnsatLocs: null };
    const cnt = mu => ({ di: 2, tri: 3, tetra: 4 }[mu] || 1);
    if (u1 === 'en') { t.dblN = cnt(multU1); t.dbl = locU1 ? locU1.split(',').map(Number) : null; }
    if (u1 === 'in') { t.triN = cnt(multU1); t.tri = locU1 ? locU1.split(',').map(Number) : null; }
    if (u2 === 'in') { t.triN = cnt(multU2); t.tri = locU2 ? locU2.split(',').map(Number) : null; }
    if (u1 === 'an' && locU1) return null;
    if (suf) { t.sufN = cnt(multS); t.sufLocs = locS ? locS.split(',').map(Number) : null; }
    if (!suf && multS) return null;
    if (u1 === 'an' && !suf && !m[8]) return null; // "an" solo no es nombre
    return t;
  }

  /** Busca la raíz del compuesto en la parte final. */
  function splitParent(s) {
    const out = [];
    for (let i = s.length - 1; i >= 0; i--) {
      for (const [r, n] of ROOTS) {
        if (!s.startsWith(r, i)) continue;
        const tail = parseTail(s.slice(i + r.length));
        if (!tail) continue;
        let pre = s.slice(0, i).replace(/-$/, '');
        if (/\d$/.test(pre)) pre += '-';
        let cyclo = false;
        if (pre.endsWith('ciclo')) { cyclo = true; pre = pre.slice(0, -5); }
        let lead = null;
        const lm = /(?:^|-)([\d,]+)-$/.exec(pre);
        if (lm) { lead = lm[1].split(',').map(Number); pre = pre.slice(0, pre.length - lm[1].length - 1).replace(/-$/, ''); }
        out.push({ pre, n, cyclo, lead, tail, rootStr: r });
      }
    }
    return out;
  }

  // ------------------------------------------------------------------ prefijos
  function parsePrefixes(str) {
    const results = [];
    const go = (i, acc) => {
      if (results.length) return;
      if (i >= str.length) { results.push(acc.slice()); return; }
      let j = i;
      if (str[j] === '-') j++;
      let locs = null, omp = null;
      const lm = /^((?:\d+|n)(?:,(?:\d+|n))*)-/.exec(str.slice(j));
      const om = /^([omp])-/.exec(str.slice(j));
      if (lm) { locs = lm[1].split(',').map(x => (x === 'n' ? 'N' : Number(x))); j += lm[0].length; }
      else if (om) { omp = om[1]; j += 2; }
      // opciones de multiplicador
      const multOpts = [[null, 1]];
      for (const [mu, k] of MULTS) if (str.startsWith(mu, j)) multOpts.push([mu, k]);
      // intentar primero sin multiplicador (nombre más largo), luego con multiplicador
      for (const [mu, k] of multOpts) {
        const j2 = j + (mu ? mu.length : 0);
        const subs = matchSubstituent(str, j2);
        for (const sb of subs) {
          if (locs && locs.length !== k && !(omp)) continue;
          if (mu && ['bis', 'tris', 'tetrakis'].includes(mu) && !sb.complex) continue;
          acc.push({ locs, omp, count: k, sub: sb });
          go(sb.end, acc);
          acc.pop();
          if (results.length) return;
        }
      }
    };
    go(0, []);
    return results[0] || null;
  }

  function matchSubstituent(str, j) {
    const out = [];
    if (str[j] === '(') {
      let depth = 0, k = j;
      for (; k < str.length; k++) { if (str[k] === '(') depth++; if (str[k] === ')') { depth--; if (!depth) break; } }
      const inner = str.slice(j + 1, k);
      const cs = complexSub(inner);
      if (cs) out.push(Object.assign({ end: k + 1, complex: true }, cs));
      return out;
    }
    // aminas N-sustituidas sin paréntesis: "etilmetilamino"
    const am = /^((?:(?:di|tri)?[a-z]+?il)+)amino/.exec(str.slice(j));
    if (am) {
      const cs = complexSub(am[0]);
      if (cs) out.push(Object.assign({ end: j + am[0].length, complex: true }, cs));
    }
    for (const nm of SUB_NAMES) if (str.startsWith(nm, j)) out.push({ name: nm, smi: SUBS[nm], end: j + nm.length });
    return out;
  }

  /** Sustituyente complejo: (2-metilbutil), (dimetilamino), (2-metilpropoxi), (4-clorofenil)… */
  function complexSub(inner) {
    if (SUBS[inner]) return { name: inner, smi: SUBS[inner] };
    if (/amino$/.test(inner)) {
      const rads = inner.slice(0, -5);
      if (!rads) return { name: 'amino', smi: 'N' };
      const parts = parsePrefixes(rads);
      if (!parts || parts.some(p => p.locs)) return null;
      let smi = 'N';
      parts.forEach(p => { for (let i = 0; i < p.count; i++) smi += '(' + p.sub.smi + ')'; });
      return { name: inner, smi };
    }
    if (/oxi$/.test(inner)) {
      const r = complexSub(inner.slice(0, -3) + 'il');
      if (r) return { name: inner, smi: 'O' + r.smi };
      return null;
    }
    if (/fenil$/.test(inner) || /ciclo[a-z]+il$/.test(inner)) {
      const isPh = /fenil$/.test(inner);
      const base = isPh ? 'fenil' : /ciclo[a-z]+il$/.exec(inner)[0];
      const pre = inner.slice(0, inner.length - base.length);
      const m = isPh ? frag('c1ccccc1') : frag(SUBS[base]);
      const ring = m.atoms.map(a => a.id);
      if (pre) {
        const pp = parsePrefixes(pre);
        if (!pp) return null;
        applyPrefixes(m, ring, pp, { ring: true });
      }
      return { name: inner, mol: m, attachIdx: 0 };
    }
    // radical alquilo complejo: prefijos + raíz + (insat) + il  (unión en C1 o en el localizador final)
    const mm = /^(.*?)((?:\d+(?:,\d+)*-)?)il$/.exec(inner);
    if (!mm) return null;
    const body = inner.replace(/-?(\d+)-il$/, '').replace(/il$/, '');
    const attachLoc = /-(\d+)-il$/.exec(inner) ? Number(/-(\d+)-il$/.exec(inner)[1]) : 1;
    // probar raíces al final del cuerpo
    for (let i = body.length - 1; i >= 0; i--) {
      for (const [r, n] of ROOTS) {
        if (!body.startsWith(r, i)) continue;
        const rest = body.slice(i + r.length);
        let dbl = [], tri = [];
        if (rest) {
          const um = /^(a)?-?([\d,]+)?-?(di)?(en|in)$/.exec(rest);
          if (!um) continue;
          const locs = um[2] ? um[2].split(',').map(Number) : [1];
          if (um[4] === 'en') dbl = locs; else tri = locs;
        }
        let pre = body.slice(0, i);
        let lead = null;
        const lm = /(?:^|-)([\d,]+)-$/.exec(pre);
        if (lm) { lead = lm[1].split(',').map(Number); pre = pre.slice(0, pre.length - lm[1].length - 1).replace(/-$/, ''); }
        if (lead && rest && !/\d/.test(rest)) { if (dbl.length) dbl = lead; else tri = lead; }
        const pp = pre ? parsePrefixes(pre) : [];
        if (pre && !pp) continue;
        const m = new SQ.Molecule();
        const chain = [];
        for (let k = 0; k < n; k++) { const a = m.addAtom('C'); if (k) m.addBond(chain[k - 1], a.id, 1); chain.push(a.id); }
        dbl.forEach(l => { if (chain[l]) m.bondBetween(chain[l - 1], chain[l]).order = 2; });
        tri.forEach(l => { if (chain[l]) m.bondBetween(chain[l - 1], chain[l]).order = 3; });
        try { applyPrefixes(m, chain, pp, {}); } catch (e) { continue; }
        // reordenar para que el átomo de unión sea el primero
        return { name: inner, mol: m, attachId: chain[attachLoc - 1] };
      }
    }
    return null;
  }

  /** Agrega los prefijos a la estructura. chain: ids en orden (C1…Cn). */
  function applyPrefixes(m, chain, prefixes, ctx) {
    const n = chain.length;
    const placed = [];
    for (const p of prefixes) {
      let locs = p.locs;
      if (p.omp) {
        const d = { o: 2, m: 3, p: 4 }[p.omp];
        if (ctx.benzParentHas1) locs = [d];
        else locs = p.count === 2 ? [1, d] : [1];
        if (p.omp && !ctx.benzParentHas1 && p.count === 1) {
          // "p-bromoyodobenceno": dos sustituyentes distintos seguidos
          p._ompPending = d;
        }
      }
      if (!locs) locs = null;
      for (let k = 0; k < p.count; k++) {
        let loc = locs ? locs[k] : null;
        placed.push({ p, loc });
      }
    }
    // o/m/p con dos sustituyentes diferentes: "p-bromoyodo"
    for (let i = 0; i < placed.length; i++) {
      const it = placed[i];
      if (it.p._ompPending && i + 1 < placed.length && !placed[i + 1].p.locs && !placed[i + 1].p.omp) {
        placed[i + 1].loc = it.p._ompPending;
      }
    }
    // localizadores por omisión
    const freeVal = id => m.allowedValence(m.atom(id)) - m.bondOrderSum(id);
    for (const it of placed) {
      if (it.loc == null) {
        const isAlkyl = /il$/.test(it.p.sub.name || '') && !/fenil|bencil/.test(it.p.sub.name || '');
        const start = ctx.ring ? 1 : (isAlkyl && n >= 3 ? 2 : 1);
        let l = start;
        while (l <= n && freeVal(chain[l - 1]) < 1) l++;
        it.loc = l <= n ? l : start;
      }
    }
    for (const it of placed) {
      let target;
      if (it.loc === 'N') {
        target = ctx.amineN;
        if (target == null) throw err('Se usó "N-" pero el compuesto no es una amina/amida');
      } else {
        if (it.loc < 1 || it.loc > n) throw err(`El localizador ${it.loc} no existe en una cadena de ${n} carbonos`);
        target = chain[it.loc - 1];
      }
      const sb = it.p.sub;
      if (sb.mol) {
        const map = m.merge(sb.mol);
        const att = sb.attachId != null ? map.get(sb.attachId) : map.get(sb.mol.atoms[sb.attachIdx || 0].id);
        m.addBond(target, att, 1);
      } else attach(m, target, sb.smi);
    }
  }

  // ------------------------------------------------------------------ análisis sustitutivo
  const BENZ_PARENTS = {
    benceno: { smi: 'c1ccccc1', has1: false }, tolueno: { smi: 'Cc1ccccc1', has1: true }, fenol: { smi: 'Oc1ccccc1', has1: true }, anilina: { smi: 'Nc1ccccc1', has1: true },
    estireno: { smi: 'C=Cc1ccccc1', has1: true }, cumeno: { smi: 'CC(C)c1ccccc1', has1: true }, benzaldehido: { smi: 'O=Cc1ccccc1', has1: true }, benzamida: { smi: 'NC(=O)c1ccccc1', has1: true }, benzonitrilo: { smi: 'N#Cc1ccccc1', has1: true },
    benzoico: { smi: 'OC(=O)c1ccccc1', has1: true, acid: true }, bencensulfonico: { smi: 'OS(=O)(=O)c1ccccc1', has1: true, acid: true }, benzoato: { smi: 'OC(=O)c1ccccc1', has1: true, anion: true },
    nitrobenceno: { smi: '[O-][N+](=O)c1ccccc1', has1: true }, xileno: { smi: 'Cc1ccccc1', has1: true, xyl: true }
  };

  function ringOrderOf(m, startAtom) {
    // recorrido del anillo bencénico desde startAtom
    const ring = m.benzeneRings()[0];
    const i = ring.indexOf(startAtom);
    return ring.slice(i).concat(ring.slice(0, i));
  }

  function parseBenzene(s) {
    for (const key of Object.keys(BENZ_PARENTS).sort((a, b) => b.length - a.length)) {
      if (!s.endsWith(key)) continue;
      const pre = s.slice(0, s.length - key.length).replace(/-$/, '');
      const par = BENZ_PARENTS[key];
      const m = frag(par.smi);
      const ring = m.benzeneRings()[0];
      // átomo 1: el anillo unido al grupo que da nombre
      let c1 = ring[0];
      if (par.has1) c1 = ring.find(id => m.neighbors(id).some(n => !ring.includes(n.atom.id)));
      const order = ringOrderOf(m, c1);
      if (pre) {
        const pp = parsePrefixes(pre);
        if (!pp) continue;
        applyPrefixes(m, order, pp, { ring: true, benzParentHas1: par.has1 });
        // validar: no poner sustituyentes en C1 si el padre ya lo ocupa
        if (par.has1 && pp.some(p => p.locs && p.locs.includes(1))) throw err('En un derivado de ' + key + ' el carbono 1 ya está ocupado por el grupo que da nombre');
      }
      return { mol: m, info: { parentType: 'benceno', parentName: key, parentLength: 6, prefixes: pre ? parsePrefixes(pre) : [] } };
    }
    return null;
  }

  function buildSubstitutive(s, opts = {}) {
    const splits = splitParent(s);
    let lastErr = null;
    for (const sp of splits) {
      const pp = sp.pre ? parsePrefixes(sp.pre) : [];
      if (sp.pre && !pp) continue;
      try {
        const res = buildFromSplit(sp, pp, opts);
        if (res) return res;
      } catch (e) { lastErr = e; if (!e.userMsg) throw e; }
    }
    if (lastErr) throw lastErr;
    return null;
  }

  function buildFromSplit(sp, pp, opts) {
    const { n, cyclo, tail } = sp;
    let lead = sp.lead;
    const m = new SQ.Molecule();
    const chain = [];
    for (let k = 0; k < n; k++) { const a = m.addAtom('C'); if (k) m.addBond(chain[k - 1], a.id, 1); chain.push(a.id); }
    if (cyclo) { if (n < 3) throw err('Un ciclo necesita al menos 3 carbonos'); m.addBond(chain[n - 1], chain[0], 1); }
    // asignar localizadores iniciales (estilo curso)
    let dbl = tail.dbl, tri = tail.tri, sufLocs = tail.sufLocs;
    const needsU = (tail.dblN && !dbl) || (tail.triN && !tri);
    if (lead) {
      if (tail.dblN && !dbl) { dbl = lead; lead = null; }
      else if (tail.triN && !tri) { tri = lead; lead = null; }
      else if (tail.suffix && !sufLocs) { sufLocs = lead; lead = null; }
      if (lead) throw err('Hay localizadores que no corresponden a ningún grupo: ' + lead.join(','));
    }
    const defLocs = (k, first) => { const out = []; for (let i = 0; i < k; i++) out.push(first + 2 * i); return out; };
    const termSuf = ['al', 'oico', 'amida', 'oato', 'nitrilo'].includes(tail.suffix);
    if (tail.dblN && !dbl) dbl = defLocs(tail.dblN, termSuf && !cyclo ? 2 : 1);
    if (tail.triN && !tri) tri = tail.dblN ? defLocs(tail.triN, (dbl[dbl.length - 1] || 1) + 2) : defLocs(tail.triN, 1);
    if (dbl && dbl.length !== tail.dblN) throw err('El número de localizadores no coincide con el multiplicador del doble enlace');
    if (tri && tri.length !== tail.triN) throw err('El número de localizadores no coincide con el multiplicador del triple enlace');
    const setOrder = (l, o) => {
      if (l < 1 || l > n || (l === n && !cyclo)) throw err(`No puede haber un enlace múltiple en la posición ${l} de una cadena de ${n} carbonos`);
      const b = m.bondBetween(chain[l - 1], chain[l % n]);
      b.order = o;
    };
    (dbl || []).forEach(l => setOrder(l, 2));
    (tri || []).forEach(l => setOrder(l, 3));
    // sufijo
    const suf = tail.suffix;
    let amineN = null;
    let acidO = [];
    if (suf) {
      const k = tail.sufN;
      const terminal = ['al', 'oico', 'amida', 'oato', 'nitrilo'].includes(suf);
      if (!sufLocs) {
        if (terminal) sufLocs = k === 2 ? [1, n] : [1];
        else if (suf === 'ona') sufLocs = (cyclo || n === 2) ? Array.from({ length: k }, (_, i) => 1 + i) : Array.from({ length: k }, (_, i) => 2 + i);
        else if (['carboxilico', 'carbaldehido', 'carboxamida', 'carboxilato'].includes(suf)) sufLocs = k === 2 ? [1, 2] : [1];
        else sufLocs = k === 1 ? [1] : Array.from({ length: k }, (_, i) => i + 1);
      }
      if (sufLocs.length !== k) throw err('El número de localizadores del sufijo no coincide con el multiplicador');
      for (const l of sufLocs) {
        if (l < 1 || l > n) throw err(`Localizador ${l} fuera de la cadena`);
        const c = chain[l - 1];
        if (terminal && !cyclo && l !== 1 && l !== n) throw err(`El grupo -${suf} siempre está en un extremo (carbono 1)`);
        switch (suf) {
          case 'ol': attach(m, c, 'O'); break;
          case 'ona': attach(m, c, '=O'); break;
          case 'al': attach(m, c, '=O'); break;
          case 'oico': case 'oato': attach(m, c, '=O'); acidO.push(attach(m, c, 'O')); break;
          case 'amida': attach(m, c, '=O'); amineN = attach(m, c, 'N'); break;
          case 'amina': amineN = attach(m, c, 'N'); break;
          case 'nitrilo': attach(m, c, '#N'); break;
          case 'carboxilico': case 'carboxilato': { const x = attach(m, c, 'C(=O)O'); acidO.push(m.neighbors(x).find(q => q.atom.el === 'O' && q.bond.order === 1).atom.id); break; }
          case 'carbaldehido': attach(m, c, 'C=O'); break;
          case 'carboxamida': { const x = attach(m, c, 'C(=O)N'); amineN = m.neighbors(x).find(q => q.atom.el === 'N').atom.id; break; }
          case 'sulfonico': attach(m, c, 'S(=O)(=O)O'); break;
        }
      }
    }
    applyPrefixes(m, chain, pp, { amineN, ring: cyclo });
    return { mol: m, acidO, info: { parentType: cyclo ? 'ciclo' : 'cadena', parentLength: n, suffix: suf, dbl: dbl || [], tri: tri || [], sufLocs: sufLocs || [], prefixes: pp } };
  }

  // ------------------------------------------------------------------ API principal
  function parse(name) {
    try {
      const s = prep(name);
      if (!s) throw err('Escribe un nombre');
      const r = parseInner(s);
      if (!r) throw err('No reconozco ese nombre. Revisa la ortografía, los localizadores y los guiones.');
      const issues = r.mol.validate();
      if (issues.length) throw err('El nombre describe una estructura imposible: ' + issues[0].msg + '.');
      SQ.Layout.layout(r.mol);
      return { ok: true, mol: r.mol, info: r.info || {} };
    } catch (e) {
      if (e.userMsg) return { ok: false, error: e.message };
      return { ok: false, error: 'No reconozco ese nombre (' + e.message + ').' };
    }
  }

  function parseInner(s) {
    if (COMMON[s]) return { mol: frag(COMMON[s]), info: { common: true } };
    // ácidos
    let mm;
    if ((mm = /^acido (.+)$/.exec(s))) {
      const rest = mm[1];
      const b = parseBenzene(rest);
      if (b) return b;
      if (!/(oico|carboxilico|sulfonico)$/.test(rest)) throw err('Los ácidos carboxílicos terminan en "-oico"');
      return buildSubstitutive(rest);
    }
    // alcoholes comunes
    if ((mm = /^alcohol ([a-z]+)$/.exec(s))) {
      const r = ALCOHOL_ADJ[mm[1]];
      if (!r) throw err('Alcohol común no reconocido: ' + mm[1]);
      const m = frag(SUBS[r]); attach(m, m.atoms[0].id, 'O');
      return { mol: m, info: { common: true } };
    }
    // halogenuros: cloruro de metilo
    if ((mm = /^(fluoruro|cloruro|bromuro|yoduro) de ([a-z()\-\d,]+)o$/.exec(s))) {
      const sb = matchSubstituent(mm[2], 0).find(x => x.end === mm[2].length) || complexSubOrNull(mm[2]);
      if (!sb) throw err('Radical no reconocido: ' + mm[2]);
      const m = sb.mol ? sb.mol : frag(sb.smi);
      const at = sb.attachId != null ? sb.attachId : m.atoms[0].id;
      attach(m, at, HAL[mm[1]]);
      return { mol: m, info: { common: true } };
    }
    // ésteres y sales: "...ato de ..."
    if ((mm = /^(tri|di)?([a-z0-9,()\-]+?)ato (de )?([a-z0-9,()\-]+)$/.exec(s))) return esterOrSalt(mm[1], mm[2] + 'ato', mm[4], !!mm[3]);
    // éteres comunes
    if ((mm = /^(.+) eter$/.exec(s)) || (mm = /^eter (.+)ilico$/.exec(s))) {
      let txt = mm[1].replace(/ /g, '');
      if (/^eter/.test(s)) txt = txt + 'il';
      const pp = parsePrefixes(txt);
      if (!pp || pp.some(p => p.locs)) throw err('Éter no reconocido');
      const rads = [];
      pp.forEach(p => { for (let i = 0; i < p.count; i++) rads.push(p.sub); });
      if (rads.length === 1) rads.push(rads[0]);
      if (rads.length !== 2) throw err('Un éter tiene dos radicales');
      return { mol: joinRads(rads, 'O'), info: { common: true } };
    }
    // cetonas comunes
    if ((mm = /^(.+) cetona$/.exec(s))) {
      const pp = parsePrefixes(mm[1].replace(/ /g, ''));
      if (!pp) throw err('Cetona no reconocida');
      const rads = []; pp.forEach(p => { for (let i = 0; i < p.count; i++) rads.push(p.sub); });
      if (rads.length !== 2) throw err('Una cetona común lleva dos radicales');
      return { mol: joinRads(rads, 'C(=O)'), info: { common: true } };
    }
    // aminas comunes: metilamina, dietilamina, etilmetilamina
    if ((mm = /^([a-z]+il)amina$/.exec(s))) {
      const pp = parsePrefixes(mm[1]);
      if (pp && !pp.some(p => p.locs)) {
        const rads = []; pp.forEach(p => { for (let i = 0; i < p.count; i++) rads.push(p.sub); });
        if (rads.length >= 1 && rads.length <= 3) return { mol: joinRads(rads, 'N'), info: { common: true } };
      }
    }
    const b = parseBenzene(s);
    if (b) return b;
    const r = buildSubstitutive(s);
    if (r) return r;
    return null;
  }
  function complexSubOrNull(x) { try { return complexSub(x.replace(/[()]/g, '')); } catch (e) { return null; } }
  /** Une radicales a un centro (O de éter, C=O de cetona, N de amina) por su primer átomo. */
  function joinRads(rads, center) {
    const m = frag(center);
    const c = m.atoms[0].id;
    rads.forEach(r => attach(m, c, radSmi(r)));
    return m;
  }
  function radSmi(sb) {
    if (sb.smi) return sb.smi.startsWith('c1') ? sb.smi : sb.smi;
    throw err('Radical complejo no soportado aquí');
  }

  function esterOrSalt(tri, acidPart, tailWord, hasDe) {
    // parte ácida
    let acid;
    const base = acidPart.replace(/ato$/, '');
    if (COMMON_ANION[acidPart] === 'b') acid = { mol: frag('OC(=O)c1ccccc1') };
    else if (COMMON_ANION[acidPart]) acid = { mol: frag('C'.repeat(COMMON_ANION[acidPart] - 1) + 'C(=O)O') };
    else if (/benzoato$/.test(acidPart)) { const b = parseBenzene(acidPart); if (!b) throw err('Benzoato no reconocido'); acid = b; }
    else {
      acid = buildSubstitutive(acidPart);
      if (!acid || !['oato', 'carboxilato'].includes(acid.info.suffix)) throw err('La parte ácida de un éster/sal termina en "-oato"');
    }
    const m = acid.mol;
    const acidOs = acid.acidO && acid.acidO.length ? acid.acidO : m.atoms.filter(a => a.el === 'O' && m.degree(a.id) === 1 && m.neighbors(a.id)[0].bond.order === 1 && m.neighbors(a.id)[0].atom.el === 'C' && m.neighbors(m.neighbors(a.id)[0].atom.id).some(x => x.atom.el === 'O' && x.bond.order === 2)).map(a => a.id);
    if (!acidOs.length) throw err('No se encontró el grupo carboxilo');
    // metal
    let metal = null;
    const t = tailWord;
    if (METALS[t]) metal = METALS[t];
    else {
      const sm = /^([a-z]+)\(?(i|ii|iii|iv|v|vi)\)?$/.exec(t);
      if (sm && STOCK[sm[1]]) metal = [STOCK[sm[1]], ROMAN[sm[2]]];
      else if (STOCK[t]) metal = [STOCK[t], (SQ.Elements.METAL_NOX[STOCK[t]] || [1])[0]];
    }
    if (metal) {
      const [el, nox] = metal;
      if (el === 'N') { // amonio
        const o = acidOs[0]; m.atom(o).charge = -1; const Nn = m.addAtom('N', 0, 0, { charge: 1 }); Nn.noH = false;
        return { mol: m, info: { parentType: 'sal', salt: true } };
      }
      const M = m.addAtom(el);
      m.addBond(acidOs[0], M.id, 1);
      for (let k = 1; k < nox; k++) {
        const copy = acid.mol === m ? null : null;
        const again = COMMON_ANION[acidPart] ? frag(COMMON_ANION[acidPart] === 'b' ? 'OC(=O)c1ccccc1' : 'C'.repeat(COMMON_ANION[acidPart] - 1) + 'C(=O)O') : buildSubstitutive(acidPart).mol;
        const os = again.atoms.filter(a => a.el === 'O' && again.degree(a.id) === 1 && again.neighbors(a.id)[0].bond.order === 1);
        const map = m.merge(again);
        m.addBond(map.get(os[0].id), M.id, 1);
      }
      return { mol: m, info: { parentType: 'sal', salt: true, acidLength: acid.info ? acid.info.parentLength : null, prefixes: acid.info ? acid.info.prefixes : [] } };
    }
    if (!hasDe) throw err('Falta "de" antes del radical o metal');
    if (t === 'glicerilo') {
      // triglicérido
      const g = frag('C(O)C(O)CO');
      const gOs = g.atoms.filter(a => a.el === 'O').map(a => a.id);
      const res = new SQ.Molecule();
      const gm = res.merge(g);
      gOs.forEach(gO => {
        const a2 = COMMON_ANION[acidPart] ? frag('C'.repeat(COMMON_ANION[acidPart] - 1) + 'C(=O)O') : buildSubstitutive(acidPart).mol;
        const oh = a2.atoms.find(a => a.el === 'O' && a2.degree(a.id) === 1 && a2.neighbors(a.id)[0].bond.order === 1);
        const cId = a2.neighbors(oh.id)[0].atom.id;
        a2.removeAtom(oh.id);
        const mp = res.merge(a2);
        res.addBond(gm.get(gO), mp.get(cId), 1);
      });
      return { mol: res, info: { parentType: 'éster', common: true } };
    }
    // radical del alcohol: "etilo" → etil
    const radName = t.replace(/o$/, '');
    const sb = matchSubstituent(radName, 0).find(x => x.end === radName.length) || complexSubOrNull(radName);
    if (!sb) throw err('Radical del éster no reconocido: ' + t);
    if (sb.mol) {
      const map = m.merge(sb.mol);
      m.addBond(acidOs[0], map.get(sb.attachId != null ? sb.attachId : sb.mol.atoms[0].id), 1);
    } else attach(m, acidOs[0], sb.smi);
    return { mol: m, info: { parentType: 'éster', acidLength: acid.info ? acid.info.parentLength : null, prefixes: acid.info ? acid.info.prefixes : [], alkyl: radName } };
  }

  // ------------------------------------------------------------------ validador de nombres
  function locantsOf(str) {
    return (N().normalize(str).match(/\d+/g) || []).map(Number).filter(x => x !== 1).sort((a, b) => a - b).join(',');
  }

  /**
   * Compara el nombre escrito con la estructura.
   * status: 'correcto' | 'correcto-nota' | 'misma-estructura' | 'incorrecto' | 'no-reconocido'
   */
  function check(userName, mol) {
    const res = N().name(mol);
    if (!res.ok) return { status: 'error', message: res.error };
    const norm = N().normalize(userName);
    const accepted = [res.name, res.iupac, ...(res.alternatives || []), ...(res.common || [])].filter(Boolean);
    const acceptedNorm = accepted.map(x => N().normalize(x));
    if (acceptedNorm.includes(norm)) {
      const isCommon = (res.common || []).some(c => N().normalize(c) === norm);
      return { status: 'correcto', message: isCommon ? '¡Correcto! (nombre común)' : '¡Correcto!', expected: res.name, result: res };
    }
    const p = parse(userName);
    if (!p.ok) return { status: 'no-reconocido', message: p.error, expected: res.name, result: res };
    if (!p.mol.sameAs(mol)) {
      const theirs = N().name(p.mol);
      return { status: 'incorrecto', message: 'Ese nombre corresponde a otro compuesto' + (theirs.ok ? ` (${theirs.name})` : '') + '.', expected: res.name, parsed: p.mol, result: res };
    }
    // misma estructura: ¿qué cambia?
    const notes = [];
    if (p.info.parentLength && res.parent && res.parent.type === 'cadena' && p.info.parentType === 'cadena' && p.info.parentLength !== res.parent.length) {
      notes.push(`La cadena principal debe tener ${res.parent.length} carbonos (usaste ${p.info.parentLength}). Elige la cadena más larga que contenga al carbono funcional.`);
    }
    const mine = locantsOf(userName), good = [res.name, res.iupac, ...(res.alternatives || [])].map(locantsOf);
    if (!notes.length && !good.includes(mine)) notes.push('Revisa la numeración: los localizadores deben ser los más bajos posibles, empezando por el carbono funcional.');
    if (!notes.length) return { status: 'correcto-nota', message: 'Correcto. El orden o el formato difiere ligeramente del recomendado.', expected: res.name, result: res };
    return { status: 'misma-estructura', message: 'Tu nombre describe la misma estructura, pero no sigue las reglas. ' + notes.join(' '), expected: res.name, result: res };
  }

  SQ.Parser = { parse, check, prep };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ;
})(typeof window !== 'undefined' ? window : globalThis);
