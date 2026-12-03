const SQ = require('./load.js');
const smiles = `CCCCC CC(C)C CCC(CC)CC CC=CC C=CC=C C#C CCO CC(O)C CC(C)CO CC(C)(C)O CC(=O)C CCC(=O)C(C)C CC=O CC(=O)O CCC(=O)OCC CC(=O)OC(C)C CCC(=O)O[Na] CC(=O)N CCCCN CC(N)CC CCOCC CCCC(Cl)CC(C)C CC(C)C(Br)C(CC)CC c1ccccc1 Cc1ccccc1 Oc1ccccc1 Nc1ccccc1 Brc1ccc(I)cc1 Oc1ccc(cc1Cl)[N+](=O)[O-] CC(C)c1ccccc1 C=Cc1ccccc1 Cc1ccccc1C OC(=O)c1ccccc1 O=Cc1ccccc1 C1CCCCC1 CC1CCCCC1 OC1CCCCC1 C1=CCCCC1 OCC(O)CO C=CC(O)C CCCC(C)C(C(C)C)C=CC CCC(C)(C)C(=O)O OC(=O)CCCC(=O)O CCN(C)CCCC CC(C)C(CC)O CCCCCCCCCCCCCCCCCCCC ClC(Cl)Cl CCC(CC)C(Br)C(CCC(C)C)C(C)CCC OCCC(CC)C(C(C)CC)CC(C(C)C)CCCC CC(C)C(OC(C)CC)CC(C)C CCC(CC)C(NCCC)C(CCC(C)C)C(C)CCC CC(C)C(C)(CC)CC(CC)CC(C)(C)C(=O)OCCC(C)C CCC(C)c1ccc(cc1Cl)[N+](=O)[O-] Cc1cc(Br)cc(N)c1N Nc1cc(O)cc(c1)[N+](=O)[O-] CCCCC(CC(C)CC)CCCCC CC(=O)O[Al](OC(C)=O)OC(C)=O Clc1cccc(c1)[N+](=O)[O-] OS(=O)(=O)c1ccc(Cl)cc1 CC=CC(=O)OCC OCC=CCO CC#CC(C)C C=CC#C CC(=O)c1ccccc1 OC(=O)Cc1ccccc1 OCc1ccccc1 CC(C)(C)c1ccccc1 CCCCCC(C)c1ccc(C)cc1 ClC=C ClCCCl ClCC(O)C CC(C)C(C)(C)C(C)C CC1CCC(C)C1 CC1CCCC1=O OC(=O)C1CCCCC1 CCOC(C)=O CC(C)CN(C)C CCCC(CC)CCO CC(Cl)C(C)CC(=O)O CCC(C)C(CC(C)C)CC=O C(C)(C)(C)CCC(=O)CC CC(=C)C CCCCCCCCCCCCCCCC(=O)OCC(OC(=O)CCCCCCCCCCCCCCC)COC(=O)CCCCCCCCCCCCCCC CCC(C)C(=O)OC CCCC(=O)O[K] CC(C)CC(=O)OC(C)CC CC(O)C(O)C CC(C)C=CC(C)C CCC#CCC CC(Br)C(Br)C CC1=CCCCC1 CCCCCC1CCCC1 Oc1ccc(C)cc1 CC(=O)C(C)C(C)=O NC(=O)CCC(C)C CCCCCCCC(=O)O[Pb]OC(=O)CCCCCCC`.split(/\s+/);
let ok=0, bad=0;
for (const s of smiles) {
  const m = SQ.Smiles.parse(s); const r = SQ.Namer.name(m);
  if (!r.ok) { console.log('NAMEFAIL', s, r.error); bad++; continue; }
  const all = [r.name, r.iupac, ...r.alternatives, ...r.common];
  for (const nm of all) {
    const p = SQ.Parser.parse(nm);
    if (!p.ok) { console.log('PARSEFAIL', s, '|', nm, '|', p.error); bad++; continue; }
    if (!p.mol.sameAs(m)) { console.log('MISMATCH', s, '|', nm, '| got', SQ.Namer.name(p.mol).name); bad++; continue; }
    const c = SQ.Parser.check(nm, m);
    if (c.status !== 'correcto') { console.log('CHECK', s, nm, c.status); bad++; continue; }
    ok++;
  }
}
console.log('ok', ok, 'bad', bad);
