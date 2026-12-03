/* Parser de fórmulas químicas, masa molar con procedimiento, composición y equivalentes químicos. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const E = () => SQ.Elements;

  const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };

  function clean(str) {
    return String(str || '')
      .replace(/[₀-₉]/g, c => SUB[c])
      .replace(/[−–—―‒-]/g, '')      // guiones de fórmulas semidesarrolladas
      .replace(/[=≡≣]/g, '')
      .replace(/[•∙]/g, '·')
      .replace(/\*/g, '·')
      .replace(/\s+/g, '');
  }

  /** Devuelve un objeto {C: 2, H: 6, ...}. Lanza Error si la fórmula es inválida. */
  function parse(str) {
    const s = clean(str);
    if (!s) throw new Error('Fórmula vacía');
    const parts = s.split('·');
    const total = {};
    parts.forEach((part, idx) => {
      let mult = 1;
      let p = part;
      const m = /^(\d+)(.*)$/.exec(p);
      if (m && idx > 0) { mult = parseInt(m[1], 10); p = m[2]; }
      const counts = parseGroup(p);
      for (const k in counts) total[k] = (total[k] || 0) + counts[k] * mult;
    });
    return total;
  }

  function parseGroup(s) {
    let i = 0;
    function readNum() {
      let n = '';
      while (i < s.length && /\d/.test(s[i])) n += s[i++];
      return n ? parseInt(n, 10) : 1;
    }
    function seq(closer) {
      const out = {};
      while (i < s.length) {
        const ch = s[i];
        if (ch === '(' || ch === '[' || ch === '{') {
          const close = ch === '(' ? ')' : ch === '[' ? ']' : '}';
          i++;
          const inner = seq(close);
          if (s[i] !== close) throw new Error('Paréntesis sin cerrar');
          i++;
          const n = readNum();
          for (const k in inner) out[k] = (out[k] || 0) + inner[k] * n;
        } else if (ch === ')' || ch === ']' || ch === '}') {
          if (ch === closer) return out;
          throw new Error('Paréntesis inesperado');
        } else if (/[A-Z]/.test(ch)) {
          let sym = ch; i++;
          if (i < s.length && /[a-z]/.test(s[i])) {
            // símbolo de dos letras si existe
            const two = sym + s[i];
            if (E().bySymbol[two]) { sym = two; i++; }
          }
          if (!E().bySymbol[sym]) throw new Error(`Elemento desconocido: ${sym}`);
          const n = readNum();
          out[sym] = (out[sym] || 0) + n;
        } else if (ch === '+' || ch === '^') {
          // cargas iónicas: se ignoran
          i++; while (i < s.length && /[\d+\-]/.test(s[i])) i++;
        } else {
          throw new Error(`Carácter no válido en la fórmula: "${ch}"`);
        }
      }
      if (closer) throw new Error('Paréntesis sin cerrar');
      return out;
    }
    const r = seq(null);
    if (!Object.keys(r).length) throw new Error('Fórmula sin elementos');
    return r;
  }

  /** Orden de Hill: C, H y luego alfabético. */
  function hillOrder(counts) {
    const keys = Object.keys(counts).filter(k => counts[k] > 0);
    const hasC = keys.includes('C');
    keys.sort((a, b) => {
      if (hasC) {
        if (a === 'C') return -1; if (b === 'C') return 1;
        if (a === 'H') return -1; if (b === 'H') return 1;
      }
      return a.localeCompare(b);
    });
    return keys;
  }

  function toString(counts, opts = {}) {
    return hillOrder(counts).map(k => k + (counts[k] > 1 ? (opts.html ? `<sub>${counts[k]}</sub>` : opts.unicode ? subscript(counts[k]) : counts[k]) : '')).join('');
  }
  function subscript(n) { return String(n).split('').map(d => '₀₁₂₃₄₅₆₇₈₉'[+d]).join(''); }
  /** Convierte números de una fórmula escrita a subíndices HTML. */
  function htmlize(str) { return String(str).replace(/([A-Za-z\)\]])(\d+)/g, '$1<sub>$2</sub>'); }

  function molarMass(input) {
    const counts = typeof input === 'string' ? parse(input) : input;
    let total = 0;
    const steps = [];
    for (const k of hillOrder(counts)) {
      const m = E().mass(k);
      const sub = m * counts[k];
      total += sub;
      steps.push({ el: k, n: counts[k], mass: m, subtotal: sub });
    }
    return { value: total, steps, counts };
  }

  function composition(input) {
    const mm = molarMass(input);
    return mm.steps.map(s => ({ el: s.el, percent: (s.subtotal / mm.value) * 100, subtotal: s.subtotal })).concat([]);
  }

  // ----------------- Equivalentes químicos (para normalidad) -----------------
  const ANIONS = [
    ['Cr2O7', 2], ['H2PO4', 1], ['HPO4', 2], ['PO4', 3], ['HSO4', 1], ['SO4', 2], ['SO3', 2], ['HCO3', 1], ['CO3', 2],
    ['NO3', 1], ['NO2', 1], ['ClO4', 1], ['ClO3', 1], ['ClO2', 1], ['ClO', 1], ['BrO3', 1], ['IO3', 1], ['MnO4', 1], ['CrO4', 2],
    ['CH3COO', 1], ['C2H3O2', 1], ['C2O4', 2], ['SCN', 1], ['CN', 1], ['OH', 1], ['S2O3', 2],
    ['F', 1], ['Cl', 1], ['Br', 1], ['I', 1], ['S', 2], ['O', 2], ['N', 3], ['P', 3]
  ];
  const CATIONS = { H: 1, Li: 1, Na: 1, K: 1, Rb: 1, Cs: 1, Ag: 1, NH4: 1, Be: 2, Mg: 2, Ca: 2, Sr: 2, Ba: 2, Zn: 2, Cd: 2, Al: 3 };

  /**
   * Analiza una sustancia y estima sus equivalentes por mol.
   * tipo: 'acido' | 'base' | 'sal' | 'auto'
   */
  function equivalents(formula, tipo = 'auto') {
    const s = clean(formula);
    let t = tipo;
    // Ácidos orgánicos: COOH
    const cooh = (s.match(/COOH/g) || []).length;
    if (t === 'auto') {
      if (cooh) t = 'acido';
      else if (/^H[A-Z]/.test(s) || /^H\d/.test(s)) t = 'acido';
      else if (/OH\)?\d*$/.test(s) || /\(OH\)\d+/.test(s)) t = 'base';
      else t = 'sal';
    }
    if (t === 'acido') {
      if (cooh) return { tipo: 'ácido', eq: cooh, razon: `${cooh} grupo(s) –COOH ionizable(s)` };
      const m = /^H(\d*)/.exec(s);
      const n = m ? (m[1] ? parseInt(m[1], 10) : 1) : 1;
      return { tipo: 'ácido', eq: n, razon: `${n} H⁺ ionizable(s)` };
    }
    if (t === 'base') {
      const m = /\(OH\)(\d+)/.exec(s);
      const n = m ? parseInt(m[1], 10) : 1;
      return { tipo: 'base', eq: n, razon: `${n} OH⁻ por fórmula` };
    }
    // sal: carga total del anión
    const r = saltCharge(s);
    if (r) return { tipo: 'sal', eq: r.total, razon: `${r.cationCount} ${r.cation} × carga ${r.charge}+ = ${r.total} cargas positivas` };
    return { tipo: 'sal', eq: 1, razon: 'No se pudo determinar; usa el valor manual' };
  }

  function saltCharge(s) {
    // catión al inicio
    let cation = null, rest = s, cationCount = 1;
    const nh4 = /^\(?NH4\)?(\d*)/.exec(s);
    if (nh4 && s.startsWith('NH4') || s.startsWith('(NH4)')) {
      cation = 'NH4'; cationCount = nh4[1] ? parseInt(nh4[1], 10) : 1; rest = s.slice(nh4[0].length);
    } else {
      const m = /^([A-Z][a-z]?)(\d*)/.exec(s);
      if (!m) return null;
      cation = m[1]; cationCount = m[2] ? parseInt(m[2], 10) : 1; rest = s.slice(m[0].length);
    }
    // anión: (X)n ó X
    let anion = rest, anionCount = 1;
    const pm = /^\((.+)\)(\d+)$/.exec(rest);
    if (pm) { anion = pm[1]; anionCount = parseInt(pm[2], 10); }
    else {
      const sm = /^([A-Z][a-z]?)(\d+)$/.exec(rest); // p.ej. Cl2, O3
      if (sm) { anion = sm[1]; anionCount = parseInt(sm[2], 10); }
    }
    const a = ANIONS.find(x => x[0] === anion);
    let total;
    if (a) total = a[1] * anionCount;
    else if (CATIONS[cation]) total = CATIONS[cation] * cationCount;
    else return null;
    return { cation, cationCount, charge: total / cationCount, total };
  }

  SQ.Formula = { parse, clean, toString, hillOrder, molarMass, composition, equivalents, htmlize, subscript };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ;
})(typeof window !== 'undefined' ? window : globalThis);
