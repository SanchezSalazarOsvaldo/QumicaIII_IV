/* Nombres de derivados del benceno con dos sustituyentes: como derivado del benceno (1-metil-4-nitrobenceno, p-metilnitrobenceno)
 * o con nombre especial (p-nitrotolueno, 4-nitrotolueno, ácido m-nitrobenzoico). Todas las formas deben dar la misma estructura. */
const SQ = require('./load.js');
let total = 0, bad = 0;
const fail = (...a) => { bad++; console.log('✗', ...a); };

// 1) todas las parejas de sustituyentes en orto, meta y para: cada nombre generado debe regresar a la misma estructura
const SUBS = { CH3: 'C', Cl: 'Cl', Br: 'Br', NO2: '[N+](=O)[O-]', OH: 'O', NH2: 'N', COOH: 'C(=O)O', CHO: 'C=O', SO3H: 'S(=O)(=O)O', CN: 'C#N', OCH3: 'OC', Et: 'CC', F: 'F', I: 'I', vinilo: 'C=C' };
const keys = Object.keys(SUBS);
function build(a, b, d) {
  const m = SQ.Smiles.parse('c1ccccc1', { layout: false }); const ring = m.benzeneRings()[0];
  const add = (at, smi) => { const f = SQ.Smiles.parse(smi, { layout: false }); const map = m.merge(f); m.addBond(at, map.get(f.atoms[0].id), 1); };
  add(ring[0], SUBS[a]); add(ring[d], SUBS[b]); SQ.Layout.layout(m); return m;
}
for (let i = 0; i < keys.length; i++) for (let j = i; j < keys.length; j++) for (const d of [1, 2, 3]) {
  const m = build(keys[i], keys[j], d); const r = SQ.Namer.name(m); total++;
  if (!r.ok) { fail('sin nombre', keys[i], keys[j], d); continue; }
  const all = [r.name, ...r.alternatives];
  if (/tolueno|fenol|anilina|benzoico|benzaldeh|bencensulf/.test(all.join(' ')) && !r.alternatives.length) fail('falta la forma alterna', all[0]);
  all.forEach(n => { const p = SQ.Parser.parse(n); if (!p.ok || !p.mol.sameAs(m)) fail('el nombre no regresa a la estructura:', n); });
}

// 2) nombres que escribiría un alumno, en las dos formas
const T = [
  ['p-nitrotolueno', 'Cc1ccc([N+](=O)[O-])cc1'], ['4-nitrotolueno', 'Cc1ccc([N+](=O)[O-])cc1'], ['1-metil-4-nitrobenceno', 'Cc1ccc([N+](=O)[O-])cc1'], ['p-metilnitrobenceno', 'Cc1ccc([N+](=O)[O-])cc1'],
  ['o-nitrofenol', 'Oc1ccccc1[N+](=O)[O-]'], ['2-nitrofenol', 'Oc1ccccc1[N+](=O)[O-]'], ['1-hidroxi-2-nitrobenceno', 'Oc1ccccc1[N+](=O)[O-]'],
  ['ácido m-nitrobenzoico', 'OC(=O)c1cccc([N+](=O)[O-])c1'], ['ácido 3-nitrobenzoico', 'OC(=O)c1cccc([N+](=O)[O-])c1'],
  ['p-bromoanilina', 'Nc1ccc(Br)cc1'], ['4-bromoanilina', 'Nc1ccc(Br)cc1'], ['1-amino-4-bromobenceno', 'Nc1ccc(Br)cc1'],
  ['o-xileno', 'Cc1ccccc1C'], ['1,2-dimetilbenceno', 'Cc1ccccc1C'], ['o-dimetilbenceno', 'Cc1ccccc1C'], ['m-xileno', 'Cc1cccc(C)c1'], ['p-xileno', 'Cc1ccc(C)cc1'],
  ['4-metilfenol', 'Cc1ccc(O)cc1'], ['ácido p-hidroxibenzoico', 'OC(=O)c1ccc(O)cc1'], ['p-aminofenol', 'Nc1ccc(O)cc1'],
  ['m-nitrobenzaldehído', 'O=Cc1cccc([N+](=O)[O-])c1'], ['ácido o-metilbenzoico', 'OC(=O)c1ccccc1C'], ['m-cloroestireno', 'C=Cc1cccc(Cl)c1'],
  ['2,4,6-trinitrotolueno', 'Cc1c([N+](=O)[O-])cc([N+](=O)[O-])cc1[N+](=O)[O-]'], ['m-bromonitrobenceno', 'Brc1cccc([N+](=O)[O-])c1'], ['o-dibromobenceno', 'Brc1ccccc1Br'],
  ['ácido 4-bromo-2-metilbencensulfónico', 'OS(=O)(=O)c1ccc(Br)cc1C'], ['2-bromo-4-nitrofenol', 'Oc1ccc([N+](=O)[O-])cc1Br'], ['p-bromoyodobenceno', 'Brc1ccc(I)cc1']
];
T.forEach(([n, smi]) => { total++; const r = SQ.Parser.check(n, SQ.Smiles.parse(smi)); if (!/^correcto/.test(r.status)) fail('no se aceptó', n, r.status); });

// 3) los ejercicios aceptan cualquiera de las formas (y sin tildes ni mayúsculas)
for (const lv of ['facil', 'medio', 'dificil']) for (let i = 0; i < 40; i++) {
  const ex = SQ.Generators.generate('benceno', 'nombrar', lv); const r = SQ.Namer.name(ex.mols[0].mol); total++;
  [r.name, ...r.alternatives].forEach(n => { if (ex.check(n).score !== 1) fail('ejercicio rechaza', n); });
  if (ex.check(r.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()).score !== 1) fail('ejercicio rechaza sin tildes', r.name);
}
console.log(`benceno nombres: ${total} revisados, problemas ${bad}`);
process.exitCode = bad ? 1 : 0;
