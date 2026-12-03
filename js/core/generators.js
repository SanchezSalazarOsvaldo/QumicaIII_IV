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
    const opts = shuffle([correct, ...distractors.filter(d => d !== correct)].slice(0, 5)).map(t => ({ text: t }));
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
  /** Solución con el formato del cuaderno: DATOS | FÓRMULA | SUSTITUCIÓN | RESULTADO.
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
