/* Vistas: mecanismos, simulador de reacciones y benceno. */
(function (root) {
  const SQ = root.SQ;
  const A = SQ.App, esc = A.esc;
  const fh = s => SQ.Formula.htmlize(esc(s));
  const I = (n, z, o) => SQ.Icon(n, Object.assign({ size: z || 18 }, o || {}));
  const guideMini = id => { const g = SQ.ReactionGuide && SQ.ReactionGuide.list.find(x => x.id === id); if (!g) return ''; return `<p class="rg-idea" style="margin-bottom:10px">${g.idea}</p><div class="rg-need" style="margin-bottom:10px"><div><span>Reactivos</span><b>${g.need}</b></div><div class="arrowbox"><span>Sobre la flecha</span><b>${g.above}</b><i></i><span>Debajo</span><b>${g.below}</b></div></div>${g.rule ? `<div class="rg-rule" style="margin-bottom:12px">${g.rule}</div>` : ''}`; };
  const FAM_IC = { Hidrocarburos: 'flame', Oxigenados: 'droplet', Benceno: 'benzene' };

  // ------------------------------------------------------------------ panel de reacción reutilizable
  function reactionPanel(container, family, initialId) {
    const cat = SQ.Reactions.CATALOG.filter(r => !family || (Array.isArray(family) ? family.includes(r.family) : r.family === family));
    const fams = [...new Set(cat.map(r => r.family))];
    container.innerHTML = `<div class="rx-layout"><aside class="rx-list card">${fams.map(f => `<div class="rx-fam">${I(FAM_IC[f] || 'flask', 14)} ${f}</div>${cat.filter(r => r.family === f).map(r => `<button class="rx-item" data-id="${r.id}"><span class="dot"></span>${esc(r.name)}</button>`).join('')}`).join('')}</aside><section class="rx-main" style="min-width:0"></section></div>`;
    const main = container.querySelector('.rx-main');
    const select = id => {
      container.querySelectorAll('.rx-item').forEach(b => b.classList.toggle('active', b.dataset.id === id));
      const r = cat.find(x => x.id === id) || cat[0];
      const pre = SQ.App.reactant && (!SQ.App.reactionId || SQ.App.reactionId === r.id) ? SQ.App.reactant : null;
      SQ.App.reactant = null; SQ.App.reactionId = null;
      const ex = [r.example, r.example2];
      main.innerHTML = `<div class="card"><div class="card-head"><span class="ch-ic">${I(FAM_IC[r.family] || 'flask', 18)}</span><h3>${esc(r.name)}</h3><span class="sp"></span><span class="chip gray">${esc(r.family)}</span></div>${guideMini(r.id)}
        <div class="rx-inputs">${r.inputs.map((inp, i) => `<div class="rx-in"><div class="field"><label>Reactivo ${i + 1} · ${esc(inp)}</label><div class="row" style="margin:0;gap:6px"><input class="input" data-i="${i}" value="${esc(pre && i === 0 ? (SQ.Namer.name(pre).name || '') : ex[i] || '')}" placeholder="Nombre del compuesto"><button class="ibtn" data-rand="${i}" data-tip="Ejemplo aleatorio">${I('dice')}</button>${SQ.App.lastBuilderMol ? `<button class="ibtn" data-lab="${i}" data-tip="Usar la molécula del laboratorio">${I('lab')}</button>` : ''}</div></div><div class="rx-prev" data-p="${i}"></div></div>`).join('') || `<div class="alert info sm">${I('info')}<div>Esta reacción no necesita reactivos orgánicos.</div></div>`}</div>
        ${(r.opts || []).length ? `<div class="rx-opts">${r.opts.map(o => `<div class="field"><label>${esc(o.label)}</label><div class="seg" data-o="${o.key}">${o.values.map((v, k) => `<button data-v="${esc(v)}" class="${k ? '' : 'active'}">${esc(v)}</button>`).join('')}</div></div>`).join('')}</div>` : ''}
        <div class="row wrap" style="margin-top:12px"><button class="btn primary lg" id="go">${I('play')} Reaccionar</button><label class="check-row"><input type="checkbox" id="hide"> ${I('target', 16)} Modo reto: ocultar productos</label></div></div><div id="res"></div>`;
      main.querySelectorAll('.seg[data-o]').forEach(sg => sg.onclick = e => { const b = e.target.closest('button'); if (!b) return; sg.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b)); run(); });
      const mols = [];
      if (pre) mols[0] = pre;
      const preview = i => {
        const inp = main.querySelector(`input[data-i="${i}"]`); const box = main.querySelector(`[data-p="${i}"]`);
        if (mols[i] && inp.dataset.fromLab) { box.innerHTML = SQ.Render.svg(mols[i], { maxW: 200, maxH: 120 }); inp.classList.add('valid'); return; }
        const p = SQ.Parser.parse(inp.value);
        inp.classList.toggle('valid', p.ok); inp.classList.toggle('invalid', !p.ok && !!inp.value);
        if (p.ok) { mols[i] = p.mol; box.innerHTML = SQ.Render.svg(p.mol, { maxW: 220, maxH: 130 }); }
        else { mols[i] = null; box.innerHTML = inp.value ? `<div class="hint" style="color:var(--bad)">${I('alert', 14)} ${esc(p.error)}</div>` : ''; }
      };
      r.inputs.forEach((_, i) => {
        const inp = main.querySelector(`input[data-i="${i}"]`);
        if (pre && i === 0) { inp.dataset.fromLab = '1'; }
        inp.oninput = () => { delete inp.dataset.fromLab; preview(i); };
        inp.onkeydown = e => { if (e.key === 'Enter') run(); };
        preview(i);
      });
      main.querySelectorAll('[data-rand]').forEach(b => b.onclick = () => {
        try {
          const g = SQ.Generators.reactionExample(r.id === 'benceno_obtencion' ? 'dumas' : r.id);
          g.reactants.forEach((m, i) => { const inp = main.querySelector(`input[data-i="${i}"]`); if (inp) { inp.value = SQ.Namer.name(m).name; delete inp.dataset.fromLab; preview(i); } });
          run();
        } catch (e) { A.toast(`${I('alert')} No hay ejemplo aleatorio para esta reacción`, 'error'); }
      });
      main.querySelectorAll('[data-lab]').forEach(b => b.onclick = () => { const i = +b.dataset.lab; const inp = main.querySelector(`input[data-i="${i}"]`); mols[i] = SQ.App.lastBuilderMol.clone(); inp.value = SQ.Namer.name(mols[i]).name || '(molécula del laboratorio)'; inp.dataset.fromLab = '1'; preview(i); });
      const run = () => {
        const opts = {}; main.querySelectorAll('.seg[data-o]').forEach(s => { opts[s.dataset.o] = s.querySelector('button.active').dataset.v; });
        if (r.inputs.some((_, i) => !mols[i])) { main.querySelector('#res').innerHTML = `<div class="alert error">${I('alert')}<div>Escribe un nombre válido para cada reactivo.</div></div>`; return; }
        let res;
        try { res = r.fn(mols.slice(0, r.inputs.length), opts); } catch (e) { res = { ok: false, error: e.message }; }
        showResult(res, main.querySelector('#hide').checked);
      };
      const showResult = (res, hide) => {
        const out = main.querySelector('#res');
        if (!res.ok) { out.innerHTML = `<div class="alert warn">${I('alert')}<div><b>No procede.</b> ${esc(res.error)}</div></div>`; return; }
        out.innerHTML = `<div class="card rx-result">
          <div class="rx-type"><span class="chip">${I('zap', 14)} ${esc(res.type)}</span>${res.rule ? `<span class="chip warn">${I('bulb', 14)} ${esc(res.rule)}</span>` : ''}</div>
          <div class="rx-eq">${SQ.Render.reaction(res, { hideProducts: hide })}</div>
          ${hide ? `<div class="answer-row"><div class="input-wrap" style="flex:1"><input class="input lg" id="guess" placeholder="Nombre del producto orgánico principal"></div><button class="btn primary lg" id="chk">${I('check')} Comprobar</button><button class="btn ghost" id="reveal">${I('eye', 16)} Mostrar</button></div><div id="gout"></div>` : `
          <div class="stat wide" style="margin:10px 0"><span>Ecuación molecular</span><b class="mono">${fh(SQ.Reactions.formulaEquation(res))}</b></div>
          <ul class="explain">${res.explanation.map(x => `<li><span class="ic">${I('chevRight', 16)}</span><span>${esc(x)}</span></li>`).join('')}</ul>
          ${res.options && res.options.length > 1 ? `<details class="acc"><summary>${I('split', 16)} Otras rupturas posibles (${res.options.length}) <span class="chev">${I('chevDown', 16)}</span></summary><div class="acc-body">${res.options.map(o => `<div class="kv"><span>${I('arrowRight', 14)}</span><b>${o.products.map(p => esc(SQ.Namer.name(p.mol).name)).join(' + ')}</b></div>`).join('')}</div></details>` : ''}
          ${res.fragment ? `<details class="acc" open><summary>${I('chain', 16)} Fragmento del polímero (trímero) <span class="chev">${I('chevDown', 16)}</span></summary><div class="acc-body">${SQ.Render.svg(res.fragment, { maxW: 640, maxH: 200 })}</div></details>` : ''}
          <div class="row wrap">${res.products.filter(p => p.mol && !p.polymer).map((p, i) => `<button class="btn soft sm" data-open="${i}">${I('lab', 15)} Abrir ${esc(SQ.Namer.name(p.mol).name || 'producto')}</button>`).join('')}</div>`}
        </div>`;
        out.querySelectorAll('[data-open]').forEach(b => b.onclick = () => A.openInBuilder(res.products.filter(p => p.mol && !p.polymer)[+b.dataset.open].mol));
        if (hide) {
          const prods = res.products.filter(p => p.mol && !p.polymer).map(p => p.mol);
          const chk = () => { const c = SQ.Generators.nameCheck(prods)(out.querySelector('#guess').value); out.querySelector('#gout').innerHTML = `<div class="feedback ${c.score >= 1 ? 'ok' : c.score ? 'partial' : 'bad'}"><div class="fb-head">${SQ.Visuals.fbIcon(c.score >= 1 ? 'ok' : c.score ? 'partial' : 'bad')}<div><div class="fb-title">${c.score >= 1 ? '¡Correcto!' : c.score ? 'Casi' : 'No es ese producto'}</div><div class="fb-msg">${esc(c.feedback)}</div></div></div></div>`; if (c.score >= 1) SQ.Visuals.confetti(out.querySelector('.fb-icon')); };
          out.querySelector('#chk').onclick = chk; out.querySelector('#guess').onkeydown = e => { if (e.key === 'Enter') chk(); };
          out.querySelector('#reveal').onclick = () => showResult(res, false);
        }
      };
      main.querySelector('#go').onclick = run;
      if (!r.inputs.length || pre) run();
    };
    container.querySelectorAll('.rx-item').forEach(b => b.onclick = () => select(b.dataset.id));
    select(SQ.App.reactionId || initialId || cat[0].id);
  }
  SQ.Views.reactionPanel = reactionPanel;

  A.registerView('reacciones', (el) => {
    A.pageHead(el, 'reacciones', 'Simulador de reacciones', 'Elige una reacción, escribe los reactivos y obtén los productos reales con su explicación (Markovnikov, Zaitsev, oxidación…).', { unit: 'Unidad 1' });
    const tb = A.tabs(el, [
      { id: 'aprende', label: 'Aprende', icon: 'bulb', render: b => SQ.LessonUI.panel(b, ['hidrocarburos', 'oxigenados'], { onPractice: t => tb.select(t === 'oxigenados' ? 'p2' : 'p1') }) },
      { id: 'sim', label: 'Simulador', icon: 'play', render: b => reactionPanel(b, ['Hidrocarburos', 'Oxigenados', 'Benceno']) },
      { id: 'teo1', label: 'Guía: hidrocarburos', icon: 'book', render: b => { b.innerHTML = SQ.Views.notesHTML('hidrocarburos', 'first'); } },
      { id: 'teo2', label: 'Guía: oxigenados', icon: 'book', render: b => { b.innerHTML = SQ.Views.notesHTML('oxigenados', 'first'); } },
      { id: 'p1', label: 'Práctica: hidrocarburos', icon: 'target', render: b => A.Runner(b, 'hidrocarburos') },
      { id: 'p2', label: 'Práctica: oxigenados', icon: 'target', render: b => A.Runner(b, 'oxigenados') }
    ]);
  });

  // ------------------------------------------------------------------ MECANISMOS
  const BONDS = [
    { lbl: 'CH₃–Cl', a: 'CH₃', b: 'Cl', ena: 2.55, enb: 3.16 }, { lbl: 'H–Br', a: 'H', b: 'Br', ena: 2.2, enb: 2.96 }, { lbl: 'Cl–Cl', a: 'Cl', b: 'Cl', ena: 3.16, enb: 3.16 },
    { lbl: 'CH₃–CH₃', a: 'CH₃', b: 'CH₃', ena: 2.55, enb: 2.55 }, { lbl: 'CH₃–OH', a: 'CH₃', b: 'OH', ena: 2.55, enb: 3.44 }, { lbl: 'H–OH', a: 'H', b: 'OH', ena: 2.2, enb: 3.44 }, { lbl: '(CH₃)₃C–Br', a: '(CH₃)₃C', b: 'Br', ena: 2.55, enb: 2.96 }
  ];
  function ruptureSVG(bd, type, phase) {
    const W = 520, H = 150;
    const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="5" class="e-dot"/>`;
    if (phase === 0) return `<svg viewBox="0 0 ${W} ${H}" class="rupt"><text x="160" y="85" class="big-at" text-anchor="end">${bd.a}</text>${dot(250, 70)}${dot(270, 70)}<text x="360" y="85" class="big-at">${bd.b}</text><text x="260" y="120" text-anchor="middle" class="muted-t">par de electrones del enlace</text></svg>`;
    if (type === 'homo') return `<svg viewBox="0 0 ${W} ${H}" class="rupt"><text x="130" y="85" class="big-at" text-anchor="end">${bd.a}</text>${dot(150, 70)}<text x="390" y="85" class="big-at">${bd.b}</text>${dot(375, 70)}<text x="140" y="125" text-anchor="middle" class="muted-t">radical libre</text><text x="410" y="125" text-anchor="middle" class="muted-t">radical libre</text></svg>`;
    const bTakes = bd.enb >= bd.ena;
    return `<svg viewBox="0 0 ${W} ${H}" class="rupt"><text x="130" y="85" class="big-at" text-anchor="end">${bd.a}<tspan dy="-16" class="chg">${bTakes ? '+' : '−'}</tspan></text>${bTakes ? '' : dot(145, 60) + dot(145, 80)}<text x="390" y="85" class="big-at">${bd.b}<tspan dy="-16" class="chg">${bTakes ? '−' : '+'}</tspan></text>${bTakes ? dot(375, 60) + dot(375, 80) : ''}<text x="120" y="125" text-anchor="middle" class="muted-t">${bTakes ? (bd.a.includes('C') ? 'carbocatión' : 'catión') : (bd.a.includes('C') ? 'carbanión' : 'anión')}</text><text x="410" y="125" text-anchor="middle" class="muted-t">${bTakes ? 'anión' : 'catión'}</text></svg>`;
  }

  A.registerView('mecanismos', el => {
    A.pageHead(el, 'mecanismos', 'Tipos de reacción y mecanismos', 'Visualiza cómo se rompen los enlaces, cómo se polarizan y qué reactivos atacan.', { unit: 'Unidad 1' });
    const tb = A.tabs(el, [
      { id: 'aprende', label: 'Aprende', icon: 'bulb', render: b => SQ.LessonUI.panel(b, 'mecanismos', { onPractice: t => tb.select('pr') }) },
      { id: 'rup', label: 'Ruptura de enlaces', icon: 'split', render: body => {
        body.innerHTML = `<div class="card"><div class="row wrap"><div class="seg" id="b">${BONDS.map((b, i) => `<button data-i="${i}" class="${i ? '' : 'active'}">${b.lbl}</button>`).join('')}</div></div><div class="row wrap"><div class="seg" id="t"><button data-t="homo" class="active">${I('split', 15)} Homolítica</button><button data-t="hetero">${I('magnet', 15)} Heterolítica</button></div><button class="btn primary" id="go">${I('play')} Romper enlace</button></div><div id="stage" class="ex-visual"></div><div id="exp"></div></div>`;
        let bi = 0;
        let type = 'homo';
        const stage = body.querySelector('#stage'), exp = body.querySelector('#exp');
        const draw = (phase) => { const bd = BONDS[bi]; stage.innerHTML = ruptureSVG(bd, type, phase); if (phase) exp.innerHTML = `<div class="alert info">${I('info')}<div>` + (type === 'homo' ? 'Cada átomo se queda con UN electrón del par: se forman dos <b>radicales libres</b> (neutros, muy reactivos). Requiere mucha energía (luz UV o calor) y ocurre en moléculas poco polares.' : `El átomo más electronegativo (${bd.enb >= bd.ena ? bd.b : bd.a}) se queda con el PAR de electrones y queda con carga negativa; el otro queda positivo. Se forman <b>iones</b>. Ocurre en moléculas polares y en disolventes polares.`) + '</div></div>'; else exp.innerHTML = ''; };
        body.querySelector('#t').onclick = e => { const b = e.target.closest('button'); if (!b) return; type = b.dataset.t; body.querySelectorAll('#t button').forEach(x => x.classList.toggle('active', x === b)); draw(0); };
        body.querySelector('#b').onclick = e => { const b = e.target.closest('button'); if (!b) return; bi = +b.dataset.i; body.querySelectorAll('#b button').forEach(x => x.classList.toggle('active', x === b)); draw(0); };
        body.querySelector('#go').onclick = () => { draw(0); stage.classList.remove('anim'); void stage.offsetWidth; stage.classList.add('anim'); setTimeout(() => draw(1), 450); };
        draw(0);
      } },
      { id: 'ind', label: 'Efecto inductivo', icon: 'magnet', render: body => {
        body.innerHTML = `<div class="card"><div class="row wrap"><div class="field"><label>Grupo electronegativo</label><select class="select" id="x"><option value="Cl">–Cl</option><option value="F">–F</option><option value="Br">–Br</option><option value="O">–OH</option><option value="[N+](=O)[O-]">–NO₂</option></select></div><div class="field" style="flex:1"><label>Carbonos en la cadena: <b id="nv">4</b></label><input type="range" id="n" min="2" max="6" value="4" style="width:100%"></div></div><div id="ind"></div><p class="tip">El átomo electronegativo atrae los electrones de los enlaces σ: el carbono unido a él adquiere δ+ y el efecto se debilita rápidamente con la distancia (prácticamente desaparece después de 3-4 enlaces).</p></div>`;
        const draw = () => {
          const n = +body.querySelector('#n').value; body.querySelector('#nv').textContent = n;
          const X = body.querySelector('#x').value;
          const m = SQ.Smiles.parse(X + 'C'.repeat(n));
          const first = m.atoms[0];
          const chain = SQ.Namer.longestPath(m).filter(id => m.atom(id).el === 'C');
          if (m.atom(chain[0]).el === 'C' && m.neighbors(chain[0]).every(nb => nb.atom.el === 'C')) chain.reverse();
          const annot = new Map(); const hl = new Map();
          chain.forEach((id, i) => { annot.set(id, i < 4 ? ['δ+', 'δδ+', 'δδδ+', '≈0'][i] : ''); hl.set(id, 'ind' + Math.min(i + 1, 4)); });
          annot.set(first.id, 'δ−');
          body.querySelector('#ind').innerHTML = `<div class="mol-card big">${SQ.Render.svg(m, { maxW: 620, maxH: 240, annot, highlight: hl })}</div><div class="bars">${chain.map((id, i) => `<div class="bar-row"><span>C${i + 1}</span><div class="bar"><i style="width:${Math.max(2, 100 / Math.pow(3, i))}%"></i></div></div>`).join('')}</div>`;
        };
        body.querySelector('#x').onchange = draw; body.querySelector('#n').oninput = draw; draw();
      } },
      { id: 'reac', label: 'Reactivos', icon: 'atom', render: body => {
        body.innerHTML = `<div class="grid3"><div class="card" style="--tc:#2563eb"><div class="card-head"><span class="ch-ic">${I('plus', 18)}</span><h3>Nucleófilos</h3></div><p class="muted">Ricos en electrones: aniones o moléculas con pares libres. Atacan átomos deficientes en electrones.</p><div class="chips">${['OH⁻', 'CN⁻', 'Cl⁻', 'Br⁻', 'I⁻', 'CH₃O⁻', 'HS⁻', 'NH₃', 'H₂O', 'R–NH₂'].map(x => `<span class="chip">${x}</span>`).join('')}</div></div>
          <div class="card" style="--tc:#dc2626"><div class="card-head"><span class="ch-ic">${I('target', 18)}</span><h3>Electrófilos</h3></div><p class="muted">Pobres en electrones: cationes, ácidos de Lewis (octeto incompleto) o enlaces muy polarizados.</p><div class="chips">${['H⁺', 'NO₂⁺', 'Br⁺', 'Cl⁺', 'CH₃⁺', 'AlCl₃', 'BF₃', 'FeBr₃', 'SO₃'].map(x => `<span class="chip">${x}</span>`).join('')}</div></div>
          <div class="card" style="--tc:#d97706"><div class="card-head"><span class="ch-ic">${I('sparkles', 18)}</span><h3>Radicales libres</h3></div><p class="muted">Neutros con un electrón desapareado; se forman por ruptura homolítica.</p><div class="chips">${['Cl•', 'Br•', 'CH₃•', 'HO•', 'H•'].map(x => `<span class="chip">${x}</span>`).join('')}</div></div></div>`;
      } },
      { id: 'teo', label: 'Teoría', icon: 'book', render: b => { b.innerHTML = SQ.Views.notesHTML('mecanismos', 'first'); } },
      { id: 'pr', label: 'Práctica', icon: 'target', render: b => A.Runner(b, 'mecanismos') }
    ]);
  });

  // ------------------------------------------------------------------ BENCENO
  const BSUBS = [['', '— (H)'], ['C', '–CH₃'], ['CC', '–C₂H₅'], ['C(C)C', 'isopropilo'], ['C=C', 'vinilo'], ['F', '–F'], ['Cl', '–Cl'], ['Br', '–Br'], ['I', '–I'], ['[N+](=O)[O-]', '–NO₂'], ['O', '–OH'], ['N', '–NH₂'], ['OC', '–OCH₃'], ['C(=O)O', '–COOH'], ['C=O', '–CHO'], ['S(=O)(=O)O', '–SO₃H']];
  function buildRing(state) {
    const m = new SQ.Molecule(); const R = 52; const ring = [];
    for (let i = 0; i < 6; i++) { const ang = (-90 + 60 * i) * Math.PI / 180; ring.push(m.addAtom('C', Math.cos(ang) * R, Math.sin(ang) * R).id); }
    for (let i = 0; i < 6; i++) m.addBond(ring[i], ring[(i + 1) % 6], i % 2 ? 1 : 2);
    state.forEach((smi, i) => {
      if (!smi) return;
      const f = SQ.Smiles.parse(smi, { layout: false });
      SQ.Layout.layout(f, { style: 'zigzag', bond: 50 });
      const ang = (-90 + 60 * i) * Math.PI / 180;
      const first = f.atoms[0];
      let cx = 0, cy = 0; f.atoms.forEach(a => { cx += a.x; cy += a.y; }); cx /= f.atoms.length; cy /= f.atoms.length;
      const cur = f.atoms.length > 1 ? Math.atan2(cy - first.y, cx - first.x) : 0;
      const rot = ang - cur, c = Math.cos(rot), s = Math.sin(rot);
      const ax = Math.cos(ang) * (R + 50), ay = Math.sin(ang) * (R + 50);
      const map = new Map();
      f.atoms.forEach(a => { const dx = a.x - first.x, dy = a.y - first.y; map.set(a.id, m.addAtom(a.el, ax + dx * c - dy * s, ay + dx * s + dy * c, { charge: a.charge }).id); });
      f.bonds.forEach(b => m.addBond(map.get(b.a), map.get(b.b), b.order));
      m.addBond(ring[i], map.get(first.id), 1);
    });
    return { m, ring };
  }
  A.registerView('benceno', el => {
    A.pageHead(el, 'benceno', 'Benceno', 'Arma derivados del benceno, nómbralos, estudia la resonancia y predice los efectos directores.', { unit: 'Unidad 1' });
    const tb = A.tabs(el, [
      { id: 'aprende', label: 'Aprende', icon: 'bulb', render: b => SQ.LessonUI.panel(b, 'benceno', { onPractice: t => tb.select('pr') }) },
      { id: 'arma', label: 'Arma un derivado', icon: 'benzene', render: body => {
        const state = ['', '', '', '', '', ''];
        body.innerHTML = `<div class="grid2"><div class="card"><div class="card-head"><span class="ch-ic">${I('benzene', 18)}</span><h3>Toca una posición numerada</h3></div><div class="benz-stage"></div><div class="row wrap" id="quick"></div></div><div class="card" id="binfo"></div></div><div id="brx"></div>`;
        const stage = body.querySelector('.benz-stage');
        const draw = () => {
          const { m, ring } = buildRing(state);
          const res = SQ.Namer.name(m);
          // directores
          const subs = state.map((s, i) => s ? { i, dir: SQ.Reactions.classifyDirector(m, ring[i], m.neighbors(ring[i]).find(n => !ring.includes(n.atom.id)).atom.id) } : null).filter(Boolean);
          const STR = { op_act: 3, op_deact: 2, meta: 1 };
          let targets = [];
          if (subs.length) {
            const lead = subs.slice().sort((a, b) => STR[b.dir] - STR[a.dir])[0];
            const d = (i, j) => { const k = Math.abs(i - j) % 6; return Math.min(k, 6 - k); };
            const want = lead.dir === 'meta' ? [2] : [1, 3];
            targets = [0, 1, 2, 3, 4, 5].filter(i => !state[i] && want.includes(d(i, lead.i)));
          }
          const hl = new Map(targets.map(i => [ring[i], 'target']));
          const svg = SQ.Render.svg(m, { keepCoords: true, mode: A.settings.mode === 'skeletal' ? 'skeletal' : 'condensed', highlight: hl, pad: 70, natural: false, fontSize: 15 });
          stage.innerHTML = svg;
          // casillas clicables
          const svgEl = stage.querySelector('svg');
          for (let i = 0; i < 6; i++) {
            const ang = (-90 + 60 * i) * Math.PI / 180;
            const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            g.setAttribute('class', 'slot' + (state[i] ? ' filled' : ''));
            g.innerHTML = `<circle cx="${Math.cos(ang) * 30}" cy="${Math.sin(ang) * 30}" r="10"/><text x="${Math.cos(ang) * 30}" y="${Math.sin(ang) * 30 + 4}" text-anchor="middle">${i + 1}</text>`;
            g.onclick = (e) => pickMenu(e, i);
            svgEl.appendChild(g);
          }
          const binfo = body.querySelector('#binfo');
          binfo.innerHTML = `<div class="card-head"><span class="ch-ic">${I('tag', 18)}</span><h3>Nombre</h3></div>${SQ.Views.namePanel(res)}<div class="stats"><div class="stat"><span>Fórmula</span><b>${m.formula({ html: true })}</b></div><div class="stat"><span>Masa molar</span><b>${SQ.Gases.fmt(m.molarMass(), 5)} g/mol</b></div></div>
            ${subs.length ? `<div class="card-head" style="margin-top:6px"><span class="ch-ic">${I('target', 18)}</span><h3>Efecto director</h3></div>${subs.map(s => { const n = SQ.Namer.substituentName(m, m.neighbors(ring[s.i]).find(x => !ring.includes(x.atom.id)).atom.id, ring[s.i], { groups: SQ.Namer.perceive(m) }); return `<div class="kv"><span>${esc(n.name)} (pos. ${s.i + 1})</span><b>${SQ.Reactions.DIRECTOR_INFO[s.dir].label}</b></div>`; }).join('')}<div class="tip" style="margin-top:8px">Las posiciones resaltadas son donde entraría preferentemente un nuevo electrófilo.</div>` : '<p class="muted">Benceno: las 6 posiciones son equivalentes.</p>'}
            <button class="btn soft sm" id="tolab" style="margin-top:10px">${I('lab', 15)} Abrir en el laboratorio</button>`;
          binfo.querySelector('#tolab').onclick = () => A.openInBuilder(m);
          const quick = body.querySelector('#quick');
          quick.innerHTML = [['nitracion', 'Nitrar · HNO₃/H₂SO₄'], ['halogenacion', 'Bromar · Br₂/FeBr₃'], ['sulfonacion', 'Sulfonar · H₂SO₄']].map(([k, t]) => `<button class="btn soft sm" data-k="${k}">${I('flask', 15)} ${t}</button>`).join('') + `<button class="btn sm ghost" id="clr">${I('eraser', 15)} Limpiar</button>`;
          quick.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const r = SQ.Reactions.aromaticSubstitution(m, b.dataset.k, { X: 'Br' }); body.querySelector('#brx').innerHTML = r.ok === false ? `<div class="alert warn">${I('alert')}<div>${esc(r.error)}</div></div>` : `<div class="card">${SQ.Render.reaction(r, { maxW: 220, maxH: 170 })}<ul class="explain">${(r.explanation || []).map(x => `<li><span class="ic">${I('chevRight', 16)}</span><span>${esc(x)}</span></li>`).join('')}</ul></div>`; });
          quick.querySelector('#clr').onclick = () => { state.fill(''); body.querySelector('#brx').innerHTML = ''; draw(); };
        };
        const pickMenu = (e, i) => {
          document.querySelectorAll('.ctx-menu').forEach(x => x.remove());
          const menu = document.createElement('div'); menu.className = 'ctx-menu';
          menu.insertAdjacentHTML('beforeend', `<div class="ctx-title">Posición ${i + 1}</div>`);
          BSUBS.forEach(([s, l]) => { const b = document.createElement('button'); b.innerHTML = (state[i] === s ? I('check', 14) + ' ' : '') + l; b.onclick = () => { state[i] = s; menu.remove(); draw(); }; menu.appendChild(b); });
          document.body.appendChild(menu);
          menu.style.left = Math.min(e.clientX, innerWidth - 180) + 'px'; menu.style.top = Math.min(e.clientY, innerHeight - 420) + 'px';
          setTimeout(() => document.addEventListener('pointerdown', function off(ev) { if (!menu.contains(ev.target)) { menu.remove(); document.removeEventListener('pointerdown', off); } }), 0);
        };
        state[0] = 'C'; draw();
      } },
      { id: 'res', label: 'Resonancia', icon: 'refresh', render: body => {
        const k1 = SQ.Smiles.parse('C1=CC=CC=C1', { layout: false }), k2 = SQ.Smiles.parse('C1C=CC=CC=1', { layout: false });
        [k1, k2].forEach(m => SQ.Layout.layout(m, { style: 'zigzag' }));
        const ring = k1.rings()[0];
        k2.atoms.forEach((a, i) => { const b = k1.atoms[i]; a.x = b.x; a.y = b.y; });
        body.innerHTML = `<div class="grid2"><div class="card center"><div class="reso"><div class="k k1">${SQ.Render.svg(k1, { mode: 'skeletal', keepCoords: true, maxW: 220 })}</div><div class="reso-arrow">⟷</div><div class="k k2">${SQ.Render.svg(k2, { mode: 'skeletal', keepCoords: true, maxW: 220 })}</div><div class="reso-arrow">≡</div><div class="k hybrid"><svg viewBox="-70 -70 140 140" class="mol skeletal" style="max-width:200px"><polygon points="${[0, 1, 2, 3, 4, 5].map(i => `${Math.cos((i * 60 - 90) * Math.PI / 180) * 50},${Math.sin((i * 60 - 90) * Math.PI / 180) * 50}`).join(' ')}" fill="none" class="ring-line"/><circle r="30" fill="none" class="ring-line dashed"/></svg></div></div><p class="tip">Las estructuras de Kekulé no existen por separado: el benceno es un <b>híbrido de resonancia</b> con los 6 electrones π deslocalizados (círculo).</p></div>
          <div class="card"><div class="card-head"><span class="ch-ic">${I('info', 18)}</span><h3>Datos clave</h3></div><div class="kv"><span>Fórmula</span><b>C₆H₆</b></div><div class="kv"><span>C–C sencillo</span><b>1.54 Å</b></div><div class="kv"><span>C=C doble</span><b>1.34 Å</b></div><div class="kv"><span>C–C en el benceno</span><b>1.39 Å (todos iguales)</b></div><div class="kv"><span>Hibridación</span><b>sp² · 120° · plano</b></div><div class="kv"><span>Electrones π</span><b>6, deslocalizados</b></div><div class="kv"><span>Enlaces σ</span><b>6 C–C y 6 C–H</b></div><div class="kv"><span>Descubrimiento</span><b>Faraday, 1825</b></div><div class="kv"><span>Estructura</span><b>Kekulé, 1865</b></div></div></div>`;
      } },
      { id: 'rx', label: 'Reacciones', icon: 'flask', render: b => reactionPanel(b, 'Benceno') },
      { id: 'teo', label: 'Teoría', icon: 'book', render: b => { b.innerHTML = SQ.Views.notesHTML('benceno', 'first'); } },
      { id: 'pr', label: 'Práctica', icon: 'target', render: b => A.Runner(b, 'benceno') }
    ]);
  });
})(typeof window !== 'undefined' ? window : globalThis);
