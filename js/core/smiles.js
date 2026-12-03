/* Lector SMILES mínimo (para plantillas, pruebas y generación de ejercicios). Soporta: C N O S P F Cl Br I,
 * átomos entre corchetes ([Na], [O-], [N+]), enlaces = #, ramas ( ), cierres de anillo y aromáticos c (benceno). */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});

  function parse(smi, opts = {}) {
    const m = new SQ.Molecule();
    let i = 0;
    let prev = null;
    let bondOrder = 1;
    const stack = [];
    const ringOpen = {};
    const aromatic = new Set();
    const aroBonds = [];
    while (i < smi.length) {
      const ch = smi[i];
      if (ch === '(') { stack.push(prev); i++; continue; }
      if (ch === ')') { prev = stack.pop(); i++; continue; }
      if (ch === '=') { bondOrder = 2; i++; continue; }
      if (ch === '#') { bondOrder = 3; i++; continue; }
      if (ch === '-') { bondOrder = 1; i++; continue; }
      if (ch === '.') { prev = null; i++; continue; }
      if (/\d/.test(ch) || ch === '%') {
        let num = ch; i++;
        if (ch === '%') { num = smi.substr(i, 2); i += 2; }
        if (ringOpen[num]) {
          const o = ringOpen[num];
          const b = m.addBond(o.atom, prev, o.order > 1 ? o.order : bondOrder);
          if (aromatic.has(o.atom) && aromatic.has(prev) && b.order === 1) aroBonds.push(b);
          delete ringOpen[num];
        } else ringOpen[num] = { atom: prev, order: bondOrder };
        bondOrder = 1;
        continue;
      }
      let el = null, charge = 0, aro = false;
      if (ch === '[') {
        const end = smi.indexOf(']', i);
        const inside = smi.slice(i + 1, end);
        const mm = /^([A-Z][a-z]?|c|n|o)(H\d?)?([+-]\d?)?$/.exec(inside);
        if (!mm) throw new Error('Átomo no válido: [' + inside + ']');
        el = mm[1];
        if (el === 'c' || el === 'n' || el === 'o') { aro = true; el = el.toUpperCase(); }
        if (mm[3]) charge = (mm[3][0] === '+' ? 1 : -1) * (mm[3].length > 1 ? parseInt(mm[3].slice(1), 10) : 1);
        i = end + 1;
      } else if (smi.startsWith('Cl', i)) { el = 'Cl'; i += 2; }
      else if (smi.startsWith('Br', i)) { el = 'Br'; i += 2; }
      else if (/[CNOSPFI]/.test(ch)) { el = ch; i++; }
      else if (/[cnos]/.test(ch)) { el = ch.toUpperCase(); aro = true; i++; }
      else throw new Error('Carácter no válido en SMILES: ' + ch);
      const a = m.addAtom(el, 0, 0, { charge });
      if (aro) aromatic.add(a.id);
      if (prev != null) {
        const b = m.addBond(prev, a.id, bondOrder);
        if (aromatic.has(prev) && aro && bondOrder === 1) aroBonds.push(b);
      }
      prev = a.id;
      bondOrder = 1;
    }
    // kekulización simple: emparejamiento de átomos aromáticos
    if (aromatic.size) kekulize(m, aromatic, aroBonds);
    if (SQ.Layout && opts.layout !== false) SQ.Layout.layout(m, opts.layoutOpts || {});
    return m;
  }

  function kekulize(m, aromatic, aroBonds) {
    const matched = new Set();
    const tryMatch = () => {
      // backtracking sobre átomos aromáticos
      const atoms = [...aromatic];
      const assign = (idx) => {
        while (idx < atoms.length && matched.has(atoms[idx])) idx++;
        if (idx >= atoms.length) return true;
        const a = atoms[idx];
        for (const b of aroBonds) {
          if (b.a !== a && b.b !== a) continue;
          const o = b.a === a ? b.b : b.a;
          if (matched.has(o)) continue;
          matched.add(a); matched.add(o); b.order = 2;
          if (assign(idx + 1)) return true;
          matched.delete(a); matched.delete(o); b.order = 1;
        }
        return false;
      };
      return assign(0);
    };
    if (!tryMatch()) throw new Error('No se pudo kekulizar el anillo aromático');
  }

  SQ.Smiles = { parse };
  if (typeof module !== 'undefined' && module.exports) module.exports = SQ;
})(typeof window !== 'undefined' ? window : globalThis);
