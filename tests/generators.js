const SQ = require('./load.js');
let fails = 0, total = 0; const t0 = Date.now();
for (const topic of Object.keys(SQ.Generators.GEN)) {
  for (const g of SQ.Generators.GEN[topic]) {
    for (const lv of ['facil','medio','dificil']) for (let i = 0; i < 6; i++) {
      total++;
      let ex;
      try { ex = SQ.Generators.generate(topic, g.id, lv); } catch (e) { fails++; console.log('GENFAIL', topic, g.id, lv, e.message); continue; }
      let ans = ex.answerType === 'draw' ? ex.target : ex.answer;
      if (ex.answerType === 'draw' && !ans) { if (g.id==='dibuja' && topic==='isomeria') continue; }
      if (ans === undefined) { console.log('NOANSWER', topic, g.id); fails++; continue; }
      const r = ex.check(ans);
      if (r.score !== 1) { fails++; console.log('SELFCHECK', topic, g.id, lv, JSON.stringify(ans).slice(0,80), r.feedback); }
    }
  }
}
console.log('total', total, 'fails', fails, (Date.now()-t0)+'ms');
const e = SQ.Generators.generate('gases','combinada'); console.log(e.prompt); console.log(e.solution.slice(0,300));
const e2 = SQ.Generators.generate('nomenclatura','nombrar','dificil'); console.log(e2.prompt, e2.answer);
const e3 = SQ.Generators.generate('hidrocarburos','producto'); console.log(e3.prompt, '→', e3.answer);
