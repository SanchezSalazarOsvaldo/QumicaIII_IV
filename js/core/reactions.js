/* Motor de reacciones orgánicas (Unidad 1 de Química III).
 * Cada reacción recibe moléculas y devuelve reactivos, productos, condiciones, intermedios y explicación. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const F = () => SQ.Formula;

  const T = text => ({ text });                 // especie inorgánica como texto (H2O, HBr…)
  const M = (mol, extra = {}) => Object.assign({ mol }, extra);
  const HAL_NAME = { F: 'flúor', Cl: 'cloro', Br: 'bromo', I: 'yodo' };
  const HX_NAME = { F: 'ácido fluorhídrico', Cl: 'ácido clorhídrico', Br: 'ácido bromhídrico', I: 'ácido yodhídrico' };

  function prepMol(m) { return m.heavy(); }
  function done(m) { SQ.Layout.layout(m); return m; }
  function uniq(list) {
    const seen = new Map();
    for (const it of list) { const k = it.mol.canonicalKey(); if (!seen.has(k)) seen.set(k, it); else seen.get(k).count = (seen.get(k).count || 1) + (it.count || 1); }
    return [...seen.values()];
  }
  function fail(msg) { return { ok: false, error: msg }; }
  function addAtom(m, to, el, order = 1) { const a = m.addAtom(el, 0, 0); m.addBond(to, a.id, order); return a; }
  const isC = (m, id) => m.atom(id).el === 'C';
  const ccBonds = (m, order) => m.bonds.filter(b => b.order === order && isC(m, b.a) && isC(m, b.b) && !(m.isAromaticAtom(b.a) && m.isAromaticAtom(b.b)));

  // ===================================================================== HIDROCARBUROS
  function descarboxilacion(mol) {
    const m = prepMol(mol);
    const g = SQ.Namer.perceive(m).filter(x => x.type === 'salt');
    const acids = SQ.Namer.perceive(m).filter(x => x.type === 'acid');
    if (!g.length) {
      if (acids.length) return fail('El método de Dumas usa la SAL de sodio del ácido (R–COONa), no el ácido. Convierte primero el ácido a su sal.');
      return fail('Se necesita una sal orgánica de sodio (R–COONa).');
    }
    const s = g[0];
    const p = m.clone();
    const metal = s.metal;
    [s.c, ...s.atoms, metal].filter(x => x != null).forEach(id => p.removeAtom(id));
    return {
      ok: true, type: 'Eliminación (descarboxilación)', rule: 'Método de Dumas',
      reactants: [M(mol), T('NaOH')], products: [M(done(p)), T('Na2CO3')],
      conditions: { above: 'CaO (cal sodada)', below: 'Δ' },
      explanation: ['La sal de sodio pierde el grupo carboxilato como Na₂CO₃ y el carbono unido a él recibe un hidrógeno.', 'El alcano obtenido tiene UN carbono menos que la sal de partida.', 'El CaO evita que la sosa se hidrate y se carbonate.']
    };
  }
  /** Sales de sodio que por Dumas dan un alcano dado. */
  function salesParaAlcano(alkane) {
    const m = prepMol(alkane);
    const out = [];
    for (const a of m.atoms) {
      if (a.el !== 'C' || m.implicitH(a) < 1) continue;
      const p = m.clone();
      const c = addAtom(p, a.id, 'C');
      addAtom(p, c.id, 'O', 2);
      const o = addAtom(p, c.id, 'O');
      addAtom(p, o.id, 'Na');
      out.push(M(done(p)));
    }
    return uniq(out);
  }

  function halogenacionAlcano(mol, X = 'Cl') {
    const m = prepMol(mol);
    if (ccBonds(m, 2).length || ccBonds(m, 3).length) return fail('Este compuesto es insaturado: los alquenos y alquinos dan reacciones de ADICIÓN con halógenos. Usa "Halogenación (adición)".');
    const prods = [];
    for (const a of m.atoms) {
      if (a.el !== 'C') continue;
      const h = m.implicitH(a);
      if (!h) continue;
      const p = m.clone(); addAtom(p, a.id, X);
      prods.push(M(p, { count: h }));
    }
    if (!prods.length) return fail('No hay hidrógenos sustituibles.');
    const list = uniq(prods).map(x => done(x.mol) && x);
    const total = list.reduce((s, x) => s + x.count, 0);
    list.forEach(x => { x.note = `${x.count} H equivalentes (${Math.round(100 * x.count / total)} % estadístico)`; });
    return {
      ok: true, type: 'Sustitución (radicales libres)', rule: 'Halogenación de alcanos',
      reactants: [M(mol), T(X + '2')], products: list.concat([T('H' + X)]),
      conditions: { above: 'luz UV (hν)', below: X === 'I' ? 'reacción reversible, muy lenta' : '' },
      explanation: [`Un átomo de ${HAL_NAME[X]} sustituye a un hidrógeno del alcano y se libera ${'H' + X}.`, 'El mecanismo es por radicales libres (ruptura homolítica del X₂ con luz UV): iniciación, propagación y terminación.', list.length > 1 ? `Se obtienen ${list.length} isómeros monohalogenados distintos (mezcla).` : 'Todos los hidrógenos son equivalentes: un solo producto monohalogenado.']
    };
  }

  function balanceCombustion(counts, incomplete) {
    const C = counts.C || 0, H = counts.H || 0, O = counts.O || 0;
    const N = counts.N || 0;
    const prodO = incomplete ? C + H / 2 : 2 * C + H / 2;
    let o2 = (prodO - O) / 2;
    // coeficientes enteros
    let k = 1;
    while (k < 8 && (!Number.isInteger(o2 * k) || !Number.isInteger(H / 2 * k) || !Number.isInteger(N / 2 * k))) k++;
    return { fuel: k, o2: o2 * k, co2: C * k, h2o: H / 2 * k, n2: N / 2 * k };
  }
  function combustion(mol, incomplete = false) {
    const m = prepMol(mol);
    const c = m.formulaCounts();
    if (!c.C) return fail('No hay carbono que quemar.');
    const extra = Object.keys(c).filter(k => !['C', 'H', 'O', 'N'].includes(k));
    if (extra.length) return fail('La calculadora de combustión solo admite compuestos de C, H, O (y N).');
    const b = balanceCombustion(c, incomplete);
    const prods = [Object.assign(T(incomplete ? 'CO' : 'CO2'), { coef: b.co2 }), Object.assign(T('H2O'), { coef: b.h2o })];
    if (b.n2) prods.push(Object.assign(T('N2'), { coef: b.n2 }));
    return {
      ok: true, type: incomplete ? 'Oxidación total incompleta (combustión con poco O₂)' : 'Oxidación total (combustión)', rule: 'Balanceo por tanteo: C, luego H, al final O',
      reactants: [M(mol, { coef: b.fuel }), Object.assign(T('O2'), { coef: b.o2 })], products: prods.concat([T('energía')]),
      conditions: { above: 'chispa o flama', below: 'Δ' },
      explanation: [
        `Fórmula molecular: ${F().toString(c)}.`,
        `1) Carbonos: ${c.C} → ${c.C} ${incomplete ? 'CO' : 'CO₂'}. 2) Hidrógenos: ${c.H || 0} → ${(c.H || 0) / 2} H₂O. 3) Oxígenos en productos: ${incomplete ? c.C : 2 * c.C} + ${(c.H || 0) / 2} = ${(incomplete ? c.C : 2 * c.C) + (c.H || 0) / 2}${c.O ? `; se restan ${c.O} del combustible` : ''}.`,
        b.fuel > 1 ? `Como el O₂ quedó fraccionario, se multiplicó todo por ${b.fuel}.` : 'Coeficientes ya enteros.',
        incomplete ? 'Con poco oxígeno se forma CO (monóxido de carbono), gas muy tóxico.' : 'Todos los hidrocarburos son combustibles: liberan energía al quemarse.'
      ]
    };
  }

  /** Desintegración térmica / cracking: todas las rupturas C–C posibles. */
  function cracking(mol) {
    const m = prepMol(mol);
    if (m.atoms.some(a => a.el !== 'C') || ccBonds(m, 2).length || ccBonds(m, 3).length || m.rings().length) return fail('El cracking se aplica a alcanos (solo C e H, enlaces sencillos, sin anillos).');
    const options = [];
    for (const b of m.bonds) {
      for (const [u, v] of [[b.a, b.b], [b.b, b.a]]) {
        const p = m.clone();
        p.removeBond(p.bondBetween(u, v).id);
        const comps = p.components();
        const compV = comps.find(c => c.includes(v));
        // el fragmento de v forma un alqueno: doble enlace v=w donde w tiene H
        const w = p.neighborIds(v).find(x => p.implicitH(x) > 0);
        if (!w) continue;
        if (compV.length < 2) continue;
        p.bondBetween(v, w).order = 2;
        const parts = p.splitComponents();
        const alkane = parts.find(x => x.atoms.some(a => a.id === u));
        const alkene = parts.find(x => x.atoms.some(a => a.id === v));
        const key = alkane.canonicalKey() + '|' + alkene.canonicalKey();
        if (!options.some(o => o.key === key)) options.push({ key, alkane: done(alkane), alkene: done(alkene) });
      }
    }
    if (!options.length) return fail('Este alcano es demasiado pequeño para fragmentarse en alcano + alqueno.');
    options.sort((a, b) => Math.abs(a.alkane.atoms.length - a.alkene.atoms.length) - Math.abs(b.alkane.atoms.length - b.alkene.atoms.length));
    const best = options[0];
    return {
      ok: true, type: 'Eliminación / ruptura (pirólisis)', rule: 'Cracking: alcano → alcano menor + alqueno',
      reactants: [M(mol)], products: [M(best.alkane, { label: 'alcano' }), M(best.alkene, { label: 'alqueno' })],
      conditions: { above: 'catalizador', below: 'P, T ≈ 700 °C, sin aire' },
      options: options.map(o => ({ products: [M(o.alkane), M(o.alkene)] })),
      explanation: ['Por calor y en ausencia de oxígeno, la cadena se rompe en un alcano más pequeño y un alqueno.', `Hay ${options.length} formas distintas de romper la cadena; se muestra la más equilibrada. Puedes elegir otra.`, 'Así se obtiene gasolina (cadenas cortas) a partir de fracciones pesadas del petróleo.']
    };
  }

  function alcoholGroups(m) { return SQ.Namer.perceive(m).filter(g => g.type === 'alcohol' && !g.phenol); }
  function substitution(m, id) { return m.neighbors(id).filter(n => n.atom.el === 'C').length; }

  function deshidratacion(mol) {
    const m = prepMol(mol);
    const al = alcoholGroups(m);
    if (!al.length) return fail('Se necesita un alcohol (R–OH).');
    const g = al[0];
    const c = g.c, o = g.atoms[0];
    const betas = m.neighbors(c).filter(n => n.atom.el === 'C' && m.implicitH(n.atom) > 0 && n.bond.order === 1);
    if (!betas.length) return fail('No hay hidrógenos en los carbonos vecinos: este alcohol no puede deshidratarse a alqueno.');
    const prods = betas.map(b => {
      const p = m.clone(); p.removeAtom(o); p.bondBetween(c, b.atom.id).order = 2;
      return M(p, { subst: substitution(m, b.atom.id) + substitution(m, c) - 1, hb: m.implicitH(b.atom) });
    });
    const list = uniq(prods);
    list.sort((a, b) => a.hb - b.hb);
    list.forEach((x, i) => { done(x.mol); x.label = i === 0 ? 'principal (Zaitsev)' : 'minoritario'; });
    // intermedio: sulfato ácido de alquilo
    const inter = m.clone(); const S = addAtom(inter, o, 'S'); addAtom(inter, S.id, 'O', 2); addAtom(inter, S.id, 'O', 2); addAtom(inter, S.id, 'O');
    done(inter);
    return {
      ok: true, type: 'Eliminación (deshidratación)', rule: 'Regla de Saytzeff (Zaitsev)',
      reactants: [M(mol)], products: [list[0], T('H2O')], minor: list.slice(1),
      intermediate: [M(inter, { label: 'sulfato ácido de alquilo (intermedio)' })],
      conditions: { above: 'H2SO4 conc.', below: 'Δ (≈170 °C)' },
      explanation: ['El H₂SO₄ forma primero un sulfato ácido de alquilo; al calentar se elimina y se regenera el ácido.', 'Se eliminan el –OH y un H de un carbono vecino (agua).', '"El hidrógeno sale preferentemente del carbono adyacente que tiene MENOS hidrógenos": el doble enlace queda hacia el carbono más sustituido (Saytzeff).']
    };
  }

  function deshidrohalogenacion(mol) {
    const m = prepMol(mol);
    const g = SQ.Namer.perceive(m).find(x => x.type === 'halide');
    if (!g) return fail('Se necesita un halogenuro de alquilo.');
    const X = g.atoms[0], c = g.c;
    const betas = m.neighbors(c).filter(n => n.atom.el === 'C' && m.implicitH(n.atom) > 0 && n.bond.order === 1);
    if (!betas.length) return fail('No hay H en carbonos vecinos.');
    const list = uniq(betas.map(b => { const p = m.clone(); p.removeAtom(X); p.bondBetween(c, b.atom.id).order = 2; return M(p, { hb: m.implicitH(b.atom) }); }));
    list.sort((a, b) => a.hb - b.hb); list.forEach((x, i) => { done(x.mol); x.label = i === 0 ? 'principal (Zaitsev)' : 'minoritario'; });
    const el = m.atom(X).el;
    return { ok: true, type: 'Eliminación (deshidrohalogenación)', rule: 'Regla de Saytzeff (Zaitsev)', reactants: [M(mol), T('KOH')], products: [list[0], T('K' + el), T('H2O')], minor: list.slice(1), conditions: { above: 'KOH alcohólico', below: 'Δ' }, explanation: ['Se eliminan el halógeno y un H vecino formando un doble enlace.', 'El doble enlace se forma preferentemente hacia el carbono más sustituido (Saytzeff).'] };
  }

  function obtencionAcetileno() {
    const p = SQ.Smiles.parse('C#C');
    return { ok: true, type: 'Hidrólisis (doble sustitución)', rule: 'Obtención de etino (Wöhler, 1862)', reactants: [T('CaC2'), Object.assign(T('H2O'), { coef: 2 })], products: [M(p), T('Ca(OH)2')], conditions: { above: '', below: 'temperatura ambiente' }, explanation: ['El carburo de calcio reacciona con agua: los carbonos se saturan con hidrógenos del agua y se forma hidróxido de calcio.', 'El acetileno es un gas muy inflamable; su llama con O₂ supera los 3000 °C (soldadura oxiacetilénica).'] };
  }

  function multipleBondTarget(m) {
    const t = ccBonds(m, 3)[0];
    if (t) return t;
    return ccBonds(m, 2)[0] || null;
  }

  function hidrogenacion(mol, mode = 'total') {
    const m = prepMol(mol);
    const all = [...ccBonds(m, 2), ...ccBonds(m, 3)];
    if (!all.length) return fail('No hay dobles ni triples enlaces C–C que hidrogenar (para C=O usa "Reducción").');
    const p = m.clone();
    let eq = 0;
    if (mode === 'total') { all.forEach(b => { eq += b.order - 1; p.bondBetween(b.a, b.b).order = 1; }); }
    else {
      const b = ccBonds(m, 3)[0] || ccBonds(m, 2)[0];
      p.bondBetween(b.a, b.b).order = b.order - 1; eq = 1;
    }
    done(p);
    return { ok: true, type: 'Adición (hidrogenación catalítica / reducción)', rule: mode === 'total' ? 'Hidrogenación total, agotante o saturación' : 'Hidrogenación parcial (1 mol de H₂)',
      reactants: [M(mol), Object.assign(T('H2'), { coef: eq })], products: [M(p)], conditions: { above: 'Pt, Pd o Ni', below: 'P, T' },
      explanation: ['Los electrones π del enlace múltiple se rompen y cada carbono recibe un hidrógeno.', mode === 'total' ? `Se adicionan ${eq} mol de H₂ hasta saturar (alcano).` : 'Con 1 mol de H₂ un alquino se reduce a alqueno y un alqueno a alcano.'] };
  }

  function halogenacionAdicion(mol, X = 'Br', eqs = 1) {
    const m = prepMol(mol);
    const b = multipleBondTarget(m);
    if (!b) return fail('No hay enlaces múltiples C–C. Los alcanos reaccionan por SUSTITUCIÓN (luz UV).');
    const p = m.clone();
    let used = 0;
    const tgt = p.bondBetween(b.a, b.b);
    const rounds = b.order === 3 ? Math.min(eqs, 2) : 1;
    for (let i = 0; i < rounds; i++) { tgt.order -= 1; addAtom(p, b.a, X); addAtom(p, b.b, X); used++; }
    done(p);
    return { ok: true, type: 'Adición (electrofílica)', rule: 'Halogenación de compuestos insaturados',
      reactants: [M(mol), Object.assign(T(X + '2'), { coef: used })], products: [M(p)], conditions: { above: 'CCl4', below: 'temp. ambiente' },
      explanation: [`Se rompe ${used === 2 ? 'el triple enlace (2 enlaces π)' : 'un enlace π'} y cada carbono recibe un átomo de ${HAL_NAME[X]}.`, b.order === 3 ? (used === 2 ? 'Con 2 mol de halógeno un alquino da un tetrahalogenuro.' : 'Con 1 mol de halógeno un alquino da un dihaloalqueno.') : 'Un alqueno da un dihalogenuro vecinal. La decoloración del Br₂ sirve para reconocer insaturaciones.'] };
  }

  /** Markovnikov: el nucleófilo va al carbono con MENOS hidrógenos. */
  function markovnikovSides(m, b) {
    const ha = m.implicitH(m.atom(b.a)), hb = m.implicitH(m.atom(b.b));
    if (ha === hb) return { nu: [b.a, b.b], tie: true };
    return { nu: ha < hb ? [b.a] : [b.b], el: ha < hb ? b.b : b.a, tie: false };
  }

  function hidrohalogenacion(mol, X = 'Br', eqs = 1) {
    const m = prepMol(mol);
    const b = multipleBondTarget(m);
    if (!b) return fail('Se necesita un alqueno o alquino.');
    const mk = (nuSide) => {
      const p = m.clone();
      const elSide = nuSide === b.a ? b.b : b.a;
      const bond = p.bondBetween(b.a, b.b);
      const rounds = b.order === 3 ? Math.min(eqs, 2) : 1;
      for (let i = 0; i < rounds; i++) { bond.order -= 1; addAtom(p, nuSide, X); }
      return M(done(p));
    };
    const side = markovnikovSides(m, b);
    const prods = uniq(side.nu.map(mk));
    prods.forEach((x, i) => { x.label = side.tie ? 'mezcla (carbonos equivalentes en H)' : 'principal (Markovnikov)'; });
    const used = b.order === 3 ? Math.min(eqs, 2) : 1;
    return { ok: true, type: 'Adición electrofílica', rule: 'Regla de Markovnikov',
      reactants: [M(mol), Object.assign(T('H' + X), { coef: used })], products: prods, minor: side.tie ? [] : [mk(side.el)].map(x => Object.assign(x, { label: 'anti-Markovnikov (minoritario)' })),
      conditions: { above: 'sin catalizador', below: 'temp. ambiente' },
      explanation: ['El H⁺ (electrófilo) se une al carbono del doble/triple enlace que tiene MÁS hidrógenos.', `El ${X}⁻ (nucleófilo) se une al carbono que tiene MENOS hidrógenos: "el rico se hace más rico".`, b.order === 3 ? (used === 2 ? 'Con 2 mol de HX un alquino da un dihalogenuro geminal (ambos X en el mismo carbono).' : 'Con 1 mol de HX un alquino da un haluro de vinilo.') : ''].filter(Boolean) };
  }

  function hidratacion(mol) {
    const m = prepMol(mol);
    const b = ccBonds(m, 2)[0];
    if (!b) return fail('La hidratación se aplica a alquenos (C=C).');
    const side = markovnikovSides(m, b);
    const mk = (nu, withS) => {
      const p = m.clone(); p.bondBetween(b.a, b.b).order = 1;
      const o = addAtom(p, nu, 'O');
      if (withS) { const S = addAtom(p, o.id, 'S'); addAtom(p, S.id, 'O', 2); addAtom(p, S.id, 'O', 2); addAtom(p, S.id, 'O'); }
      return M(done(p));
    };
    const prods = uniq(side.nu.map(n => mk(n, false)));
    prods.forEach(x => { x.label = side.tie ? 'mezcla' : 'principal (Markovnikov)'; });
    return { ok: true, type: 'Adición electrofílica (hidratación)', rule: 'Regla de Markovnikov',
      reactants: [M(mol), T('H2O')], products: prods, intermediate: [Object.assign(mk(side.nu[0], true), { label: 'sulfato ácido de alquilo (intermedio)' })],
      conditions: { above: 'H2SO4', below: 'H2O, Δ' },
      explanation: ['El agua se disocia como H⁺ (electrófilo) y OH⁻ (nucleófilo).', 'El –OH se une al carbono del doble enlace con MENOS hidrógenos (Markovnikov).', 'Se forma primero un sulfato ácido de alquilo que con agua y calor da el alcohol. Es la reacción inversa de la deshidratación.'] };
  }

  function polimerizacion(mol, n = 3) {
    const m = prepMol(mol);
    const dbls = ccBonds(m, 2);
    if (!dbls.length) return fail('La polimerización por adición requiere un monómero con doble enlace C=C.');
    const b = dbls[0];
    const unit = m.clone();
    unit.bondBetween(b.a, b.b).order = 1;
    const s1 = addAtom(unit, b.a, '*'), s2 = addAtom(unit, b.b, '*');
    done(unit);
    // fragmento de cadena (trímero ilustrativo)
    const chain = new SQ.Molecule();
    let prevB = null;
    for (let i = 0; i < n; i++) {
      const map = chain.merge(m);
      const A = map.get(b.a), B = map.get(b.b);
      chain.bondBetween(A, B).order = 1;
      if (prevB != null) chain.addBond(prevB, A, 1);
      prevB = B;
    }
    done(chain);
    const nm = SQ.Namer.name(m);
    const mono = nm.ok ? (nm.common[0] || nm.name) : 'monómero';
    const POLY = { etileno: 'polietileno (PE)', eteno: 'polietileno (PE)', propileno: 'polipropileno (PP)', propeno: 'polipropileno (PP)', estireno: 'poliestireno (PS)', 'cloruro de vinilo': 'policloruro de vinilo (PVC)', cloroeteno: 'policloruro de vinilo (PVC)', tetrafluoroetileno: 'politetrafluoroetileno (PTFE, teflón)', tetrafluoroeteno: 'politetrafluoroetileno (PTFE, teflón)', acrilonitrilo: 'poliacrilonitrilo (PAN)', 'metacrilato de metilo': 'polimetacrilato de metilo (PMMA, plexiglás, acrílico)', 'acetato de vinilo': 'poliacetato de vinilo (PVA)' };
    const all = nm.ok ? [nm.name, ...nm.common] : [];
    let polyName = null;
    for (const k of all) if (POLY[k]) { polyName = POLY[k]; break; }
    if (!polyName) polyName = 'poli(' + mono + ')';
    return { ok: true, type: 'Polimerización por adición (en cadena)', rule: 'Iniciación → propagación → terminación',
      reactants: [M(mol, { coef: 'n' })], products: [M(unit, { polymer: true, label: polyName })], fragment: chain, polymerName: polyName,
      conditions: { above: 'P, T', below: 'catalizador / iniciador' },
      explanation: ['Se rompe el enlace π del monómero (monómero activado) y las unidades se unen sucesivamente por enlaces covalentes.', 'Iniciación: se forman monómeros activados. Propagación: crece la cadena activada. Terminación: se pierde la actividad y queda el polímero.', '2 monómeros = dímero, 3 = trímero, 4 = tetrámero, 5 o más = polímero.', `Polímero: ${polyName}.`] };
  }

  // ===================================================================== OXIGENADOS
  function alcoholClass(m, c) { return m.neighbors(c).filter(n => n.atom.el === 'C').length; }

  function oxidacion(mol, stage = 'max') {
    const m = prepMol(mol);
    const groups = SQ.Namer.perceive(m);
    const al = groups.find(g => g.type === 'alcohol' && !g.phenol);
    const ald = groups.find(g => g.type === 'aldehyde');
    const ox = '[O] (KMnO4 o K2Cr2O7)';
    if (al) {
      const cls = alcoholClass(m, al.c);
      const h = m.implicitH(m.atom(al.c));
      if (cls === 3 || h === 0) return { ok: true, noReaction: true, type: 'Oxidación parcial', rule: 'Alcohol terciario', reactants: [M(mol), T('[O]')], products: [T('no hay reacción')], conditions: { above: 'KMnO4 / K2Cr2O7', below: '' }, explanation: ['Un alcohol TERCIARIO no tiene hidrógeno en el carbono del –OH, por eso no se oxida por este método.'] };
      // aldehído / cetona
      const p1 = m.clone();
      p1.removeAtom(al.atoms[0]);
      addAtom(p1, al.c, 'O', 2);
      done(p1);
      if (cls >= 2 && h === 1) {
        return { ok: true, type: 'Oxidación parcial', rule: 'Alcohol secundario → cetona', reactants: [M(mol), T('[O]')], products: [M(p1), T('H2O')], conditions: { above: 'KMnO4 / K2Cr2O7', below: 'H+' }, explanation: ['El alcohol secundario pierde el único H del carbono funcional y el H del –OH: se forma una CETONA y agua.', 'Una cetona ya no se oxida con estos agentes.'] };
      }
      const steps = [{ mol: p1, label: 'aldehído' }];
      let final = p1;
      if (stage !== 'aldehido') {
        const p2 = p1.clone();
        const g2 = SQ.Namer.perceive(p2).find(g => g.type === 'aldehyde');
        if (g2) { addAtom(p2, g2.c, 'O'); done(p2); steps.push({ mol: p2, label: 'ácido carboxílico' }); final = p2; }
      }
      return { ok: true, type: 'Oxidación parcial', rule: 'Alcohol primario → aldehído → ácido carboxílico', reactants: [M(mol), T('[O]')], products: [M(final), T('H2O')], intermediate: stage !== 'aldehido' ? [M(p1, { label: 'aldehído (primera oxidación)' })] : [],
        conditions: { above: ox, below: '' }, steps,
        explanation: ['El carbono funcional de un alcohol PRIMARIO tiene dos H: primero pierde uno y se forma un ALDEHÍDO (+H₂O).', stage !== 'aldehido' ? 'El aldehído sigue oxidándose y gana un oxígeno: se forma el ÁCIDO CARBOXÍLICO ("ya se avinagró": etanol → ácido acético).' : 'Si se destila el aldehído conforme se forma, se evita que llegue a ácido.', 'Alcoholímetro: el dicromato (naranja) se reduce a Cr³⁺ (verde) al oxidar el etanol.'] };
    }
    if (ald) {
      const p2 = m.clone(); addAtom(p2, ald.c, 'O'); done(p2);
      return { ok: true, type: 'Oxidación parcial', rule: 'Aldehído → ácido carboxílico', reactants: [M(mol), T('[O]')], products: [M(p2)], conditions: { above: ox, below: '' }, explanation: ['Un aldehído se oxida fácilmente a ácido carboxílico (por eso huelen mal al exponerse al aire).'] };
    }
    return fail('Se necesita un alcohol (1° o 2°) o un aldehído.');
  }

  function reduccion(mol, stage = 'max') {
    const m = prepMol(mol);
    const groups = SQ.Namer.perceive(m);
    const acid = groups.find(g => g.type === 'acid');
    const ald = groups.find(g => g.type === 'aldehyde');
    const ket = groups.find(g => g.type === 'ketone');
    const red = '[H] (LiAlH4, NaBH4 o H2/Pt)';
    if (acid) {
      const p1 = m.clone(); p1.removeAtom(acid.atoms[1]); done(p1);
      if (stage === 'aldehido') return { ok: true, type: 'Reducción', rule: 'Ácido → aldehído', reactants: [M(mol), T('H2')], products: [M(p1), T('H2O')], conditions: { above: red, below: '' }, explanation: ['El ácido pierde el –OH como agua y queda el aldehído.'] };
      const p2 = p1.clone(); const g2 = SQ.Namer.perceive(p2).find(g => g.type === 'aldehyde');
      p2.bondBetween(g2.c, g2.atoms[0]).order = 1; done(p2);
      return { ok: true, type: 'Reducción', rule: 'Ácido carboxílico → aldehído → alcohol primario', reactants: [M(mol), Object.assign(T('H2'), { coef: 2 })], products: [M(p2), T('H2O')], intermediate: [M(p1, { label: 'aldehído' })], conditions: { above: red, below: '' }, explanation: ['Es el proceso inverso de la oxidación.', 'El ácido se reduce primero a aldehído (sale H₂O) y éste a alcohol PRIMARIO (se adiciona H₂ al C=O).'] };
    }
    if (ald || ket) {
      const g = ald || ket;
      const p = m.clone(); p.bondBetween(g.c, g.atoms[0]).order = 1; done(p);
      return { ok: true, type: 'Reducción (hidrogenación del carbonilo)', rule: ald ? 'Aldehído → alcohol primario' : 'Cetona → alcohol secundario', reactants: [M(mol), T('H2')], products: [M(p)], conditions: { above: red, below: '' }, explanation: [ald ? 'El aldehído se reduce a alcohol PRIMARIO.' : 'La cetona se reduce a alcohol SECUNDARIO (p. ej. propanona → 2-propanol).', 'Se rompe el enlace π del C=O y se adicionan dos hidrógenos.'] };
    }
    return fail('Se necesita un ácido carboxílico, aldehído o cetona.');
  }

  function esterificacion(acidMol, alcMol, all = true) {
    const a = prepMol(acidMol), b = prepMol(alcMol);
    const ga = SQ.Namer.perceive(a).filter(g => g.type === 'acid');
    let gb = SQ.Namer.perceive(b).filter(g => g.type === 'alcohol');
    if (!ga.length) return fail('El primer reactivo debe ser un ácido carboxílico.');
    if (!gb.length) return fail('El segundo reactivo debe ser un alcohol.');
    if (!all) gb = gb.slice(0, 1);
    const p = b.clone();
    let k = 0;
    for (const g of gb) {
      const acid = a.clone();
      const ac = SQ.Namer.perceive(acid).find(x => x.type === 'acid');
      acid.removeAtom(ac.atoms[1]);                 // sale el OH del ácido
      const map = p.merge(acid);
      p.addBond(g.atoms[0], map.get(ac.c), 1);       // queda el O del alcohol
      k++;
    }
    done(p);
    return { ok: true, type: 'Esterificación de Fischer (condensación / sustitución nucleofílica en el acilo)', rule: 'Ácido + alcohol ⇌ éster + agua',
      reactants: [M(acidMol, { coef: k }), M(alcMol)], products: [M(p), Object.assign(T('H2O'), { coef: k })], conditions: { above: 'H+ (H2SO4)', below: 'Δ, reversible' },
      explanation: ['El –OH del ÁCIDO y el H del –OH del ALCOHOL salen como agua; el O del alcohol queda unido al carbonilo.', 'El éster se nombra: (raíz del ácido)-oato de (radical del alcohol)-ilo.', k === 3 ? 'Con glicerol (1,2,3-propanotriol) y ácidos grasos se obtiene un triglicérido (grasa o aceite).' : 'Muchos ésteres tienen olores frutales (etanoato de pentilo: plátano).'] };
  }

  function hidrolisis(mol, medio = 'acido', base = 'NaOH') {
    const m = prepMol(mol);
    const es = SQ.Namer.perceive(m).filter(g => g.type === 'ester');
    if (!es.length) return fail('Se necesita un éster.');
    const p = m.clone();
    const metal = base === 'KOH' ? 'K' : 'Na';
    for (const g of es) {
      p.removeBond(p.bondBetween(g.c, g.o).id);
      // el O queda con el alcohol (–OH). El carbonilo recibe OH (ácido) u O–M (sal)
      const o = addAtom(p, g.c, 'O');
      if (medio !== 'acido') addAtom(p, o.id, metal);
    }
    const parts = p.splitComponents().map(x => done(x));
    // agrupar productos iguales
    const groups = new Map();
    parts.forEach(x => { const k = x.canonicalKey(); if (!groups.has(k)) groups.set(k, { mol: x, coef: 0 }); groups.get(k).coef++; });
    const prods = [...groups.values()].map(g => M(g.mol, { coef: g.coef > 1 ? g.coef : undefined }));
    const isFat = es.some(g => [...SQ.Namer.radicalName ? [] : []].length >= 0) && es.length === 3;
    const nAcidC = (() => { const g = es[0]; let c = 0; const seen = new Set([g.o]); const st = [g.c]; while (st.length) { const u = st.pop(); if (seen.has(u)) continue; seen.add(u); if (m.atom(u).el === 'C') c++; m.neighborIds(u).forEach(v => { if (!seen.has(v) && m.atom(v).el === 'C') st.push(v); }); } return c; })();
    const soap = medio !== 'acido' && nAcidC >= 12;
    return { ok: true, type: medio === 'acido' ? 'Hidrólisis ácida de ésteres' : (soap ? 'Saponificación (hidrólisis alcalina)' : 'Hidrólisis alcalina (básica) de ésteres'),
      rule: medio === 'acido' ? 'Éster + agua ⇌ ácido + alcohol (inversa de la esterificación)' : 'Éster + base → sal orgánica + alcohol',
      reactants: [M(mol), Object.assign(T(medio === 'acido' ? 'H2O' : base), { coef: es.length > 1 ? es.length : undefined })], products: prods,
      conditions: { above: medio === 'acido' ? 'H+ (H2SO4 diluido)' : 'H2O', below: 'Δ' },
      explanation: medio === 'acido'
        ? ['El agua ataca al carbono del carbonilo: se rompe el enlace C–O del éster y se recuperan el ácido y el alcohol.', 'Es la reacción inversa de la esterificación de Fischer (reversible).']
        : ['El ion hidróxido es mejor nucleófilo que el agua: no se obtiene el ácido sino su SAL (carboxilato de ' + (metal === 'K' ? 'potasio' : 'sodio') + ') y el alcohol.', soap ? 'Cuando el éster es un triglicérido (grasa/aceite) se obtienen JABÓN (sales de ácidos grasos) y GLICERINA: saponificación.' : 'La reacción no es reversible.'] };
  }

  // ===================================================================== BENCENO
  const DIRECTOR_INFO = {
    op_act: { label: 'orto-para (activante, 1er orden)', order: 1 },
    op_deact: { label: 'orto-para (desactivante: halógenos, 1er orden)', order: 1 },
    meta: { label: 'meta (desactivante, 2º orden)', order: 2 }
  };
  function classifyDirector(m, ringAtom, att) {
    const a = m.atom(att);
    if (SQ.Molecule.isHalogen(a.el)) return 'op_deact';
    if (a.el === 'O') return 'op_act';
    if (a.el === 'N') { const os = m.neighbors(att).filter(n => n.atom.el === 'O').length; return os >= 2 ? 'meta' : 'op_act'; }
    if (a.el === 'S') return 'meta';
    if (a.el === 'C') {
      const nb = m.neighbors(att);
      if (nb.some(n => n.atom.el === 'O' && n.bond.order === 2)) return 'meta';
      if (nb.some(n => n.atom.el === 'N' && n.bond.order === 3)) return 'meta';
      return 'op_act';
    }
    return 'op_act';
  }
  const STRENGTH = { op_act: 3, op_deact: 2, meta: 1 };

  function aromaticSubstitution(mol, kind, opts = {}) {
    const m = prepMol(mol);
    const ring = m.benzeneRings()[0];
    if (!ring) return fail('Se necesita un compuesto aromático (anillo bencénico).');
    const ringSet = new Set(ring);
    const subs = [];
    ring.forEach((r, i) => m.neighbors(r).forEach(n => { if (!ringSet.has(n.atom.id)) subs.push({ idx: i, ring: r, att: n.atom.id, dir: classifyDirector(m, r, n.atom.id) }); }));
    let targets = ring.map((r, i) => i).filter(i => m.implicitH(m.atom(ring[i])) > 0);
    let directorTxt = 'Benceno sin sustituyentes: las 6 posiciones son equivalentes.';
    if (subs.length) {
      const lead = subs.slice().sort((a, b) => STRENGTH[b.dir] - STRENGTH[a.dir])[0];
      const d = (i, j) => { const k = Math.abs(i - j) % 6; return Math.min(k, 6 - k); };
      const wanted = lead.dir === 'meta' ? [2] : [1, 3];
      const t2 = targets.filter(i => wanted.includes(d(i, lead.idx)));
      if (t2.length) targets = t2;
      const nm = SQ.Namer.substituentName(m, lead.att, lead.ring, { groups: SQ.Namer.perceive(m) });
      directorTxt = `El grupo ${nm.name} es director ${DIRECTOR_INFO[lead.dir].label}: el nuevo grupo entra en posición ${lead.dir === 'meta' ? 'META' : 'ORTO y PARA'}.`;
    }
    const posLabel = pm => {
      try {
        const nm = SQ.Namer.name(pm).name; const nums = new Set((nm.match(/\d+/g) || []).map(Number)); nums.delete(1);
        if (nums.size === 1) return { 2: 'orto', 3: 'meta', 4: 'para' }[[...nums][0]] || 'isómero';
      } catch (e) { /* sin nombre */ }
      return 'isómero';
    };
    const make = (i) => {
      const p = m.clone();
      const at = ring[i];
      switch (kind) {
        case 'halogenacion': addAtom(p, at, opts.X || 'Br'); break;
        case 'nitracion': { const n = addAtom(p, at, 'N'); n.charge = 1; addAtom(p, n.id, 'O', 2); const o = addAtom(p, n.id, 'O'); o.charge = -1; break; }
        case 'sulfonacion': { const s = addAtom(p, at, 'S'); addAtom(p, s.id, 'O', 2); addAtom(p, s.id, 'O', 2); addAtom(p, s.id, 'O'); break; }
        case 'alquilacion': {
          const rx = prepMol(opts.rx);
          const hal = SQ.Namer.perceive(rx).find(g => g.type === 'halide');
          if (!hal) throw new Error('El reactivo de Friedel-Crafts debe ser un halogenuro de alquilo (R–X).');
          const r2 = rx.clone(); r2.removeAtom(hal.atoms[0]);
          const map = p.merge(r2);
          p.addBond(at, map.get(hal.c), 1);
          break;
        }
      }
      return M(done(p));
    };
    let prods;
    try { prods = uniq(targets.map(make)); } catch (e) { return fail(e.message); }
    // etiquetar orto/para
    const info = {
      halogenacion: { by: 'H' + (opts.X || 'Br'), reag: (opts.X || 'Br') + '2', cond: 'Fe' + (opts.X || 'Br') + '3', type: 'Sustitución electrofílica aromática (halogenación)' },
      nitracion: { by: 'H2O', reag: 'HNO3', cond: 'H2SO4 conc.', type: 'Sustitución electrofílica aromática (nitración)' },
      sulfonacion: { by: 'H2O', reag: 'H2SO4', cond: 'SO3 (fumante)', type: 'Sustitución electrofílica aromática (sulfonación)' },
      alquilacion: { by: null, reag: null, cond: 'AlCl3', type: 'Alquilación de Friedel-Crafts' }
    }[kind];
    let byp = info.by;
    if (kind === 'alquilacion') { const hal = SQ.Namer.perceive(prepMol(opts.rx)).find(g => g.type === 'halide'); byp = 'H' + prepMol(opts.rx).atom(hal.atoms[0]).el; }
    return { ok: true, type: info.type, rule: subs.length ? 'Efecto director de los sustituyentes' : 'Sustitución en benceno',
      reactants: [M(mol), kind === 'alquilacion' ? M(opts.rx) : T(info.reag)], products: prods.map((x, i) => Object.assign(x, { label: prods.length > 1 ? posLabel(x.mol) : '' })).concat([T(byp)]),
      conditions: { above: info.cond, below: kind === 'nitracion' ? '≈50 °C' : '' },
      explanation: ['El benceno no da adiciones como los alquenos (su nube π deslocalizada es muy estable): da SUSTITUCIONES, se cambia un H del anillo.', directorTxt,
        'Directores de 1er orden (orto-para): –OH, –NH₂, –OR, –R (alquilo), –X (halógenos). De 2º orden (meta): –NO₂, –SO₃H, –COOH, –CHO, –COR, –CN.']
        .concat(kind === 'alquilacion' && subs.some(x => x.dir === 'meta') ? ['Nota: en un laboratorio real la alquilación de Friedel-Crafts casi no ocurre en anillos con grupos muy desactivantes (–NO₂, –COOH, –CN…), pero en el curso se acepta este tipo de ecuación.'] : [])
        .concat(kind === 'halogenacion' && opts.X === 'F' ? ['Nota: el flúor es tan reactivo que en la práctica no se usa F₂ directo; en el curso se maneja igual que los otros halógenos (catalizador Fe).'] : []) };
  }

  // ===================================================================== catálogo
  const CATALOG = [
    { id: 'dumas', name: 'Obtención de alcanos (descarboxilación, Dumas)', family: 'Hidrocarburos', inputs: ['sal'], fn: (r) => descarboxilacion(r[0]), example: 'butanoato de sodio' },
    { id: 'halogenacion_alcano', name: 'Halogenación de alcanos (sustitución, luz UV)', family: 'Hidrocarburos', inputs: ['alcano'], opts: [{ key: 'X', label: 'Halógeno', values: ['Cl', 'Br', 'I', 'F'] }], fn: (r, o) => halogenacionAlcano(r[0], o.X), example: 'propano' },
    { id: 'combustion', name: 'Oxidación total (combustión)', family: 'Hidrocarburos', inputs: ['compuesto'], opts: [{ key: 'incompleta', label: 'Combustión', values: ['completa', 'incompleta'] }], fn: (r, o) => combustion(r[0], o.incompleta === 'incompleta'), example: 'butano' },
    { id: 'cracking', name: 'Cracking / pirólisis', family: 'Hidrocarburos', inputs: ['alcano'], fn: r => cracking(r[0]), example: 'decano' },
    { id: 'deshidratacion', name: 'Obtención de alquenos (deshidratación de alcoholes)', family: 'Hidrocarburos', inputs: ['alcohol'], fn: r => deshidratacion(r[0]), example: '2-butanol' },
    { id: 'deshidrohalogenacion', name: 'Deshidrohalogenación (KOH alcohólico)', family: 'Hidrocarburos', inputs: ['halogenuro'], fn: r => deshidrohalogenacion(r[0]), example: '2-bromobutano' },
    { id: 'acetileno', name: 'Obtención de etino (CaC₂ + H₂O)', family: 'Hidrocarburos', inputs: [], fn: () => obtencionAcetileno() },
    { id: 'hidrogenacion', name: 'Hidrogenación catalítica', family: 'Hidrocarburos', inputs: ['alqueno o alquino'], opts: [{ key: 'modo', label: 'Modo', values: ['total', 'parcial'] }], fn: (r, o) => hidrogenacion(r[0], o.modo), example: '2-butino' },
    { id: 'halogenacion_adicion', name: 'Halogenación de alquenos y alquinos (adición)', family: 'Hidrocarburos', inputs: ['alqueno o alquino'], opts: [{ key: 'X', label: 'Halógeno', values: ['Br', 'Cl', 'I', 'F'] }, { key: 'eq', label: 'Moles de X₂', values: ['1', '2'] }], fn: (r, o) => halogenacionAdicion(r[0], o.X, +o.eq), example: 'propeno' },
    { id: 'hidrohalogenacion', name: 'Hidrohalogenación (Markovnikov)', family: 'Hidrocarburos', inputs: ['alqueno o alquino'], opts: [{ key: 'X', label: 'Hidrácido', values: ['Br', 'Cl', 'I', 'F'] }, { key: 'eq', label: 'Moles de HX', values: ['1', '2'] }], fn: (r, o) => hidrohalogenacion(r[0], o.X, +o.eq), example: '2-metilpropeno' },
    { id: 'hidratacion', name: 'Hidratación de alquenos (Markovnikov)', family: 'Hidrocarburos', inputs: ['alqueno'], fn: r => hidratacion(r[0]), example: '2-metilpropeno' },
    { id: 'polimerizacion', name: 'Polimerización por adición', family: 'Hidrocarburos', inputs: ['monómero'], fn: r => polimerizacion(r[0]), example: 'cloroeteno' },
    { id: 'oxidacion', name: 'Oxidación parcial de alcoholes y aldehídos', family: 'Oxigenados', inputs: ['alcohol o aldehído'], opts: [{ key: 'etapa', label: 'Alcohol 1° hasta', values: ['ácido', 'aldehido'] }], fn: (r, o) => oxidacion(r[0], o.etapa === 'aldehido' ? 'aldehido' : 'max'), example: '2-etil-4-metilhexanol' },
    { id: 'reduccion', name: 'Reducción (hidrogenación) de ácidos, aldehídos y cetonas', family: 'Oxigenados', inputs: ['ácido, aldehído o cetona'], opts: [{ key: 'etapa', label: 'Ácido hasta', values: ['alcohol', 'aldehido'] }], fn: (r, o) => reduccion(r[0], o.etapa === 'aldehido' ? 'aldehido' : 'max'), example: 'ácido 3-metilbutanoico' },
    { id: 'esterificacion', name: 'Esterificación de Fischer', family: 'Oxigenados', inputs: ['ácido', 'alcohol'], fn: r => esterificacion(r[0], r[1]), example: 'ácido propanoico', example2: 'etanol' },
    { id: 'hidrolisis_acida', name: 'Hidrólisis ácida de ésteres', family: 'Oxigenados', inputs: ['éster'], fn: r => hidrolisis(r[0], 'acido'), example: 'propanoato de etilo' },
    { id: 'hidrolisis_alcalina', name: 'Hidrólisis alcalina / saponificación', family: 'Oxigenados', inputs: ['éster'], opts: [{ key: 'base', label: 'Base', values: ['NaOH', 'KOH'] }], fn: (r, o) => hidrolisis(r[0], 'alcalina', o.base), example: '2-metilpropanoato de metilo' },
    { id: 'benceno_obtencion', name: 'Obtención de benceno (benzoato de sodio + cal sodada)', family: 'Benceno', inputs: ['sal'], fn: r => descarboxilacion(r[0]), example: 'benzoato de sodio' },
    { id: 'benceno_halogenacion', name: 'Halogenación del benceno', family: 'Benceno', inputs: ['aromático'], opts: [{ key: 'X', label: 'Halógeno', values: ['Br', 'Cl', 'I', 'F'] }], fn: (r, o) => aromaticSubstitution(r[0], 'halogenacion', { X: o.X }), example: 'benceno' },
    { id: 'benceno_nitracion', name: 'Nitración del benceno', family: 'Benceno', inputs: ['aromático'], fn: r => aromaticSubstitution(r[0], 'nitracion'), example: 'tolueno' },
    { id: 'benceno_sulfonacion', name: 'Sulfonación del benceno', family: 'Benceno', inputs: ['aromático'], fn: r => aromaticSubstitution(r[0], 'sulfonacion'), example: 'benceno' },
    { id: 'benceno_friedel', name: 'Alquilación de Friedel-Crafts', family: 'Benceno', inputs: ['aromático', 'halogenuro de alquilo'], fn: r => aromaticSubstitution(r[0], 'alquilacion', { rx: r[1] }), example: 'benceno', example2: '2-bromopropano' }
  ];

  /** Ecuación con fórmulas moleculares (texto). */
  function formulaEquation(res) {
    const sp = s => {
      const coef = s.coef && s.coef !== 1 ? s.coef + ' ' : '';
      if (s.text) return coef + s.text;
      if (s.polymer) return '(' + s.mol.formula().replace(/\*/g, '') + ')n';
      return coef + s.mol.formula();
    };
    return res.reactants.map(sp).join(' + ') + ' → ' + res.products.filter(p => p.text !== 'energía').map(sp).join(' + ');
  }

  SQ.Reactions = { CATALOG, descarboxilacion, salesParaAlcano, halogenacionAlcano, combustion, cracking, deshidratacion, deshidrohalogenacion, obtencionAcetileno, hidrogenacion, halogenacionAdicion, hidrohalogenacion, hidratacion, polimerizacion, oxidacion, reduccion, esterificacion, hidrolisis, aromaticSubstitution, classifyDirector, DIRECTOR_INFO, formulaEquation, balanceCombustion, HX_NAME };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ;
})(typeof window !== 'undefined' ? window : globalThis);
