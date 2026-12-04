/* Generadores de ejercicios dinámicos por tema (nunca se repiten: moléculas y valores aleatorios).
 * Cada ejercicio: { topic, kind, title, prompt, mols[], answerType ('name'|'draw'|'number'|'choice'),
 *                   options[], unit, check(respuesta) → {score 0..1, correct, feedback}, solution (html) } */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const chance = p => Math.random() < p;
  const fmt = (x, s) => SQ.Gases.fmt(x, s);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const fh = s => SQ.Formula.htmlize(s);

  const TOPICS = {
    nomenclatura: { name: 'Nomenclatura orgánica', unit: 'Repaso (Química II)', icon: '🏷️' },
    mecanismos: { name: 'Tipos de reacción y mecanismos', unit: 'Unidad 1', icon: '⚡' },
    hidrocarburos: { name: 'Reacciones de hidrocarburos y polímeros', unit: 'Unidad 1', icon: '🛢️' },
    oxigenados: { name: 'Reacciones de compuestos oxigenados', unit: 'Unidad 1', icon: '🧪' },
    benceno: { name: 'Benceno: estructura, nomenclatura y reacciones', unit: 'Unidad 1', icon: '⬡' },
    isomeria: { name: 'Isomería', unit: 'Repaso (Química II)', icon: '🔀' },
    gases: { name: 'Estado gaseoso', unit: 'Unidad 2', icon: '🎈' },
    disoluciones: { name: 'Disoluciones', unit: 'Unidad 3', icon: '💧' }
  };

  // ------------------------------------------------------------------ utilidades de respuesta
  function parseNumber(s) {
    if (typeof s === 'number') return s;
    let t = String(s || '').trim().replace(/\s+/g, '').replace(/,(?=\d{1,2}$|\d{1,2}\D)/, '.').replace(/,/g, '');
    t = t.replace(/[x×·*]10\^?\(?([+\-−]?\d+)\)?/i, 'e$1').replace(/−/g, '-');
    const m = /^[+\-]?\d*\.?\d+(e[+\-]?\d+)?/i.exec(t);
    return m ? parseFloat(m[0]) : NaN;
  }
  function numericCheck(expected, opts = {}) {
    const tol = opts.tol != null ? opts.tol : 0.02;
    const abs = opts.abs || 0;
    return ans => {
      const v = parseNumber(ans);
      if (isNaN(v)) return { score: 0, correct: false, feedback: 'Escribe un número.' };
      const ok = Math.abs(v - expected) <= Math.max(abs, Math.abs(expected) * tol);
      const close = !ok && Math.abs(v - expected) <= Math.abs(expected) * tol * 4;
      return { score: ok ? 1 : 0, correct: ok, feedback: ok ? '¡Correcto!' : (close ? `Casi: revisa el redondeo o las unidades. Respuesta: ${fmt(expected)}${opts.unit ? ' ' + opts.unit : ''}` : `Incorrecto. Respuesta: ${fmt(expected)}${opts.unit ? ' ' + opts.unit : ''}`) };
    };
  }
  /** Divide "o-clorofenol + p-clorofenol", "A y B", "A, B" o "A / B" en nombres sueltos
   *  (sin romper localizadores como "1,2-dimetilbenceno"). */
  function splitNames(ans) {
    return String(ans || '')
      .replace(/,(?!\d)/g, ' + ').replace(/\s*;\s*/g, ' + ').replace(/\s+\/\s+/g, ' + ')
      .split(/\s*\+\s*|\s+(?:y|e|o|u)\s+/i).map(s => s.trim()).filter(Boolean);
  }
  function nameCheck(targets) {
    const list = Array.isArray(targets) ? targets : [targets];
    const one = (ans) => {
      let best = null;
      list.forEach((t, i) => {
        const r = SQ.Parser.check(ans, t);
        const score = r.status === 'correcto' || r.status === 'correcto-nota' ? 1 : r.status === 'misma-estructura' ? 0.5 : 0;
        if (!best || score > best.score) best = { score, r, i };
      });
      return best;
    };
    return ans => {
      if (!String(ans || '').trim()) return { score: 0, correct: false, feedback: 'Escribe un nombre.' };
      const parts = splitNames(ans);
      if (parts.length <= 1) {
        const best = one(ans);
        let fb = best.r.message + (best.score < 1 && best.r.expected ? ` Nombre esperado: ${best.r.expected}.` : '');
        if (best.score === 1 && list.length > 1) fb += ` Los productos principales son: ${list.map(t => SQ.Namer.name(t).name).join(' + ')}.`;
        return { score: best.score, correct: best.score === 1, feedback: fb };
      }
      // varios nombres: cada uno debe ser un producto principal distinto
      const res = parts.map(p => Object.assign({ p }, one(p)));
      const hit = new Set(res.filter(r => r.score === 1).map(r => r.i));
      const bad = res.filter(r => r.score < 1);
      const names = list.map(t => SQ.Namer.name(t).name);
      if (!bad.length && hit.size === res.length) {
        const all = hit.size === list.length;
        return { score: 1, correct: true, feedback: all ? `¡Correcto! Escribiste todos los productos principales: ${names.join(' + ')}.` : `¡Correcto! Todos los nombres que escribiste son productos principales (${names.join(' + ')}).` };
      }
      if (!bad.length) return { score: 0.5, correct: false, feedback: `Repetiste el mismo producto con dos nombres. Los productos principales son: ${names.join(' + ')}.` };
      const good = res.length - bad.length;
      const why = bad.map(r => `"${r.p}": ${r.r.message}`).join(' ');
      return { score: good ? 0.5 : 0, correct: false, feedback: `${good ? `Acertaste ${good} de ${res.length}. ` : ''}${why} Productos principales: ${names.join(' + ')}.` };
    };
  }
  function drawCheck(target) {
    return mol => {
      if (!mol || !mol.atoms || !mol.atoms.length) return { score: 0, correct: false, feedback: 'Dibuja la estructura en el lienzo.' };
      const iss = mol.validate();
      if (iss.length) return { score: 0, correct: false, feedback: 'Tu estructura tiene errores de valencia: ' + iss[0].msg };
      if (mol.sameAs(target)) return { score: 1, correct: true, feedback: '¡Correcto! La estructura coincide.' };
      const f1 = mol.formula(), f2 = target.formula();
      if (f1 === f2) return { score: 0.3, correct: false, feedback: `Dibujaste un isómero (${f1}) pero no es el compuesto pedido. ${SQ.Namer.name(mol).ok ? 'Tu estructura es: ' + SQ.Namer.name(mol).name + '.' : ''}` };
      return { score: 0, correct: false, feedback: `La fórmula de tu dibujo es ${f1} y la del compuesto pedido es ${f2}.` };
    };
  }
  function choice(question, correct, distractors, explanation, extra = {}) {
    const opts = shuffle([correct, ...new Set(distractors.filter(d => d !== correct))].slice(0, 5)).map(t => ({ text: t }));
    return Object.assign({ answerType: 'choice', prompt: question, options: opts, check: a => { const ok = a === correct; return { score: ok ? 1 : 0, correct: ok, feedback: ok ? '¡Correcto!' : `Incorrecto. La respuesta es: ${correct}.` }; }, solution: (explanation ? esc(explanation) : '') + (extra.solutionExtra || ''), answer: correct }, extra);
  }
  function retry(fn, n = 25) {
    let last;
    for (let i = 0; i < n; i++) { try { const r = fn(); if (r) return r; } catch (e) { last = e; } }
    throw last || new Error('No se pudo generar el ejercicio');
  }

  // ------------------------------------------------------------------ moléculas aleatorias
  const RADS = [['metil', 'C', 8], ['etil', 'CC', 4], ['isopropil', 'C(C)C', 2], ['propil', 'CCC', 1], ['terbutil', 'C(C)(C)C', 1], ['isobutil', 'CC(C)C', 1], ['secbutil', 'C(C)CC', 1]];
  function weighted(list) { const tot = list.reduce((s, x) => s + x[2], 0); let r = Math.random() * tot; for (const x of list) { r -= x[2]; if (r <= 0) return x; } return list[0]; }
  function fv(m, id) { return m.allowedValence(m.atom(id)) - m.bondOrderSum(id); }
  function attachSmi(m, at, smi, order = 1) { const f = SQ.Smiles.parse(smi, { layout: false }); const map = m.merge(f); const first = map.get(f.atoms[0].id); m.addBond(at, first, order); return first; }
  const radSize = smi => (smi.match(/C/g) || []).length;
  function radDepth(smi) { return { C: 1, CC: 2, 'C(C)C': 2, CCC: 3, 'C(C)(C)C': 2, 'CC(C)C': 3, 'C(C)CC': 3 }[smi] || 3; }

  function chain(n) {
    const m = new SQ.Molecule(); const c = [];
    for (let i = 0; i < n; i++) { const a = m.addAtom('C'); if (i) m.addBond(c[i - 1], a.id); c.push(a.id); }
    return { m, c };
  }
  function addBranches(m, c, k, reserved = new Set()) {
    const n = c.length;
    for (let t = 0; t < k; t++) {
      for (let tries = 0; tries < 10; tries++) {
        const r = weighted(RADS);
        const p = rnd(2, n - 1);
        const d = radDepth(r[1]);
        if (Math.min(p - 1, n - p) < d) continue;
        if (reserved.has(p) || fv(m, c[p - 1]) < 1) continue;
        attachSmi(m, c[p - 1], r[1]);
        break;
      }
    }
  }
  const LEVEL = { facil: { n: [3, 6], b: [0, 1] }, medio: { n: [5, 8], b: [1, 2] }, dificil: { n: [6, 10], b: [2, 4] } };

  /** Molécula aleatoria de una familia. */
  function randomMolecule(family, level = 'medio') {
    const L = LEVEL[level] || LEVEL.medio;
    return retry(() => {
      let n = rnd(L.n[0], L.n[1]);
      if (['aldehido', 'acido', 'ester', 'sal', 'amida', 'cetona', 'alqueno', 'alquino'].includes(family)) n = Math.max(n, 3);
      const { m, c } = chain(n);
      const reserved = new Set();
      let fgPos = null;
      const X = pick(['Cl', 'Br', 'I', 'F', 'Cl', 'Br']);
      switch (family) {
        case 'alqueno': { const p = rnd(1, Math.max(1, Math.floor(n / 2))); m.bondBetween(c[p - 1], c[p]).order = 2; reserved.add(p); reserved.add(p + 1); break; }
        case 'alquino': { const p = rnd(1, Math.max(1, Math.floor(n / 2))); m.bondBetween(c[p - 1], c[p]).order = 3; reserved.add(p); reserved.add(p + 1); break; }
        case 'aldehido': attachSmi(m, c[0], 'O', 2); reserved.add(1); break;
        case 'acido': attachSmi(m, c[0], 'O', 2); attachSmi(m, c[0], 'O'); reserved.add(1); break;
        case 'amida': attachSmi(m, c[0], 'O', 2); attachSmi(m, c[0], 'N'); reserved.add(1); break;
        case 'ester': attachSmi(m, c[0], 'O', 2); { const o = attachSmi(m, c[0], 'O'); attachSmi(m, o, pick(['C', 'CC', 'CCC', 'C(C)C', 'CCCC', 'CC(C)C'])); } reserved.add(1); break;
        case 'sal': attachSmi(m, c[0], 'O', 2); { const o = attachSmi(m, c[0], 'O'); attachSmi(m, o, pick(['[Na]', '[K]', '[Na]'])); } reserved.add(1); break;
        case 'cetona': fgPos = rnd(2, n - 1); attachSmi(m, c[fgPos - 1], 'O', 2); reserved.add(fgPos); break;
        case 'alcohol': fgPos = rnd(1, Math.ceil(n / 2)); attachSmi(m, c[fgPos - 1], 'O'); break;
        case 'amina': fgPos = rnd(1, Math.ceil(n / 2)); { const N = attachSmi(m, c[fgPos - 1], 'N'); if (level !== 'facil' && chance(0.3)) attachSmi(m, N, pick(['C', 'CC'])); } break;
        case 'halogenuro': fgPos = rnd(1, Math.ceil(n / 2)); attachSmi(m, c[fgPos - 1], X); if (level === 'dificil' && chance(0.5)) attachSmi(m, c[rnd(1, n) - 1], pick(['Cl', 'Br'])); break;
        case 'eter': fgPos = rnd(1, Math.ceil(n / 2)); { const o = attachSmi(m, c[fgPos - 1], 'O'); attachSmi(m, o, pick(['C', 'CC', 'C(C)C', 'CCC', 'C(C)(C)C'])); } break;
        case 'alcano': default: break;
      }
      addBranches(m, c, rnd(L.b[0], L.b[1]), reserved);
      if (m.validate().length) return null;
      const r = SQ.Namer.name(m);
      if (!r.ok || r.name.length > 60) return null;
      // la familia pedida debe ser la principal
      const fams = r.families.map(f => f.type);
      const want = { alcano: 'alkane', alqueno: 'alkene', alquino: 'alkyne', aldehido: 'aldehyde', acido: 'acid', amida: 'amide', ester: 'ester', sal: 'salt', cetona: 'ketone', alcohol: 'alcohol', amina: 'amine', halogenuro: 'halide', eter: 'ether' }[family];
      if (want && !fams.includes(want)) return null;
      SQ.Layout.layout(m);
      return m;
    });
  }
  function randomBenzene(level = 'medio') {
    const SUBS = ['C', 'Cl', 'Br', 'I', '[N+](=O)[O-]', 'O', 'N', 'CC', 'C(C)C', 'F'];
    return retry(() => {
      const m = SQ.Smiles.parse('c1ccccc1', { layout: false });
      const ring = m.benzeneRings()[0];
      const k = level === 'facil' ? rnd(1, 2) : level === 'medio' ? 2 : rnd(2, 3);
      const pos = shuffle([0, 1, 2, 3, 4, 5]).slice(0, k);
      pos.forEach(p => attachSmi(m, ring[p], pick(SUBS)));
      const r = SQ.Namer.name(m);
      if (!r.ok) return null;
      SQ.Layout.layout(m);
      return m;
    });
  }
  const FAMILIES = ['alcano', 'alqueno', 'alquino', 'halogenuro', 'alcohol', 'eter', 'aldehido', 'cetona', 'acido', 'ester', 'sal', 'amida', 'amina'];
  const FAMILY_LABEL = { alcano: 'Alcano', alqueno: 'Alqueno', alquino: 'Alquino', halogenuro: 'Halogenuro de alquilo', alcohol: 'Alcohol', eter: 'Éter', aldehido: 'Aldehído', cetona: 'Cetona', acido: 'Ácido carboxílico', ester: 'Éster', sal: 'Sal orgánica', amida: 'Amida', amina: 'Amina' };

  /** Variantes (distractores) de un nombre: isómeros cercanos. */
  function nearNames(m, correctName, k = 3) {
    const out = new Set();
    const mol = m.heavy();
    for (let t = 0; t < 40 && out.size < k; t++) {
      const x = mol.clone();
      // mover un sustituyente terminal a otro carbono
      const leaves = x.atoms.filter(a => x.degree(a.id) === 1);
      const leaf = pick(leaves);
      if (!leaf) break;
      const from = x.neighborIds(leaf.id)[0];
      const order = x.bondBetween(leaf.id, from).order;
      const cands = x.atoms.filter(a => a.id !== leaf.id && a.id !== from && a.el === 'C' && fv(x, a.id) >= order);
      if (!cands.length) continue;
      const to = pick(cands);
      x.removeBond(x.bondBetween(leaf.id, from).id);
      x.addBond(leaf.id, to.id, order);
      if (x.components().length > 1 || x.validate().length) continue;
      const r = SQ.Namer.name(x);
      if (r.ok && r.name !== correctName && !x.sameAs(mol)) out.add(r.name);
    }
    return [...out];
  }

  // ------------------------------------------------------------------ NOMENCLATURA
  const GEN = {};
  GEN.nomenclatura = [
    { id: 'nombrar', label: 'Nombra el compuesto', fn: (lv) => {
      const fam = pick(FAMILIES); const m = randomMolecule(fam, lv); const r = SQ.Namer.name(m);
      return { kind: 'nombrar', title: 'Escribe el nombre IUPAC', prompt: `Escribe el nombre del siguiente compuesto (${FAMILY_LABEL[fam].toLowerCase()}).`, mols: [{ mol: m }], answerType: 'name', check: nameCheck(m), solution: `<b>${esc(r.name)}</b>` + (r.iupac !== r.name ? `<br>IUPAC actual: ${esc(r.iupac)}` : '') + (r.common.length ? `<br>Nombre común: ${esc(r.common.join(', '))}` : ''), answer: r.name };
    } },
    { id: 'dibujar', label: 'Dibuja a partir del nombre', fn: (lv) => {
      const fam = pick(FAMILIES); const m = randomMolecule(fam, lv); const r = SQ.Namer.name(m);
      return { kind: 'dibujar', title: 'Dibuja la estructura', prompt: `Dibuja en el lienzo la fórmula del <b>${esc(r.name)}</b>.`, answerType: 'draw', target: m, check: drawCheck(m), solution: 'Estructura correcta:', solutionMols: [{ mol: m }], answer: r.name };
    } },
    { id: 'opcion', label: '¿Cuál es el nombre correcto?', fn: (lv) => {
      const fam = pick(FAMILIES); const m = randomMolecule(fam, lv); const r = SQ.Namer.name(m);
      const d = nearNames(m, r.name, 3);
      if (d.length < 2) throw new Error('pocos distractores');
      return Object.assign(choice('Elige el nombre correcto del compuesto:', r.name, d, 'Los demás nombres corresponden a isómeros (cambia la posición de un grupo o radical).'), { kind: 'opcion', title: 'Opción múltiple', mols: [{ mol: m }] });
    } },
    { id: 'familia', label: 'Identifica la función química', fn: (lv) => {
      const fam = pick(FAMILIES); const m = randomMolecule(fam, lv);
      return Object.assign(choice('¿A qué función química pertenece el compuesto?', FAMILY_LABEL[fam], shuffle(Object.values(FAMILY_LABEL).filter(x => x !== FAMILY_LABEL[fam])).slice(0, 3), 'Fíjate en el grupo funcional.'), { kind: 'familia', title: 'Función química', mols: [{ mol: m }] });
    } },
    { id: 'carbonos', label: 'Clasificación de carbonos', fn: (lv) => {
      const m = randomMolecule('alcano', lv === 'facil' ? 'medio' : lv);
      const cls = pick([1, 2, 3, 4]);
      const names = { 1: 'primarios', 2: 'secundarios', 3: 'terciarios', 4: 'cuaternarios' };
      const count = m.atoms.filter(a => a.el === 'C' && m.carbonClass(a.id) === cls).length;
      return { kind: 'carbonos', title: 'Tipos de carbono', prompt: `¿Cuántos carbonos <b>${names[cls]}</b> tiene la molécula?`, mols: [{ mol: m }], answerType: 'number', check: numericCheck(count, { abs: 0.1 }), solution: `Tiene ${count} carbonos ${names[cls]}. (Primario: unido a 1 C; secundario: a 2; terciario: a 3; cuaternario: a 4.)`, answer: count };
    } },
    { id: 'formula', label: 'Fórmula molecular', fn: (lv) => {
      const fam = pick(FAMILIES); const m = randomMolecule(fam, lv); const r = SQ.Namer.name(m);
      const f = m.formula();
      return { kind: 'formula', title: 'Fórmula molecular', prompt: `Escribe la fórmula molecular del <b>${esc(r.name)}</b> (ej. C5H12O).`, answerType: 'text', check: a => { let ok = false; try { ok = SQ.Formula.toString(SQ.Formula.parse(a)) === f; } catch (e) { ok = false; } return { score: ok ? 1 : 0, correct: ok, feedback: ok ? '¡Correcto!' : `Incorrecto: es ${f}.` }; }, solution: `Fórmula molecular: ${fh(f)}`, solutionMols: [{ mol: m }], answer: f };
    } }
  ];

  // ------------------------------------------------------------------ MECANISMOS
  const BONDS = [['C', 'Cl', 'CH₃–Cl'], ['C', 'Br', 'CH₃–Br'], ['H', 'Cl', 'H–Cl'], ['H', 'Br', 'H–Br'], ['C', 'O', 'CH₃–OH'], ['Cl', 'Cl', 'Cl–Cl'], ['C', 'C', 'CH₃–CH₃'], ['H', 'O', 'H–OH'], ['C', 'I', 'CH₃–I'], ['Br', 'Br', 'Br–Br']];
  const EN = { H: 2.2, C: 2.55, Cl: 3.16, Br: 2.96, O: 3.44, I: 2.66, N: 3.04 };
  const LBL = { 'CH₃–Cl': ['CH₃', 'Cl'], 'CH₃–Br': ['CH₃', 'Br'], 'H–Cl': ['H', 'Cl'], 'H–Br': ['H', 'Br'], 'CH₃–OH': ['CH₃', 'OH'], 'Cl–Cl': ['Cl', 'Cl'], 'CH₃–CH₃': ['CH₃', 'CH₃'], 'H–OH': ['H', 'OH'], 'CH₃–I': ['CH₃', 'I'], 'Br–Br': ['Br', 'Br'] };
  const REAGENTS = { 'Nucleófilo': ['OH⁻', 'CN⁻', 'Cl⁻', 'Br⁻', 'I⁻', 'NH₃', 'H₂O', 'CH₃O⁻', 'HS⁻', 'CH₃–NH₂', 'R–O⁻'], 'Electrófilo': ['H⁺', 'NO₂⁺', 'Br⁺', 'Cl⁺', 'AlCl₃', 'BF₃', 'FeBr₃', 'SO₃', 'CH₃⁺', 'H₃O⁺'], 'Radical libre': ['Cl•', 'Br•', 'CH₃•', 'HO•', 'H•', 'CH₃–CH₂•'] };
  const RX_TYPE = { halogenacion_alcano: 'Sustitución', dumas: 'Eliminación', deshidratacion: 'Eliminación', deshidrohalogenacion: 'Eliminación', hidrogenacion: 'Adición', halogenacion_adicion: 'Adición', hidrohalogenacion: 'Adición', hidratacion: 'Adición', benceno_nitracion: 'Sustitución', benceno_halogenacion: 'Sustitución', esterificacion: 'Sustitución', polimerizacion: 'Adición' };

  GEN.mecanismos = [
    { id: 'ruptura', label: 'Ruptura homolítica / heterolítica', fn: () => {
      const [a, b, lbl] = pick(BONDS); const [A, B] = LBL[lbl];
      const homo = chance(0.5);
      let correct;
      if (homo) correct = `${A}• + ${B}•`;
      else if (EN[a] >= EN[b]) correct = `${A}⁻ + ${B}⁺`; else correct = `${A}⁺ + ${B}⁻`;
      const opts = [`${A}• + ${B}•`, `${A}⁻ + ${B}⁺`, `${A}⁺ + ${B}⁻`, `${A}${B === A ? '₂' : B} (sin ruptura)`];
      if (a === b) return Object.assign(choice(`¿Qué especies se forman en la ruptura homolítica del enlace ${lbl}?`, `${A}• + ${B}•`, [`${A}⁺ + ${B}⁻`, `${A}₂ (sin ruptura)`, `${A}⁻ + ${B}⁻`], 'Cada átomo se queda con un electrón: dos radicales libres.'), { kind: 'ruptura', title: 'Ruptura de enlaces', visual: { type: 'bond', a: A, b: B, mode: homo ? 'homolítica' : 'heterolítica' } });
      return Object.assign(choice(`¿Qué especies se forman en la ruptura <b>${homo ? 'homolítica' : 'heterolítica'}</b> del enlace ${lbl}?`, correct, opts.filter(o => o !== correct), homo ? 'Homolítica: cada átomo conserva un electrón → radicales libres.' : 'Heterolítica: el átomo más electronegativo se queda con el par de electrones (anión); el otro queda como catión.'), { kind: 'ruptura', title: 'Ruptura de enlaces', visual: { type: 'bond', a: A, b: B, mode: homo ? 'homolítica' : 'heterolítica' } });
    } },
    { id: 'reactivo', label: 'Clasifica el reactivo', fn: () => {
      const cls = pick(Object.keys(REAGENTS)); const sp = pick(REAGENTS[cls]);
      return Object.assign(choice(`La especie <b>${sp}</b> es un reactivo…`, cls, Object.keys(REAGENTS).filter(x => x !== cls).concat(['Ninguno']), cls === 'Nucleófilo' ? 'Tiene carga negativa o pares de electrones libres para ceder.' : cls === 'Electrófilo' ? 'Es positivo o deficiente en electrones (acepta electrones).' : 'Tiene un electrón desapareado.'), { kind: 'reactivo', title: 'Tipos de reactivos', visual: { type: 'species', text: sp } });
    } },
    { id: 'tipo', label: 'Tipo de reacción (adición, eliminación, sustitución)', fn: () => {
      const id = pick(Object.keys(RX_TYPE));
      const ex = reactionExample(id);
      const t = RX_TYPE[id];
      return Object.assign(choice('¿Qué tipo de reacción es?', t, ['Adición', 'Eliminación', 'Sustitución'].filter(x => x !== t), ex.res.type), { kind: 'tipo', title: 'Clasificación de reacciones', reaction: ex.res });
    } },
    { id: 'inductivo', label: 'Efecto inductivo', fn: () => {
      const n = rnd(3, 5); const X = pick(['Cl', 'Br', 'F', 'NO2']);
      const smi = (X === 'NO2' ? '[O-][N+](=O)' : X) + 'C'.repeat(n);
      const m = SQ.Smiles.parse(smi);
      return Object.assign(choice(`En el compuesto mostrado, ¿qué carbono tiene la mayor carga parcial positiva (δ+) por efecto inductivo del ${X === 'NO2' ? 'grupo nitro' : 'halógeno'}?`, 'C1 (unido al grupo)', ['C2', `C${n}`, 'Todos igual'], 'El efecto inductivo es mayor junto al átomo electronegativo y se atenúa con la distancia.'), { kind: 'inductivo', title: 'Efecto inductivo', mols: [{ mol: m, numbers: true }] });
    } },
    { id: 'teoria', label: 'Preguntas de teoría', fn: () => theoryQ('mecanismos') }
  ];

  // ------------------------------------------------------------------ REACCIONES
  function byName(n) { const p = SQ.Parser.parse(n); if (!p.ok) throw new Error(n + ': ' + p.error); return p.mol; }
  function randAlkene(asym = true) {
    return retry(() => {
      const n = rnd(3, 7); const { m, c } = chain(n);
      const p = rnd(1, Math.max(1, n - 2)); m.bondBetween(c[p - 1], c[p]).order = 2;
      if (chance(0.6)) { const q = pick([p, p + 1]); if (fv(m, c[q - 1]) >= 1 && q > 1) attachSmi(m, c[q - 1], 'C'); }
      addBranches(m, c, rnd(0, 1), new Set([p, p + 1]));
      if (asym) { const a = m.implicitH(m.atom(c[p - 1])), b = m.implicitH(m.atom(c[p])); if (a === b) return null; }
      if (!SQ.Namer.name(m).ok) return null;
      return m;
    });
  }
  function randAlkyne() { return retry(() => { const n = rnd(3, 7); const { m, c } = chain(n); const p = rnd(1, Math.max(1, n - 2)); m.bondBetween(c[p - 1], c[p]).order = 3; addBranches(m, c, rnd(0, 2), new Set([p, p + 1])); return SQ.Namer.name(m).ok ? m : null; }); }
  function randAlcohol(cls) {
    return retry(() => {
      const n = rnd(3, 7); const { m, c } = chain(n);
      let p = cls === 1 ? 1 : rnd(2, n - 1);
      attachSmi(m, c[p - 1], 'O');
      if (cls === 3) attachSmi(m, c[p - 1], 'C');
      addBranches(m, c, rnd(0, 2), new Set([p]));
      const al = SQ.Namer.perceive(m).find(g => g.type === 'alcohol');
      const real = m.neighbors(al.c).filter(x => x.atom.el === 'C').length;
      if (real !== cls) return null;
      return SQ.Namer.name(m).ok ? m : null;
    });
  }
  function randAlkane(min = 3, max = 7) { return retry(() => { const n = rnd(min, max); const { m, c } = chain(n); addBranches(m, c, rnd(0, 2)); return SQ.Namer.name(m).ok ? m : null; }); }
  function randAcid(maxC = 6) { return retry(() => { const n = rnd(1, maxC); const { m, c } = chain(n); attachSmi(m, c[0], 'O', 2); attachSmi(m, c[0], 'O'); if (n >= 3) addBranches(m, c, rnd(0, 1), new Set([1])); return SQ.Namer.name(m).ok ? m : null; }); }
  function randSimpleAlcohol() { return SQ.Smiles.parse(pick(['CO', 'CCO', 'CCCO', 'CC(C)O', 'CCCCO', 'CC(C)CO', 'CCC(C)O', 'CCCCCO', 'CC(C)CCO'])); }
  function randEster() { const a = randAcid(5); const al = randSimpleAlcohol(); return SQ.Reactions.esterificacion(a, al).products[0].mol; }

  function reactionExample(id) {
    const gens = {
      dumas: () => { const alk = randAlkane(2, 6); const salts = SQ.Reactions.salesParaAlcano(alk); return [pick(salts).mol]; },
      halogenacion_alcano: () => [randAlkane(2, 5)],
      deshidratacion: () => [randAlcohol(chance(0.5) ? 2 : 1)],
      deshidrohalogenacion: () => { const m = randAlkane(3, 6).clone(); const cs = m.atoms.filter(a => m.implicitH(a) > 0 && m.neighbors(a.id).length >= 2); attachSmi(m, pick(cs).id, pick(['Cl', 'Br'])); return [m]; },
      hidrogenacion: () => [chance(0.5) ? randAlkyne() : randAlkene(false)],
      halogenacion_adicion: () => [chance(0.6) ? randAlkene(false) : randAlkyne()],
      hidrohalogenacion: () => [randAlkene(true)],
      hidratacion: () => [randAlkene(true)],
      benceno_nitracion: () => [SQ.Smiles.parse(pick(['c1ccccc1', 'Cc1ccccc1', 'Clc1ccccc1', 'Oc1ccccc1', '[O-][N+](=O)c1ccccc1', 'OC(=O)c1ccccc1']))],
      benceno_halogenacion: () => [SQ.Smiles.parse(pick(['c1ccccc1', 'Cc1ccccc1', 'Oc1ccccc1', '[O-][N+](=O)c1ccccc1', 'CCc1ccccc1']))],
      esterificacion: () => [randAcid(5), randSimpleAlcohol()],
      polimerizacion: () => [SQ.Smiles.parse(pick(['C=C', 'CC=C', 'C=CCl', 'C=Cc1ccccc1', 'FC(F)=C(F)F', 'C=CC#N']))],
      oxidacion: () => [randAlcohol(pick([1, 1, 2, 2, 3]))],
      reduccion: () => [pick([() => randAcid(6), () => retry(() => { const n = rnd(4, 7); const { m, c } = chain(n); attachSmi(m, c[rnd(2, n - 1) - 1], 'O', 2); addBranches(m, c, rnd(0, 1)); return SQ.Namer.name(m).ok ? m : null; })])()],
      hidrolisis_acida: () => [randEster()],
      hidrolisis_alcalina: () => [randEster()],
      combustion: () => [pick([() => randAlkane(1, 8), () => randAlkene(false), () => randAlkyne(), () => randSimpleAlcohol()])()]
    };
    const cat = SQ.Reactions.CATALOG.find(x => x.id === id);
    return retry(() => {
      const reactants = gens[id]();
      const opts = {}; (cat.opts || []).forEach(o => { opts[o.key] = pick(o.values); });
      if (id === 'hidrohalogenacion' || id === 'halogenacion_adicion') opts.eq = '1';
      const res = cat.fn(reactants, opts);
      if (!res.ok) return null;
      return { res, reactants, opts, cat };
    });
  }
  const mainProduct = res => res.products.filter(p => p.mol && !p.polymer);

  function productNameExercise(ids, topic) {
    const id = pick(ids);
    const ex = reactionExample(id);
    const prods = mainProduct(ex.res);
    if (!prods.length) throw new Error('sin productos');
    const reacNames = ex.res.reactants.map(r => r.text ? fh(r.text) : esc(SQ.Namer.name(r.mol).name)).join(' + ');
    const optParts = Object.entries(ex.opts).filter(([k]) => k !== 'X').map(([k, v]) => k === 'eq' ? `${v} mol de reactivo` : k === 'modo' ? `hidrogenación ${v}` : k === 'etapa' ? `hasta ${v === 'aldehido' ? 'aldehído' : v}` : v);
    const optTxt = optParts.length ? ` (${optParts.join(', ')})` : '';
    return { kind: 'producto', title: ex.cat.name, prompt: `Completa la reacción: <b>${reacNames}</b>${optTxt}. Escribe el nombre del producto orgánico ${prods.length > 1 ? 'principal. Hay dos (orto y para): puedes escribir uno o ambos separados por «+»' : 'principal'}.`, reaction: Object.assign({}, ex.res, { hideProducts: true }), answerType: 'name', check: nameCheck(prods.map(p => p.mol)), solution: `${esc(ex.res.rule || '')}<br>` + prods.map(p => '<b>' + esc(SQ.Namer.name(p.mol).name) + '</b>').join(' o ') + '<br>' + ex.res.explanation.map(esc).join('<br>'), solutionReaction: ex.res, answer: SQ.Namer.name(prods[0].mol).name };
  }

  GEN.hidrocarburos = [
    { id: 'producto', label: 'Predice el producto', fn: () => productNameExercise(['dumas', 'deshidratacion', 'hidrogenacion', 'halogenacion_adicion', 'hidrohalogenacion', 'hidratacion', 'deshidrohalogenacion'], 'hidrocarburos') },
    { id: 'dibuja', label: 'Dibuja el producto', fn: () => { const e = productNameExercise(['hidrohalogenacion', 'hidratacion', 'deshidratacion', 'hidrogenacion'], 'hidrocarburos'); const target = mainProduct(e.solutionReaction)[0].mol; return Object.assign(e, { kind: 'dibuja', answerType: 'draw', prompt: e.prompt.replace('Escribe el nombre del', 'Dibuja el').replace(/principal\. Hay dos.*$/, 'principal.'), check: drawCheck(target), target }); } },
    { id: 'combustion', label: 'Balancea la combustión', fn: () => {
      const ex = reactionExample('combustion'); const r = ex.res;
      const fuel = r.reactants[0], o2 = r.reactants[1];
      const name = SQ.Namer.name(fuel.mol).name;
      return { kind: 'combustion', title: 'Oxidación total', prompt: `Balancea la combustión completa del <b>${esc(name)}</b> (${fh(fuel.mol.formula())}). Si el combustible lleva coeficiente <b>${fuel.coef}</b>, ¿cuál es el coeficiente del O₂?`, answerType: 'number', check: numericCheck(o2.coef, { abs: 0.01 }), solution: fh(SQ.Reactions.formulaEquation(r)) + '<br>' + r.explanation.map(esc).join('<br>'), answer: o2.coef };
    } },
    { id: 'monohalogenados', label: 'Productos de halogenación', fn: () => {
      const ex = reactionExample('halogenacion_alcano'); const prods = mainProduct(ex.res);
      const name = SQ.Namer.name(ex.reactants[0]).name;
      return { kind: 'monohalogenados', title: 'Halogenación de alcanos', prompt: `¿Cuántos productos monohalogenados distintos se pueden obtener del <b>${esc(name)}</b>?`, mols: [{ mol: ex.reactants[0] }], answerType: 'number', check: numericCheck(prods.length, { abs: 0.1 }), solution: prods.map(p => esc(SQ.Namer.name(p.mol).name)).join(', '), answer: prods.length };
    } },
    { id: 'markovnikov', label: 'Markovnikov: elige el producto', fn: () => {
      const ex = reactionExample(pick(['hidrohalogenacion', 'hidratacion']));
      const good = SQ.Namer.name(mainProduct(ex.res)[0].mol).name;
      const alt = [];
      if (ex.res.minor && ex.res.minor[0]) alt.push(SQ.Namer.name(ex.res.minor[0].mol).name);
      nearNames(mainProduct(ex.res)[0].mol, good, 3).forEach(x => alt.push(x));
      if (!alt.length) throw new Error();
      return Object.assign(choice(`Producto principal de: <b>${esc(SQ.Namer.name(ex.reactants[0]).name)}</b> + ${ex.cat.id === 'hidratacion' ? 'H₂O (H₂SO₄)' : 'H' + ex.opts.X}`, good, [...new Set(alt)].slice(0, 3), 'Regla de Markovnikov: el nucleófilo se une al carbono del doble enlace con MENOS hidrógenos.'), { kind: 'markovnikov', title: 'Regla de Markovnikov', mols: [{ mol: ex.reactants[0] }] });
    } },
    { id: 'zaitsev', label: 'Zaitsev: alqueno principal', fn: () => {
      const ex = retry(() => { const e = reactionExample('deshidratacion'); return e.res.minor && e.res.minor.length ? e : null; });
      const good = SQ.Namer.name(ex.res.products[0].mol).name;
      return Object.assign(choice(`Alqueno PRINCIPAL en la deshidratación del <b>${esc(SQ.Namer.name(ex.reactants[0]).name)}</b>:`, good, ex.res.minor.map(x => SQ.Namer.name(x.mol).name).concat(nearNames(ex.res.products[0].mol, good, 2)), 'Regla de Saytzeff: el H sale del carbono vecino con menos hidrógenos (alqueno más sustituido).'), { kind: 'zaitsev', title: 'Regla de Saytzeff', mols: [{ mol: ex.reactants[0] }] });
    } },
    { id: 'polimero', label: 'Polímeros', fn: () => {
      const MON = [['C=C', 'polietileno (PE)'], ['CC=C', 'polipropileno (PP)'], ['C=CCl', 'policloruro de vinilo (PVC)'], ['C=Cc1ccccc1', 'poliestireno (PS)'], ['FC(F)=C(F)F', 'politetrafluoroetileno (PTFE, teflón)'], ['C=CC#N', 'poliacrilonitrilo (PAN)'], ['CC(=C)C(=O)OC', 'polimetacrilato de metilo (PMMA, plexiglás, acrílico)']];
      const [s, p] = pick(MON); const m = SQ.Smiles.parse(s);
      return Object.assign(choice('¿Qué polímero se obtiene al polimerizar este monómero?', p, MON.map(x => x[1]).filter(x => x !== p).slice(0, 4), 'La polimerización por adición rompe el doble enlace C=C y une los monómeros.'), { kind: 'polimero', title: 'Polimerización', mols: [{ mol: m }] });
    } },
    { id: 'teoria', label: 'Teoría', fn: () => theoryQ('hidrocarburos') }
  ];

  GEN.oxigenados = [
    { id: 'producto', label: 'Predice el producto', fn: () => productNameExercise(['oxidacion', 'reduccion', 'esterificacion', 'hidrolisis_alcalina'], 'oxigenados') },
    { id: 'oxidacion', label: 'Oxidación según tipo de alcohol', fn: () => {
      const cls = pick([1, 2, 3]); const m = randAlcohol(cls);
      const ans = { 1: 'Aldehído y después ácido carboxílico', 2: 'Cetona', 3: 'No se oxida' }[cls];
      return Object.assign(choice(`¿Qué se obtiene al oxidar con KMnO₄ el <b>${esc(SQ.Namer.name(m).name)}</b>?`, ans, ['Aldehído y después ácido carboxílico', 'Cetona', 'No se oxida', 'Éter', 'Alqueno'].filter(x => x !== ans), `Es un alcohol ${cls === 1 ? 'primario' : cls === 2 ? 'secundario' : 'terciario'}.`), { kind: 'oxidacion', title: 'Oxidación de alcoholes', mols: [{ mol: m }] });
    } },
    { id: 'ester', label: 'Nombra el éster formado', fn: () => {
      const a = randAcid(6), al = randSimpleAlcohol();
      const r = SQ.Reactions.esterificacion(a, al); const p = r.products[0].mol;
      return { kind: 'ester', title: 'Esterificación', prompt: `Escribe el nombre del éster que se forma entre el <b>${esc(SQ.Namer.name(a).name)}</b> y el <b>${esc(SQ.Namer.name(al).name)}</b>.`, answerType: 'name', check: nameCheck(p), solution: `<b>${esc(SQ.Namer.name(p).name)}</b> + H₂O`, solutionReaction: r, answer: SQ.Namer.name(p).name };
    } },
    { id: 'hidrolisis', label: 'Productos de hidrólisis', fn: () => {
      const e = randEster(); const basic = chance(0.5);
      const r = SQ.Reactions.hidrolisis(e, basic ? 'alcalina' : 'acido', 'NaOH');
      const prods = r.products.filter(p => p.mol);
      const org = prods.find(p => SQ.Namer.families(p.mol).some(f => ['acid', 'salt'].includes(f.type))).mol;
      return { kind: 'hidrolisis', title: basic ? 'Hidrólisis alcalina' : 'Hidrólisis ácida', prompt: `En la hidrólisis ${basic ? 'alcalina (NaOH)' : 'ácida (H₂SO₄)'} del <b>${esc(SQ.Namer.name(e).name)}</b>, escribe el nombre ${basic ? 'de la SAL orgánica' : 'del ÁCIDO'} que se forma.`, answerType: 'name', check: nameCheck(org), solution: prods.map(p => esc(SQ.Namer.name(p.mol).name)).join(' + '), solutionReaction: r, answer: SQ.Namer.name(org).name };
    } },
    { id: 'reduccion', label: 'Reducción', fn: () => productNameExercise(['reduccion'], 'oxigenados') },
    { id: 'teoria', label: 'Teoría', fn: () => theoryQ('oxigenados') }
  ];

  GEN.benceno = [
    { id: 'nombrar', label: 'Nombra el derivado del benceno', fn: (lv) => { const m = randomBenzene(lv); const r = SQ.Namer.name(m); return { kind: 'nombrar', title: 'Nomenclatura del benceno', prompt: 'Escribe el nombre del compuesto aromático (como derivado del benceno o del nombre común).', mols: [{ mol: m }], answerType: 'name', check: nameCheck(m), solution: `<b>${esc(r.name)}</b>` + (r.alternatives.length ? '<br>También: ' + esc(r.alternatives.join('; ')) : ''), answer: r.name }; } },
    { id: 'dibujar', label: 'Dibuja el derivado', fn: (lv) => { const m = randomBenzene(lv); const r = SQ.Namer.name(m); const nm = chance(0.5) && r.alternatives.length ? pick(r.alternatives) : r.name; return { kind: 'dibujar', title: 'Fórmula de un derivado del benceno', prompt: `Dibuja el <b>${esc(nm)}</b>.`, answerType: 'draw', check: drawCheck(m), target: m, solution: 'Estructura:', solutionMols: [{ mol: m }], answer: r.name }; } },
    { id: 'omp', label: 'orto, meta o para', fn: () => {
      const m = SQ.Smiles.parse('c1ccccc1', { layout: false }); const ring = m.benzeneRings()[0];
      const d = pick([1, 2, 3]); const S = ['C', 'Cl', 'Br', '[N+](=O)[O-]', 'O', 'N'];
      attachSmi(m, ring[0], pick(S)); attachSmi(m, ring[d], pick(S)); SQ.Layout.layout(m);
      const ans = { 1: 'orto (1,2)', 2: 'meta (1,3)', 3: 'para (1,4)' }[d];
      return Object.assign(choice('¿Qué posición relativa tienen los sustituyentes?', ans, ['orto (1,2)', 'meta (1,3)', 'para (1,4)'].filter(x => x !== ans), 'orto = 1,2 (vecinos); meta = 1,3 (un carbono libre entre ellos); para = 1,4 (opuestos).'), { kind: 'omp', title: 'Prefijos o-, m-, p-', mols: [{ mol: m }] });
    } },
    { id: 'director', label: 'Efecto director', fn: () => {
      const L = [['Cc1ccccc1', 'tolueno', 'op'], ['Oc1ccccc1', 'fenol', 'op'], ['Nc1ccccc1', 'anilina', 'op'], ['Clc1ccccc1', 'clorobenceno', 'op'], ['Brc1ccccc1', 'bromobenceno', 'op'], ['[O-][N+](=O)c1ccccc1', 'nitrobenceno', 'm'], ['OC(=O)c1ccccc1', 'ácido benzoico', 'm'], ['O=Cc1ccccc1', 'benzaldehído', 'm'], ['OS(=O)(=O)c1ccccc1', 'ácido bencensulfónico', 'm']];
      const [s, n, d] = pick(L); const rx = pick([['nitración', 'nitracion'], ['bromación', 'halogenacion'], ['sulfonación', 'sulfonacion']]);
      const ans = d === 'op' ? 'orto y para' : 'meta';
      return Object.assign(choice(`En la ${rx[0]} del <b>${n}</b>, ¿en qué posición entra el nuevo grupo?`, ans, ['orto y para', 'meta', 'solo orto', 'en cualquier posición'].filter(x => x !== ans), d === 'op' ? 'Es un director de 1er orden (orto-para).' : 'Es un director de 2º orden (meta): desactiva el anillo.'), { kind: 'director', title: 'Directores', mols: [{ mol: SQ.Smiles.parse(s) }] });
    } },
    { id: 'reaccion', label: 'Producto de sustitución', fn: () => productNameExercise(['benceno_nitracion', 'benceno_halogenacion'], 'benceno') },
    { id: 'prioridad', label: 'Varios sustituyentes: ¿quién dirige?', fn: () => {
      const L = [['4-metilfenol', 'benceno_nitracion', '–OH', 'nitración'], ['4-nitrotolueno', 'benceno_halogenacion', '–CH₃', 'bromación'], ['ácido 4-metilbenzoico', 'benceno_nitracion', '–CH₃', 'nitración'], ['4-bromoanilina', 'benceno_halogenacion', '–NH₂', 'bromación'], ['4-metoxitolueno', 'benceno_nitracion', '–OCH₃', 'nitración'], ['4-nitrofenol', 'benceno_halogenacion', '–OH', 'bromación'], ['4-cloroanilina', 'benceno_nitracion', '–NH₂', 'nitración']];
      const [n, rx, g, rn] = pick(L);
      const r = runRx(rx, [n], { X: 'Br' });
      const prod = r.products.find(x => x.mol);
      const ans = SQ.Namer.name(prod.mol).name;
      const groups = ['–OH', '–NH₂', '–CH₃', '–OCH₃', '–NO₂', '–COOH', '–Br', '–Cl'].filter(x => x !== g);
      const ex = choice(`En la <b>${rn}</b> del <b>${esc(n)}</b>, ¿qué grupo decide dónde entra el nuevo sustituyente?`, g, shuffle(groups).slice(0, 3), '', { solutionExtra: `Cuando hay varios grupos, manda el <b>activante más fuerte</b>: –NH₂, –OH &gt; –OR &gt; –R &gt; halógenos &gt; directores meta. Aquí dirige <b>${g}</b>, y el producto principal es <b>${esc(ans)}</b>.` });
      return Object.assign(ex, { kind: 'prioridad', title: 'Prioridad de directores', mols: [{ mol: SQ.Parser.parse(n).mol, caption: n }], solutionReaction: r });
    } },
    { id: 'orden', label: 'Orden de síntesis', fn: () => {
      const R = { nitracion: ['nitración (HNO₃ / H₂SO₄)', 'benceno_nitracion', {}], bromacion: ['bromación (Br₂ / FeBr₃)', 'benceno_halogenacion', { X: 'Br' }], cloracion: ['cloración (Cl₂ / FeCl₃)', 'benceno_halogenacion', { X: 'Cl' }], sulfonacion: ['sulfonación (H₂SO₄ / SO₃)', 'benceno_sulfonacion', {}], alquilacion: ['alquilación (CH₃Cl / AlCl₃)', 'benceno_friedel', {}] };
      const pairs = [['nitracion', 'bromacion'], ['nitracion', 'cloracion'], ['sulfonacion', 'bromacion'], ['alquilacion', 'nitracion'], ['nitracion', 'alquilacion'].reverse(), ['bromacion', 'nitracion'], ['cloracion', 'nitracion'], ['bromacion', 'sulfonacion']].filter(p => !(p[0] === 'nitracion' && p[1] === 'alquilacion'));
      const [a, b] = pick(pairs);
      const step = (mol, k) => { const d = R[k]; const extra = d[1] === 'benceno_friedel' ? [SQ.Parser.parse('clorometano').mol] : []; const r = SQ.Reactions.CATALOG.find(x => x.id === d[1]).fn([mol].concat(extra), d[2]); return { r, mol: r.products.find(x => x.mol).mol }; };
      const ben = SQ.Parser.parse('benceno').mol;
      const s1 = step(ben, a), s2 = step(s1.mol, b);
      const target = SQ.Namer.name(s2.mol).name;
      const t1 = step(ben, b), t2 = step(t1.mol, a);
      if (SQ.Namer.name(t2.mol).name === target) throw new Error('mismo producto');
      const ans = `1° ${R[a][0]}, 2° ${R[b][0]}`;
      const wrong = [`1° ${R[b][0]}, 2° ${R[a][0]}`, 'Las dos al mismo tiempo', 'El orden no importa'];
      const ex = choice(`Quieres obtener <b>${esc(target)}</b> a partir de benceno. ¿En qué orden debes hacer las reacciones?`, ans, wrong, '', { solutionExtra: `El primer grupo que entra decide la posición del segundo. Con <b>${R[a][0]}</b> primero, el segundo grupo entra en la posición que ese grupo dirige y se obtiene <b>${esc(target)}</b>. En el orden contrario se obtendría <b>${esc(SQ.Namer.name(t2.mol).name)}</b>.` });
      return Object.assign(ex, { kind: 'orden', title: 'Orden de síntesis', mols: [{ mol: s2.mol, caption: 'objetivo: ' + target }], solutionReaction: s2.r, visual: null });
    } },
    { id: 'teoria', label: 'Teoría', fn: () => theoryQ('benceno') }
  ];

  // ------------------------------------------------------------------ BENCENO · completar ecuaciones y relacionar columnas
  const AROM_POOL = {
    facil: ['c1ccccc1', 'Cc1ccccc1', 'Oc1ccccc1', 'Clc1ccccc1', 'Brc1ccccc1', '[O-][N+](=O)c1ccccc1', 'OC(=O)c1ccccc1'],
    medio: ['c1ccccc1', 'Cc1ccccc1', 'Oc1ccccc1', 'Clc1ccccc1', 'Brc1ccccc1', 'Ic1ccccc1', 'Nc1ccccc1', '[O-][N+](=O)c1ccccc1', 'OC(=O)c1ccccc1', 'N#Cc1ccccc1', 'CCc1ccccc1', 'O=Cc1ccccc1', 'OS(=O)(=O)c1ccccc1', 'Fc1ccccc1'],
    dificil: ['Cc1ccc([N+](=O)[O-])cc1', 'Oc1ccc(Cl)cc1', 'OC(=O)c1cccc([N+](=O)[O-])c1', 'Cc1ccc(Br)cc1', 'Nc1ccc(C)cc1', 'Oc1ccc(C)cc1', 'Clc1ccc(Cl)cc1', 'CCc1ccccc1', 'N#Cc1ccccc1', 'OS(=O)(=O)c1ccccc1']
  };
  const FC_HALIDES = ['CCl', 'CBr', 'CI', 'CCCl', 'CCBr', 'CC(C)Cl', 'CC(C)Br', 'CCCCl'];
  /** Quita el sustituyente que cuelga del átomo `att` (anclado al anillo en `ringAt`) y devuelve la molécula resultante. */
  function stripSubstituent(m, ringAt, att) {
    const x = m.clone(); const ring = new Set(x.benzeneRings()[0]);
    const seen = new Set([att]); const queue = [att];
    while (queue.length) { const a = queue.shift(); x.neighbors(a).forEach(n => { if (!ring.has(n.atom.id) && !seen.has(n.atom.id)) { seen.add(n.atom.id); queue.push(n.atom.id); } }); }
    seen.forEach(id => x.removeAtom(id));
    SQ.Layout.layout(x);
    return x;
  }
  function benzRx(kind, mol, rxMol, X) {
    const id = { nitracion: 'benceno_nitracion', halogenacion: 'benceno_halogenacion', sulfonacion: 'benceno_sulfonacion', alquilacion: 'benceno_friedel' }[kind];
    return SQ.Reactions.CATALOG.find(x => x.id === id).fn(kind === 'alquilacion' ? [mol, rxMol] : [mol], { X });
  }
  /** Todos los reactivos aromáticos que, con el mismo reactivo, dan alguno de los productos mostrados. */
  function validReactants(res, kind, rxMol, X) {
    const prods = res.products.filter(p => p.mol), out = [];
    prods.forEach(P => {
      const ring = P.mol.benzeneRings()[0]; const rs = new Set(ring);
      ring.forEach(r => P.mol.neighbors(r).forEach(n => {
        if (rs.has(n.atom.id)) return;
        let c; try { c = stripSubstituent(P.mol, r, n.atom.id); } catch (e) { return; }
        if (!c.benzeneRings().length) return;
        let fw; try { fw = benzRx(kind, c, rxMol, X); } catch (e) { return; }
        if (fw && fw.ok && fw.products.some(q => q.mol && prods.some(p => p.mol.sameAs(q.mol))) && !out.some(o => o.sameAs(c))) out.push(c);
      }));
    });
    return out;
  }
  const RX_LABEL = { nitracion: 'nitración', halogenacion: 'halogenación', sulfonacion: 'sulfonación', alquilacion: 'alquilación de Friedel-Crafts' };
  function benzeneCompleta(level) {
    const kind = pick(['nitracion', 'halogenacion', 'sulfonacion', 'alquilacion', 'alquilacion']);
    const X = pick(['Br', 'Cl', 'I', 'F']);
    const mol = SQ.Smiles.parse(pick(AROM_POOL[level] || AROM_POOL.medio));
    const rxMol = kind === 'alquilacion' ? SQ.Smiles.parse(pick(FC_HALIDES)) : null;
    const res = benzRx(kind, mol, rxMol, X);
    if (!res.ok) throw new Error('sin producto');
    const arom = res.products.filter(p => p.mol), byIdx = res.products.findIndex(p => p.text);
    const names = arom.map(p => SQ.Namer.name(p.mol).name);
    const what = pick(['reactivo', 'producto', 'producto', 'subproducto', kind === 'alquilacion' ? 'halogenuro' : 'reactivo']);
    const base = { kind: 'completa', title: 'Completa la ecuación', solutionReaction: res };
    const full = res.reactants.map(r => r.text ? r.text : SQ.Namer.name(r.mol).name).join(' + ') + ' → ' + res.products.map(p => p.text ? p.text : SQ.Namer.name(p.mol).name).join(' + ');
    const expl = res.explanation.map(esc).join('<br>');
    if (what === 'producto') {
      return Object.assign(base, { prompt: `Completa la ecuación de <b>${RX_LABEL[kind]}</b>: escribe el nombre del producto aromático.${arom.length > 1 ? ' Se forman dos (orto y para): puedes escribir uno o ambos separados por «+».' : ''}`, reaction: Object.assign({}, res, { hide: { products: arom.map(p => res.products.indexOf(p)) } }), hide: { products: arom.map(p => res.products.indexOf(p)) }, answerType: 'name', check: nameCheck(arom.map(p => p.mol)), solution: `<b>${esc(names.join(' + '))}</b><br>${expl}`, answer: names[0] });
    }
    if (what === 'reactivo' || what === 'halogenuro') {
      if (what === 'halogenuro') {
        const hal = rxMol; const nm = SQ.Namer.name(hal).name;
        return Object.assign(base, { prompt: `Completa la ecuación: ¿qué <b>halogenuro de alquilo</b> reacciona con <b>${esc(SQ.Namer.name(mol).name)}</b> (AlCl₃) para dar ese producto? Escribe su nombre.`, reaction: Object.assign({}, res, { hide: { reactants: [1] } }), hide: { reactants: [1] }, answerType: 'name', check: nameCheck(hal), solution: `<b>${esc(nm)}</b><br>${expl}`, answer: nm });
      }
      const valid = validReactants(res, kind, rxMol, X);
      if (!valid.length) throw new Error('sin reactivo único');
      const nm = SQ.Namer.name(valid[0]).name;
      return Object.assign(base, { prompt: `Completa la ecuación de <b>${RX_LABEL[kind]}</b>: escribe el nombre del <b>compuesto aromático</b> que falta.`, reaction: Object.assign({}, res, { hide: { reactants: [0] } }), hide: { reactants: [0] }, answerType: 'name', check: nameCheck(valid), solution: `<b>${esc(valid.map(v => SQ.Namer.name(v).name).join(' o '))}</b><br>${expl}`, answer: nm });
    }
    // subproducto
    const byp = res.products[byIdx].text;
    const all = ['H2O', 'HCl', 'HBr', 'HI', 'HF', 'H2SO4', 'CO2'];
    return Object.assign(choice(`Completa la ecuación de <b>${RX_LABEL[kind]}</b>: ¿qué <b>subproducto inorgánico</b> se forma junto con el compuesto aromático?`, SQ.Formula.htmlize(byp), all.filter(x => x !== byp).slice(0, 5).map(x => SQ.Formula.htmlize(x)), '', { solutionExtra: `${expl}<br><b>${full}</b>` }), base, { reaction: Object.assign({}, res, { hide: { products: [byIdx] } }), hide: { products: [byIdx] }, answer: SQ.Formula.htmlize(byp) });
  }

  /** Mueve un sustituyente a otra posición libre del anillo (isómero de posición) para crear distractores. */
  function positionIsomer(m) {
    const x = m.clone(); const ring = x.benzeneRings()[0]; const rs = new Set(ring);
    const subs = []; ring.forEach(r => x.neighbors(r).forEach(n => { if (!rs.has(n.atom.id)) subs.push({ r, att: n.atom.id, bond: n.bond }); }));
    const free = ring.filter(r => x.implicitH(x.atom(r)) > 0);
    if (!subs.length || !free.length) return null;
    const s = pick(subs), to = pick(free);
    x.removeBond(s.bond.id); x.addBond(s.att, to, 1);
    if (x.validate().length) return null;
    SQ.Layout.layout(x);
    return x;
  }
  function benzeneRelaciona(level) {
    const n = level === 'facil' ? 5 : level === 'medio' ? 7 : 8;
    return retry(() => {
      const items = [];
      while (items.length < n) {
        const m = randomBenzene(pick(['facil', 'medio', 'medio', 'dificil']));
        if (items.some(i => i.mol.sameAs(m))) continue;
        const r = SQ.Namer.name(m); if (!r.ok || r.name.length > 46) continue;
        items.push({ mol: m, name: r.name });
      }
      const pool = items.map(i => ({ name: i.name, mol: i.mol }));
      for (let t = 0; t < 80 && pool.length < n + Math.max(4, Math.round(n * 0.9)); t++) {
        const src = pick(items); const m = chance(0.65) ? positionIsomer(src.mol) : randomBenzene('medio');
        if (!m) continue;
        const r = SQ.Namer.name(m); if (!r.ok || r.name.length > 46) continue;
        if (pool.some(p => p.name === r.name || p.mol.sameAs(m))) continue;
        pool.push({ name: r.name, mol: m });
      }
      if (pool.length < n + 3) return null;
      const shuffled = shuffle(pool);
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
      const options = shuffled.map((p, i) => ({ letter: letters[i], text: p.name }));
      const keyOf = it => options.find(o => o.text === it.name).letter;
      const key = items.map(keyOf);
      const check = ans => {
        const a = Array.isArray(ans) ? ans : [];
        const ok = key.filter((k, i) => (a[i] || '') === k).length;
        const wrong = key.map((k, i) => (a[i] || '') === k ? null : `${i + 1}) ${k} = ${options.find(o => o.letter === k).text}`).filter(Boolean);
        return { score: ok / key.length, correct: ok === key.length, feedback: ok === key.length ? '¡Correcto! Relacionaste todas las estructuras.' : `Acertaste ${ok} de ${key.length}. Corrige: ${wrong.join(' · ')}.` };
      };
      return { kind: 'relaciona', title: 'Relaciona las columnas', prompt: 'Relaciona cada estructura con su nombre. Anota dentro del paréntesis la <b>letra</b> que corresponde a la respuesta correcta (sobran nombres).', answerType: 'match', items: items.map(i => ({ mol: i.mol })), options, answer: key, check, solution: items.map((it, i) => `${i + 1}) <b>${key[i]}</b> — ${esc(it.name)}`).join('<br>') };
    }, 12);
  }

  GEN.benceno.splice(GEN.benceno.length - 1, 0,
    { id: 'completa', label: 'Completa la ecuación', fn: (lv) => retry(() => benzeneCompleta(lv), 40) },
    { id: 'relaciona', label: 'Relaciona estructuras y nombres', fn: (lv) => benzeneRelaciona(lv) }
  );

  function runRx(id, names, opts) { return SQ.Reactions.CATALOG.find(x => x.id === id).fn(names.map(n => SQ.Parser.parse(n).mol), opts || {}); }

  GEN.isomeria = [
    { id: 'tipo', label: 'Tipo de isomería', fn: () => {
      const f = pick(['C4H10O', 'C5H12', 'C4H8', 'C5H10', 'C3H6O', 'C4H8O', 'C4H8O2', 'C5H12O', 'C4H9Br', 'C6H14', 'C5H10O']);
      const g = SQ.Isomers.generate(f);
      if (!g.ok || g.list.length < 2) throw new Error();
      const [a, b] = shuffle(g.list).slice(0, 2);
      const c = SQ.Isomers.classify(a.mol, b.mol);
      return Object.assign(choice(`¿Qué tipo de isomería presentan el <b>${esc(a.name)}</b> y el <b>${esc(b.name)}</b>?`, c.label, ['Isomería de cadena (esqueleto)', 'Isomería de posición', 'Isomería de función', 'No son isómeros'].filter(x => x !== c.label), c.detail), { kind: 'tipo', title: 'Tipos de isomería', mols: [{ mol: a.mol, caption: a.name }, { mol: b.mol, caption: b.name }] });
    } },
    { id: 'contar', label: '¿Cuántos isómeros?', fn: () => {
      const f = pick(['C4H10', 'C5H12', 'C6H14', 'C7H16', 'C3H7Cl', 'C4H9Cl', 'C4H10O', 'C3H8O']);
      const g = SQ.Isomers.generate(f);
      return { kind: 'contar', title: 'Isómeros estructurales', prompt: `¿Cuántos isómeros estructurales tiene la fórmula <b>${fh(f)}</b>?`, answerType: 'number', check: numericCheck(g.list.length, { abs: 0.1 }), solution: g.list.map(x => esc(x.name)).join(', '), answer: g.list.length };
    } },
    { id: 'dibuja', label: 'Dibuja un isómero', fn: () => {
      const f = pick(['C4H10O', 'C5H12', 'C5H10', 'C4H8O', 'C6H14', 'C4H8O2']);
      const g = SQ.Isomers.generate(f); const base = pick(g.list);
      return { kind: 'dibuja', title: 'Dibuja un isómero', prompt: `Dibuja un isómero del <b>${esc(base.name)}</b> (${fh(f)}) que sea un compuesto distinto.`, mols: [{ mol: base.mol }], answerType: 'draw', check: mol => { if (!mol || !mol.atoms.length) return { score: 0, correct: false, feedback: 'Dibuja una estructura.' }; if (mol.validate().length) return { score: 0, correct: false, feedback: 'Errores de valencia.' }; if (mol.formula() !== base.mol.formula()) return { score: 0, correct: false, feedback: `Tu fórmula es ${mol.formula()}, debe ser ${base.mol.formula()}.` }; if (mol.sameAs(base.mol)) return { score: 0, correct: false, feedback: 'Es el mismo compuesto, dibuja otro.' }; const c = SQ.Isomers.classify(mol, base.mol); const nm = SQ.Namer.name(mol); return { score: 1, correct: true, feedback: `¡Correcto! ${nm.ok ? nm.name + ' — ' : ''}${c.label}.` }; }, solution: 'Algunos isómeros: ' + g.list.filter(x => x.key !== base.key).slice(0, 6).map(x => esc(x.name)).join(', ') };
    } },
    { id: 'teoria', label: 'Teoría', fn: () => theoryQ('isomeria') }
  ];

  // ------------------------------------------------------------------ GASES
  const GASES = [['CH4', 'metano'], ['CO2', 'dióxido de carbono'], ['O2', 'oxígeno'], ['N2', 'nitrógeno'], ['H2', 'hidrógeno'], ['NH3', 'amoniaco'], ['He', 'helio'], ['H2S', 'sulfuro de hidrógeno'], ['SO2', 'dióxido de azufre'], ['C3H8', 'propano'], ['C4H10', 'butano'], ['Ar', 'argón'], ['Cl2', 'cloro'], ['C2H2', 'acetileno']];
  const r2 = (a, b, d = 1) => +(a + Math.random() * (b - a)).toFixed(d);
  function lawExercise(lawId, ctxText, inputs, unknown, outUnit, title, extra = {}) {
    const law = (SQ.Gases.LAWS[lawId] || SQ.Solutions.LAWS[lawId]);
    const res = SQ.Gases.solveLaw(law, inputs, unknown, outUnit, extra.solveExtra || {});
    const visual = Object.assign({ type: SQ.Gases.LAWS[lawId] ? 'gas' : 'solution', lawId, inputs, unknown, unit: outUnit }, extra.visual || {});
    return Object.assign({ visual, kind: lawId, title: title || law.name, prompt: ctxText, answerType: 'number', unit: outUnit || res.unit, check: numericCheck(res.value, { tol: extra.tol || 0.02, unit: outUnit || res.unit }), solution: bookSolution(res.steps), answer: res.value }, extra.more || {});
  }
  /** Solución con el formato DATOS | FÓRMULA | SUSTITUCIÓN | RESULTADO.
   *  steps: [{title, lines[]}] con títulos Datos, Conversión de unidades, Fórmula, Despeje, Sustitución, Resultado. */
  function bookSolution(steps, opts = {}) {
    const get = t => (steps.find(s => s.title === t) || { lines: [] }).lines;
    const raw = opts.raw ? (x => x) : esc;
    const col = (h, body) => `<div class="bk-col"><div class="bk-h">${h}</div><div class="bk-b">${body}</div></div>`;
    const lines = (arr, cls) => arr.map(l => `<div class="${cls || ''}">${raw(l)}</div>`).join('');
    const conv = get('Conversión de unidades');
    return `<div class="book-sol">${col('Datos', lines(get('Datos')) + (conv.length ? `<div class="bk-conv"><small>Conversiones</small>${lines(conv)}</div>` : ''))}${col('Fórmula', lines(get('Fórmula'), 'bk-f') + lines(get('Despeje')))}${col('Sustitución', lines(get('Sustitución')))}${col('Resultado', lines(get('Resultado'), 'bk-r'))}</div>`;
  }

  GEN.gases = [
    { id: 'temperatura', label: 'Conversión de temperatura', fn: () => {
      const scales = ['°C', 'K', '°F', 'R'];
      const from = pick(scales); let to = pick(scales.filter(s => s !== from));
      const C = rnd(-200, 400);
      const val = from === '°C' ? C : from === 'K' ? C + 273 : from === '°F' ? +(1.8 * C + 32).toFixed(1) : +(1.8 * C + 32 + 460).toFixed(1);
      const all = SQ.Gases.temperatureAll(val, from);
      const exp = { '°C': all.C, K: all.K, '°F': all.F, R: all.R }[to];
      return { visual: { type: 'thermo', value: val, from, to }, kind: 'temperatura', title: 'Escalas de temperatura', prompt: `Convierte <b>${val} ${from}</b> a <b>${to}</b>.`, answerType: 'number', unit: to, check: numericCheck(exp, { abs: 0.8, tol: 0.005, unit: to }), solution: all.steps.map(esc).join('<br>'), answer: exp };
    } },
    { id: 'unidades', label: 'Conversión de unidades', fn: () => {
      const kind = pick(['P', 'V', 'm', 'P']);
      const units = Object.keys(SQ.Gases.UNITS[kind].units);
      const from = pick(units); const to = pick(units.filter(u => u !== from && !(kind === 'P' && ((u === 'torr' && from === 'mmHg') || (u === 'mmHg' && from === 'torr')))));
      const base = { P: r2(0.2, 5, 2), V: r2(0.1, 50, 2), m: r2(0.05, 20, 2) }[kind];
      const v = +SQ.Gases.fromBase(kind, base, from).toPrecision(4);
      const r = SQ.Gases.convert(kind, v, from, to);
      return { visual: { type: 'convert', kind, value: v, from, to }, kind: 'unidades', title: 'Equivalencias de unidades', prompt: `Convierte <b>${v} ${from}</b> a <b>${to}</b>.`, answerType: 'number', unit: to, check: numericCheck(r.value, { tol: 0.015, unit: to }), solution: r.steps.map(esc).join('<br>'), answer: r.value };
    } },
    { id: 'boyle', label: 'Ley de Boyle', fn: () => {
      const P1 = rnd(500, 1500), V1 = rnd(1, 20), P2 = rnd(300, 2500); const u = pick(['mmHg', 'atm']);
      const p1 = u === 'atm' ? +(P1 / 760).toFixed(2) : P1, p2 = u === 'atm' ? +(P2 / 760).toFixed(2) : P2;
      return lawExercise('boyle', `Un gas ocupa <b>${V1} L</b> a <b>${p1} ${u}</b>. Si la temperatura se mantiene constante y la presión cambia a <b>${p2} ${u}</b>, ¿qué volumen ocupará (en L)?`, { P1: { value: p1, unit: u }, V1: { value: V1, unit: 'L' }, P2: { value: p2, unit: u } }, 'V2', 'L');
    } },
    { id: 'charles', label: 'Ley de Charles', fn: () => {
      const V1 = rnd(200, 3000), T1 = rnd(-20, 60), T2 = rnd(-50, 250);
      return lawExercise('charles', `Un globo tiene <b>${V1} mL</b> a <b>${T1} °C</b>. A presión constante se calienta/enfría a <b>${T2} °C</b>. ¿Cuál es su nuevo volumen en mL?`, { V1: { value: V1, unit: 'mL' }, T1: { value: T1, unit: '°C' }, T2: { value: T2, unit: '°C' } }, 'V2', 'mL');
    } },
    { id: 'gaylussac', label: 'Ley de Gay-Lussac', fn: () => {
      const P1 = r2(1, 4, 1), T1 = rnd(0, 40), T2 = rnd(60, 300);
      return lawExercise('gaylussac', `Un tanque rígido contiene gas a <b>${P1} atm</b> y <b>${T1} °C</b>. Si se calienta a <b>${T2} °C</b>, ¿cuál será la presión en atm?`, { P1: { value: P1, unit: 'atm' }, T1: { value: T1, unit: '°C' }, T2: { value: T2, unit: '°C' } }, 'P2', 'atm');
    } },
    { id: 'combinada', label: 'Ley combinada', fn: () => {
      const V1 = rnd(2, 30), P1 = rnd(500, 900), T1 = rnd(10, 40);
      const cnpt = chance(0.5);
      const P2 = cnpt ? 760 : rnd(400, 1500), T2 = cnpt ? 0 : rnd(-10, 150);
      return lawExercise('combinada', `Un gas ocupa <b>${V1} L</b> a <b>${P1} mmHg</b> y <b>${T1} °C</b>. ¿Qué volumen ocupará ${cnpt ? 'en <b>condiciones normales</b> (0 °C, 760 mmHg)' : `a <b>${P2} mmHg</b> y <b>${T2} °C</b>`}? (en L)`, { V1: { value: V1, unit: 'L' }, P1: { value: P1, unit: 'mmHg' }, T1: { value: T1, unit: '°C' }, P2: { value: P2, unit: 'mmHg' }, T2: { value: T2, unit: '°C' } }, 'V2', 'L');
    } },
    { id: 'ideal', label: 'Gases ideales', fn: () => {
      const [f, n] = pick(GASES); const PM = SQ.Formula.molarMass(f).value;
      const variant = pick(['V', 'm', 'P', 'PM']);
      const m = r2(1, 80, 1), T = rnd(-10, 120), P = rnd(500, 1500), V = rnd(2, 60);
      if (variant === 'V') return lawExercise('idealMasa', `¿Qué volumen (L) ocupan <b>${m} g de ${fh(f)}</b> (${n}) a <b>${T} °C</b> y <b>${P} mmHg</b>?`, { P: { value: P, unit: 'mmHg' }, m: { value: m, unit: 'g' }, PM: { value: +PM.toFixed(2) }, T: { value: T, unit: '°C' } }, 'V', 'L', 'Gases ideales', { visual: { formula: f } });
      if (variant === 'm') return lawExercise('idealMasa', `¿Cuántos gramos de <b>${fh(f)}</b> (${n}) hay en un recipiente de <b>${V} L</b> a <b>${T} °C</b> y <b>${+(P / 760).toFixed(2)} atm</b>?`, { P: { value: +(P / 760).toFixed(2), unit: 'atm' }, V: { value: V, unit: 'L' }, PM: { value: +PM.toFixed(2) }, T: { value: T, unit: '°C' } }, 'm', 'g', 'Gases ideales', { visual: { formula: f } });
      if (variant === 'P') { const nm = r2(0.2, 5, 2); return lawExercise('ideal', `¿Qué presión (atm) ejercen <b>${nm} mol</b> de un gas en <b>${V} L</b> a <b>${T} °C</b>?`, { n: { value: nm }, V: { value: V, unit: 'L' }, T: { value: T, unit: '°C' } }, 'P', 'atm', 'Gases ideales'); }
      const mm = +(P / 760 * V * PM / (0.082 * (T + 273))).toFixed(2);
      return lawExercise('idealMasa', `Una muestra de <b>${mm} g</b> de un gas desconocido ocupa <b>${V} L</b> a <b>${T} °C</b> y <b>${P} mmHg</b>. Calcula su masa molar (g/mol).`, { P: { value: P, unit: 'mmHg' }, V: { value: V, unit: 'L' }, m: { value: mm, unit: 'g' }, T: { value: T, unit: '°C' } }, 'PM', 'g/mol', 'Masa molar de un gas');
    } },
    { id: 'densidad', label: 'Densidad de un gas', fn: () => {
      const [f, n] = pick(GASES); const PM = SQ.Formula.molarMass(f).value; const T = rnd(-10, 150), P = rnd(500, 1200);
      return lawExercise('densidad', `Calcula la densidad (g/L) del <b>${fh(f)}</b> (${n}) a <b>${T} °C</b> y <b>${P} mmHg</b>.`, { P: { value: P, unit: 'mmHg' }, PM: { value: +PM.toFixed(2) }, T: { value: T, unit: '°C' } }, 'd', 'g/L', null, { visual: { formula: f } });
    } },
    { id: 'mol', label: 'Mol, masa y partículas', fn: () => {
      const f = pick(['H2O', 'NaCl', 'CO2', 'CH4', 'C6H12O6', 'Fe(OH)3', 'H2SO4', 'NH3', 'CaCO3', 'C10H14N2', 'O2', 'C2H5OH']);
      const g = r2(5, 500, 1); const ask = pick(['moles', 'particulas', 'volumen']);
      const r = SQ.Gases.molCalc(f, 'masa', g, 'g');
      const exp = ask === 'moles' ? r.n : ask === 'particulas' ? r.particles : r.V;
      const txt = { moles: '¿cuántos moles son?', particulas: '¿cuántas moléculas (o unidades fórmula) contiene?', volumen: 'si fuera gas ideal en CNPT, ¿qué volumen ocuparía (L)?' }[ask];
      return { visual: { type: 'mol', formula: f, grams: g, ask }, kind: 'mol', title: 'Concepto de mol', prompt: `Se tienen <b>${g} g de ${fh(f)}</b>: ${txt}`, answerType: 'number', check: numericCheck(exp, { tol: 0.02 }), solution: r.steps.map(esc).join('<br>'), answer: exp };
    } },
    { id: 'teoria', label: 'Teoría', fn: () => theoryQ('gases') }
  ];

  // ------------------------------------------------------------------ GASES · problemas con unidades mezcladas (análisis dimensional)
  const ul = u => SQ.Gases.disp(u);
  const MIX_P = ['atm', 'mmHg', 'torr', 'cmHg', 'psi', 'kg/cm²'];
  const MIX_V = ['L', 'dm³', 'cm³', 'gal', 'ft³'];
  const MIX_T = ['°C', '°F', 'K', 'R'];
  const tempShow = (t, u) => `${t} ${u}`;
  /** Valor "bonito" de una magnitud en la unidad pedida, a partir de un valor base. */
  function nice(kind, base, unit) {
    const v = SQ.Gases.fromBase(kind, base, unit);
    const d = Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : Math.abs(v) >= 1 ? 2 : 3;
    return +v.toFixed(d);
  }
  function randTemp(unit) { // temperatura razonable (K entre 230 y 420) expresada en la unidad pedida
    const K = rnd(230, 420);
    return Math.round(SQ.Gases.fromKelvin(K, unit));
  }
  function absK(t, u) { return SQ.Gases.toKelvin(t, u).value; }
  const PRESS_RANGE = { atm: [0.4, 3], mmHg: [300, 2200], torr: [300, 2200], cmHg: [30, 220], psi: [6, 45], 'kg/cm²': [0.4, 3] };
  function randPress(unit) { const [a, b] = PRESS_RANGE[unit]; const dec = unit === 'atm' || unit === 'kg/cm²' ? 2 : unit === 'psi' || unit === 'cmHg' ? 1 : 0; return r2(a, b, dec); }
  const VOL_RANGE = { L: [2, 60], 'dm³': [1, 40], 'cm³': [300, 3000], gal: [0.5, 30], 'ft³': [0.2, 3] };
  function randVol(unit) { const [a, b] = VOL_RANGE[unit]; return unit === 'cm³' ? rnd(a, b) : r2(a, b, unit === 'gal' || unit === 'ft³' ? 2 : 1); }
  function randMass(unit) { return unit === 'lb' ? r2(0.02, 1.2, 2) : unit === 'kg' ? r2(0.05, 2, 2) : r2(2, 80, 1); }
  /** Muestra la ecuación P·V = (m/PM)·R·T con unidades mezcladas y pide la incógnita con el formato DATOS/FÓRMULA/SUSTITUCIÓN/RESULTADO. */
  function idealMixto(unknown, data, outUnit, prompt, title, formula) {
    const inputs = {};
    Object.keys(data).forEach(k => { inputs[k] = data[k]; });
    const res = SQ.Gases.solveLaw(SQ.Gases.LAWS.idealMasa, inputs, unknown, outUnit);
    const tol = unknown === 'T' ? { abs: 1.5, tol: 0.004 } : { tol: 0.02 };
    return { visual: Object.assign({ type: 'gas', lawId: 'idealMasa', inputs, unknown, unit: outUnit }, formula ? { formula } : {}), kind: 'dimensional', title, prompt, answerType: 'number', unit: ul(outUnit), check: numericCheck(res.value, Object.assign({ unit: ul(outUnit) }, tol)), solution: bookSolution(res.steps), answer: res.value, solutionValue: res.value };
  }
  const HYDROCARBONS = [['CH4', 'metano'], ['C2H6', 'etano'], ['C3H8', 'propano'], ['C4H10', 'butano'], ['C2H4', 'eteno'], ['C3H6', 'propeno'], ['C2H2', 'etino'], ['C3H4', 'propino']];
  const NAMED_GASES = [['CH4', 'metano'], ['CO2', 'dióxido de carbono'], ['O2', 'oxígeno'], ['N2', 'nitrógeno'], ['H2', 'hidrógeno'], ['NH3', 'amoniaco'], ['He', 'helio'], ['Ne', 'neón'], ['Ar', 'argón'], ['SO2', 'dióxido de azufre'], ['C3H8', 'propano'], ['Cl2', 'cloro'], ['H2S', 'sulfuro de hidrógeno'], ['CO', 'monóxido de carbono'], ['NO', 'monóxido de nitrógeno'], ['C2H6', 'etano']];

  const MIXTOS = [
    // 1 · temperatura de una masa de gas en un recipiente (ej. 41.1 y 43.1)
    () => {
      const [f, n] = pick(NAMED_GASES.filter(g => !['He', 'H2'].includes(g[0]))); const PM = +SQ.Formula.molarMass(f).value.toFixed(2);
      const mu = pick(['g', 'g', 'lb']), vu = pick(['ft³', 'gal', 'dm³', 'L']), pu = pick(['kg/cm²', 'psi', 'torr', 'cmHg', 'atm']), tu = pick(['R', 'K', '°C', '°F']);
      const T = randTemp(tu); const Tk = absK(T, tu);
      const m = randMass(mu), V = randVol(vu);
      // presión que da una temperatura razonable
      const mg = SQ.Gases.toBase('m', m, mu).value, VL = SQ.Gases.toBase('V', V, vu).value;
      const Patm = mg / PM * 0.082 * Tk / VL; const P = nice('P', Patm, pu);
      if (!(Patm > 0.2 && Patm < 8)) throw new Error('presión fuera de rango');
      return idealMixto('T', { m: { value: m, unit: mu }, PM: { value: PM }, V: { value: V, unit: vu }, P: { value: P, unit: pu } }, tu, `¿Cuál será la temperatura, en <b>${tu}</b>, de <b>${m} ${mu} de ${fh(f)}</b> (${n}) contenidos en un recipiente de <b>${V} ${ul(vu)}</b> a una presión de <b>${P} ${ul(pu)}</b>?`, 'Temperatura de un gas (unidades mezcladas)', f);
    },
    // 2 · masa molar de una sustancia gaseosa (ej. 41.2)
    () => {
      const mu = pick(['lb', 'g', 'kg']), vu = pick(['gal', 'ft³', 'L', 'dm³']), pu = pick(['psi', 'kg/cm²', 'cmHg', 'torr', 'atm']), tu = pick(['°F', '°C', 'R', 'K']);
      const m = randMass(mu), V = randVol(vu), P = randPress(pu), T = randTemp(tu);
      return idealMixto('PM', { m: { value: m, unit: mu }, V: { value: V, unit: vu }, P: { value: P, unit: pu }, T: { value: T, unit: tu } }, 'g/mol', `Calcula la <b>masa molar</b> de <b>${m} ${mu}</b> de una sustancia gaseosa cuyo volumen es de <b>${V} ${ul(vu)}</b> a una presión de <b>${P} ${ul(pu)}</b> y <b>${tempShow(T, tu)}</b>.`, 'Masa molar de una sustancia gaseosa');
    },
    // 3 · presión en kg/cm², psi, etc. (ej. 42.3)
    () => {
      const mu = pick(['lb', 'g']), vu = pick(['dm³', 'L', 'gal', 'cm³']), tu = pick(['°F', '°C', 'R']), pu = pick(['kg/cm²', 'psi', 'atm', 'mmHg']);
      const PM = +(rnd(20, 130) + Math.random()).toFixed(1);
      const m = randMass(mu), V = randVol(vu), T = randTemp(tu);
      const mg = SQ.Gases.toBase('m', m, mu).value, VL = SQ.Gases.toBase('V', V, vu).value;
      const Patm = mg / PM * 0.082 * absK(T, tu) / VL;
      if (!(Patm > 0.05 && Patm < 40)) throw new Error('fuera de rango');
      return idealMixto('P', { m: { value: m, unit: mu }, PM: { value: PM }, V: { value: V, unit: vu }, T: { value: T, unit: tu } }, pu, `<b>${m} ${mu}</b> de un gas están contenidos en un recipiente de <b>${V} ${ul(vu)}</b> a <b>${tempShow(T, tu)}</b>. Si el gas tiene una masa molecular de <b>${PM} g/mol</b>, ¿cuál será la presión, en <b>${ul(pu)}</b>, a la que está sometido el gas?`, 'Presión de un gas (unidades mezcladas)');
    },
    // 4 · volumen de una masa de gas (ej. 40.2)
    () => {
      const [f, n] = pick(NAMED_GASES.filter(g => !['He', 'H2', 'Ne'].includes(g[0]))); const PM = +SQ.Formula.molarMass(f).value.toFixed(2);
      const mu = pick(['lb', 'kg', 'g']), pu = pick(['mmHg', 'torr', 'psi', 'cmHg', 'kg/cm²']), tu = pick(['°F', '°C', 'R', 'K']), vu = pick(['L', 'ft³', 'gal', 'm³']);
      const m = randMass(mu), P = randPress(pu), T = randTemp(tu);
      return idealMixto('V', { m: { value: m, unit: mu }, PM: { value: PM }, P: { value: P, unit: pu }, T: { value: T, unit: tu } }, vu, `¿Qué volumen, en <b>${ul(vu)}</b>, ocuparán <b>${m} ${mu}</b> de <b>${fh(f)}</b> (${n}) gaseoso a <b>${tempShow(T, tu)}</b> y <b>${P} ${ul(pu)}</b>?`, 'Volumen de un gas (unidades mezcladas)', f);
    },
    // 5 · masa que ocupa cierto volumen (ej. 40.3)
    () => {
      const [f, n] = pick(NAMED_GASES.filter(g => !['He', 'H2', 'Ne'].includes(g[0]))); const PM = +SQ.Formula.molarMass(f).value.toFixed(2);
      const vu = pick(['ft³', 'gal', 'L', 'dm³']), pu = pick(['kg/cm²', 'psi', 'mmHg', 'atm']), tu = pick(['°F', '°C', 'R']), mu = pick(['lb', 'g', 'kg']);
      const V = randVol(vu), P = randPress(pu), T = randTemp(tu);
      return idealMixto('m', { V: { value: V, unit: vu }, P: { value: P, unit: pu }, T: { value: T, unit: tu }, PM: { value: PM } }, mu, `<b>${V} ${ul(vu)}</b> de <b>${fh(f)}</b> (${n}) se encuentran a <b>${tempShow(T, tu)}</b> y <b>${P} ${ul(pu)}</b>. Calcula la masa, en <b>${mu === 'lb' ? 'libras' : mu}</b>, que presenta.`, 'Masa de un gas (unidades mezcladas)', f);
    },
    // 6 · densidad en g/L con unidades mezcladas (ej. 42.2)
    () => {
      const [f, n] = pick(NAMED_GASES); const PM = +SQ.Formula.molarMass(f).value.toFixed(2);
      const pu = pick(['torr', 'mmHg', 'psi', 'kg/cm²', 'cmHg']), tu = pick(['R', '°F', '°C', 'K']);
      const P = randPress(pu), T = randTemp(tu);
      const res = SQ.Gases.solveLaw(SQ.Gases.LAWS.densidad, { P: { value: P, unit: pu }, PM: { value: PM }, T: { value: T, unit: tu } }, 'd', 'g/L');
      return { visual: { type: 'gas', lawId: 'densidad', inputs: { P: { value: P, unit: pu }, PM: { value: PM }, T: { value: T, unit: tu } }, unknown: 'd', unit: 'g/L', formula: f }, kind: 'dimensional', title: 'Densidad de un gas (unidades mezcladas)', prompt: `¿Cuál será la densidad del <b>${fh(f)}</b> (${n}), en g/L, a <b>${P} ${ul(pu)}</b> y <b>${tempShow(T, tu)}</b>?`, answerType: 'number', unit: 'g/L', check: numericCheck(res.value, { tol: 0.02, unit: 'g/L' }), solution: bookSolution(res.steps), answer: res.value };
    }
  ];

  /** Pasos de una solución a mano (cuando no se puede usar solveLaw directamente). */
  function manualSteps(datos, formulas, sust, result, conv = []) {
    const steps = [{ title: 'Datos', lines: datos }, { title: 'Conversión de unidades', lines: conv }, { title: 'Fórmula', lines: formulas }, { title: 'Sustitución', lines: sust }, { title: 'Resultado', lines: result }].filter(x => x.lines.length);
    return bookSolution(steps);
  }

  GEN.gases.splice(GEN.gases.length - 1, 0,
    { id: 'dimensional', label: 'Problemas con unidades mezcladas', fn: () => retry(() => pick(MIXTOS)(), 30) },
    { id: 'gaylussac2', label: 'Gay-Lussac con unidades mezcladas', fn: () => {
      const pu = pick(['mmHg', 'psi', 'kg/cm²', 'cmHg', 'atm', 'torr']), pu2 = chance(0.5) ? pu : pick(['psi', 'atm', 'mmHg', 'kg/cm²', 'cmHg']);
      const t1u = pick(['°C', '°F', 'R', 'K']), t2u = pick(['°C', '°F', 'R', 'K']);
      const T1 = randTemp(t1u), T2 = randTemp(t2u); const P1 = randPress(pu);
      const variant = pick(['P2', 'P2', 'T2', 'T1']);
      const inputs = { P1: { value: P1, unit: pu }, T1: { value: T1, unit: t1u }, P2: { value: randPress(pu2), unit: pu2 }, T2: { value: T2, unit: t2u } };
      if (variant === 'P2') { delete inputs.P2; return lawExercise('gaylussac', `La presión de un gas en un recipiente cerrado es de <b>${P1} ${ul(pu)}</b> a <b>${tempShow(T1, t1u)}</b>. Si el volumen no cambia, ¿cuál es la presión, en <b>${ul(pu2)}</b>, si se lleva a <b>${tempShow(T2, t2u)}</b>?`, inputs, 'P2', pu2, 'Gay-Lussac (unidades mezcladas)', { tol: 0.02, solveExtra: {}, more: { kind: 'gaylussac2' } }); }
      if (variant === 'T2') { delete inputs.T2; const out = pick(['°F', '°C', 'R', 'K']); return lawExercise('gaylussac', `Una sustancia gaseosa se encuentra a <b>${tempShow(T1, t1u)}</b> y <b>${P1} ${ul(pu)}</b>. Si se calienta a volumen constante hasta que su presión llega a <b>${inputs.P2.value} ${ul(pu2)}</b>, ¿cuál será la temperatura final, en <b>${out}</b>?`, inputs, 'T2', out, 'Gay-Lussac (temperatura final)', { tol: 0.004, more: { kind: 'gaylussac2' } }); }
      delete inputs.T1; const out = pick(['°C', '°F', 'R']);
      return lawExercise('gaylussac', `Un reactor trabaja a <b>${P1} ${ul(pu)}</b>. Al llevarlo a <b>${tempShow(T2, t2u)}</b> la presión es de <b>${inputs.P2.value} ${ul(pu2)}</b> (el volumen es constante). ¿A qué temperatura, en <b>${out}</b>, trabajaba inicialmente?`, inputs, 'T1', out, 'Gay-Lussac (temperatura inicial)', { tol: 0.004, more: { kind: 'gaylussac2' } });
    } },
    { id: 'combinada2', label: 'Ley combinada con unidades mezcladas', fn: () => {
      const vu = pick(['cm³', 'L', 'gal', 'ft³']), vu2 = pick(['L', 'cm³', 'ft³', 'gal']), pu = pick(['mmHg', 'cmHg', 'atm', 'psi']), pu2 = pick(['cmHg', 'mmHg', 'atm', 'psi']);
      const t1u = pick(['°C', '°F']), t2u = pick(['°C', '°F', 'K']);
      const V1 = randVol(vu), P1 = randPress(pu), T1 = randTemp(t1u), V2 = randVol(vu2), P2 = randPress(pu2);
      const out = pick(['°C', '°F', 'K', 'R']);
      const inputs = { V1: { value: V1, unit: vu }, P1: { value: P1, unit: pu }, T1: { value: T1, unit: t1u }, V2: { value: V2, unit: vu2 }, P2: { value: P2, unit: pu2 } };
      return lawExercise('combinada', `Un gas ocupa un volumen de <b>${V1} ${ul(vu)}</b> a <b>${tempShow(T1, t1u)}</b> y <b>${P1} ${ul(pu)}</b>. ¿A qué temperatura, en <b>${out}</b>, se encontrará dicho gas cuando ocupe <b>${V2} ${ul(vu2)}</b> y ejerza una presión de <b>${P2} ${ul(pu2)}</b>?`, inputs, 'T2', out, 'Ley combinada (temperatura final)', { tol: 0.004, more: { kind: 'combinada2' } });
    } },
    { id: 'dalton', label: 'Gas recogido sobre agua (Dalton)', fn: () => {
      const RX = [
        { r: 'Mg', pm: 24.3, name: 'magnesio', eq: 'Mg + 2 HCl → MgCl₂ + H₂', ratio: 1 },
        { r: 'Zn', pm: 65.4, name: 'zinc', eq: 'Zn + 2 HCl → ZnCl₂ + H₂', ratio: 1 },
        { r: 'Al', pm: 27, name: 'aluminio', eq: '2 Al + 6 HCl → 2 AlCl₃ + 3 H₂', ratio: 1.5 },
        { r: 'Fe', pm: 55.8, name: 'hierro', eq: 'Fe + 2 HCl → FeCl₂ + H₂', ratio: 1 },
        { r: 'Ca', pm: 40.1, name: 'calcio', eq: 'Ca + 2 H₂O → Ca(OH)₂ + H₂', ratio: 1, acid: 'agua' }
      ];
      const x = pick(RX); const gas = x.acid === 'agua' ? 'agua' : 'ácido clorhídrico';
      const m = r2(0.8, 6, 1), TC = pick([15, 18, 20, 22, 24, 25, 26, 27, 28, 30]); const Pu = pick(['torr', 'mmHg']); const Pt = rnd(560, 770);
      const Pv = SQ.Gases.vaporPressure(TC);
      const askK = chance(0.4); const Tshow = askK ? `${TC + 273} K` : `${TC} °C`;
      const nMetal = m / x.pm, nH2 = nMetal * x.ratio, PH2 = Pt - Pv, PH2atm = PH2 / 760;
      const V = nH2 * 0.082 * (TC + 273) / PH2atm;
      const solution = manualSteps(
        [`m(${x.r}) = ${m} g`, `PA(${x.r}) = ${x.pm} g/mol`, `P total = ${Pt} torr`, `P vapor H₂O (${TC} °C) = ${fmt(Pv)} torr`, `T = ${TC} °C = ${TC + 273} K`, 'V(H₂) = ?'],
        [x.eq, 'n(H₂) = n(metal) · (mol H₂ / mol metal)', 'P(H₂) = P total − P vapor H₂O', 'V = n·R·T / P(H₂)'],
        [`n(${x.r}) = ${m} g / ${x.pm} g/mol = ${fmt(nMetal)} mol${x.ratio !== 1 ? ` → n(H₂) = ${fmt(nMetal)} × ${x.ratio} = ${fmt(nH2)} mol` : ' = n(H₂)'}`, `P(H₂) = ${Pt} − ${fmt(Pv)} = ${fmt(PH2)} torr × (1 atm / 760 torr) = ${fmt(PH2atm)} atm`, `V = (${fmt(nH2)} mol)(0.082 L·atm/mol·K)(${TC + 273} K) / (${fmt(PH2atm)} atm)`],
        [`<b>V = ${fmt(V)} L</b>`]);
      return { visual: { type: 'topic', topic: 'gases' }, kind: 'dalton', title: 'Gas recogido sobre agua (ley de Dalton)', prompt: `Al hacer reaccionar <b>${m} g de ${x.name}</b> con ${gas} se recolectó hidrógeno por <b>desplazamiento de agua</b>. ¿Cuál deberá ser el volumen (en L) del gas recolectado cuando se registra una presión de <b>${Pt} ${Pu}</b> y una temperatura del agua de <b>${Tshow}</b>? (Presión de vapor del agua a ${TC} °C: <b>${fmt(Pv)} torr</b>.)`, answerType: 'number', unit: 'L', check: numericCheck(V, { tol: 0.025, unit: 'L' }), solution: solution + `<p class="small muted">El gas recogido sobre agua es una mezcla de H₂ y vapor de agua: <b>P total = P(H₂) + P(vapor)</b> (Dalton).</p>`, answer: V };
    } },
    { id: 'desconocido', label: 'Identifica el gas desconocido', fn: () => {
      const variant = pick(['hidrocarburo', 'comparacion']);
      if (variant === 'hidrocarburo') {
        const [f, n] = pick(HYDROCARBONS); const PM = SQ.Formula.molarMass(f).value;
        const mu = pick(['lb', 'g']), vu = pick(['gal', 'L', 'ft³']), pu = pick(['psi', 'kg/cm²', 'atm', 'mmHg']), tu = pick(['°F', '°C', 'R']);
        const m = mu === 'lb' ? r2(0.05, 0.6, 2) : r2(8, 120, 1); const T = randTemp(tu); const Tk = absK(T, tu);
        const mg = SQ.Gases.toBase('m', m, mu).value;
        // elegimos V y calculamos la presión (redondeada) que da exactamente el PM del hidrocarburo
        const V = randVol(vu); const VL = SQ.Gases.toBase('V', V, vu).value;
        const Patm = mg / PM * 0.082 * Tk / VL; const P = nice('P', Patm, pu);
        if (!(Patm > 0.2 && Patm < 15)) throw new Error('fuera de rango');
        const res = SQ.Gases.solveLaw(SQ.Gases.LAWS.idealMasa, { m: { value: m, unit: mu }, V: { value: V, unit: vu }, P: { value: P, unit: pu }, T: { value: T, unit: tu } }, 'PM', 'g/mol');
        // el PM obtenido debe señalar sin duda a un solo hidrocarburo
        const near = HYDROCARBONS.map(h => [h, Math.abs(SQ.Formula.molarMass(h[0]).value - res.value)]).sort((a, b) => a[1] - b[1]);
        if (near[0][0][0] !== f || near[1][1] - near[0][1] < 1.5) throw new Error('ambiguo');
        const target = SQ.Smiles.parse({ CH4: 'C', C2H6: 'CC', C3H8: 'CCC', C4H10: 'CCCC', C2H4: 'C=C', C3H6: 'C=CC', C2H2: 'C#C', C3H4: 'C#CC' }[f]);
        const solution = bookSolution(res.steps) + `<p>Con PM ≈ <b>${fmt(res.value)} g/mol</b> el hidrocarburo más cercano es <b>${n}</b> (${fh(f)}, PM = ${fmt(PM)} g/mol).</p>`;
        return { visual: { type: 'gas', lawId: 'idealMasa', inputs: { m: { value: m, unit: mu }, V: { value: V, unit: vu }, P: { value: P, unit: pu }, T: { value: T, unit: tu } }, unknown: 'PM', unit: 'g/mol' }, kind: 'desconocido', title: 'Hidrocarburo desconocido', prompt: `Determina el <b>nombre</b> de un hidrocarburo desconocido (alcano, alqueno o alquino de hasta 4 carbonos) si <b>${m} ${mu}</b> de este ocupan un volumen de <b>${V} ${ul(vu)}</b> cuando se encuentra a <b>${P} ${ul(pu)}</b> y <b>${tempShow(T, tu)}</b>.`, answerType: 'name', check: nameCheck(target), solution, answer: n };
      }
      // comparación: mismo recipiente y misma temperatura, la presión se duplica o triplica
      const [f1, n1] = pick([['N2', 'nitrógeno'], ['O2', 'oxígeno'], ['CH4', 'metano'], ['CO2', 'dióxido de carbono'], ['Ar', 'argón']]);
      const cand = NAMED_GASES.filter(g => g[0] !== f1); const [f2, n2] = pick(cand);
      const k = pick([2, 2, 3, 1.5]);
      const PM1 = SQ.Formula.molarMass(f1).value, PM2 = SQ.Formula.molarMass(f2).value;
      const V = rnd(2, 12), tu = pick(['°F', '°C', 'K']), T = randTemp(tu);
      const m1 = r2(2, 14, 1); const n1mol = m1 / PM1; const m2 = +(k * n1mol * PM2).toFixed(3);
      const Patm = n1mol * 0.082 * absK(T, tu) / V;
      const pu = pick(['psi', 'atm', 'mmHg']); const P1 = nice('P', Patm, pu);
      // identificación inequívoca por PM
      const PMx = m2 / (k * n1mol); const near = NAMED_GASES.map(g => [g, Math.abs(SQ.Formula.molarMass(g[0]).value - PMx)]).sort((a, b) => a[1] - b[1]);
      if (near[0][0][0] !== f2 || near[1][1] - near[0][1] < 1) throw new Error('ambiguo');
      const choicesTxt = near.slice(0, 4).map(x => `${x[0][1]} (${x[0][0]})`);
      const right = `${n2} (${f2})`;
      const solution = manualSteps(
        [`V = ${V} L`, `m(${f1}) = ${m1} g`, `PM(${f1}) = ${fmt(PM1, 5)} g/mol`, `T = ${tempShow(T, tu)} (igual en los dos casos)`, `P₂ = ${k} P₁`, `m(gas desconocido) = ${m2} g`],
        ['n = m / PM', 'A V y T constantes, P es proporcional a n: P₂/P₁ = n₂/n₁', 'PM = m₂ / n₂'],
        [`n₁ = ${m1} g / ${fmt(PM1, 5)} g/mol = ${fmt(n1mol)} mol`, `n₂ = ${k} × ${fmt(n1mol)} = ${fmt(k * n1mol)} mol`, `PM = ${m2} g / ${fmt(k * n1mol)} mol`],
        [`<b>PM = ${fmt(PMx)} g/mol</b>`, `El gas es <b>${n2}</b> (${fh(f2)}).`]);
      const ex = choice(`En un recipiente de <b>${V} L</b> hay <b>${m1} g de ${fh(f1)}</b> (${n1}) a <b>${tempShow(T, tu)}</b> y una presión de <b>${P1} ${ul(pu)}</b>. Se retira ese gas y se colocan <b>${m2} g</b> de un gas desconocido a la misma temperatura, obteniéndose <b>${k === 2 ? 'el doble' : k === 3 ? 'el triple' : 'una vez y media'}</b> de la presión anterior. ¿Cuál es el gas desconocido?`, right, near.slice(1, 5).map(x => `${x[0][1]} (${x[0][0]})`), '', { solutionExtra: solution });
      return Object.assign(ex, { kind: 'desconocido', title: 'Gas desconocido (misma T y V)', visual: { type: 'topic', topic: 'gases' } });
    } }
  );

  // ------------------------------------------------------------------ DISOLUCIONES
  const SOLUTES = [['NaCl', 'sal'], ['NH4Cl', 'sal'], ['KNO3', 'sal'], ['CuSO4', 'sal'], ['CaCO3', 'sal'], ['Na2SO4', 'sal'], ['Al2(SO4)3', 'sal'], ['NaOH', 'base'], ['KOH', 'base'], ['Ca(OH)2', 'base'], ['Mg(OH)2', 'base'], ['HCl', 'acido'], ['HNO3', 'acido'], ['H2SO4', 'acido'], ['H3PO4', 'acido'], ['C6H12O6', 'molecular'], ['C12H22O11', 'molecular']];
  GEN.disoluciones = [
    { id: 'pmm', label: '% masa/masa', fn: () => { const [f] = pick(SOLUTES); const ms = r2(2, 60, 1), mw = r2(50, 400, 1);
      return lawExercise('pmm', `Se disuelven <b>${ms} g de ${fh(f)}</b> en <b>${mw} g de agua</b>. Calcula el % m/m.`, { ms: { value: ms, unit: 'g' }, md: { value: +(ms + mw).toFixed(1), unit: 'g' } }, 'pct', '%', '% m/m', { visual: { solute: f }, more: { solutionPre: `m disolución = ${ms} + ${mw} = ${(ms + mw).toFixed(1)} g` } }); } },
    { id: 'pmv', label: '% masa/volumen', fn: () => { const [f] = pick(SOLUTES); const ms = r2(1, 50, 1), V = rnd(50, 1000);
      return lawExercise('pmv', `Se preparan <b>${V} mL</b> de disolución con <b>${ms} g de ${fh(f)}</b>. Calcula el % m/v.`, { ms: { value: ms, unit: 'g' }, V: { value: V, unit: 'mL' } }, 'pct', '%', '% m/v', { visual: { solute: f } }); } },
    { id: 'pvv', label: '% volumen/volumen', fn: () => { const Vs = rnd(5, 300), Vd = Vs + rnd(50, 700);
      return lawExercise('pvv', `Se mezclan <b>${Vs} mL de etanol</b> con agua hasta completar <b>${Vd} mL</b>. ¿Cuál es el % v/v?`, { Vs: { value: Vs, unit: 'mL' }, Vd: { value: Vd, unit: 'mL' } }, 'pct', '%', '% v/v', { visual: { solute: 'etanol' } }); } },
    { id: 'ppm', label: 'ppm', fn: () => { const mg = r2(0.5, 80, 1), V = r2(0.5, 20, 1);
      return lawExercise('ppm', `Una muestra de agua de <b>${V} L</b> contiene <b>${mg} mg de plomo</b>. ¿Cuál es la concentración en ppm?`, { ms: { value: mg, unit: 'mg' }, V: { value: V, unit: 'L' } }, 'ppm', 'mg/L', 'Partes por millón', { visual: { solute: 'Pb' } }); } },
    { id: 'molaridad', label: 'Molaridad', fn: () => { const [f] = pick(SOLUTES); const PM = SQ.Formula.molarMass(f).value; const ask = pick(['M', 'm']);
      if (ask === 'M') { const m = r2(1, 80, 1), V = r2(0.1, 2, 2); return lawExercise('molaridad', `Se disuelven <b>${m} g de ${fh(f)}</b> hasta tener <b>${V * 1000} mL</b> de disolución. Calcula la molaridad.`, { m: { value: m, unit: 'g' }, PM: { value: +PM.toFixed(2) }, V: { value: V * 1000, unit: 'mL' } }, 'M', 'mol/L', 'Molaridad', { visual: { solute: f } }); }
      const M = r2(0.05, 3, 2), V = rnd(100, 2000); return lawExercise('molaridad', `¿Cuántos gramos de <b>${fh(f)}</b> se necesitan para preparar <b>${V} mL</b> de disolución <b>${M} M</b>?`, { M: { value: M }, PM: { value: +PM.toFixed(2) }, V: { value: V, unit: 'mL' } }, 'm', 'g', 'Molaridad', { visual: { solute: f } }); } },
    { id: 'molalidad', label: 'Molalidad', fn: () => { const [f] = pick(SOLUTES); const PM = SQ.Formula.molarMass(f).value; const m = r2(2, 60, 1), kg = rnd(100, 1500);
      return lawExercise('molalidad', `Se disuelven <b>${m} g de ${fh(f)}</b> en <b>${kg} g de agua</b>. Calcula la molalidad (mol/kg).`, { m: { value: m, unit: 'g' }, PM: { value: +PM.toFixed(2) }, kg: { value: kg, unit: 'g' } }, 'b', 'mol/kg', 'Molalidad', { visual: { solute: f } }); } },
    { id: 'normalidad', label: 'Normalidad', fn: () => { const [f, t] = pick(SOLUTES.filter(s => s[1] !== 'molecular')); const pe = SQ.Solutions.pesoEquivalente(f); const m = r2(1, 60, 1), V = r2(0.1, 2, 2);
      const ex = lawExercise('normalidad', `Se disuelven <b>${m} g de ${fh(f)}</b> en agua hasta <b>${+(V * 1000).toFixed(0)} mL</b>. Calcula la normalidad.`, { m: { value: m, unit: 'g' }, Peq: { value: +pe.Peq.toFixed(3) }, V: { value: +(V * 1000).toFixed(0), unit: 'mL' } }, 'N', 'eq/L', 'Normalidad', { visual: { solute: f } });
      ex.solution = `<div class="step"><span class="sn">0</span><span class="st">Peso equivalente</span>${pe.steps.map(esc).join('<br>')}</div>` + ex.solution; return ex; } },
    { id: 'peq', label: 'Peso equivalente', fn: () => { const [f] = pick(SOLUTES.filter(s => s[1] !== 'molecular')); const pe = SQ.Solutions.pesoEquivalente(f);
      return { visual: { type: 'formula', formula: f }, kind: 'peq', title: 'Peso equivalente', prompt: `Calcula el peso equivalente (g/eq) del <b>${fh(f)}</b>.`, answerType: 'number', unit: 'g/eq', check: numericCheck(pe.Peq, { tol: 0.015, unit: 'g/eq' }), solution: pe.steps.map(esc).join('<br>'), answer: pe.Peq }; } },
    { id: 'equivalencia', label: 'Principio de equivalencia', fn: () => { const acid = pick(['HCl', 'H2SO4', 'HNO3']), base = pick(['NaOH', 'Mg(OH)2', 'KOH', 'Ca(OH)2']); const V1 = rnd(10, 60), N2 = r2(0.05, 0.5, 2), V2 = r2(5, 50, 1);
      return lawExercise('equivalencia', `Para neutralizar completamente <b>${V1} mL</b> de una disolución de <b>${fh(base)}</b> se gastaron <b>${V2} mL</b> de <b>${fh(acid)} ${N2} N</b>. Calcula la normalidad de la base.`, { V1: { value: V1, unit: 'mL' }, N2: { value: N2 }, V2: { value: V2, unit: 'mL' } }, 'N1', 'eq/L', 'Titulación'); } },
    { id: 'dilucion', label: 'Dilución', fn: () => { const C1 = r2(1, 12, 1), C2 = r2(0.05, C1 / 2, 2), V2 = pick([100, 250, 500, 1000]); const u = pick(['M', 'N', 'g/L']);
      return lawExercise('dilucion', `Se desea preparar <b>${V2} mL</b> de una disolución <b>${C2} ${u}</b> a partir de otra <b>${C1} ${u}</b>. ¿Qué volumen (mL) de la disolución concentrada se debe tomar?`, { C1: { value: C1 }, C2: { value: C2 }, V2: { value: V2, unit: 'mL' } }, 'V1', 'mL', 'Dilución'); } },
    { id: 'fraccion', label: 'Fracción molar', fn: () => { const ns = r2(0.1, 3, 2), gw = rnd(50, 500); const nw = gw / 18.015;
      return lawExercise('fraccion', `Se disuelven <b>${ns} mol</b> de glucosa en <b>${gw} g de agua</b> (PM = 18.015 g/mol). Calcula la fracción molar de la glucosa.`, { ns: { value: ns }, nd: { value: +nw.toFixed(4) } }, 'X', '', 'Fracción molar', { more: { prompt: `Se disuelven <b>${ns} mol</b> de glucosa en <b>${gw} g de agua</b> (n agua = ${gw}/18.015 = ${nw.toFixed(3)} mol). Calcula la fracción molar de la glucosa.` } }); } },
    { id: 'empirica', label: 'Disoluciones empíricas', fn: () => { const sol = rnd(20, 80); const ratio = pick([0.15, 0.6, 1, 1.4]); const g = +(sol * ratio).toFixed(1); const e = SQ.Solutions.empirica(g, sol);
      return Object.assign(choice(`La solubilidad de una sal es <b>${sol} g por 100 g de agua</b> a 25 °C. Si se disuelven (de forma estable o por enfriamiento lento) <b>${g} g</b> en 100 g de agua, la disolución es…`, e.tipo, ['diluida', 'concentrada', 'saturada', 'sobresaturada'].filter(x => x !== e.tipo), e.desc), { kind: 'empirica', title: 'Disoluciones empíricas', visual: { type: 'sat', sol, g } }); } },
    { id: 'teoria', label: 'Teoría', fn: () => theoryQ('disoluciones') }
  ];
  GEN.nomenclatura.push({ id: 'teoria', label: 'Teoría', fn: () => theoryQ('nomenclatura') });

  function theoryQ(topic) {
    const bank = SQ.TheoryBank.filter(q => q[0] === topic);
    const [, q, ok, bad, exp] = pick(bank);
    return Object.assign(choice(q, ok, bad, exp), { kind: 'teoria', title: 'Teoría', visual: { type: 'topic', topic } });
  }

  /** Genera un ejercicio de un tema (opcionalmente de un tipo y nivel). */
  function generate(topic, kindId = null, level = 'medio') {
    const list = GEN[topic];
    if (!list) throw new Error('Tema desconocido');
    return retry(() => {
      const g = kindId ? list.find(x => x.id === kindId) : pick(list);
      const ex = g.fn(level);
      ex.topic = topic; ex.kindId = g.id; ex.uid = Math.random().toString(36).slice(2);
      return ex;
    }, 10);
  }

  SQ.Generators = { TOPICS, GEN, generate, randomMolecule, randomBenzene, reactionExample, parseNumber, numericCheck, nameCheck, splitNames, bookSolution, drawCheck, FAMILIES, FAMILY_LABEL };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ;
})(typeof window !== 'undefined' ? window : globalThis);
