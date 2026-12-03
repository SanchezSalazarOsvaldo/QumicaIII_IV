/* Disoluciones (Unidad 3): concentraciones empíricas y valoradas con procedimiento. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const sym = (s, kind, label) => ({ sym: s, kind, label });

  const LAWS = {
    pmm: {
      id: 'pmm', name: 'Porcentaje masa/masa (% m/m)', eq: '% m/m = (m soluto / m disolución) × 100',
      vars: { pct: sym('%m/m', 'pct', 'Porcentaje'), ms: sym('m_soluto', 'm', 'Masa de soluto'), md: sym('m_disolución', 'm', 'Masa de disolución') },
      solve: { pct: v => v.ms / v.md * 100, ms: v => v.pct * v.md / 100, md: v => v.ms * 100 / v.pct },
      show: { pct: '%m/m = m_soluto / m_disolución × 100', ms: 'm_soluto = %m/m · m_disolución / 100', md: 'm_disolución = m_soluto · 100 / %m/m' },
      idea: 'm disolución = m soluto + m disolvente.'
    },
    pmv: {
      id: 'pmv', name: 'Porcentaje masa/volumen (% m/v)', eq: '% m/v = (g soluto / mL disolución) × 100',
      vars: { pct: sym('%m/v', 'pct', 'Porcentaje'), ms: sym('m_soluto', 'm', 'Masa de soluto (g)'), V: sym('V_disolución', 'V', 'Volumen de disolución') },
      solve: { pct: v => v.ms / (v.V * 1000) * 100, ms: v => v.pct * v.V * 1000 / 100, V: v => v.ms * 100 / v.pct / 1000 },
      show: { pct: '%m/v = m_soluto / (V_disolución·1000 mL/L) × 100', ms: 'm_soluto = %m/v · (V_disolución·1000) / 100', V: 'V_disolución = m_soluto · 100 / %m/v / 1000' },
      idea: 'El volumen se usa en mL: 1 L = 1000 mL.'
    },
    pvv: {
      id: 'pvv', name: 'Porcentaje volumen/volumen (% v/v)', eq: '% v/v = (V soluto / V disolución) × 100',
      vars: { pct: sym('%v/v', 'pct', 'Porcentaje'), Vs: sym('V_soluto', 'V', 'Volumen de soluto'), Vd: sym('V_disolución', 'V', 'Volumen de disolución') },
      solve: { pct: v => v.Vs / v.Vd * 100, Vs: v => v.pct * v.Vd / 100, Vd: v => v.Vs * 100 / v.pct },
      show: { pct: '%v/v = V_soluto / V_disolución × 100', Vs: 'V_soluto = %v/v · V_disolución / 100', Vd: 'V_disolución = V_soluto · 100 / %v/v' },
      idea: 'Se usa en mezclas de líquidos (p. ej. alcohol 70 % v/v).'
    },
    ppm: {
      id: 'ppm', name: 'Partes por millón (ppm)', eq: 'ppm = mg soluto / L disolución',
      vars: { ppm: sym('ppm', 'ppm', 'ppm'), ms: sym('m_soluto', 'm', 'Masa de soluto'), V: sym('V_disolución', 'V', 'Volumen de disolución') },
      solve: { ppm: v => v.ms * 1000 / v.V, ms: v => v.ppm * v.V / 1000, V: v => v.ms * 1000 / v.ppm },
      show: { ppm: 'ppm = m_soluto·1000 / V_disolución', ms: 'm_soluto = ppm · V_disolución / 1000', V: 'V_disolución = m_soluto·1000 / ppm' },
      idea: 'Para disoluciones acuosas diluidas, 1 ppm = 1 mg/L (el ·1000 pasa de g a mg).'
    },
    molaridad: {
      id: 'molaridad', name: 'Molaridad (M)', eq: 'M = n / V = m / (PM · V)',
      vars: { M: sym('M', 'M', 'Molaridad'), m: sym('m', 'm', 'Masa de soluto'), PM: sym('PM', 'PM', 'Masa molar'), V: sym('V', 'V', 'Volumen de disolución (L)') },
      solve: { M: v => v.m / (v.PM * v.V), m: v => v.M * v.PM * v.V, PM: v => v.m / (v.M * v.V), V: v => v.m / (v.PM * v.M) },
      show: { M: 'M = m / (PM·V)', m: 'm = M·PM·V', PM: 'PM = m / (M·V)', V: 'V = m / (PM·M)' },
      idea: 'Una disolución 1 M contiene 1 mol de soluto por litro de disolución.'
    },
    molalidad: {
      id: 'molalidad', name: 'Molalidad (m)', eq: 'm = n soluto / kg disolvente',
      vars: { b: sym('molalidad', 'molal', 'Molalidad'), m: sym('m_soluto', 'm', 'Masa de soluto'), PM: sym('PM', 'PM', 'Masa molar'), kg: sym('m_disolvente', 'm', 'Masa de disolvente') },
      solve: { b: v => (v.m / v.PM) / (v.kg / 1000), m: v => v.b * (v.kg / 1000) * v.PM, PM: v => v.m / (v.b * v.kg / 1000), kg: v => (v.m / v.PM) / v.b * 1000 },
      show: { b: 'molalidad = (m_soluto/PM) / (m_disolvente/1000)', m: 'm_soluto = molalidad·(m_disolvente/1000)·PM', PM: 'PM = m_soluto / (molalidad·m_disolvente/1000)', kg: 'm_disolvente = (m_soluto/PM)/molalidad·1000' },
      idea: 'No depende de la temperatura porque usa masas, no volúmenes.'
    },
    normalidad: {
      id: 'normalidad', name: 'Normalidad (N)', eq: 'N = eq / V = m / (Peq · V),  Peq = PM / (eq/mol)',
      vars: { N: sym('N', 'N', 'Normalidad'), m: sym('m', 'm', 'Masa de soluto'), Peq: sym('Peq', 'Peq', 'Peso equivalente'), V: sym('V', 'V', 'Volumen de disolución (L)') },
      solve: { N: v => v.m / (v.Peq * v.V), m: v => v.N * v.Peq * v.V, Peq: v => v.m / (v.N * v.V), V: v => v.m / (v.Peq * v.N) },
      show: { N: 'N = m / (Peq·V)', m: 'm = N·Peq·V', Peq: 'Peq = m / (N·V)', V: 'V = m / (Peq·N)' },
      idea: 'Peq ácido = PM / núm. de H⁺; base = PM / núm. de OH⁻; sal = PM / carga total del catión. N = M × (eq/mol).'
    },
    fraccion: {
      id: 'fraccion', name: 'Fracción molar (X)', eq: 'X_soluto = n_soluto / (n_soluto + n_disolvente)',
      vars: { X: sym('X', 'X', 'Fracción molar'), ns: sym('n_soluto', 'n', 'Moles de soluto'), nd: sym('n_disolvente', 'n', 'Moles de disolvente') },
      solve: { X: v => v.ns / (v.ns + v.nd), ns: v => v.X * v.nd / (1 - v.X), nd: v => v.ns * (1 - v.X) / v.X },
      show: { X: 'X = n_soluto / (n_soluto + n_disolvente)', ns: 'n_soluto = X·n_disolvente / (1 − X)', nd: 'n_disolvente = n_soluto·(1 − X) / X' },
      idea: 'La suma de todas las fracciones molares es 1.'
    },
    dilucion: {
      id: 'dilucion', name: 'Dilución', eq: 'C₁·V₁ = C₂·V₂',
      vars: { C1: sym('C₁', 'C', 'Concentración inicial'), V1: sym('V₁', 'V', 'Volumen a tomar'), C2: sym('C₂', 'C', 'Concentración final'), V2: sym('V₂', 'V', 'Volumen final') },
      solve: { C1: v => v.C2 * v.V2 / v.V1, V1: v => v.C2 * v.V2 / v.C1, C2: v => v.C1 * v.V1 / v.V2, V2: v => v.C1 * v.V1 / v.C2 },
      show: { C1: 'C₁ = C₂·V₂ / V₁', V1: 'V₁ = C₂·V₂ / C₁', C2: 'C₂ = C₁·V₁ / V₂', V2: 'V₂ = C₁·V₁ / C₂' },
      idea: 'Al diluir, los moles (o gramos) de soluto no cambian; C puede estar en M, N, g/L o %, pero igual en ambos lados.'
    },
    equivalencia: {
      id: 'equivalencia', name: 'Principio de equivalencia (neutralización/titulación)', eq: 'N₁·V₁ = N₂·V₂',
      vars: { N1: sym('N₁', 'N', 'Normalidad 1'), V1: sym('V₁', 'V', 'Volumen 1'), N2: sym('N₂', 'N', 'Normalidad 2'), V2: sym('V₂', 'V', 'Volumen 2') },
      solve: { N1: v => v.N2 * v.V2 / v.V1, V1: v => v.N2 * v.V2 / v.N1, N2: v => v.N1 * v.V1 / v.V2, V2: v => v.N1 * v.V1 / v.N2 },
      show: { N1: 'N₁ = N₂·V₂ / V₁', V1: 'V₁ = N₂·V₂ / N₁', N2: 'N₂ = N₁·V₁ / V₂', V2: 'V₂ = N₁·V₁ / N₂' },
      idea: 'En la neutralización completa, los equivalentes de ácido son iguales a los de base.'
    },
    equivalentes: {
      id: 'equivalentes', name: 'Equivalentes y masa a partir de N y V', eq: 'eq = N·V ;  m = eq·Peq',
      vars: { eq: sym('eq', 'eq', 'Equivalentes'), N: sym('N', 'N', 'Normalidad'), V: sym('V', 'V', 'Volumen (L)') },
      solve: { eq: v => v.N * v.V, N: v => v.eq / v.V, V: v => v.eq / v.N },
      show: { eq: 'eq = N·V', N: 'N = eq / V', V: 'V = eq / N' },
      idea: 'Después: masa = eq × Peq.'
    }
  };

  /** Peso equivalente con procedimiento. */
  function pesoEquivalente(formula, tipo = 'auto', manualEq = null) {
    const mm = SQ.Formula.molarMass(formula);
    const e = SQ.Formula.equivalents(formula, tipo);
    const eq = manualEq || e.eq;
    const Peq = mm.value / eq;
    return { PM: mm.value, eqPorMol: eq, Peq, tipo: e.tipo, razon: manualEq ? 'valor indicado' : e.razon,
      steps: [`PM(${formula}) = ${SQ.Gases.fmt(mm.value, 5)} g/mol`, `${e.tipo}: ${manualEq ? manualEq + ' eq/mol (manual)' : e.razon} → ${eq} eq/mol`, `Peq = PM / ${eq} = ${SQ.Gases.fmt(mm.value, 5)} / ${eq} = ${SQ.Gases.fmt(Peq, 5)} g/eq`] };
  }

  /** Clasificación empírica según solubilidad. */
  function empirica(masaSoluto, solubilidad) {
    const r = masaSoluto / solubilidad;
    if (r < 0.3) return { tipo: 'diluida', desc: 'Contiene poca cantidad de soluto respecto a lo que podría disolver.' };
    if (r < 0.98) return { tipo: 'concentrada', desc: 'Contiene una cantidad considerable de soluto, pero aún podría disolver más.' };
    if (r <= 1.02) return { tipo: 'saturada', desc: 'Contiene la máxima cantidad de soluto que puede disolver a esa temperatura (equilibrio).' };
    return { tipo: 'sobresaturada', desc: 'Contiene más soluto del que corresponde a la saturación; es inestable (se logra calentando y enfriando lentamente).' };
  }

  SQ.Solutions = { LAWS, pesoEquivalente, empirica };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ;
})(typeof window !== 'undefined' ? window : globalThis);
