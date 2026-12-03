const SQ = require('./load.js');
for (const f of ['C5H12','C6H14','C7H16','C8H18','C4H8','C5H10','C4H6','C4H10O','C3H6O','C4H8O','C4H8O2','C3H9N','C3H7Cl','C4H9Br','C5H10O']) {
  const t=Date.now(); const r = SQ.Isomers.generate(f);
  console.log(f, r.ok ? r.list.length+' isómeros ('+(Date.now()-t)+'ms)' : r.error, r.ok && r.list.length<=14 ? r.list.map(x=>x.name).join(', ') : '');
}
const P=n=>SQ.Parser.parse(n).mol;
for (const [a,b] of [['1-butanol','2-butanol'],['1-butanol','etoxietano'],['pentano','2-metilbutano'],['propanal','propanona'],['1-penteno','ciclopentano'],['butano','pentano'],['2-buteno','2-buteno']]) console.log(a,'/',b,'→',SQ.Isomers.classify(P(a),P(b)).label);
