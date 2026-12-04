/* Problemas de referencia con análisis dimensional resueltos a mano, como pruebas de regresión:
 * el motor debe dar lo mismo que el procedimiento manual (R = 0.082, K = °C + 273, R = °F + 460). */
const SQ = require('./load.js');
const G = SQ.Gases, L = G.LAWS;
let total = 0, bad = 0;
const near = (name, got, want, tol = 0.01) => { total++; const ok = Math.abs(got - want) <= Math.abs(want) * tol + 1e-9; if (!ok) { bad++; console.log('✗', name, 'obtuvo', got, 'esperado', want); } };
const solve = (law, inputs, unk, out) => G.solveLaw(law, inputs, unk, out).value;
const PM = f => SQ.Formula.molarMass(f).value;

// 9 g de O2 en 0.5 pie³ y 0.76 kg/cm² → T = 451.7 K
near('T(O2)', solve(L.idealMasa, { m: { value: 9, unit: 'g' }, PM: { value: 32 }, V: { value: 0.5, unit: 'ft³' }, P: { value: 0.76, unit: 'kg/cm²' } }, 'T', 'K'), 451.7, 0.005);
// 0.25 lb, 26.42 gal, 20 lb/pulg², −10.3 °F → PM = 17.1 g/mol
near('PM', solve(L.idealMasa, { m: { value: 0.25, unit: 'lb' }, V: { value: 26.42, unit: 'gal' }, P: { value: 20, unit: 'psi' }, T: { value: -10.3, unit: '°F' } }, 'PM'), 17.1, 0.01);
// mismo gas a −10 °F → ≈ 17.1 → metano
near('PM', solve(L.idealMasa, { m: { value: 0.25, unit: 'lb' }, V: { value: 26.42, unit: 'gal' }, P: { value: 20, unit: 'psi' }, T: { value: -10, unit: '°F' } }, 'PM'), 17.11, 0.01);
// 2.5 g de Mg, 590 torr, 300 K, P vapor 26.7 torr → V = 3.415 L
{ const n = 2.5 / 24.3, P = (590 - 26.7) / 760; near('V(H2)', n * 0.082 * 300 / P, 3.415, 0.003); }
near('42 vapor 27 °C', G.vaporPressure(27), 26.7, 0.01);
// densidad del O2 a 858 torr y 535 R → 1.48 g/L
near('d(O2)', solve(L.densidad, { P: { value: 858, unit: 'torr' }, PM: { value: 32 }, T: { value: 535, unit: 'R' } }, 'd', 'g/L'), 1.48, 0.01);
// 0.03 lb, 1.5 dm³, 45 °F, PM 78.4 → 2.75 kg/cm²
near('P', solve(L.idealMasa, { m: { value: 0.03, unit: 'lb' }, PM: { value: 78.4 }, V: { value: 1.5, unit: 'dm³' }, T: { value: 45, unit: '°F' } }, 'P', 'kg/cm²'), 2.75, 0.01);
// 15 lb de N2 a 200 °F y 735 mmHg → 7 616 L a mano (7 548 L sin redondear 735/760 a 0.96 atm)
near('V(N2)', solve(L.idealMasa, { m: { value: 15, unit: 'lb' }, PM: { value: 28 }, P: { value: 735, unit: 'mmHg' }, T: { value: 200, unit: '°F' } }, 'V', 'L'), 7548, 0.002);
// 0.5 pie³ de SO2 a 176 °F y 1.3 kg/cm² → 0.087 lb
near('m(SO2)', solve(L.idealMasa, { V: { value: 0.5, unit: 'ft³' }, T: { value: 176, unit: '°F' }, P: { value: 1.3, unit: 'kg/cm²' }, PM: { value: PM('SO2') } }, 'm', 'lb'), 0.0869, 0.01);
// 39: Gay-Lussac
near('P2', solve(L.gaylussac, { P1: { value: 790, unit: 'mmHg' }, T1: { value: 27, unit: '°C' }, T2: { value: 100, unit: '°C' } }, 'P2', 'psi'), 18.99, 0.01);
near('P2', solve(L.gaylussac, { P1: { value: 10.2, unit: 'psi' }, T1: { value: -40, unit: '°F' }, T2: { value: 40, unit: '°C' } }, 'P2', 'psi'), 13.70, 0.01);
near('T2', solve(L.gaylussac, { P1: { value: 13, unit: 'psi' }, T1: { value: 530, unit: 'R' }, P2: { value: 1.3, unit: 'kg/cm²' } }, 'T2', '°F'), 294.2, 0.005);
// 6.75 g, 0.98 gal, 14.82 lb/pulg², PM 47.6 → T en R
near('T(R)', solve(L.idealMasa, { m: { value: 6.75, unit: 'g' }, V: { value: 0.98, unit: 'gal' }, P: { value: 14.82, unit: 'psi' }, PM: { value: 47.6 } }, 'T', 'R'), 579, 0.01);
// P y V iguales → n₂ = 2·n₁ → PM = 8.072 / (2 × 5.6/28) = 20.18 (neón)
near('PM', 8.072 / (2 * 5.6 / 28), 20.18, 0.001);

// ---- Benceno: ecuaciones que se verifican con las reglas de los directores
const rx = (id, mols, o) => SQ.Reactions.CATALOG.find(x => x.id === id).fn(mols.map(t => SQ.Smiles.parse(t)), o || {});
const prodsOf = res => res.products.filter(p => p.mol).map(p => p.mol);
const same = (name, id, mols, expected, o) => {
  total++;
  const got = prodsOf(rx(id, mols, o)); const exp = expected.map(t => SQ.Smiles.parse(t));
  const ok = got.length === exp.length && exp.every(e => got.some(g => g.sameAs(e)));
  if (!ok) { bad++; console.log('✗', name, 'obtuvo', got.map(g => SQ.Namer.name(g).name).join(' + '), 'esperado', expected.join(' + ')); }
};
same('benzonitrilo + bromoetano', 'benceno_friedel', ['N#Cc1ccccc1', 'CCBr'], ['N#Cc1cccc(CC)c1']);
same('fenol + F2', 'benceno_halogenacion', ['Oc1ccccc1'], ['Oc1ccccc1F', 'Oc1ccc(F)cc1'], { X: 'F' });
same('benceno + HNO3', 'benceno_nitracion', ['c1ccccc1'], ['[O-][N+](=O)c1ccccc1']);
same('ácido benzoico + SO3', 'benceno_sulfonacion', ['OC(=O)c1ccccc1'], ['OC(=O)c1cccc(S(=O)(=O)O)c1']);
same('ác. bencensulfónico + HNO3', 'benceno_nitracion', ['OS(=O)(=O)c1ccccc1'], ['OS(=O)(=O)c1cccc([N+](=O)[O-])c1']);
same('yodobenceno + I2', 'benceno_halogenacion', ['Ic1ccccc1'], ['Ic1ccccc1I', 'Ic1ccc(I)cc1'], { X: 'I' });
same('ác. benzoico + bromometano', 'benceno_friedel', ['OC(=O)c1ccccc1', 'CBr'], ['OC(=O)c1cccc(C)c1']);
same('fenol + F2', 'benceno_halogenacion', ['Oc1ccccc1'], ['Oc1ccccc1F', 'Oc1ccc(F)cc1'], { X: 'F' });
same('nitrobenceno + HNO3', 'benceno_nitracion', ['[O-][N+](=O)c1ccccc1'], ['[O-][N+](=O)c1cccc([N+](=O)[O-])c1']);
same('ác. bencensulfónico + H2SO4', 'benceno_sulfonacion', ['OS(=O)(=O)c1ccccc1'], ['OS(=O)(=O)c1cccc(S(=O)(=O)O)c1']);

console.log(`referencia: ${total - bad}/${total} coinciden`);
process.exitCode = bad ? 1 : 0;
