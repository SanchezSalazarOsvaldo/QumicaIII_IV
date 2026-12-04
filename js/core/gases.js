/* Unidades, conversiones y leyes de los gases con procedimiento paso a paso.
 * También contiene el motor genérico de fórmulas que usan las disoluciones. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});

  // ------------------------------------------------------------------ unidades (factor a la unidad base)
  const UNITS = {
    P: { base: 'atm', label: 'Presión', units: { atm: 1, mmHg: 1 / 760, cmHg: 1 / 76, inHg: 1 / 29.92, torr: 1 / 760, Pa: 1 / 101325, kPa: 1 / 101.325, bar: 1 / 1.01325, psi: 1 / 14.6959, 'kg/cm²': 1 / 1.033227 } },
    V: { base: 'L', label: 'Volumen', units: { L: 1, mL: 0.001, 'cm³': 0.001, 'dm³': 1, 'm³': 1000, 'ft³': 28.3168, gal: 3.78541 } },
    m: { base: 'g', label: 'Masa', units: { g: 1, mg: 0.001, kg: 1000, lb: 453.592, ton: 1e6 } },
    n: { base: 'mol', label: 'Cantidad de sustancia', units: { mol: 1, mmol: 0.001 } },
    PM: { base: 'g/mol', label: 'Masa molar', units: { 'g/mol': 1 } },
    d: { base: 'g/L', label: 'Densidad', units: { 'g/L': 1, 'g/mL': 1000, 'kg/m³': 1 } },
    T: { base: 'K', label: 'Temperatura', units: { K: 'K', '°C': 'C', '°F': 'F', R: 'R' } },
    pct: { base: '%', label: '%', units: { '%': 1 } },
    M: { base: 'mol/L', label: 'Molaridad', units: { 'mol/L': 1 } },
    N: { base: 'eq/L', label: 'Normalidad', units: { 'eq/L': 1 } },
    molal: { base: 'mol/kg', label: 'Molalidad', units: { 'mol/kg': 1 } },
    ppm: { base: 'mg/L', label: 'ppm', units: { 'mg/L': 1, 'mg/kg': 1 } },
    eq: { base: 'eq', label: 'Equivalentes', units: { eq: 1, meq: 0.001 } },
    Peq: { base: 'g/eq', label: 'Peso equivalente', units: { 'g/eq': 1 } },
    X: { base: '', label: 'Fracción molar', units: { '': 1 } },
    C: { base: '', label: 'Concentración (misma unidad en ambos lados)', units: { '': 1 } },
    R: { base: 'L·atm/(mol·K)', label: 'Constante R', units: { 'L·atm/(mol·K)': 1 } },
    gL: { base: 'g/L', label: 'Concentración', units: { 'g/L': 1, 'mg/L': 0.001 } }
  };

  /** Nombre con el que se muestra cada unidad (se muestran como lb/pulg² y pie³). */
  const DISP = { psi: 'lb/pulg²', 'ft³': 'pie³' };
  const disp = u => DISP[u] || u;
  /** Factor de conversión de la unidad u a la base (u → base), con las unidades visibles para que se cancelen. */
  const factorUp = (u, base, f) => f >= 1 ? `(${fmt(f)} ${disp(base)} / 1 ${disp(u)})` : `(1 ${disp(base)} / ${fmt(1 / f)} ${disp(u)})`;
  /** Factor de conversión de la base a la unidad `to` (base → to). */
  const factorDown = (to, base, f) => f >= 1 ? `(1 ${disp(to)} / ${fmt(f)} ${disp(base)})` : `(${fmt(1 / f)} ${disp(to)} / 1 ${disp(base)})`;

  /** Presión de vapor del agua (torr) según la temperatura (°C), para gases recogidos sobre agua. */
  const VAPOR_H2O = [[10, 9.21], [15, 12.79], [18, 15.48], [20, 17.54], [22, 19.83], [24, 22.38], [25, 23.76], [26, 25.21], [27, 26.74], [28, 28.35], [30, 31.82], [32, 35.66], [35, 42.18], [37, 47.07], [40, 55.32]];
  function vaporPressure(tC) {
    const hit = VAPOR_H2O.find(r => r[0] === tC);
    if (hit) return hit[1];
    for (let i = 1; i < VAPOR_H2O.length; i++) { const a = VAPOR_H2O[i - 1], b = VAPOR_H2O[i]; if (tC > a[0] && tC < b[0]) return +(a[1] + (b[1] - a[1]) * (tC - a[0]) / (b[0] - a[0])).toFixed(2); }
    return null;
  }

  let exactTemp = false;
  function setExact(v) { exactTemp = !!v; }
  const K0 = () => (exactTemp ? 273.15 : 273);
  const R0 = () => (exactTemp ? 459.67 : 460);

  function fmt(x, sig = 4) {
    if (x == null || !isFinite(x)) return '—';
    if (x === 0) return '0';
    const a = Math.abs(x);
    if (a >= 1e6 || a < 1e-3) {
      const e = Math.floor(Math.log10(a));
      const mnt = x / Math.pow(10, e);
      return `${+mnt.toFixed(sig - 1)} × 10^${e}`;
    }
    const d = Math.max(0, sig - 1 - Math.floor(Math.log10(a)));
    return String(+x.toFixed(Math.min(d, 6)));
  }

  // ------------------------------------------------------------------ temperatura
  function toKelvin(v, u) {
    switch (u) {
      case 'K': return { value: v, step: `${fmt(v)} K` };
      case '°C': return { value: v + K0(), step: `K = °C + ${K0()} = ${fmt(v)} + ${K0()} = ${fmt(v + K0())} K` };
      case '°F': { const c = (v - 32) / 1.8; return { value: c + K0(), step: `°C = (°F − 32)/1.8 = (${fmt(v)} − 32)/1.8 = ${fmt(c)} °C → K = ${fmt(c)} + ${K0()} = ${fmt(c + K0())} K` }; }
      case 'R': return { value: v / 1.8, step: `K = R / 1.8 = ${fmt(v)} / 1.8 = ${fmt(v / 1.8)} K` };
    }
    throw new Error('Unidad de temperatura desconocida');
  }
  function fromKelvin(k, u) {
    switch (u) {
      case 'K': return k;
      case '°C': return k - K0();
      case '°F': return (k - K0()) * 1.8 + 32;
      case 'R': return k * 1.8;
    }
  }
  /** Convierte una temperatura a las 4 escalas con procedimiento. */
  function temperatureAll(v, u) {
    const steps = [];
    let C;
    if (u === '°C') C = v;
    else if (u === 'K') { C = v - K0(); steps.push(`°C = K − ${K0()} = ${fmt(v)} − ${K0()} = ${fmt(C)} °C`); }
    else if (u === '°F') { C = (v - 32) / 1.8; steps.push(`°C = (°F − 32) / 1.8 = (${fmt(v)} − 32) / 1.8 = ${fmt(C)} °C`); }
    else if (u === 'R') { const F = v - R0(); steps.push(`°F = R − ${R0()} = ${fmt(v)} − ${R0()} = ${fmt(F)} °F`); C = (F - 32) / 1.8; steps.push(`°C = (°F − 32) / 1.8 = ${fmt(C)} °C`); }
    const K = C + K0();
    const F = 1.8 * C + 32;
    const R = F + R0();
    if (u !== 'K') steps.push(`K = °C + ${K0()} = ${fmt(C)} + ${K0()} = ${fmt(K)} K`);
    if (u !== '°F') steps.push(`°F = 1.8 °C + 32 = 1.8(${fmt(C)}) + 32 = ${fmt(F)} °F`);
    if (u !== 'R') steps.push(`R = °F + ${R0()} = ${fmt(F)} + ${R0()} = ${fmt(R)} R`);
    const warn = K < 0 ? 'Atención: la temperatura absoluta no puede ser menor que 0 K (cero absoluto).' : null;
    return { C, K, F, R, steps, warn };
  }

  // ------------------------------------------------------------------ conversión genérica
  function toBase(kind, v, u) {
    if (kind === 'T') return toKelvin(v, u);
    const f = UNITS[kind].units[u];
    if (f == null) throw new Error(`Unidad no válida: ${u}`);
    const val = v * f;
    const base = UNITS[kind].base;
    return { value: val, step: u === base ? `${fmt(v)} ${disp(u)}` : `${fmt(v)} ${disp(u)} × ${factorUp(u, base, f)} = ${fmt(val)} ${disp(base)}` };
  }
  function fromBase(kind, v, u) { if (kind === 'T') return fromKelvin(v, u); return v / UNITS[kind].units[u]; }
  function convert(kind, v, from, to) {
    const b = toBase(kind, v, from);
    const out = fromBase(kind, b.value, to);
    const base = UNITS[kind].base;
    const steps = [];
    if (from !== base) steps.push(b.step);
    if (to !== base) steps.push(`${fmt(b.value)} ${disp(base)} × ${factorDown(to, base, UNITS[kind].units[to])} = ${fmt(out)} ${disp(to)}`);
    if (!steps.length) steps.push(`${fmt(v)} ${disp(from)}`);
    return { value: out, steps };
  }

  // ------------------------------------------------------------------ motor de fórmulas
  /**
   * law: { id, name, eq, vars: {key:{sym, kind, label}}, solve: {key: fn(v)}, show: {key: 'texto del despeje'} , check?(v) }
   * inputs: {key: {value, unit}}; unknown: key; outUnit
   */
  function solveLaw(law, inputs, unknown, outUnit, extra = {}) {
    const v = {};
    const data = [];
    for (const k of Object.keys(law.vars)) {
      if (k === unknown) continue;
      if (law.vars[k].constant) { v[k] = law.vars[k].constant(extra); continue; }
      const inp = inputs[k];
      if (!inp || inp.value === '' || inp.value == null || isNaN(+inp.value)) throw new Error(`Falta el dato: ${law.vars[k].label} (${law.vars[k].sym})`);
      const kind = law.vars[k].kind;
      const b = toBase(kind, +inp.value, inp.unit || UNITS[kind].base);
      if (kind === 'T' && b.value <= 0) throw new Error('La temperatura absoluta debe ser mayor que 0 K.');
      v[k] = b.value;
      data.push({ key: k, sym: law.vars[k].sym, text: `${law.vars[k].sym} = ${fmt(+inp.value)} ${disp(inp.unit || UNITS[kind].base)}`, conv: (inp.unit && inp.unit !== UNITS[kind].base) ? b.step : null });
    }
    const fn = law.solve[unknown];
    if (!fn) throw new Error('No se puede despejar esa variable');
    const res = fn(v, extra);
    if (!isFinite(res)) throw new Error('El resultado no es un número válido (revisa que no haya divisiones entre cero).');
    const kind = law.vars[unknown].kind;
    const base = UNITS[kind].base;
    const out = outUnit && outUnit !== base ? fromBase(kind, res, outUnit) : res;
    // sustitución
    let subst = law.show[unknown];
    const syms = Object.keys(law.vars).filter(k => k !== unknown).sort((a, b) => law.vars[b].sym.length - law.vars[a].sym.length);
    let expr = subst.split('=').slice(1).join('=');
    const placeholders = {};
    syms.forEach((k, i) => {
      const s = law.vars[k].sym;
      const ph = `\u0001${i}\u0001`;
      expr = expr.split(s).join(ph);
      placeholders[ph] = `(${fmt(v[k])} ${disp(UNITS[law.vars[k].kind].base)})`;
    });
    Object.keys(placeholders).forEach(ph => { expr = expr.split(ph).join(placeholders[ph]); });
    const steps = [
      { title: 'Datos', lines: data.map(d => d.text) },
      { title: 'Conversión de unidades', lines: data.filter(d => d.conv).map(d => d.conv) },
      { title: 'Fórmula', lines: [law.eq] },
      { title: 'Despeje', lines: [subst] },
      { title: 'Sustitución', lines: [`${law.vars[unknown].sym} =${expr}`] },
      { title: 'Resultado', lines: [`${law.vars[unknown].sym} = ${fmt(res)} ${disp(base)}` + (outUnit && outUnit !== base ? `  =  ${fmt(out)} ${disp(outUnit)}` : '')] }
    ].filter(s => s.lines.length);
    return { value: out, base: res, unit: outUnit || base, steps };
  }

  const Rval = (e) => (e && e.R) || 0.082;
  const sym = (s, kind, label) => ({ sym: s, kind, label });
  const LAWS = {
    boyle: {
      id: 'boyle', name: 'Ley de Boyle-Mariotte (T constante, isotérmico)', eq: 'P₁·V₁ = P₂·V₂',
      vars: { P1: sym('P₁', 'P', 'Presión inicial'), V1: sym('V₁', 'V', 'Volumen inicial'), P2: sym('P₂', 'P', 'Presión final'), V2: sym('V₂', 'V', 'Volumen final') },
      solve: { P1: v => v.P2 * v.V2 / v.V1, V1: v => v.P2 * v.V2 / v.P1, P2: v => v.P1 * v.V1 / v.V2, V2: v => v.P1 * v.V1 / v.P2 },
      show: { P1: 'P₁ = P₂·V₂ / V₁', V1: 'V₁ = P₂·V₂ / P₁', P2: 'P₂ = P₁·V₁ / V₂', V2: 'V₂ = P₁·V₁ / P₂' },
      idea: 'A mayor presión, menor volumen (inversamente proporcionales).'
    },
    charles: {
      id: 'charles', name: 'Ley de Charles (P constante, isobárico)', eq: 'V₁ / T₁ = V₂ / T₂',
      vars: { V1: sym('V₁', 'V', 'Volumen inicial'), T1: sym('T₁', 'T', 'Temperatura inicial'), V2: sym('V₂', 'V', 'Volumen final'), T2: sym('T₂', 'T', 'Temperatura final') },
      solve: { V1: v => v.V2 * v.T1 / v.T2, T1: v => v.V1 * v.T2 / v.V2, V2: v => v.V1 * v.T2 / v.T1, T2: v => v.V2 * v.T1 / v.V1 },
      show: { V1: 'V₁ = V₂·T₁ / T₂', T1: 'T₁ = V₁·T₂ / V₂', V2: 'V₂ = V₁·T₂ / T₁', T2: 'T₂ = V₂·T₁ / V₁' },
      idea: 'A mayor temperatura, mayor volumen (directamente proporcionales). T siempre en escala absoluta.'
    },
    gaylussac: {
      id: 'gaylussac', name: 'Ley de Gay-Lussac (V constante, isocórico)', eq: 'P₁ / T₁ = P₂ / T₂',
      vars: { P1: sym('P₁', 'P', 'Presión inicial'), T1: sym('T₁', 'T', 'Temperatura inicial'), P2: sym('P₂', 'P', 'Presión final'), T2: sym('T₂', 'T', 'Temperatura final') },
      solve: { P1: v => v.P2 * v.T1 / v.T2, T1: v => v.P1 * v.T2 / v.P2, P2: v => v.P1 * v.T2 / v.T1, T2: v => v.P2 * v.T1 / v.P1 },
      show: { P1: 'P₁ = P₂·T₁ / T₂', T1: 'T₁ = P₁·T₂ / P₂', P2: 'P₂ = P₁·T₂ / T₁', T2: 'T₂ = P₂·T₁ / P₁' },
      idea: 'A volumen constante, la presión es directamente proporcional a la temperatura absoluta.'
    },
    combinada: {
      id: 'combinada', name: 'Ley general (combinada) del estado gaseoso', eq: 'P₁·V₁ / T₁ = P₂·V₂ / T₂',
      vars: { P1: sym('P₁', 'P', 'Presión inicial'), V1: sym('V₁', 'V', 'Volumen inicial'), T1: sym('T₁', 'T', 'Temperatura inicial'), P2: sym('P₂', 'P', 'Presión final'), V2: sym('V₂', 'V', 'Volumen final'), T2: sym('T₂', 'T', 'Temperatura final') },
      solve: {
        P1: v => v.P2 * v.V2 * v.T1 / (v.T2 * v.V1), V1: v => v.P2 * v.V2 * v.T1 / (v.T2 * v.P1), T1: v => v.P1 * v.V1 * v.T2 / (v.P2 * v.V2),
        P2: v => v.P1 * v.V1 * v.T2 / (v.T1 * v.V2), V2: v => v.P1 * v.V1 * v.T2 / (v.T1 * v.P2), T2: v => v.P2 * v.V2 * v.T1 / (v.P1 * v.V1)
      },
      show: { P1: 'P₁ = P₂·V₂·T₁ / (T₂·V₁)', V1: 'V₁ = P₂·V₂·T₁ / (T₂·P₁)', T1: 'T₁ = P₁·V₁·T₂ / (P₂·V₂)', P2: 'P₂ = P₁·V₁·T₂ / (T₁·V₂)', V2: 'V₂ = P₁·V₁·T₂ / (T₁·P₂)', T2: 'T₂ = P₂·V₂·T₁ / (P₁·V₁)' },
      idea: 'Cuando cambian presión, volumen y temperatura a la vez. Condiciones normales (CNPT): 273 K y 1 atm (760 mmHg).'
    },
    ideal: {
      id: 'ideal', name: 'Ecuación de los gases ideales', eq: 'P·V = n·R·T',
      vars: { P: sym('P', 'P', 'Presión'), V: sym('V', 'V', 'Volumen'), n: sym('n', 'n', 'Moles'), T: sym('T', 'T', 'Temperatura'), R: Object.assign(sym('R', 'R', 'Constante'), { constant: e => Rval(e) }) },
      solve: { P: (v, e) => v.n * Rval(e) * v.T / v.V, V: (v, e) => v.n * Rval(e) * v.T / v.P, n: (v, e) => v.P * v.V / (Rval(e) * v.T), T: (v, e) => v.P * v.V / (v.n * Rval(e)) },
      show: { P: 'P = n·R·T / V', V: 'V = n·R·T / P', n: 'n = P·V / (R·T)', T: 'T = P·V / (n·R)' },
      idea: 'R = 0.082 L·atm/(mol·K). Un mol de gas ideal en CNPT ocupa 22.4 L.'
    },
    idealMasa: {
      id: 'idealMasa', name: 'Gases ideales con masa (n = m/PM)', eq: 'P·V = (m/PM)·R·T',
      vars: { P: sym('P', 'P', 'Presión'), V: sym('V', 'V', 'Volumen'), m: sym('m', 'm', 'Masa'), PM: sym('PM', 'PM', 'Masa molar'), T: sym('T', 'T', 'Temperatura'), R: Object.assign(sym('R', 'R', 'Constante'), { constant: e => Rval(e) }) },
      solve: { P: (v, e) => v.m * Rval(e) * v.T / (v.PM * v.V), V: (v, e) => v.m * Rval(e) * v.T / (v.PM * v.P), m: (v, e) => v.P * v.V * v.PM / (Rval(e) * v.T), PM: (v, e) => v.m * Rval(e) * v.T / (v.P * v.V), T: (v, e) => v.P * v.V * v.PM / (v.m * Rval(e)) },
      show: { P: 'P = m·R·T / (PM·V)', V: 'V = m·R·T / (PM·P)', m: 'm = P·V·PM / (R·T)', PM: 'PM = m·R·T / (P·V)', T: 'T = P·V·PM / (m·R)' },
      idea: 'Sirve para calcular la masa molar de un gas o la masa contenida en un recipiente.'
    },
    densidad: {
      id: 'densidad', name: 'Densidad de un gas', eq: 'd = P·PM / (R·T)',
      vars: { d: sym('d', 'd', 'Densidad'), P: sym('P', 'P', 'Presión'), PM: sym('PM', 'PM', 'Masa molar'), T: sym('T', 'T', 'Temperatura'), R: Object.assign(sym('R', 'R', 'Constante'), { constant: e => Rval(e) }) },
      solve: { d: (v, e) => v.P * v.PM / (Rval(e) * v.T), P: (v, e) => v.d * Rval(e) * v.T / v.PM, PM: (v, e) => v.d * Rval(e) * v.T / v.P, T: (v, e) => v.P * v.PM / (v.d * Rval(e)) },
      show: { d: 'd = P·PM / (R·T)', P: 'P = d·R·T / PM', PM: 'PM = d·R·T / P', T: 'T = P·PM / (d·R)' },
      idea: 'Se obtiene de PV = (m/PM)RT con d = m/V.'
    }
  };

  // ------------------------------------------------------------------ mol, partículas y volumen molar
  const NA = 6.022e23;
  function molCalc(formula, given, value, unit) {
    const mm = SQ.Formula.molarMass(formula);
    const PM = mm.value;
    const steps = [`PM de ${formula} = ` + mm.steps.map(s => `${s.n}(${fmt(s.mass, 5)})`).join(' + ') + ` = ${fmt(PM, 5)} g/mol`];
    let n;
    if (given === 'masa') { const g = toBase('m', value, unit).value; n = g / PM; steps.push(`n = m / PM = ${fmt(g)} g / ${fmt(PM, 5)} g/mol = ${fmt(n)} mol`); }
    else if (given === 'moles') { n = value; }
    else if (given === 'particulas') { n = value / NA; steps.push(`n = partículas / Nₐ = ${fmt(value)} / 6.022 × 10^23 = ${fmt(n)} mol`); }
    else if (given === 'volumen') { const L = toBase('V', value, unit).value; n = L / 22.4; steps.push(`n = V / 22.4 L/mol (CNPT) = ${fmt(L)} / 22.4 = ${fmt(n)} mol`); }
    const m = n * PM, part = n * NA, V = n * 22.4;
    if (given !== 'masa') steps.push(`m = n · PM = ${fmt(n)} × ${fmt(PM, 5)} = ${fmt(m)} g`);
    if (given !== 'particulas') steps.push(`partículas = n · Nₐ = ${fmt(n)} × 6.022 × 10^23 = ${fmt(part)}`);
    if (given !== 'volumen') steps.push(`V (CNPT, gas ideal) = n · 22.4 L/mol = ${fmt(V)} L`);
    return { PM, n, m, particles: part, V, steps, breakdown: mm.steps };
  }

  // ------------------------------------------------------------------ altitud
  const PLACES = [
    { name: 'Acapulco (0 msnm)', mmHg: 760 }, { name: 'Ciudad de México (2 240 msnm)', mmHg: 586 }, { name: 'Toluca (2 660 msnm)', mmHg: 555 }, { name: 'La Rinconada, Perú (5 099 msnm)', mmHg: 416.4 }, { name: 'Cima del Everest (8 849 msnm)', mmHg: 253 }
  ];

  SQ.Gases = { UNITS, LAWS, disp, vaporPressure, VAPOR_H2O, convert, toBase, fromBase, temperatureAll, toKelvin, fromKelvin, solveLaw, molCalc, fmt, setExact, NA, PLACES, isExact: () => exactTemp };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ;
})(typeof window !== 'undefined' ? window : globalThis);
