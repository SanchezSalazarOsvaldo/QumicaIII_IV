const SQ = require('./load.js');
const P = n => { const p = SQ.Parser.parse(n); if (!p.ok) throw new Error(n+': '+p.error); return p.mol; };
const show = s => s.text ? (s.coef?s.coef+' ':'')+s.text : (s.coef?s.coef+' ':'')+(s.polymer? '['+s.label+']' : SQ.Namer.name(s.mol).name)+(s.label&&!s.polymer?' ('+s.label+')':'');
const run = (id, names, opts={}) => {
  const r = SQ.Reactions.CATALOG.find(x=>x.id===id);
  const def = {}; (r.opts||[]).forEach(o=>def[o.key]=o.values[0]);
  const res = r.fn(names.map(P), Object.assign(def, opts));
  if (!res.ok) { console.log(id.padEnd(22), names.join(' + '), '→ ERROR:', res.error); return; }
  console.log(id.padEnd(22), res.reactants.map(show).join(' + '), '→', res.products.map(show).join(' + '), res.minor&&res.minor.length? ' | minor: '+res.minor.map(show).join(', '):'', res.intermediate&&res.intermediate.length?' | int: '+res.intermediate.map(show).join(', '):'');
  console.log('    ', SQ.Reactions.formulaEquation(res));
};
run('dumas',['butanoato de sodio']); run('dumas',['ácido butanoico']);
run('halogenacion_alcano',['hexano'],{X:'I'}); run('halogenacion_alcano',['2-metilpropano']);
run('combustion',['butano']); run('combustion',['etanol']); run('combustion',['5,5-diterbutilundecano']); run('combustion',['1-nonino']);
run('cracking',['3-etil-5,5-dimetiloctano']);
run('deshidratacion',['3-metil-2-butanol']); run('deshidratacion',['2-hexanol']);
run('hidratacion',['2-metilpropeno']); run('hidratacion',['2-isobutil-1-hexeno']);
run('hidrogenacion',['4,6-dietil-3,7-dimetil-1-nonino']); run('hidrogenacion',['1-butino'],{modo:'parcial'});
run('halogenacion_adicion',['4-terbutil-1-heptino'],{X:'Cl',eq:'2'}); run('halogenacion_adicion',['2-buteno'],{X:'Cl'});
run('hidrohalogenacion',['2-metil-4-isopentil-2-deceno'],{X:'I'}); run('hidrohalogenacion',['3,4-dimetil-1-pentino'],{X:'Cl',eq:'2'}); run('hidrohalogenacion',['propino'],{eq:'1'});
run('polimerizacion',['cloroeteno']); run('polimerizacion',['estireno']); run('polimerizacion',['acrilonitrilo']);
run('oxidacion',['2-etil-4-metil-1-hexanol']); run('oxidacion',['5-metil-3-heptanol']); run('oxidacion',['2-metil-2-propanol']); run('oxidacion',['etanol'],{etapa:'aldehido'});
run('reduccion',['ácido 3-metilbutanoico']); run('reduccion',['3-metilbutanal']); run('reduccion',['2-metil-3-pentanona']);
run('esterificacion',['ácido propanoico','etanol']); run('esterificacion',['ácido hexadecanoico','1,2,3-propanotriol']);
run('hidrolisis_acida',['propanoato de etilo']); run('hidrolisis_alcalina',['2-metilpropanoato de metilo']); run('hidrolisis_alcalina',['tripalmitina']);
run('benceno_obtencion',['benzoato de sodio']); run('benceno_halogenacion',['benceno'],{X:'I'}); run('benceno_nitracion',['benceno']); run('benceno_nitracion',['tolueno']); run('benceno_nitracion',['nitrobenceno']); run('benceno_sulfonacion',['benceno']); run('benceno_friedel',['benceno','2-bromopropano']); run('benceno_halogenacion',['fenol']);
run('acetileno',[]);
console.log(SQ.Reactions.salesParaAlcano(P('3-etilpentano')).map(x=>SQ.Namer.name(x.mol).name));
