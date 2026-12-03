/* Vistas: estado gaseoso y disoluciones. */
(function (root) {
  const SQ = root.SQ;
  const A = SQ.App, esc = A.esc, G = SQ.Gases;
  const fh = s => SQ.Formula.htmlize(esc(s));
  const f = (x, s) => G.fmt(x, s);
  const I = (n, z, o) => SQ.Icon(n, Object.assign({ size: z || 18 }, o || {}));
  const chev = `<span class="chev">${SQ.Icon('chevDown', { size: 16 })}</span>`;


  // ------------------------------------------------------------------ tabla general de unidades
  const UNIT_ROWS = [
    ['Presión'],
    ['atm', 'atmósfera', 'presión del aire al nivel del mar', '1 atm = 760 mmHg = 101 325 Pa = 1.013 bar = 14.7 psi'],
    ['mmHg', 'milímetro de mercurio', 'presión que sostiene 1 mm de columna de mercurio', '760 mmHg = 1 atm'],
    ['torr', 'torricelli', 'igual que 1 mmHg', '1 torr = 1 mmHg'],
    ['cmHg', 'centímetro de mercurio', 'columna de mercurio de 1 cm', '76 cmHg = 1 atm · 1 cmHg = 10 mmHg'],
    ['inHg', 'pulgada de mercurio (pulg Hg)', 'columna de mercurio de 1 pulgada (2.54 cm)', '29.92 inHg = 1 atm · 1 inHg = 25.4 mmHg'],
    ['kg/cm²', 'kilogramo-fuerza por cm²', 'muy usada en manómetros industriales', '1.033 kg/cm² = 1 atm'],
    ['Pa', 'pascal (SI)', '1 newton aplicado sobre 1 m²', '1 kPa = 1000 Pa · 101.325 kPa = 1 atm'],
    ['bar', 'bar', 'casi una atmósfera', '1 bar = 100 000 Pa = 0.987 atm'],
    ['psi', 'libra por pulgada cuadrada', 'unidad de las llantas y manómetros', '14.7 psi = 1 atm'],
    ['Volumen'],
    ['L', 'litro', 'un cubo de 10 cm por lado', '1 L = 1000 mL = 1 dm³'],
    ['mL', 'mililitro', 'la milésima parte de un litro', '1 mL = 1 cm³'],
    ['cm³', 'centímetro cúbico', 'un cubo de 1 cm por lado', '1 cm³ = 1 mL'],
    ['m³', 'metro cúbico (SI)', 'un cubo de 1 m por lado', '1 m³ = 1000 L'],
    ['Masa'],
    ['g', 'gramo', 'masa de 1 mL de agua', '1 kg = 1000 g · 1 g = 1000 mg'],
    ['kg', 'kilogramo (SI)', 'masa de 1 L de agua', '1 kg = 1000 g = 2.2 lb'],
    ['lb', 'libra', 'unidad inglesa', '1 lb = 453.6 g'],
    ['Temperatura'],
    ['K', 'kelvin (SI)', 'escala absoluta: 0 K es el cero absoluto (no hay temperaturas negativas)', 'K = °C + 273'],
    ['°C', 'grado Celsius', '0 °C funde el hielo y 100 °C hierve el agua (1 atm)', '°C = K − 273 · °C = (°F − 32) / 1.8'],
    ['°F', 'grado Fahrenheit', 'escala usada en EE. UU.; el agua hierve a 212 °F', '°F = 1.8 °C + 32'],
    ['R', 'grado Rankine', 'escala absoluta con grados del tamaño de los °F', 'R = °F + 460'],
    ['Cantidad de sustancia'],
    ['mol', 'mol', 'un "paquete" de 6.022 × 10²³ partículas', '1 mol = masa molar en gramos = 22.4 L de gas en CNPT'],
    ['g/mol', 'masa molar (PM)', 'cuántos gramos pesa 1 mol de la sustancia', 'H₂O = 18 g/mol · CO₂ = 44 g/mol'],
    ['CNPT', 'condiciones normales', 'referencia para comparar gases', '1 atm y 273 K (0 °C)'],
    ['Constantes'],
    ['R', 'constante de los gases', 'relaciona P, V, n y T en PV = nRT', '0.082 L·atm/(mol·K) = 62.4 L·mmHg/(mol·K) = 8.314 J/(mol·K)'],
    ['N<sub>A</sub>', 'número de Avogadro', 'partículas en 1 mol', '6.022 × 10²³ partículas/mol'],
    ['Concentración'],
    ['% m/m', 'porcentaje masa/masa', 'gramos de soluto en 100 g de disolución', '% = (g soluto / g disolución) × 100'],
    ['% m/v', 'porcentaje masa/volumen', 'gramos de soluto en 100 mL de disolución', '% = (g soluto / mL disolución) × 100'],
    ['ppm', 'partes por millón', 'miligramos de soluto en 1 L (o 1 kg) de disolución', '1 ppm = 1 mg/L'],
    ['M', 'molaridad', 'moles de soluto en 1 L de disolución', 'M = n / V(L)'],
    ['m', 'molalidad', 'moles de soluto en 1 kg de disolvente', 'm = n / kg disolvente'],
    ['N', 'normalidad', 'equivalentes de soluto en 1 L de disolución', 'N = eq / V(L) = M × (eq/mol)'],
    ['X', 'fracción molar', 'parte de los moles totales que es de un componente', 'X = n componente / n total (sin unidades)']
  ];
  function unitTable() {
    return `<div style="overflow-x:auto"><table class="tbl units-table"><tr><th>Unidad</th><th>Nombre</th><th>Qué representa</th><th>Equivalencia</th></tr>${UNIT_ROWS.map(r => r.length === 1 ? `<tr class="grp"><td colspan="4">${r[0]}</td></tr>` : `<tr><td>${r[0].includes("<") ? r[0] : SQ.Formula.htmlize(esc(r[0]))}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</table></div>`;
  }
  if (SQ.Notes && SQ.Notes.gases && !SQ.Notes.gases.some(n => /Tabla general/.test(n[0]))) SQ.Notes.gases.push(['Tabla general de unidades', unitTable()]);

  function stepsHTML(steps) { return steps.map((s, i) => `<div class="step"><span class="sn">${i + 1}</span><div><span class="st">${esc(s.title)}</span><div class="mono small">${s.lines.map(l => esc(l)).join('<br>')}</div></div></div>`).join(''); }
  const simpleSteps = lines => `<div class="steps-box">${lines.map((l, i) => `<div class="step"><span class="sn">${i + 1}</span><div class="mono small">${esc(l)}</div></div>`).join('')}</div>`;

  /** Resolutor genérico de fórmulas con unidades. */
  function lawSolver(container, laws, opts = {}) {
    const ids = Object.keys(laws);
    const isGas = laws === G.LAWS;
    container.innerHTML = `<div class="card" style="margin-bottom:14px"><div class="card-head"><span class="ch-ic">${I('sliders', 18)}</span><h3>Elige la ley o fórmula</h3></div><div class="kind-picker" id="law" style="margin:0">${ids.map(id => `<button class="chip-btn" data-id="${id}">${esc(laws[id].name)}</button>`).join('')}</div></div>
      <div class="grid2"><div class="card">
      <div class="eq-big" id="eq"></div><div class="hint" id="idea"></div>
      <div class="field" style="margin:12px 0 6px"><label>¿Qué quieres calcular?</label><div class="seg" id="unk"></div></div>
      <div id="fields" class="fields"></div>
      ${opts.helper ? `<details class="acc"><summary>${I('calc', 16)} Calcular PM o Peq a partir de la fórmula ${chev}</summary><div class="acc-body"><div class="row wrap"><input class="input sm" id="hf" placeholder="ej. H2SO4" style="max-width:140px"><select class="select sm" id="ht"><option value="auto">auto</option><option value="acido">ácido</option><option value="base">base</option><option value="sal">sal</option></select><button class="btn soft sm" id="hpm">→ PM</button><button class="btn soft sm" id="hpeq">→ Peq</button></div><div id="hout" class="hint"></div></div></details>` : ''}
      <div class="row wrap" style="margin-top:12px"><button class="btn primary lg" id="go">${I('calc')} Resolver</button>${opts.presets ? `<select class="select sm" id="pre" style="max-width:260px"><option value="">Problemas de la guía…</option>${opts.presets.map((p, i) => `<option value="${i}">${esc(p.label)}</option>`).join('')}</select>` : ''}</div></div>
      <div class="stack"><div class="card"><div class="card-head"><span class="ch-ic">${I('eye', 18)}</span><h3>Situación</h3><span class="sp"></span><span class="card-sub">se actualiza al escribir</span></div><div class="scene" id="scene"></div></div>
      <div class="card"><div class="card-head"><span class="ch-ic">${I('bulb', 18)}</span><h3>Procedimiento</h3></div><div id="out" class="steps-box"><div class="empty" style="padding:14px">${I('calc', 36, { sw: 1.4 })}<p>Llena los datos y presiona Resolver.</p></div></div><div id="chart"></div></div></div></div>`;
    let lawId = ids[0], unk = null;
    const lawSel = { get value() { return lawId; }, set value(v) { lawId = v; } };
    const unkSel = { get value() { return unk; }, set value(v) { unk = v; paintUnk(); } };
    const paintUnk = () => container.querySelectorAll('#unk button').forEach(b => b.classList.toggle('active', b.dataset.k === unk));
    const readInputs = () => { const inputs = {}; fields.querySelectorAll('[data-v]').forEach(i => { inputs[i.dataset.v] = { value: SQ.Generators.parseNumber(i.value), unit: (fields.querySelector(`[data-u="${i.dataset.v}"]`) || {}).value }; }); return inputs; };
    const drawScene = () => {
      const inputs = readInputs(), clean = {};
      Object.keys(inputs).forEach(k => { if (isFinite(inputs[k].value)) clean[k] = inputs[k]; });
      let sc = ''; try { sc = SQ.Visuals.scene({ type: isGas ? 'gas' : 'solution', lawId, inputs: clean, unknown: unk, unit: (fields.querySelector(`[data-u="${unk}"]`) || {}).value }); } catch (e) { sc = ''; }
      container.querySelector('#scene').innerHTML = sc || `<div class="empty" style="padding:10px">${I(isGas ? 'gauge' : 'droplet', 40, { sw: 1.4 })}</div>`;
    };
    const fields = container.querySelector('#fields');
    const setLaw = (keepUnk) => {
      const law = laws[lawSel.value];
      const vars = Object.keys(law.vars).filter(k => !law.vars[k].constant);
      container.querySelectorAll('#law button').forEach(b => b.classList.toggle('active', b.dataset.id === lawId));
      if (!keepUnk || !vars.includes(unk)) { unk = vars[0]; container.querySelector('#unk').innerHTML = vars.map(k => `<button data-k="${k}">${law.vars[k].sym} <span class="small muted">${esc(law.vars[k].label)}</span></button>`).join(''); paintUnk(); }
      container.querySelector('#eq').textContent = law.eq;
      container.querySelector('#idea').textContent = law.idea || '';
      renderFields();
    };
    const unitOpts = kind => Object.keys(G.UNITS[kind].units);
    const renderFields = () => {
      const law = laws[lawSel.value];
      const unk = unkSel.value;
      const old = {}; fields.querySelectorAll('[data-v]').forEach(i => { old[i.dataset.v] = { value: i.value, unit: (fields.querySelector(`[data-u="${i.dataset.v}"]`) || {}).value }; });
      fields.innerHTML = Object.keys(law.vars).filter(k => !law.vars[k].constant).map(k => {
        const v = law.vars[k]; const units = unitOpts(v.kind);
        const isUnk = k === unk;
        return `<div class="frow ${isUnk ? 'unk' : ''}"><label>${esc(v.label)} <b>${v.sym}</b></label>${isUnk ? `<span class="q">?</span>` : `<input class="input sm" data-v="${k}" inputmode="decimal" placeholder="valor" value="${old[k] ? esc(old[k].value) : ''}">`}${units.length > 1 || units[0] ? `<select class="select sm" data-u="${k}">${units.map(u => `<option ${old[k] && old[k].unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select>` : '<span class="unit-tag">—</span>'}</div>`;
      }).join('');
      if (law.vars.R) fields.insertAdjacentHTML('beforeend', `<div class="hint">${I('info', 14)} R = 0.082 L·atm/(mol·K). Las unidades se convierten solas (P → atm, V → L, T → K).</div>`);
      drawScene();
    };
    fields.addEventListener('input', e => { const i = e.target.closest('[data-v]'); if (i) { const n = SQ.Generators.parseNumber(i.value); i.classList.toggle('invalid', !!i.value.trim() && !isFinite(n)); i.classList.toggle('valid', isFinite(n) && !!i.value.trim()); } drawScene(); });
    fields.addEventListener('change', drawScene);
    const solve = () => {
      const law = laws[lawSel.value];
      drawScene();
      const inputs = readInputs();
      const missing = Object.keys(inputs).filter(k => !isFinite(inputs[k].value));
      if (missing.length) { missing.forEach(k => fields.querySelector(`[data-v="${k}"]`).classList.add('invalid')); container.querySelector('#out').innerHTML = `<div class="alert warn">${I('alert')}<div>Falta un valor numérico para: <b>${missing.map(k => law.vars[k].sym).join(', ')}</b>.</div></div>`; return; }
      const outU = (fields.querySelector(`[data-u="${unk}"]`) || {}).value;
      const out = container.querySelector('#out');
      try {
        const r = G.solveLaw(law, inputs, unk, outU);
        out.innerHTML = SQ.Generators.bookSolution(r.steps) + `<div class="result"><span>${law.vars[unk].sym} =</span><b>${f(r.value)} ${esc(r.unit)}</b></div>`;
        if (opts.chart) container.querySelector('#chart').innerHTML = opts.chart(lawSel.value, inputs, unk, r) || '';
      } catch (e) { out.innerHTML = `<div class="alert error">${I('x')}<div>${esc(e.message)}</div></div>`; }
    };
    container.querySelector('#law').onclick = e => { const b = e.target.closest('button'); if (!b) return; lawId = b.dataset.id; setLaw(false); container.querySelector('#out').innerHTML = ''; container.querySelector('#chart').innerHTML = ''; };
    container.querySelector('#unk').onclick = e => { const b = e.target.closest('button'); if (!b) return; unk = b.dataset.k; paintUnk(); renderFields(); };
    container.querySelector('#go').onclick = solve;
    fields.addEventListener('keydown', e => { if (e.key === 'Enter') solve(); });
    if (opts.presets) container.querySelector('#pre').onchange = e => {
      const p = opts.presets[e.target.value]; if (!p) return;
      lawSel.value = p.law; setLaw(false); unkSel.value = p.unk; renderFields();
      Object.entries(p.data).forEach(([k, [v, u]]) => { const i = fields.querySelector(`[data-v="${k}"]`); if (i) i.value = v; const s = fields.querySelector(`[data-u="${k}"]`); if (s && u) s.value = u; });
      const s = fields.querySelector(`[data-u="${p.unk}"]`); if (s && p.outU) s.value = p.outU;
      solve(); e.target.value = '';
    };
    if (opts.helper) {
      const hf = container.querySelector('#hf'), hout = container.querySelector('#hout');
      container.querySelector('#hpm').onclick = () => { try { const r = SQ.Formula.molarMass(hf.value); const i = fields.querySelector('[data-v="PM"]'); if (i) i.value = r.value.toFixed(3); hout.innerHTML = `PM = ${f(r.value, 5)} g/mol`; } catch (e) { hout.textContent = e.message; } };
      container.querySelector('#hpeq').onclick = () => { try { const r = SQ.Solutions.pesoEquivalente(hf.value, container.querySelector('#ht').value); const i = fields.querySelector('[data-v="Peq"]'); if (i) i.value = r.Peq.toFixed(3); hout.innerHTML = r.steps.map(esc).join('<br>'); } catch (e) { hout.textContent = e.message; } };
    }
    if (opts.initial) lawSel.value = opts.initial;
    setLaw(false);
  }

  /** Gráfica sencilla de la ley (P–V, V–T, P–T). */
  function lawChart(lawId, inputs, unk, r) {
    const map = { boyle: ['V', 'P', 'V (L)', 'P (atm)'], charles: ['T', 'V', 'T (K)', 'V (L)'], gaylussac: ['T', 'P', 'T (K)', 'P (atm)'] };
    if (!map[lawId]) return '';
    try {
      const law = G.LAWS[lawId];
      const base = {}; Object.keys(inputs).forEach(k => { base[k] = G.toBase(law.vars[k].kind, inputs[k].value, inputs[k].unit).value; });
      base[unk] = r.base;
      const [xk, yk, xl, yl] = map[lawId];
      const p1 = { x: base[xk + '1'], y: base[yk + '1'] }, p2 = { x: base[xk + '2'], y: base[yk + '2'] };
      const k = lawId === 'boyle' ? p1.x * p1.y : p1.y / p1.x;
      const xmax = Math.max(p1.x, p2.x) * 1.3, ymax = Math.max(p1.y, p2.y) * 1.3;
      const W = 360, H = 220, px = x => 40 + x / xmax * (W - 60), py = y => H - 30 - y / ymax * (H - 50);
      let d = '';
      for (let i = 1; i <= 60; i++) { const x = (lawId === 'boyle' ? 0.05 : 0) * xmax + i / 60 * xmax * (lawId === 'boyle' ? 0.95 : 1); const y = lawId === 'boyle' ? k / x : k * x; if (y > ymax * 1.2) continue; d += (d ? ' L' : 'M') + px(x).toFixed(1) + ',' + py(Math.min(y, ymax)).toFixed(1); }
      return `<svg viewBox="0 0 ${W} ${H}" class="chart"><line x1="40" y1="${H - 30}" x2="${W - 10}" y2="${H - 30}" class="ax"/><line x1="40" y1="10" x2="40" y2="${H - 30}" class="ax"/><path d="${d}" class="curve"/><circle cx="${px(p1.x)}" cy="${py(p1.y)}" r="5" class="pt1"/><circle cx="${px(p2.x)}" cy="${py(p2.y)}" r="5" class="pt2"/><text x="${W - 12}" y="${H - 12}" text-anchor="end" class="axl">${xl}</text><text x="46" y="20" class="axl">${yl}</text><text x="${px(p1.x) + 8}" y="${py(p1.y) - 6}" class="axl">1</text><text x="${px(p2.x) + 8}" y="${py(p2.y) - 6}" class="axl">2</text></svg><div class="muted">${lawId === 'boyle' ? 'Hipérbola: P·V = constante.' : 'Recta que pasa por el origen (en escala absoluta).'}</div>`;
    } catch (e) { return ''; }
  }

  // ------------------------------------------------------------------ simulador de partículas
  function simulator(container) {
    container.innerHTML = `<div class="grid2"><div class="card"><canvas class="sim" width="560" height="360"></canvas><div class="sim-read"><div><span>P</span><b id="sP"></b></div><div><span>V</span><b id="sV"></b></div><div><span>T</span><b id="sT"></b></div><div><span>n</span><b id="sN"></b></div></div></div>
      <div class="card"><div class="card-head"><span class="ch-ic">${I('sliders', 18)}</span><h3>Controles</h3></div><div class="slider-row"><label>${I('thermo', 16)} Temperatura</label><input type="range" id="T" min="100" max="900" value="300"><b id="Tv"></b></div><div class="slider-row"><label>${I('box', 16)} Volumen</label><input type="range" id="V" min="20" max="100" value="70"><b id="Vv"></b></div><div class="slider-row"><label>${I('atom', 16)} Partículas</label><input type="range" id="N" min="10" max="160" value="60"><b id="Nv"></b></div>
      <div class="field" style="margin-top:12px"><label>Demostraciones animadas</label><div class="row wrap" style="margin:0"><button class="btn soft sm" data-l="boyle">${I('play', 15)} Boyle</button><button class="btn soft sm" data-l="charles">${I('play', 15)} Charles</button><button class="btn soft sm" data-l="gay">${I('play', 15)} Gay-Lussac</button></div></div><p class="tip" style="margin-top:12px" id="sim-exp">Cada partícula representa moléculas en movimiento rectilíneo y aleatorio; los choques con las paredes producen la presión. Al subir la temperatura aumenta la velocidad media (energía cinética).</p></div></div>`;
    const cv = container.querySelector('canvas'), ctx = cv.getContext('2d');
    const T = container.querySelector('#T'), V = container.querySelector('#V'), N = container.querySelector('#N');
    let parts = [];
    const H = cv.height, Wmax = cv.width - 20;
    const boxW = () => 60 + (Wmax - 60) * (+V.value / 100);
    const resize = () => { const n = +N.value; while (parts.length < n) { const a = Math.random() * Math.PI * 2; parts.push({ x: 20 + Math.random() * (boxW() - 30), y: 20 + Math.random() * (H - 40), a }); } parts.length = n; };
    let hits = 0, hitHist = [];
    const step = () => {
      if (!cv.isConnected) return;
      if (!container.isConnected) return;
      const w = boxW(); const sp = Math.sqrt(+T.value / 300) * 2.6;
      ctx.clearRect(0, 0, cv.width, H);
      ctx.fillStyle = (getComputedStyle(document.documentElement).getPropertyValue('--panel-2') || '#eef').trim() || '#eef'; ctx.fillRect(10, 10, w, H - 20);
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3; ctx.strokeRect(10, 10, w, H - 20);
      ctx.fillStyle = '#475569'; ctx.fillRect(10 + w, 10, 12, H - 20);
      const hue = 220 - (+T.value - 100) / 800 * 220;
      ctx.fillStyle = `hsl(${hue},80%,50%)`;
      for (const p of parts) {
        p.x += Math.cos(p.a) * sp; p.y += Math.sin(p.a) * sp;
        if (p.x < 14) { p.x = 14; p.a = Math.PI - p.a; hits++; }
        if (p.x > 6 + w) { p.x = 6 + w; p.a = Math.PI - p.a; hits++; }
        if (p.y < 14) { p.y = 14; p.a = -p.a; hits++; }
        if (p.y > H - 14) { p.y = H - 14; p.a = -p.a; hits++; }
        ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 7); ctx.fill();
      }
      // lecturas (gas ideal escalado: n partículas ↔ mol/20, V en L)
      const n = +N.value / 20, Vl = w / 20, Tk = +T.value;
      const P = n * 0.082 * Tk / Vl;
      container.querySelector('#sP').textContent = f(P, 3) + ' atm';
      container.querySelector('#sV').textContent = f(Vl, 3) + ' L';
      container.querySelector('#sT').textContent = Tk + ' K (' + (Tk - 273) + ' °C)';
      container.querySelector('#sN').textContent = f(n, 3) + ' mol';
      container.querySelector('#Tv').textContent = Tk + ' K'; container.querySelector('#Vv').textContent = f(Vl, 3) + ' L'; container.querySelector('#Nv').textContent = N.value;
      requestAnimationFrame(step);
    };
    N.oninput = resize; resize(); step();
    const anim = (el, from, to, ms = 2500) => { const t0 = performance.now(); const tick = t => { const k = Math.min(1, (t - t0) / ms); el.value = from + (to - from) * k; el.dispatchEvent(new Event('input')); if (k < 1 && container.isConnected) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
    container.querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
      const l = b.dataset.l, exp = container.querySelector('#sim-exp');
      if (l === 'boyle') { exp.innerHTML = '<b>Boyle (T constante):</b> al reducir el volumen, las partículas chocan más seguido con las paredes y la presión aumenta: P·V = constante.'; anim(V, 100, 30); }
      if (l === 'charles') { exp.innerHTML = '<b>Charles (P constante):</b> al calentar, las partículas se mueven más rápido; para mantener la presión el émbolo se desplaza y el volumen aumenta: V/T = constante.'; anim(T, 200, 800); anim(V, 25, 100); }
      if (l === 'gay') { exp.innerHTML = '<b>Gay-Lussac (V constante):</b> al calentar en un recipiente rígido, los choques son más rápidos y frecuentes: la presión aumenta proporcionalmente a T (absoluta).'; anim(T, 150, 900); }
    });
  }

  // ------------------------------------------------------------------ ESTADO GASEOSO
  const GAS_PRESETS = [
    { label: 'PG 2.4 · Volumen de 22.5 g de CH₄ a 27 °C y 800 mmHg', law: 'idealMasa', unk: 'V', data: { P: [800, 'mmHg'], m: [22.5, 'g'], PM: [16.04], T: [27, '°C'] }, outU: 'L' },
    { label: 'PG 2.4 · Densidad del CO₂ a 40 °C y 750 mmHg', law: 'densidad', unk: 'd', data: { P: [750, 'mmHg'], PM: [44.01], T: [40, '°C'] } },
    { label: 'PG 2.4 · Gramos de H₂S en 30 L a 20 °C y 1.5 atm', law: 'idealMasa', unk: 'm', data: { P: [1.5, 'atm'], V: [30, 'L'], PM: [34.08], T: [20, '°C'] } },
    { label: 'Boyle · 4 000 cm³ a 760 mmHg → 1 520 mmHg', law: 'boyle', unk: 'V2', data: { P1: [760, 'mmHg'], V1: [4000, 'cm³'], P2: [1520, 'mmHg'] }, outU: 'cm³' },
    { label: 'Combinada · 10 L a 586 mmHg y 20 °C → CNPT', law: 'combinada', unk: 'V2', data: { V1: [10, 'L'], P1: [586, 'mmHg'], T1: [20, '°C'], P2: [760, 'mmHg'], T2: [0, '°C'] } },
    { label: 'R a CNPT (1 mol, 22.4 L, 273 K, 1 atm)', law: 'ideal', unk: 'T', data: { P: [1, 'atm'], V: [22.4, 'L'], n: [1] } }
  ];
  A.registerView('gases', (el, params) => {
    const initial = params[0] === 'mol' ? 'mol' : 'aprende';
    A.pageHead(el, 'gases', 'Estado gaseoso', 'Conversiones, mol, leyes de los gases con procedimiento completo y un simulador de partículas.', { unit: 'Unidad 2' });
    const tb = A.tabs(el, [
      { id: 'aprende', label: 'Aprende', icon: 'bulb', render: b => SQ.LessonUI.panel(b, 'gases', { onPractice: t => tb.select('pr') }) },
      { id: 'conv', label: 'Conversiones', icon: 'thermo', render: body => {
        body.innerHTML = `<div class="grid2"><div class="card"><div class="card-head"><span class="ch-ic">${I('thermo', 18)}</span><h3>Temperatura</h3></div><div class="row wrap"><input class="input lg" id="tv" value="-130" inputmode="decimal" style="max-width:160px"><div class="seg" id="tu">${['°C', 'K', '°F', 'R'].map((u, i) => `<button data-u="${u}" class="${i ? '' : 'active'}">${u}</button>`).join('')}</div></div><label class="check-row"><input type="checkbox" id="ex" ${A.settings.exactTemp ? 'checked' : ''}> Usar 273.15 y 459.67 (exacto)</label><div id="tout"></div></div>
          <div class="card"><div class="card-head"><span class="ch-ic">${I('scale', 18)}</span><h3>Unidades</h3></div><div class="seg" id="k" style="margin-bottom:10px"><button data-k="P" class="active">${I('gauge', 15)} Presión</button><button data-k="V">${I('box', 15)} Volumen</button><button data-k="m">${I('scale', 15)} Masa</button></div><div class="row wrap"><input class="input" id="uv" value="1" inputmode="decimal" style="max-width:120px"><select class="select" id="uf"></select><span>${I('arrowRight')}</span><select class="select" id="ut"></select></div><div id="uout"></div><div id="utab" style="overflow-x:auto"></div></div></div>` + A.card('Tabla general de unidades', 'grid', unitTable(), 'qué representa cada unidad y su equivalencia');
        let tu = '°C';
        body.querySelector('#tu').onclick = e => { const b = e.target.closest('button'); if (!b) return; tu = b.dataset.u; body.querySelectorAll('#tu button').forEach(x => x.classList.toggle('active', x === b)); tcalc(); };
        const tcalc = () => { const v = SQ.Generators.parseNumber(body.querySelector('#tv').value); if (!isFinite(v)) { body.querySelector('#tout').innerHTML = `<div class="alert warn sm">${I('alert')}<div>Escribe un número.</div></div>`; return; } const r = G.temperatureAll(v, tu); body.querySelector('#tout').innerHTML = `<div class="scene" style="margin:10px 0">${SQ.Visuals.scene({ type: 'thermo', value: v, from: tu, to: tu === 'K' ? '°C' : 'K' })}</div><div class="tgrid"><div><b>${f(r.C)}</b>°C</div><div><b>${f(r.K)}</b>K</div><div><b>${f(r.F)}</b>°F</div><div><b>${f(r.R)}</b>R</div></div>${r.warn ? `<div class="alert warn sm">${I('alert')}<div>${r.warn}</div></div>` : ''}${simpleSteps(r.steps)}`; };
        body.querySelector('#tv').oninput = tcalc;
        body.querySelector('#ex').onchange = e => { A.settings.exactTemp = e.target.checked; A.saveSettings(); tcalc(); };
        tcalc();
        const k = { value: 'P' }; body.querySelector('#k').onclick = e => { const b = e.target.closest('button'); if (!b) return; k.value = b.dataset.k; body.querySelectorAll('#k button').forEach(x => x.classList.toggle('active', x === b)); fillU(); };
        const uf = body.querySelector('#uf'), ut = body.querySelector('#ut');
        const fillU = () => { const u = Object.keys(G.UNITS[k.value].units); uf.innerHTML = u.map(x => `<option>${x}</option>`).join(''); ut.innerHTML = u.map(x => `<option>${x}</option>`).join(''); ut.selectedIndex = 1; body.querySelector('#utab').innerHTML = `<table class="tbl compact"><tr><th>1 ${G.UNITS[k.value].base} =</th>${u.map(x => `<td>${f(G.fromBase(k.value, 1, x))} ${x}</td>`).join('')}</tr></table>`; ucalc(); };
        const ucalc = () => { const v = SQ.Generators.parseNumber(body.querySelector('#uv').value); if (!isFinite(v)) return; const r = G.convert(k.value, v, uf.value, ut.value); body.querySelector('#uout').innerHTML = `<div class="result" style="margin:12px 0"><span>${f(v)} ${uf.value} =</span><b>${f(r.value)} ${ut.value}</b></div>${simpleSteps(r.steps)}`; };
        uf.onchange = ucalc; ut.onchange = ucalc; body.querySelector('#uv').oninput = ucalc; fillU();
      } },
      { id: 'mol', label: 'Mol y masa molar', icon: 'scale', render: body => {
        body.innerHTML = `<div class="card"><div class="card-head"><span class="ch-ic">${I('scale', 18)}</span><h3>Conversiones con el mol</h3></div><div class="row wrap"><div class="field"><label>Sustancia</label><input class="input" id="mf" value="${esc(params[1] || 'NaCl')}" placeholder="Fórmula" style="max-width:160px"></div><div class="field"><label>Dato conocido</label><select class="select" id="mg"><option value="masa">masa</option><option value="moles">moles</option><option value="particulas">partículas</option><option value="volumen">volumen en CNPT</option></select></div><div class="field"><label>Valor</label><div class="row" style="margin:0;gap:6px"><input class="input" id="mv" value="585" inputmode="decimal" style="max-width:120px"><select class="select" id="mu"></select></div></div><button class="btn primary" id="go" style="align-self:flex-end">${I('calc')} Calcular</button></div><div id="mout"></div></div>`;
        const mg = body.querySelector('#mg'), mu = body.querySelector('#mu');
        const fill = () => { mu.innerHTML = (mg.value === 'masa' ? ['g', 'kg', 'mg', 'lb'] : mg.value === 'volumen' ? ['L', 'mL', 'm³'] : ['']).map(x => `<option>${x}</option>`).join(''); };
        const calc = () => { try { const r = G.molCalc(body.querySelector('#mf').value, mg.value, SQ.Generators.parseNumber(body.querySelector('#mv').value), mu.value); body.querySelector('#mout').innerHTML = `<div class="scene" style="margin:12px 0">${SQ.Visuals.scene({ type: 'mol', formula: body.querySelector('#mf').value, grams: r.m, ask: 'moles' })}</div><div class="tgrid"><div><b>${f(r.PM, 5)}</b>g/mol</div><div><b>${f(r.n)}</b>mol</div><div><b>${f(r.m)}</b>g</div><div><b>${f(r.particles)}</b>partículas</div><div><b>${f(r.V)}</b>L (CNPT)</div></div>${simpleSteps(r.steps)}`; } catch (e) { body.querySelector('#mout').innerHTML = `<div class="alert error" style="margin-top:10px">${I('x')}<div>${esc(e.message)}</div></div>`; } };
        mg.onchange = () => { fill(); calc(); }; body.querySelector('#go').onclick = calc; fill(); calc();
      } },
      { id: 'leyes', label: 'Leyes de los gases', icon: 'calc', render: body => lawSolver(body, G.LAWS, { presets: GAS_PRESETS, chart: lawChart }) },
      { id: 'sim', label: 'Simulador', icon: 'play', render: body => simulator(body) },
      { id: 'teo', label: 'Teoría', icon: 'book', render: body => { body.innerHTML = SQ.Views.notesHTML('gases', 'first') + `<div class="card" style="margin-top:12px"><div class="card-head"><span class="ch-ic">${I('gauge', 18)}</span><h3>Presión atmosférica según la altitud</h3></div><table class="tbl">${G.PLACES.map(p => `<tr><td>${p.name}</td><td>${p.mmHg} mmHg</td><td>${f(p.mmHg / 760, 3)} atm</td></tr>`).join('')}</table></div>`; } },
      { id: 'pr', label: 'Práctica', icon: 'target', render: body => A.Runner(body, 'gases') }
    ], null, initial);
  });

  // ------------------------------------------------------------------ DISOLUCIONES
  const SOL_PRESETS = [
    { label: 'PG 98 · 40.5 g NH₄Cl en 75 g de disolución (% m/m)', law: 'pmm', unk: 'pct', data: { ms: [40.5, 'g'], md: [75, 'g'] } },
    { label: 'PG 100 · Molaridad de 40.5 g NH₄Cl en 0.75 L', law: 'molaridad', unk: 'M', data: { m: [40.5, 'g'], PM: [53.49], V: [0.75, 'L'] } },
    { label: 'PG 102 · Normalidad de 40.5 g NH₄Cl en 0.75 L', law: 'normalidad', unk: 'N', data: { m: [40.5, 'g'], Peq: [53.49], V: [0.75, 'L'] } },
    { label: 'PG 104 · 33 mL de Mg(OH)₂ con 18.3 mL de HCl 0.15 N', law: 'equivalencia', unk: 'N1', data: { V1: [33, 'mL'], N2: [0.15], V2: [18.3, 'mL'] } },
    { label: 'PG 105 · Equivalentes en 55 mL de CaCO₃ 0.25 N', law: 'equivalentes', unk: 'eq', data: { N: [0.25], V: [55, 'mL'] } },
    { label: 'PG 106 · 250 mL de 0.2 g/L a partir de 2 g/L', law: 'dilucion', unk: 'V1', data: { C1: [2], C2: [0.2], V2: [250, 'mL'] }, outU: 'mL' }
  ];
  function beaker(container) {
    container.innerHTML = `<div class="grid2"><div class="card center"><svg viewBox="0 0 300 300" class="beaker"><path d="M70 40 L70 260 Q70 280 90 280 L210 280 Q230 280 230 260 L230 40" class="glass"/><rect x="72" y="110" width="156" height="168" class="water" rx="6"/><g id="pts"></g><g id="xtal"></g></svg><div class="big-label" id="lab"></div></div>
      <div class="card"><div class="card-head"><span class="ch-ic">${I('droplet', 18)}</span><h3>Disoluciones empíricas</h3></div><div class="slider-row"><label>Solubilidad (g/100 g agua)</label><input type="range" id="sol" min="10" max="100" value="36"><b id="solv"></b></div><div class="slider-row"><label>Soluto agregado (g)</label><input type="range" id="g" min="0" max="160" value="10"><b id="gv"></b></div><label class="check-row"><input type="checkbox" id="sobre"> ${I('flame', 15)} Calentar y enfriar lentamente</label><div id="desc" class="alert info" style="margin-top:10px"></div><p class="hint">${I('info', 14)} Ejemplo: la solubilidad del NaCl es ≈36 g/100 g de agua a 25 °C.</p></div></div>`;
    const draw = () => {
      const sol = +container.querySelector('#sol').value, g = +container.querySelector('#g').value, sobre = container.querySelector('#sobre').checked;
      container.querySelector('#solv').textContent = sol; container.querySelector('#gv').textContent = g;
      let e = SQ.Solutions.empirica(g, sol);
      let dissolved = g, excess = 0;
      if (g > sol * 1.02 && !sobre) { e = { tipo: 'saturada (con exceso sin disolver)', desc: `Solo se disuelven ${sol} g; los otros ${g - sol} g quedan como precipitado en el fondo.` }; dissolved = sol; excess = g - sol; }
      const pts = Math.round(dissolved * 1.2);
      let s = '';
      for (let i = 0; i < pts; i++) { const x = 80 + ((i * 53) % 140), y = 120 + ((i * 97) % 150); s += `<circle cx="${x}" cy="${y}" r="3" class="solute"/>`; }
      container.querySelector('#pts').innerHTML = s;
      let x = ''; for (let i = 0; i < Math.min(80, excess * 1.2); i++) x += `<rect x="${78 + (i * 17) % 144}" y="${268 - Math.floor(i / 9) * 6}" width="6" height="5" class="crystal"/>`;
      container.querySelector('#xtal').innerHTML = x;
      container.querySelector('#lab').textContent = e.tipo.toUpperCase();
      container.querySelector('#desc').innerHTML = `${I('info')}<div>${esc(e.desc)}</div>`;
      const pct = g / sol; container.querySelector('#lab').style.color = pct < 0.98 ? 'var(--info)' : pct <= 1.02 ? 'var(--ok)' : sobre ? 'var(--warn)' : 'var(--bad)';
    };
    container.querySelectorAll('input').forEach(i => i.oninput = draw); draw();
  }
  A.registerView('disoluciones', el => {
    A.pageHead(el, 'disoluciones', 'Disoluciones', 'Concentraciones físicas y químicas, dilución y titulación con procedimiento paso a paso y vaso ilustrado.', { unit: 'Unidad 3' });
    const tb = A.tabs(el, [
      { id: 'aprende', label: 'Aprende', icon: 'bulb', render: b => SQ.LessonUI.panel(b, 'disoluciones', { onPractice: t => tb.select('pr') }) },
      { id: 'calc', label: 'Calculadoras', icon: 'calc', render: body => lawSolver(body, SQ.Solutions.LAWS, { presets: SOL_PRESETS, helper: true }) },
      { id: 'peq', label: 'Peso equivalente', icon: 'scale', render: body => {
        body.innerHTML = `<div class="card"><div class="card-head"><span class="ch-ic">${I('scale', 18)}</span><h3>Peso equivalente (Peq)</h3></div><div class="row wrap"><input class="input lg" id="pf" value="H2SO4" style="max-width:180px"><div class="seg" id="pt"><button data-t="auto" class="active">Detectar</button><button data-t="acido">Ácido</button><button data-t="base">Base</button><button data-t="sal">Sal</button></div><input class="input sm" id="pe" placeholder="eq/mol manual" style="max-width:140px"><button class="btn primary" id="go">${I('calc')} Calcular</button></div><div class="quick">${['HCl', 'H2SO4', 'H3PO4', 'NaOH', 'Mg(OH)2', 'Al(OH)3', 'NaCl', 'CaCO3', 'Al2(SO4)3', 'NH4Cl'].map(x => `<button class="chip-btn" data-f="${x}">${fh(x)}</button>`).join('')}</div><div id="out"></div></div>`;
        const calc = () => { try { const man = SQ.Generators.parseNumber(body.querySelector('#pe').value); const r = SQ.Solutions.pesoEquivalente(body.querySelector('#pf').value, body.querySelector('#pt .active').dataset.t, isNaN(man) ? null : man); body.querySelector('#out').innerHTML = `<div class="scene" style="margin:12px 0">${SQ.Visuals.scene({ type: 'formula', formula: body.querySelector('#pf').value })}</div><div class="tgrid"><div><b>${f(r.PM, 5)}</b>g/mol</div><div><b>${r.eqPorMol}</b>eq/mol</div><div><b>${f(r.Peq, 5)}</b>g/eq</div></div>${simpleSteps(r.steps)}<p class="tip">N = M × ${r.eqPorMol}</p>`; } catch (e) { body.querySelector('#out').innerHTML = `<div class="alert error" style="margin-top:10px">${I('x')}<div>${esc(e.message)}</div></div>`; } };
        body.querySelector('#pt').onclick = e => { const b = e.target.closest('button'); if (!b) return; body.querySelectorAll('#pt button').forEach(x => x.classList.toggle('active', x === b)); calc(); };
        body.querySelector('#go').onclick = calc; body.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { body.querySelector('#pf').value = b.dataset.f; calc(); }); calc();
      } },
      { id: 'emp', label: 'Empíricas', icon: 'droplet', render: body => beaker(body) },
      { id: 'teo', label: 'Teoría', icon: 'book', render: body => { body.innerHTML = SQ.Views.notesHTML('disoluciones', 'first'); } },
      { id: 'pr', label: 'Práctica', icon: 'target', render: body => A.Runner(body, 'disoluciones') }
    ]);
  });
})(typeof window !== 'undefined' ? window : globalThis);
