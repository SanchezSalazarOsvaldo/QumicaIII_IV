/* Vistas: inicio, laboratorio molecular, nomenclatura, isomería, guía, tabla periódica y progreso. */
(function (root) {
  const SQ = root.SQ;
  const A = SQ.App, esc = A.esc;
  const fh = s => SQ.Formula.htmlize(esc(s));
  const I = (n, s, o) => SQ.Icon(n, Object.assign({ size: s || 18 }, o || {}));
  const chev = `<span class="chev">${SQ.Icon('chevDown', { size: 18 })}</span>`;

  // ------------------------------------------------------------------ utilidades compartidas
  function notesHTML(topic, open = false) {
    return (SQ.Notes[topic] || []).map(([t, h], i) => `<details class="note-card" ${open === true || (open === 'first' && i === 0) ? 'open' : ''}><summary>${t}${chev}</summary><div class="note-body">${h}</div></details>`).join('');
  }
  SQ.Views = { notesHTML };

  function namePanel(res) {
    if (!res.ok) return `<div class="alert warn">${I('alert')}<div>${esc(res.error)}</div></div>`;
    const fam = (res.families || []).map(f => `<span class="chip">${esc(f.label)}</span>`).join('');
    const alts = (res.alternatives || []).filter(x => x !== res.iupac);
    return `<div class="analysis"><div class="an-name">${esc(res.name)}</div>
      ${res.iupac && res.iupac !== res.name ? `<div class="an-alt"><span>IUPAC actual</span>${esc(res.iupac)}</div>` : ''}
      ${alts.length ? `<div class="an-alt"><span>También válido</span>${alts.map(esc).join(' · ')}</div>` : ''}
      ${res.common && res.common.length ? `<div class="an-alt"><span>Común</span>${res.common.map(esc).join(' · ')}</div>` : ''}
      <div class="chips" style="margin-top:8px">${fam}</div></div>`;
  }

  /** Explicación del nombre paso a paso. */
  function explainName(mol, res) {
    if (!res.ok || !res.parent) return '';
    const steps = [];
    const P = res.P;
    const FL = { acid: 'ácido carboxílico (ácido …-oico)', salt: 'sal orgánica (…-oato de metal)', ester: 'éster (…-oato de …-ilo)', amide: 'amida (…-amida)', nitrile: 'nitrilo (…-nitrilo)', aldehyde: 'aldehído (-al)', ketone: 'cetona (-ona)', alcohol: 'alcohol (-ol)', amine: 'amina (prefijo amino)', sulfonic: 'ácido sulfónico' };
    steps.push(['target', 'Función principal', P ? `<b>${FL[P] || P}</b>` : `sin grupo con sufijo: se nombra como ${res.parent.type === 'benceno' ? 'derivado del benceno' : 'hidrocarburo'} (halógenos, nitro y alcoxi van como prefijos).`]);
    if (res.parent.type === 'cadena') {
      steps.push(['chain', 'Cadena principal', `<b>${res.parent.length} carbonos</b> → raíz <i>${SQ.Namer.stem(res.parent.length)}-</i>; la más larga que contiene ${P ? 'al carbono funcional' : 'más enlaces múltiples y ramificaciones'}.`]);
      if (res.unsat && (res.unsat.dbl.length || res.unsat.tri.length)) steps.push(['bond2', 'Enlaces múltiples', `${res.unsat.dbl.length ? 'doble(s) en ' + res.unsat.dbl.join(', ') : ''} ${res.unsat.tri.length ? 'triple(s) en ' + res.unsat.tri.join(', ') : ''}`]);
      steps.push(['sliders', 'Numeración', `desde el extremo que da ${P ? 'al carbono funcional' : 'a los radicales'} el localizador más bajo${res.pLocs && res.pLocs.length ? ` (función en ${res.pLocs.join(', ')})` : ''}.`]);
      if (res.subs && res.subs.length) steps.push(['layers', 'Radicales', `${res.subs.map(s => `<b>${s.pos}-${esc(s.name)}</b>`).join(', ')} · en orden alfabético sin contar di-, tri-, iso-, sec-, ter-, neo-.`]);
    } else if (res.parent.type === 'benceno') steps.push(['benzene', 'Anillo bencénico', 'localizadores más bajos; si empatan, decide el orden alfabético. Si un grupo da nombre común (tolueno, fenol, anilina…), su carbono es el 1.']);
    else steps.push(['ring6', 'Cadena cerrada', `${res.parent.length} carbonos: prefijo <i>ciclo-</i>.`]);
    steps.push(['check', 'Nombre', `<b>${esc(res.name)}</b>`]);
    return `<div class="steps-box">${steps.map(([ic, t, s], i) => `<div class="step"><span class="sn">${i + 1}</span><div><span class="st">${I(ic, 15)} ${t}</span> ${s}</div></div>`).join('')}</div>`;
  }
  SQ.Views.namePanel = namePanel; SQ.Views.explainName = explainName;

  /** Tarjetas de molécula clicables que abren el laboratorio. */
  const pct = id => { const t = A.progress.topics[id]; return t && t.attempts ? t.points / t.attempts : 0; };

  // ------------------------------------------------------------------ INICIO
  const HERO_ART = `<svg class="hero-art" viewBox="0 0 320 240" aria-hidden="true"><g class="float">
    <polygon class="b" points="160,40 212,70 212,130 160,160 108,130 108,70"/><circle class="b" cx="160" cy="100" r="30" stroke-dasharray="6 6"/>
    <line class="b" x1="212" y1="70" x2="262" y2="42"/><line class="b" x1="108" y1="130" x2="58" y2="160"/><line class="b" x1="160" y1="160" x2="160" y2="214"/>
    <circle class="a o" cx="262" cy="42" r="13"/><circle class="a n" cx="58" cy="160" r="13"/><circle class="a" cx="160" cy="214" r="11"/>
    ${[[160, 40], [212, 70], [212, 130], [160, 160], [108, 130], [108, 70]].map(([x, y]) => `<circle class="a" cx="${x}" cy="${y}" r="8"/>`).join('')}
    <text x="262" y="47" text-anchor="middle" font-size="13" font-weight="800" fill="#7f1d1d">O</text><text x="58" y="165" text-anchor="middle" font-size="13" font-weight="800" fill="#1e3a8a">N</text></g></svg>`;
  const TOPIC_CARDS = [
    ['nomenclatura', 'Nomenclatura', 'Nombre ↔ estructura con explicación paso a paso.', 'Repaso'],
    ['isomeria', 'Isomería', 'Genera todos los isómeros de una fórmula y compáralos.', 'Repaso'],
    ['mecanismos', 'Tipos y mecanismos', 'Rupturas, reactivos nucleófilos/electrófilos, efecto inductivo.', 'Unidad 1'],
    ['reacciones', 'Simulador de reacciones', 'Markovnikov, Zaitsev, oxidación, esterificación, polímeros…', 'Unidad 1', 'hidrocarburos'],
    ['benceno', 'Benceno', 'Arma derivados, nómbralos y predice efectos directores.', 'Unidad 1'],
    ['gases', 'Estado gaseoso', 'Leyes de los gases con procedimiento y simulador de partículas.', 'Unidad 2'],
    ['disoluciones', 'Disoluciones', '% m/m, M, m, N, ppm, X, dilución y titulación.', 'Unidad 3']
  ];
  A.registerView('inicio', el => {
    const tot = Object.values(A.progress.topics).reduce((s, t) => s + t.attempts, 0);
    const lastExam = A.progress.exams[A.progress.exams.length - 1];
    const L = A.levelInfo();
    el.innerHTML = `
      <section class="hero">
        <div><h1>Química III</h1>
        <p>Arma moléculas, estudia cada reacción con ejemplos dibujados y practica con ejercicios que nunca se repiten. Programa del NMS del IPN y La Liga Química.</p>
        <div class="row wrap" style="margin-top:18px"><a class="btn lg white" href="#/constructor">${I('lab')} Abrir el laboratorio</a><a class="btn lg glass" href="#/practica">${I('target')} Practicar</a><a class="btn lg glass" href="#/examen">${I('exam')} Simulacro</a></div>
        <div class="hero-stats"><div><b>${tot}</b><span>ejercicios resueltos</span></div><div><b>${A.streak()}</b><span>días seguidos</span></div><div><b>${esc(L.el.symbol)} · Nivel ${L.lvl}</b><span>${esc(L.el.name)} · ${A.progress.xp || 0} XP</span></div><div><b>${lastExam ? lastExam.grade.toFixed(1) : '—'}</b><span>último examen</span></div></div></div>
        ${HERO_ART}
      </section>
      <div class="section-title">${I('sun', 20)}<h2>Hoy</h2></div>${SQ.Views.todayCards ? SQ.Views.todayCards() : ''}
      <div class="section-title">${I('grid', 20)}<h2>Temas del curso</h2></div>
      <div class="topic-grid">${TOPIC_CARDS.map(([id, t, d, u, topic]) => { const p = pct(topic || id); const c = SQ.Themes[id].color; return `<a class="tcard" href="#/${id}" style="--tc:${c}">${SQ.Badge(id, 46)}<div class="tc-body"><span class="tc-unit">${u}</span><b>${t}</b><p>${d}</p></div>${SQ.Visuals.ring(p, 46, Math.round(p * 100) + '%', 'var(--brand)', 5)}</a>`; }).join('')}</div>
      <div class="section-title" style="margin-top:26px">${I('calendar', 20)}<h2>Plan de estudio del semestre</h2><span class="muted small">Marca lo que ya estudiaste</span></div>
      <div class="timeline">${SQ.Plan.map((w, i) => `<div class="tl-item ${A.progress.plan[i] ? 'done' : ''}" data-i="${i}"><button class="tl-check" aria-label="Marcar">${I('check', 16)}</button><div><b>${esc(w.w)}</b><ul>${w.topics.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div><div class="row wrap" style="justify-content:flex-end;margin:0">${w.links.map(l => `<a href="#/${l}" class="chip-btn" style="--tc:${(SQ.Themes[l] || SQ.Themes.inicio).color}">${I((SQ.Themes[l] || SQ.Themes.inicio).icon, 14)} ${esc((SQ.Themes[l] || {}).short || l)}</a>`).join('')}</div></div>`).join('')}</div>`;
    el.querySelectorAll('.tl-check').forEach(b => b.onclick = () => { const it = b.closest('.tl-item'); const i = it.dataset.i; A.progress.plan[i] = !A.progress.plan[i]; A.saveProgress(); if (SQ.Cloud) SQ.Cloud.setPlan(+i, A.progress.plan[i]); it.classList.toggle('done', !!A.progress.plan[i]); });
  });

  // ------------------------------------------------------------------ LABORATORIO MOLECULAR
  const EXAMPLES = [
    ['3-etil-6-metil-5-isopentil-4-bromononano', 'Halogenuro'], ['4-secbutil-3-etil-6-isopropildecanol', 'Alcohol'], ['2,5-dimetil-3-secbutoxihexano', 'Éter'],
    ['2,4-dimetil-3-hexanona', 'Cetona'], ['3-etil-2,4-dimetilpentanal', 'Aldehído'], ['ácido 3-etil-2,5,5-trimetilhexanoico', 'Ácido'], ['4,6-dietil-2,2,6,7-tetrametiloctanoato de isopentilo', 'Éster'],
    ['6-etil-6-metil-4-propil-3-isopropiloctanoato de cobre(II)', 'Sal'], ['5-secbutil-3-etil-2,9,9-trimetilundecanoamida', 'Amida'], ['3-etil-6-metil-5-isopentil-4-(propilamino)nonano', 'Amina'],
    ['4-metil-3-isopropil-2-noneno', 'Alqueno'], ['4,6-dietil-3,7-dimetil-1-nonino', 'Alquino'], ['2-cloro-4-nitrofenol', 'Benceno'], ['2,4,6-trinitrotolueno', 'TNT'], ['tripalmitina', 'Triglicérido'], ['estireno', 'Monómero']
  ];
  A.registerView('constructor', (el) => {
    A.pageHead(el, 'constructor', 'Laboratorio molecular', 'Arrastra átomos, grupos y anillos. Cada átomo solo acepta los enlaces que su valencia permite.');
    const lab = document.createElement('div'); lab.className = 'lab'; el.appendChild(lab);
    lab.innerHTML = `<div class="lab-col lab-pal"></div>
      <div class="lab-center">
        <div class="lab-name"><div class="input-wrap" style="flex:1"><input class="input" id="lab-name" placeholder="Escribe un nombre y presiona Enter: 2-metil-3-hexanol, ácido benzoico, acetato de etilo…"><span class="state" id="lab-st"></span></div><button class="btn primary" id="lab-draw">${I('wand')} Dibujar</button></div>
        <div class="row wrap" style="margin:0">
          <div class="seg" id="lab-ov"><button data-o="">${I('eye', 15)} Normal</button><button data-o="num">${I('sliders', 15)} Numeración</button><button data-o="cls">${I('layers', 15)} Tipo de C</button><button data-o="hyb">${I('atom', 15)} Hibridación</button></div>
          <span class="spacer"></span>
          <select class="select sm" id="lab-ex" style="max-width:220px"><option value="">${'Ejemplos del curso…'}</option>${EXAMPLES.map(([n, t]) => `<option value="${esc(n)}">${esc(t)}: ${esc(n)}</option>`).join('')}</select>
          <button class="btn ghost sm" id="lab-png">${I('download', 15)} PNG</button>${SQ.Cloud && SQ.Cloud.enabled ? `<button class="btn soft sm" id="lab-cloud">${I('save', 15)} Guardar en mi cuenta</button>` : ''}<button class="btn ghost sm" id="lab-save">${I('save', 15)} Archivo</button><label class="btn ghost sm" data-tip="Abrir un archivo .json guardado">${I('folder', 15)} Abrir<input type="file" id="lab-open" accept=".json" hidden></label>
        </div>
        <div class="lab-canvas"></div>
      </div>
      <aside class="lab-col lab-info"></aside>`;
    const info = lab.querySelector('.lab-info');
    let overlay = '';
    const editor = new SQ.Editor(lab.querySelector('.lab-canvas'), { autosaveKey: 'q3lab.builder', onChange: () => update() });
    lab.querySelector('.lab-pal').appendChild(SQ.EditorPalette(editor));
    const ovSeg = lab.querySelector('#lab-ov');
    const paintOv = () => ovSeg.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.o === overlay));
    ovSeg.onclick = e => { const b = e.target.closest('button'); if (!b) return; overlay = b.dataset.o; paintOv(); update(); };
    paintOv();
    if (A.pendingMol) { editor.setMolecule(A.pendingMol); A.pendingMol = null; }
    else { try { const s = localStorage.getItem('q3lab.builder'); if (s) { const m = SQ.Molecule.fromJSON(JSON.parse(s)); if (m.atoms.length) { editor.mol = m; editor.render(); setTimeout(() => editor.fit(), 30); } } } catch (e) { /* nada */ } }
    const nameIn = lab.querySelector('#lab-name'), nameSt = lab.querySelector('#lab-st');
    nameIn.oninput = () => { const v = nameIn.value.trim(); if (!v) { nameSt.innerHTML = ''; nameIn.classList.remove('valid', 'invalid'); return; } const p = SQ.Parser.parse(v); nameIn.classList.toggle('valid', p.ok); nameSt.className = 'state' + (p.ok ? ' ok' : ''); nameSt.innerHTML = p.ok ? `${I('check', 15)} ${p.mol.formula()}` : `${I('pencil', 15)} …`; };
    const drawName = () => { const p = SQ.Parser.parse(nameIn.value); if (!p.ok) { A.toast(`${I('alert')} ${esc(p.error)}`, 'error'); nameIn.classList.add('invalid'); return; } editor.setMolecule(p.mol); };
    lab.querySelector('#lab-draw').onclick = drawName;
    nameIn.onkeydown = e => { if (e.key === 'Enter') drawName(); };
    lab.querySelector('#lab-ex').onchange = e => { if (!e.target.value) return; const p = SQ.Parser.parse(e.target.value); if (p.ok) editor.setMolecule(p.mol); e.target.value = ''; };
    lab.querySelector('#lab-png').onclick = () => { if (editor.mol.atoms.length) SQ.Render.download(editor.getMolecule(), 'png', fileName(), editor.mode); };
    const cloudBtn = lab.querySelector('#lab-cloud');
    if (cloudBtn) cloudBtn.onclick = () => {
      if (!editor.mol.atoms.length) { A.toast(`${I('alert')} Primero dibuja una molécula`, 'error'); return; }
      if (!SQ.Cloud.user) { A.toast(`${I('users')} Inicia sesión en "Mi cuenta" para guardar en la nube`, 'error'); return; }
      const r = SQ.Namer.name(editor.mol);
      const bg = A.modal('Guardar en mi cuenta', `<div class="field"><label>Nombre</label><input class="input" id="mt" maxlength="120" value="${esc(r.ok ? r.name : 'Mi molécula')}"></div><p class="hint">Si ya existe una con el mismo nombre, se reemplaza.</p>`, [{ label: 'Cancelar', cls: 'ghost' }, { label: 'Guardar', cls: 'primary', onClick: m => { const t = m.querySelector('#mt').value.trim(); if (!t) return false; SQ.Cloud.saveMolecule(t, editor.getMolecule()).then(() => A.toast(`${I('check')} Guardada en tu cuenta`, 'ok')).catch(e => A.toast(esc(SQ.Cloud.errMsg(e)), 'error')); } }]);
      setTimeout(() => { const i = bg.querySelector('#mt'); i.focus(); i.select(); }, 30);
    };
    lab.querySelector('#lab-save').onclick = () => SQ.Render.saveBlob(new Blob([JSON.stringify(editor.mol.toJSON())], { type: 'application/json' }), fileName() + '.json');
    lab.querySelector('#lab-open').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { editor.setMolecule(SQ.Molecule.fromJSON(JSON.parse(t))); } catch (err) { A.toast('Archivo no válido', 'error'); } }); };
    const fileName = () => { const r = SQ.Namer.name(editor.mol); return (r.ok ? r.name : 'molecula').replace(/[^\w\-áéíóúñ,()]+/gi, '_').slice(0, 60); };
    const CLS_COL = ['#94a3b8', '#22c55e', '#0ea5e9', '#f59e0b', '#ef4444'];

    function update() {
      const mol = editor.mol;
      SQ.App.lastBuilderMol = mol.clone();
      if (!mol.atoms.length) {
        info.innerHTML = A.card('Análisis', 'search', `<div class="empty">${I('atom', 46, { sw: 1.4 })}<p>Dibuja o carga una molécula para ver su nombre, fórmula, masa molar, tipos de carbono e isómeros.</p></div>`) +
          A.card('Cómo usar el editor', 'keyboard', `<div class="steps-box">${[['pencil', 'Clic en el lienzo', 'coloca un carbono.'], ['chain', 'Clic en un átomo', 'agrega un carbono unido.'], ['move', 'Arrastra desde un átomo', 'crea un enlace hacia otro átomo o un punto vacío.'], ['bond2', 'Clic en un enlace', 'sencillo → doble → triple.'], ['lock', 'Valencia', 'los átomos completos se bloquean y se marcan.'], ['keyboard', 'Teclas', 'C, O, N, H, Cl (L), Br (B)… sobre un átomo · Supr borra · Ctrl+Z deshace.']].map(([ic, t, d], i) => `<div class="step"><span class="sn">${I(ic, 14)}</span><div><span class="st">${t}</span> ${d}</div></div>`).join('')}</div>`);
        editor.setOverlay({}); return;
      }
      const res = SQ.Namer.name(mol);
      const counts = mol.formulaCounts();
      const issues = mol.validate();
      let mm = null; try { mm = SQ.Formula.molarMass(counts); } catch (e) { /* elementos raros */ }
      const cls = [0, 0, 0, 0, 0];
      mol.atoms.forEach(a => { if (a.el === 'C') cls[Math.min(mol.carbonClass(a.id), 4)]++; });
      const ov = {};
      if (overlay === 'num' && res.ok && res.numbering) ov.numbering = res.numbering;
      if (overlay === 'cls') ov.annot = new Map(mol.atoms.filter(a => a.el === 'C').map(a => [a.id, ['0°', '1°', '2°', '3°', '4°'][Math.min(mol.carbonClass(a.id), 4)]]));
      if (overlay === 'hyb') ov.annot = new Map(mol.atoms.filter(a => a.el !== 'H').map(a => [a.id, (mol.hybridization(a.id) || '').replace('sp3', 'sp³').replace('sp2', 'sp²')]));
      editor.overlay = ov; editor.render();
      const tot = cls.slice(1).reduce((a, b) => a + b, 0) || 1;
      info.innerHTML = `<div class="card" style="--tc:${SQ.Themes.constructor.color}"><div class="card-head"><span class="ch-ic">${I('tag', 18)}</span><h3>Nombre</h3><span class="sp"></span><button class="ibtn" id="copy" data-tip="Copiar nombre">${I('copy', 16)}</button></div>
        ${issues.length ? `<div class="alert error sm">${I('alert')}<div>${esc(issues[0].msg)}. Revisa los átomos en rojo.</div></div>` : ''}
        ${namePanel(res)}
        <div class="stats">
          <div class="stat"><span>Fórmula</span><b>${SQ.Formula.toString(counts, { html: true })}</b></div>
          <div class="stat"><span>Masa molar</span><b>${mm ? SQ.Gases.fmt(mm.value, 5) + ' g/mol' : '—'}</b></div>
          <div class="stat wide"><span>Semidesarrollada</span><b class="mono">${fh(safe(() => SQ.Namer.condensed(mol), '—') || '—')}</b></div>
          <div class="stat"><span>Insaturaciones</span><b>${safe(() => mol.unsaturation(), '—')}</b></div>
          <div class="stat"><span>Átomos (sin H)</span><b>${mol.atoms.filter(a => a.el !== 'H').length}</b></div>
          <div class="stat wide"><span>Carbonos 1° · 2° · 3° · 4°</span><div class="cbar">${[1, 2, 3, 4].map(k => cls[k] ? `<i style="background:${CLS_COL[k]};flex:${cls[k] / tot * 4 + .6}">${cls[k]}</i>` : '').join('') || '<span class="muted small">sin carbonos enlazados</span>'}</div></div>
        </div>
        ${mm ? `<details class="acc"><summary>${I('calc', 16)} Cálculo de la masa molar ${chev}</summary><div class="acc-body small mono">${mm.steps.map(s => `${s.el}: ${s.n} × ${s.mass} = ${SQ.Gases.fmt(s.subtotal, 5)}`).join('<br>')}</div></details>` : ''}
        ${res.ok ? `<details class="acc" open><summary>${I('bulb', 16)} ¿Por qué se llama así? ${chev}</summary><div class="acc-body">${explainName(mol, res)}</div></details>` : ''}</div>
        ${A.card('Pon a prueba tu nombre', 'check', `<div class="input-wrap"><input class="input" id="val-in" placeholder="¿Cómo lo nombrarías?"><span class="state"></span></div><button class="btn primary" id="val-btn" style="width:100%;margin-top:8px">${I('check')} Validar</button><div id="val-out" style="margin-top:8px"></div>`)}
        ${A.card('Usar esta molécula en…', 'arrowRight', `<div class="grid2" style="gap:8px">
          <button class="btn soft sm" data-go="reacciones">${I('flask', 16)} Reacciones</button><button class="btn soft sm" data-go="isomeria">${I('shuffle', 16)} Isómeros</button>
          <button class="btn soft sm" data-go="combustion">${I('flame', 16)} Combustión</button><button class="btn soft sm" data-go="gas">${I('gauge', 16)} Gases</button></div>`)}`;
      info.querySelector('#copy').onclick = () => { if (res.ok && navigator.clipboard) navigator.clipboard.writeText(res.name).then(() => A.toast(`${I('check')} Nombre copiado`, 'ok')); };
      const vin = info.querySelector('#val-in'), vout = info.querySelector('#val-out');
      const validate = () => {
        if (!vin.value.trim()) return;
        const r = SQ.Parser.check(vin.value, mol); const ok = r.status.startsWith('correcto'); const mid = r.status === 'misma-estructura';
        vin.classList.toggle('valid', ok); vin.classList.toggle('invalid', !ok && !mid);
        vout.innerHTML = `<div class="alert ${ok ? 'ok' : mid ? 'warn' : 'error'} sm">${I(ok ? 'check' : mid ? 'alert' : 'x')}<div>${esc(r.message)}${!ok && r.expected ? `<br><small>Recomendado: <b>${esc(r.expected)}</b></small>` : ''}</div></div>`;
      };
      info.querySelector('#val-btn').onclick = validate; vin.onkeydown = e => { if (e.key === 'Enter') validate(); };
      info.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
        const g = b.dataset.go;
        if (g === 'reacciones') { SQ.App.reactant = mol.clone(); location.hash = '#/reacciones'; }
        if (g === 'isomeria') location.hash = '#/isomeria/' + encodeURIComponent(SQ.Formula.toString(counts));
        if (g === 'combustion') { SQ.App.reactant = mol.clone(); SQ.App.reactionId = 'combustion'; location.hash = '#/reacciones'; }
        if (g === 'gas') location.hash = '#/gases/mol/' + encodeURIComponent(SQ.Formula.toString(counts));
      });
    }
    update();
    setTimeout(() => editor.fit(), 60);
  });
  function safe(fn, d) { try { return fn(); } catch (e) { return d; } }

  // ------------------------------------------------------------------ NOMENCLATURA
  A.registerView('nomenclatura', (el) => {
    A.pageHead(el, 'nomenclatura', 'Nomenclatura orgánica', 'Convierte nombres en estructuras y estructuras en nombres, con la explicación de cada regla.', { unit: 'Repaso · Química II' });
    A.tabs(el, [
      { id: 'n2e', label: 'Nombre → estructura', icon: 'tag', render: body => {
        body.innerHTML = `<div class="grid2"><div class="card"><div class="card-head"><span class="ch-ic">${I('keyboard', 18)}</span><h3>Escribe un nombre</h3></div>
          <div class="row"><div class="input-wrap" style="flex:1"><input class="input lg" id="nm" value="3-etil-2,4-dimetilpentanal"><span class="state"></span></div><button class="btn primary lg" id="go">${I('wand')} Dibujar</button></div>
          <div class="quick">${['2-butanol', 'butan-2-ol', 'acetato de etilo', 'p-bromoyodobenceno', 'etil metil cetona', '4-metil-3-isopropil-2-noneno'].map(n => `<button class="chip-btn" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>
          <div class="hint">${I('info', 14)} Acepta estilo del curso, IUPAC actual y nombres comunes.</div></div><div id="out"></div></div>`;
        const inp = body.querySelector('#nm'), st = body.querySelector('.state');
        const show = () => {
          const p = SQ.Parser.parse(inp.value);
          const out = body.querySelector('#out');
          if (!p.ok) { inp.classList.add('invalid'); out.innerHTML = `<div class="card"><div class="alert error">${I('x')}<div>${esc(p.error)}</div></div></div>`; return; }
          inp.classList.remove('invalid');
          const r = SQ.Namer.name(p.mol);
          const chk = SQ.Parser.check(inp.value, p.mol);
          out.innerHTML = `<div class="card"><div class="mol-card big">${SQ.Render.svg(p.mol, { maxW: 520, maxH: 320, numbering: r.numbering })}</div>
            ${chk.status !== 'correcto' ? `<div class="alert ${chk.status === 'correcto-nota' ? 'ok' : 'warn'} sm">${I('alert')}<div>${esc(chk.message)} ${chk.expected ? 'Recomendado: <b>' + esc(chk.expected) + '</b>' : ''}</div></div>` : `<div class="alert ok sm">${I('check')}<div>El nombre está bien escrito.</div></div>`}
            ${namePanel(r)}<div class="stats"><div class="stat"><span>Fórmula</span><b>${p.mol.formula({ html: true })}</b></div><div class="stat"><span>Masa molar</span><b>${SQ.Gases.fmt(p.mol.molarMass(), 5)} g/mol</b></div></div>
            <details class="acc" open><summary>${I('bulb', 16)} Explicación ${chev}</summary><div class="acc-body">${explainName(p.mol, r)}</div></details>
            <button class="btn soft sm" id="tolab" style="margin-top:10px">${I('lab', 16)} Abrir en el laboratorio</button></div>`;
          out.querySelector('#tolab').onclick = () => A.openInBuilder(p.mol);
        };
        inp.oninput = () => { const p = SQ.Parser.parse(inp.value); st.className = 'state' + (p.ok ? ' ok' : ''); st.innerHTML = inp.value.trim() ? (p.ok ? I('check', 15) : I('pencil', 15)) : ''; };
        body.querySelector('#go').onclick = show; inp.onkeydown = e => { if (e.key === 'Enter') show(); };
        body.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { inp.value = b.dataset.n; show(); });
        show();
      } },
      { id: 'e2n', label: 'Estructura → nombre', icon: 'pencil', render: body => {
        body.innerHTML = `<div class="grid2" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)"><div class="card"><div class="card-head"><span class="ch-ic">${I('pencil', 18)}</span><h3>Arma la estructura</h3></div><div class="mini-editor"></div></div><div class="card" id="out2"><div class="empty">${I('tag', 42, { sw: 1.4 })}<p>El nombre aparecerá aquí mientras construyes.</p></div></div></div>`;
        const ed = new SQ.Editor(body.querySelector('.mini-editor'), { compact: true, onChange: m => { const r = SQ.Namer.name(m); body.querySelector('#out2').innerHTML = m.atoms.length ? `<div class="card-head"><span class="ch-ic">${I('tag', 18)}</span><h3>Nombre</h3></div>${namePanel(r)}<div class="stats"><div class="stat"><span>Fórmula</span><b>${m.formula({ html: true })}</b></div><div class="stat"><span>Masa molar</span><b>${safe(() => SQ.Gases.fmt(m.molarMass(), 5), '—')} g/mol</b></div></div>${r.ok ? explainName(m, r) : ''}` : `<div class="empty">${I('tag', 42, { sw: 1.4 })}<p>El nombre aparecerá aquí mientras construyes.</p></div>`; } });
        void ed;
      } },
      { id: 'reglas', label: 'Reglas y tablas', icon: 'book', render: body => {
        const rads = Object.entries(SQ.Namer.KNOWN_RADICALS).map(([, n]) => {
          const smi = { metil: 'C', etil: 'CC', propil: 'CCC', isopropil: 'C(C)C', butil: 'CCCC', secbutil: 'C(C)CC', isobutil: 'CC(C)C', terbutil: 'C(C)(C)C', isopentil: 'CCC(C)C', neopentil: 'CC(C)(C)C', terpentil: 'C(C)(C)CC', secpentil: 'C(C)CCC', vinil: 'C=C', alil: 'CC=C', etinil: 'C#C', isopropenil: 'C(=C)C' }[n];
          if (!smi) return '';
          const m = SQ.Smiles.parse(smi); const star = m.addAtom('*'); m.addBond(m.atoms[0].id, star.id, 1); SQ.Layout.layout(m);
          return `<div class="mol-card">${SQ.Render.svg(m, { maxW: 170, maxH: 110, stub: true })}<div class="cap">${n}o</div></div>`;
        }).join('');
        const roots = Array.from({ length: 20 }, (_, i) => i + 1).concat([30, 40, 50]).map(n => `<tr><td><b>${n}</b></td><td>${SQ.Namer.stem(n)}ano</td><td>${SQ.Namer.stem(n)}ilo</td></tr>`).join('');
        body.innerHTML = `<div class="grid2"><div>${notesHTML('nomenclatura', 'first')}</div><div>${A.card('Radicales alquilo', 'chain', `<div class="mol-grid">${rads}</div><p class="hint">${I('info', 14)} El trazo indica el punto de unión (-ano → -ilo).</p>`)}${A.card('Raíces numéricas', 'grid', `<table class="tbl compact"><tr><th>C</th><th>Alcano</th><th>Radical</th></tr>${roots}</table>`)}</div></div>`;
      } },
      { id: 'practica', label: 'Práctica', icon: 'target', render: body => A.Runner(body, 'nomenclatura') }
    ]);
  });

  // ------------------------------------------------------------------ ISOMERÍA
  A.registerView('isomeria', (el, params) => {
    A.pageHead(el, 'isomeria', 'Isomería', 'Mismos átomos, distinta estructura: genera y compara isómeros estructurales.', { unit: 'Repaso · Química II' });
    A.tabs(el, [
      { id: 'gen', label: 'Generador de isómeros', icon: 'sparkles', render: body => {
        body.innerHTML = `<div class="card"><div class="row"><div class="input-wrap" style="flex:1"><input class="input lg" id="f" value="${esc(params[0] || 'C5H12O')}" placeholder="Fórmula molecular, ej. C6H14"></div><button class="btn primary lg" id="go">${I('sparkles')} Generar</button></div>
          <div class="quick">${['C4H10', 'C5H12', 'C6H14', 'C4H8', 'C5H10', 'C4H10O', 'C3H6O', 'C4H8O2', 'C3H9N', 'C4H9Br'].map(f => `<button class="chip-btn" data-f="${f}">${fh(f)}</button>`).join('')}</div></div><div id="res"></div>`;
        const run = () => {
          const f = body.querySelector('#f').value.trim();
          const out = body.querySelector('#res');
          body.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('active', b.dataset.f === f));
          out.innerHTML = '<div class="loading"><div class="spinner"></div> Calculando…</div>';
          setTimeout(() => {
            const g = SQ.Isomers.generate(f);
            if (!g.ok) { out.innerHTML = `<div class="alert error">${I('x')}<div>${esc(g.error)}</div></div>`; return; }
            const groups = {};
            g.list.forEach(x => { (groups[x.family] = groups[x.family] || []).push(x); });
            out.innerHTML = `<div class="row wrap" style="margin:14px 0"><span class="chip ok" style="font-size:.95rem">${I('layers', 15)} ${g.list.length} isómeros de ${fh(g.formula)}</span><span class="chip gray">Insaturaciones: ${g.dou}</span><span class="small muted">Sin estereoisómeros ni estructuras inestables. Clic en uno para abrirlo en el laboratorio.</span></div>` +
              Object.keys(groups).map(k => `<div class="section-title"><span class="chip">${esc(k)}</span><span class="muted small">${groups[k].length}</span></div><div class="mol-grid" style="margin-bottom:16px">${groups[k].map(x => `<div class="mol-card clickable" data-k="${x.key}">${SQ.Render.svg(x.mol, { maxW: 200, maxH: 140 })}<div class="cap">${esc(x.name)}</div></div>`).join('')}</div>`).join('');
            out.querySelectorAll('[data-k]').forEach(c => c.onclick = () => { const x = g.list.find(y => y.key === c.dataset.k); A.openInBuilder(x.mol); });
          }, 20);
        };
        body.querySelector('#go').onclick = run; body.querySelector('#f').onkeydown = e => { if (e.key === 'Enter') run(); };
        body.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { body.querySelector('#f').value = b.dataset.f; run(); });
        run();
      } },
      { id: 'cmp', label: 'Comparar compuestos', icon: 'scale', render: body => {
        body.innerHTML = `<div class="card"><div class="grid2"><div class="field"><label>Compuesto A</label><input class="input" id="a" value="1-butanol"></div><div class="field"><label>Compuesto B</label><input class="input" id="b" value="etoxietano"></div></div><button class="btn primary" id="go" style="margin-top:10px">${I('scale')} Comparar</button></div><div id="res"></div>`;
        const run = () => {
          const pa = SQ.Parser.parse(body.querySelector('#a').value), pb = SQ.Parser.parse(body.querySelector('#b').value);
          const out = body.querySelector('#res');
          if (!pa.ok || !pb.ok) { out.innerHTML = `<div class="alert error">${I('x')}<div>${esc((pa.ok ? pb : pa).error)}</div></div>`; return; }
          const c = SQ.Isomers.classify(pa.mol, pb.mol);
          out.innerHTML = `<div class="card"><div class="mol-row">${A.molCard(pa.mol)}${A.molCard(pb.mol)}</div><div class="alert ${c.type === 'ninguna' ? 'warn' : 'ok'}">${I(c.type === 'ninguna' ? 'alert' : 'check')}<div><b>${esc(c.label)}</b>. ${esc(c.detail)}</div></div><div class="stats"><div class="stat"><span>Fórmula A</span><b>${pa.mol.formula({ html: true })}</b></div><div class="stat"><span>Fórmula B</span><b>${pb.mol.formula({ html: true })}</b></div></div></div>`;
        };
        body.querySelector('#go').onclick = run; run();
      } },
      { id: 'teo', label: 'Teoría', icon: 'book', render: body => { body.innerHTML = notesHTML('isomeria', 'first'); } },
      { id: 'practica', label: 'Práctica', icon: 'target', render: body => A.Runner(body, 'isomeria') }
    ]);
  });

  // ------------------------------------------------------------------ GUÍA DE ESTUDIO
  A.registerView('teoria', el => {
    A.pageHead(el, 'teoria', 'Guía de estudio', 'Reglas, conceptos y ejemplos resueltos de todo el curso. Usa el buscador para ir directo a un tema.');
    const TOP = [['nomenclatura', 'Nomenclatura', 'nomenclatura'], ['isomeria', 'Isomería', 'isomeria'], ['mecanismos', 'Tipos de reacción y mecanismos', 'mecanismos'], ['hidrocarburos', 'Reacciones de hidrocarburos', 'reacciones'], ['oxigenados', 'Reacciones de oxigenados', 'reacciones'], ['benceno', 'Benceno', 'benceno'], ['gases', 'Estado gaseoso', 'gases'], ['disoluciones', 'Disoluciones', 'disoluciones']];
    const wrap = document.createElement('div'); wrap.className = 'notes-layout'; el.appendChild(wrap);
    wrap.innerHTML = `<nav class="notes-toc"><div class="input-wrap" style="margin-bottom:8px"><input class="input" id="q" placeholder="Buscar…"><span class="state">${I('search', 16)}</span></div>${TOP.map(([id, t]) => `<a href="javascript:void 0" data-to="${id}" style="--tc:${SQ.Themes[id].color}"><span class="dot"></span>${t}</a>`).join('')}</nav>
      <div id="notes">${TOP.map(([id, t, link]) => `<section class="note-sec" id="sec-${id}" style="--tc:${SQ.Themes[id].color}"><div class="section-title">${SQ.Badge(id, 36)}<h2>${t}</h2><span class="spacer"></span><a class="btn soft sm" href="#/${link}">Abrir sección ${I('arrowRight', 15)}</a></div>${notesHTML(id, false)}</section>`).join('')}<div class="empty" id="none" hidden>${I('search', 40, { sw: 1.4 })}<p>Sin resultados.</p></div></div>`;
    wrap.querySelectorAll('[data-to]').forEach(a => a.onclick = () => document.getElementById('sec-' + a.dataset.to).scrollIntoView({ behavior: 'smooth' }));
    const q = wrap.querySelector('#q');
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    q.oninput = () => {
      const t = norm(q.value);
      wrap.querySelectorAll('.note-card').forEach(c => { const hit = !t || norm(c.textContent).includes(t); c.style.display = hit ? '' : 'none'; if (t) c.open = hit; });
      let any = false;
      wrap.querySelectorAll('.note-sec').forEach(s => { const v = [...s.querySelectorAll('.note-card')].some(c => c.style.display !== 'none'); s.style.display = v ? '' : 'none'; any = any || v; });
      wrap.querySelector('#none').hidden = any;
    };
  });

  // ------------------------------------------------------------------ TABLA PERIÓDICA
  const CAT_COL = { 'no metal': '#22c55e', 'gas noble': '#a855f7', 'alcalino': '#ef4444', 'alcalinotérreo': '#f97316', 'metaloide': '#14b8a6', 'halógeno': '#eab308', 'otros metales': '#64748b', 'transición': '#3b82f6', 'lantánido': '#ec4899', 'actínido': '#d946ef' };
  A.registerView('tabla', el => {
    A.pageHead(el, 'tabla', 'Tabla periódica', 'Haz clic en un elemento para ver sus datos y agrégalo a una fórmula para calcular su masa molar.');
    const cells = SQ.Elements.list.map(e => {
      let row = e.period, col = e.group;
      if (e.series) { row = e.period + 3; col = 3 + (e.z - (e.period === 6 ? 57 : 89)); }
      return `<button class="pt-el" style="grid-row:${row};grid-column:${col};--cc:${CAT_COL[e.category] || '#64748b'}" data-s="${e.symbol}" title="${esc(e.name)}"><small>${e.z}</small><b>${e.symbol}</b><span>${e.mass}</span></button>`;
    }).join('');
    el.insertAdjacentHTML('beforeend', `<div class="grid2" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)">
      ${A.card('Masa molar', 'scale', `<div class="row"><div class="input-wrap" style="flex:1"><input class="input lg" id="ff" placeholder="C6H12O6, Fe(OH)3, CuSO4·5H2O" value="C6H12O6"></div><button class="btn primary lg" id="go">${I('calc')} Calcular</button></div><div id="mm"></div>`)}
      <div class="card" id="eli"><div class="empty">${I('grid', 40, { sw: 1.4 })}<p>Selecciona un elemento</p></div></div></div>
      <div class="card"><div class="pt-legend">${Object.entries(CAT_COL).map(([k, c]) => `<span style="--cc:${c}"><i></i>${k}</span>`).join('')}</div><div class="pt-wrap"><div class="pt">${cells}</div></div></div>`);
    const calc = () => {
      const f = el.querySelector('#ff').value; const out = el.querySelector('#mm');
      try {
        const r = SQ.Formula.molarMass(f); const comp = SQ.Formula.composition(f);
        out.innerHTML = `<div class="result" style="margin-top:12px"><span>PM de ${fh(f)}</span><b>${SQ.Gases.fmt(r.value, 6)} g/mol</b></div><div class="small mono muted" style="margin:8px 0">${r.steps.map(s => `${s.el}: ${s.n} × ${s.mass} = ${SQ.Gases.fmt(s.subtotal, 6)}`).join(' + ')}</div><div class="bars">${comp.map(c => `<div class="bar-row"><span>${c.el}</span><div class="bar"><i style="width:${c.percent}%;background:${SQ.Render.color(c.el)}"></i></div><b>${c.percent.toFixed(2)} %</b></div>`).join('')}</div>`;
      } catch (e) { out.innerHTML = `<div class="alert error sm" style="margin-top:10px">${I('x')}<div>${esc(e.message)}</div></div>`; }
    };
    el.querySelector('#go').onclick = calc; el.querySelector('#ff').onkeydown = e => { if (e.key === 'Enter') calc(); };
    calc();
    el.querySelectorAll('.pt-el').forEach(b => b.onclick = () => {
      el.querySelectorAll('.pt-el.sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel');
      const e = SQ.Elements.bySymbol[b.dataset.s];
      const nox = SQ.Elements.METAL_NOX[e.symbol];
      const c = CAT_COL[e.category] || '#64748b';
      el.querySelector('#eli').innerHTML = `<div class="row" style="gap:14px;margin-bottom:8px"><div class="big-at" style="background:${c};color:#fff;width:64px;height:64px;border-radius:16px;display:grid;place-items:center;font-size:1.7rem;font-weight:900">${e.symbol}</div><div><h3 style="margin:0">${e.name}</h3><span class="chip" style="background:${c}22;color:${c}">${e.category}</span></div></div>
        <div class="kv"><span>Número atómico</span><b>${e.z}</b></div><div class="kv"><span>Masa atómica</span><b>${e.mass} u · 1 mol = ${e.mass} g</b></div><div class="kv"><span>Grupo / periodo</span><b>${e.group || '—'} / ${e.period}</b></div>${nox ? `<div class="kv"><span>Nox comunes</span><b>${nox.map(n => n + '+').join(', ')}</b></div>` : ''}
        <button class="btn soft sm" id="addf" style="margin-top:10px">${I('copy', 15)} Agregar a la fórmula</button>`;
      el.querySelector('#addf').onclick = () => { el.querySelector('#ff').value += e.symbol; calc(); };
    });
  });

  // ------------------------------------------------------------------ PROGRESO
  A.registerView('progreso', el => {
    A.pageHead(el, 'progreso', 'Mi progreso', A.isCloud() ? 'Tu desempeño por tema, tu colección de elementos y tus exámenes, sincronizados con tu cuenta.' : 'Tu desempeño por tema, tu colección de elementos y tus exámenes. Se guarda en este navegador; crea una cuenta para no perderlo.');
    const T = SQ.Generators.TOPICS;
    const L = A.levelInfo();
    const tot = Object.values(A.progress.topics).reduce((s, t) => s + t.attempts, 0);
    const ok = Object.values(A.progress.topics).reduce((s, t) => s + t.correct, 0);
    // actividad de las últimas 5 semanas
    const days = []; const d = new Date(); d.setDate(d.getDate() - 34);
    for (let i = 0; i < 35; i++) { const k = A.localDate(d); days.push([k, A.progress.days[k] || 0]); d.setDate(d.getDate() + 1); }
    const maxD = Math.max(1, ...days.map(x => x[1]));
    const heat = `<svg viewBox="0 0 ${35 * 0 + 7 * 22} ${5 * 22}" style="width:100%;max-width:220px">${days.map(([k, n], i) => `<rect x="${(i % 7) * 22}" y="${Math.floor(i / 7) * 22}" width="18" height="18" rx="4" fill="${n ? `color-mix(in srgb, var(--tc) ${25 + 75 * n / maxD}%, var(--panel-3))` : 'var(--panel-3)'}"><title>${k}: ${n}</title></rect>`).join('')}</svg>`;
    const ex = A.progress.exams.slice().reverse();
    const coll = SQ.Elements.list.map(e => {
      let row = e.period, col = e.group; if (e.series) { row = e.period + 3; col = 3 + (e.z - (e.period === 6 ? 57 : 89)); }
      const cls = e.z < L.lvl ? 'on' : e.z === L.lvl ? 'cur' : e.z === L.lvl + 1 ? 'next' : '';
      return `<span class="ce ${cls}" style="grid-row:${row};grid-column:${col}" title="${esc(e.name)} · nivel ${e.z}">${e.symbol}</span>`;
    }).join('');
    // XP de los últimos 14 días
    const last = []; const d2 = new Date(); d2.setDate(d2.getDate() - 13);
    for (let i = 0; i < 14; i++) { const k = A.localDate(d2); last.push([k, A.progress.days[k] || 0, d2.toLocaleDateString('es-MX', { weekday: 'narrow' })]); d2.setDate(d2.getDate() + 1); }
    const mx = Math.max(1, ...last.map(x => x[1]));
    const bars = `<svg viewBox="0 0 280 110" style="width:100%">${last.map(([k, n, w], i) => `<rect x="${i * 20 + 3}" y="${88 - n / mx * 78}" width="14" height="${Math.max(2, n / mx * 78)}" rx="3" fill="${n ? 'var(--brand)' : 'var(--panel-3)'}"><title>${k}: ${n} ejercicios</title></rect><text x="${i * 20 + 10}" y="104" text-anchor="middle" font-size="9" fill="var(--muted)">${w}</text>`).join('')}</svg>`;
    el.insertAdjacentHTML('beforeend', `<div class="card"><div class="levelup">${A.elementCard(L.el, true)}<div style="flex:1;min-width:0"><h2 style="margin:0">Nivel ${L.lvl}: ${esc(L.el.name)}</h2><p class="muted" style="margin:4px 0 8px">${L.lvl >= 118 ? '¡Completaste la tabla periódica!' : `Te faltan <b>${L.need - L.into} XP</b> para desbloquear el <b>${esc(L.next.name.toLowerCase())}</b> (${esc(L.next.symbol)}).`}</p><div class="bar" style="height:10px"><i style="width:${Math.round(L.pct * 100)}%;background:var(--brand)"></i></div>
        <details class="acc" style="margin-top:12px"><summary>${I('info', 16)} ¿Para qué sirve la experiencia? <span class="chev">${I('chevDown', 16)}</span></summary><div class="acc-body"><ul class="lv-list"><li>${I('atom', 16)} Cada nivel es un elemento: llenas tu tabla periódica (nivel 6 = carbono, 8 = oxígeno…).</li><li>${I('sparkles', 16)} Cada nivel te da <b>1 comodín</b>: en exámenes y retos quita dos opciones incorrectas o te da una pista sin penalización.</li><li>${I('users', 16)} Con cuenta, usas cualquier elemento desbloqueado como avatar y compites en el ranking semanal.</li><li>${I('star', 16)} Ganas XP con cada ejercicio (10 × puntaje), con el reto diario (hasta 40) y con logros.</li></ul></div></details></div></div></div>
      <div class="card"><div class="card-head"><span class="ch-ic">${I('grid', 18)}</span><h3>Tu tabla periódica</h3><span class="sp"></span><span class="card-sub">${L.lvl} de 118 elementos</span></div><div class="coll">${coll}</div></div>
      <div class="grid3">
      <div class="card"><div class="card-head"><span class="ch-ic">${I('chart', 18)}</span><h3>Últimos 14 días</h3></div>${bars}</div>
      <div class="card"><div class="stats" style="margin:0"><div class="stat"><span>Ejercicios</span><b>${tot}</b></div><div class="stat"><span>Correctos</span><b>${ok}</b></div><div class="stat"><span>Racha</span><b>${A.streak()} ${A.streak() === 1 ? "día" : "días"}</b></div><div class="stat"><span>Exámenes</span><b>${A.progress.exams.length}</b></div></div></div>
      <div class="card"><div class="card-head"><span class="ch-ic">${I('calendar', 18)}</span><h3>Actividad</h3><span class="sp"></span><span class="card-sub">5 semanas</span></div>${heat}</div></div>
      <div class="section-title" style="margin-top:20px">${I('chart', 20)}<h2>Por tema</h2></div>
      <div class="topic-grid">${Object.keys(T).map(id => { const t = A.progress.topics[id] || { attempts: 0, points: 0, correct: 0 }; const p = t.attempts ? t.points / t.attempts : 0; const c = SQ.Themes[id].color; return `<a class="tcard" href="#/practica/${id}" style="--tc:${c}">${SQ.Visuals.ring(p, 50, Math.round(p * 100) + '%', 'var(--brand)', 5)}<div class="tc-body"><span class="tc-unit">${esc(T[id].unit)}</span><b>${esc(T[id].name)}</b><p>${t.attempts} intentos · ${t.correct} correctos</p></div></a>`; }).join('')}</div>
      <div class="grid2" style="margin-top:20px">
        ${A.card('Historial de exámenes', 'exam', ex.length ? `<table class="tbl"><tr><th>Fecha</th><th>Preguntas</th><th>Calificación</th><th>Tiempo</th></tr>${ex.map(e => `<tr><td>${new Date(e.date).toLocaleDateString()}</td><td>${e.total}</td><td><span class="chip ${e.grade >= 8 ? 'ok' : e.grade >= 6 ? 'warn' : 'bad'}">${e.grade.toFixed(1)}</span></td><td>${Math.round(e.seconds / 60)} min</td></tr>`).join('')}</table>` : `<div class="empty">${I('exam', 40, { sw: 1.4 })}<p>Aún no has hecho exámenes.</p><a class="btn primary sm" href="#/examen">Hacer uno</a></div>`)}
        ${A.card('Recomendación', 'bulb', `<p>${recommend()}</p><button class="btn danger sm" id="reset">${I('trash', 15)} Borrar mi progreso</button>`)}</div>`);
    el.querySelector('#reset').onclick = () => A.modal('Borrar progreso', `<p>Se borrarán tus estadísticas, XP, exámenes y plan guardados en este navegador. No se puede deshacer.${A.isCloud() ? ' Tu historial en la cuenta no se borra.' : ''}</p>`, [{ label: 'Cancelar', cls: 'ghost' }, { label: 'Borrar', cls: 'danger solid', onClick: () => { Object.assign(A.progress, { topics: {}, exams: [], plan: {}, days: {}, xp: 0 }); A.saveProgress(); A.route(); } }]);
    function recommend() {
      const list = Object.keys(T).map(id => { const t = A.progress.topics[id]; return { id, p: t && t.attempts ? t.points / t.attempts : -1, n: t ? t.attempts : 0 }; });
      const none = list.filter(x => x.n === 0);
      if (none.length) return `Todavía no practicas: ${none.map(x => `<a href="#/practica/${x.id}">${T[x.id].name}</a>`).join(', ')}.`;
      const weak = list.sort((a, b) => a.p - b.p)[0];
      return `Tu tema más débil es <a href="#/practica/${weak.id}"><b>${T[weak.id].name}</b></a> (${Math.round(weak.p * 100)} %). Repasa la guía y practica 10 ejercicios más.`;
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
