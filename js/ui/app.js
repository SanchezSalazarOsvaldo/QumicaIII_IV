/* Aplicación: navegación, ajustes, progreso, XP y componente visual de ejercicios. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const I = (n, s, o) => SQ.Icon(n, Object.assign({ size: s || 18 }, o || {}));
  const theme = id => SQ.Themes[id] || SQ.Themes.inicio;

  // ------------------------------------------------------------------ almacenamiento
  const store = {
    get(k, d) { try { const v = localStorage.getItem('q3lab.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('q3lab.' + k, JSON.stringify(v)); } catch (e) { /* modo privado */ } }
  };
  const settings = Object.assign({ mode: 'condensed', theme: 'light', exactTemp: false, level: 'medio', goal: 10 }, store.get('settings', {}));
  function saveSettings() { store.set('settings', settings); applySettings(); if (SQ.Cloud) SQ.Cloud.saveSettings(settings); }
  function applySettings() {
    document.documentElement.dataset.theme = settings.theme;
    if (SQ.Gases) SQ.Gases.setExact(settings.exactTemp);
  }

  // ------------------------------------------------------------------ progreso y XP
  const EMPTY = () => ({ topics: {}, exams: [], plan: {}, days: {}, xp: 0 });
  const progress = Object.assign(EMPTY(), store.get('progress', {}));
  let cloudMode = false;
  const replaceProgress = p => { Object.keys(progress).forEach(k => delete progress[k]); Object.assign(progress, EMPTY(), p); };
  /** Guarda el progreso local (solo en modo invitado; con cuenta, la nube es la fuente). */
  function saveProgress() { if (!cloudMode) store.set('progress', progress); }
  function useCloudProgress(p, s) {
    cloudMode = true; replaceProgress(p);
    if (s) { Object.assign(settings, { mode: s.formula_mode, theme: s.theme, exactTemp: s.exact_temp, level: s.default_level, goal: s.daily_goal }); store.set('settings', settings); applySettings(); }
    updateHud(); if (document.getElementById('view')) route();
  }
  function useGuestProgress() { if (!cloudMode) return; cloudMode = false; replaceProgress(store.get('progress', {})); updateHud(); if (document.getElementById('view')) route(); }
  const today = () => new Date().toISOString().slice(0, 10);
  function levelInfo(xp = progress.xp) {
    let lvl = 1, need = 100, base = 0;
    while (xp >= base + need) { base += need; lvl++; need = 100 + (lvl - 1) * 50; }
    return { lvl, into: xp - base, need, pct: (xp - base) / need };
  }
  function record(topic, kindId, score, bonus = 0, meta = {}) {
    const t = progress.topics[topic] || (progress.topics[topic] = { attempts: 0, points: 0, correct: 0, kinds: {} });
    t.attempts++; t.points += score; if (score >= 1) t.correct++;
    const k = t.kinds[kindId] || (t.kinds[kindId] = { attempts: 0, points: 0 });
    k.attempts++; k.points += score;
    progress.days[today()] = (progress.days[today()] || 0) + 1;
    const before = levelInfo().lvl;
    const xp = Math.round(score * 10) + (score >= 1 ? bonus : 0);
    progress.xp = (progress.xp || 0) + xp;
    saveProgress();
    if (SQ.Cloud && !meta.skipCloud && meta.ex) SQ.Cloud.recordAttempt(meta);
    updateHud();
    const after = levelInfo().lvl;
    if (after > before) toast(`${I('trophy', 20)} ¡Subiste al nivel ${after}!`, 'ok');
    return xp;
  }
  function streak() {
    let n = 0; const d = new Date();
    if (!progress.days[today()]) d.setDate(d.getDate() - 1);
    for (;;) { const k = d.toISOString().slice(0, 10); if (progress.days[k]) { n++; d.setDate(d.getDate() - 1); } else break; }
    return n;
  }
  function updateHud() {
    const h = document.querySelector('.hud-mini'); if (!h) return;
    const L = levelInfo();
    const C = SQ.Cloud;
    const acct = !C || !C.enabled ? '' : C.user ? `<a class="acct-chip" href="#/cuenta" data-tip="${C.status === 'error' ? 'Sincronización pendiente' : 'Sincronizado'}" data-tip-pos="bottom"><span class="av">${esc(((C.profile && C.profile.display_name) || '?').slice(0, 1).toUpperCase())}</span>${esc((C.profile && C.profile.display_name) || '')}<span class="sync-dot ${C.status === 'error' ? 'err' : C.status === 'online' ? 'on' : ''}"></span></a>` : `<a class="btn sm" href="#/cuenta">${I('users', 16)} Iniciar sesión</a>`;
    h.innerHTML = acct + `<span class="pill-stat flame" data-tip="Días seguidos estudiando" data-tip-pos="bottom">${I('flame', 16)} ${streak()}</span><span class="pill-stat xp" data-tip="Experiencia total" data-tip-pos="bottom">${I('star', 16)} ${progress.xp || 0} XP</span><span class="pill-stat lvl" data-tip="${L.into}/${L.need} XP para el siguiente nivel" data-tip-pos="bottom">${I('trophy', 16)} Nivel ${L.lvl}</span>`;
  }

  // ------------------------------------------------------------------ utilidades de UI
  function toast(msg, type = '') {
    document.querySelectorAll('.toast').forEach(t => { if (t.dataset.msg === msg) t.remove(); });
    const t = document.createElement('div'); t.className = 'toast ' + type; t.innerHTML = msg; t.dataset.msg = msg;
    document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2800);
  }
  function modal(title, html, buttons = [{ label: 'Cerrar' }]) {
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal"><div class="modal-head"><h3>${title}</h3><button class="ibtn x" aria-label="Cerrar">${I('x')}</button></div><div class="modal-body">${html}</div><div class="modal-foot"></div></div>`;
    const foot = bg.querySelector('.modal-foot');
    const close = () => bg.remove();
    buttons.forEach(b => { const x = document.createElement('button'); x.className = 'btn ' + (b.cls || ''); x.innerHTML = b.label; x.onclick = () => { if (!b.onClick || b.onClick(bg) !== false) close(); }; foot.appendChild(x); });
    bg.querySelector('.x').onclick = close;
    bg.addEventListener('pointerdown', e => { if (e.target === bg) close(); });
    document.body.appendChild(bg);
    return bg;
  }
  /** Pestañas con íconos. list: [{id, label, icon, render}] */
  function tabs(container, list, onSelect, initial) {
    const bar = document.createElement('div'); bar.className = 'tabs';
    const body = document.createElement('div'); body.className = 'tab-body';
    list.forEach(t => {
      const b = document.createElement('button'); b.className = 'tab'; b.innerHTML = (t.icon ? I(t.icon, 17) : '') + `<span>${t.label}</span>`; b.dataset.id = t.id;
      b.onclick = () => select(t.id);
      bar.appendChild(b);
    });
    container.appendChild(bar); container.appendChild(body);
    const select = id => {
      bar.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.id === id));
      body.innerHTML = '';
      const t = list.find(x => x.id === id);
      t.render(body);
      if (onSelect) onSelect(id);
    };
    select(initial && list.some(t => t.id === initial) ? initial : list[0].id);
    return { select };
  }
  /** Encabezado de página con insignia del tema. */
  function pageHead(el, id, title, desc, opts = {}) {
    const t = theme(id);
    const h = document.createElement('div'); h.className = 'page-head'; h.style.setProperty('--tc', t.color);
    h.innerHTML = `${SQ.Badge(id, 54)}<div style="flex:1;min-width:0">${opts.unit ? `<span class="unit-tag">${esc(opts.unit)}</span>` : ''}<h2>${title}</h2>${desc ? `<p>${desc}</p>` : ''}</div><div class="ph-actions"></div>`;
    if (opts.actions) opts.actions.forEach(a => { const b = document.createElement('button'); b.className = 'btn ' + (a.cls || 'soft'); b.innerHTML = (a.icon ? I(a.icon, 17) : '') + a.label; b.onclick = a.onClick; h.querySelector('.ph-actions').appendChild(b); });
    el.appendChild(h);
    el.style.setProperty('--tc', t.color);
    return h;
  }
  /** Tarjeta con encabezado e ícono. */
  function card(title, icon, body = '', sub = '') {
    return `<div class="card"><div class="card-head">${icon ? `<span class="ch-ic">${I(icon, 18)}</span>` : ''}<h3>${title}</h3><span class="sp"></span>${sub ? `<span class="card-sub">${sub}</span>` : ''}</div>${body}</div>`;
  }
  function molCard(mol, opts = {}) {
    const n = SQ.Namer.name(mol);
    return `<div class="mol-card">${SQ.Render.svg(mol, Object.assign({ maxW: 320, maxH: 220 }, opts))}${opts.caption !== false ? `<div class="cap">${esc(opts.caption || (n.ok ? n.name : ''))}</div>` : ''}</div>`;
  }
  function openInBuilder(mol) { SQ.App.pendingMol = mol.clone(); location.hash = '#/constructor'; }

  // ------------------------------------------------------------------ ejercicio individual
  const LEVELS = [['facil', 'Básico', 1], ['medio', 'Intermedio', 2], ['dificil', 'Avanzado', 3]];
  const lvlBars = n => `<span class="lvl">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const ANS_LABEL = { name: ['tag', 'Escribe el nombre'], draw: ['pencil', 'Dibuja la estructura'], number: ['calc', 'Calcula'], choice: ['check', 'Elige una opción'], text: ['keyboard', 'Escribe'] };
  const PRAISE = ['¡Correcto!', '¡Excelente!', '¡Muy bien!', '¡Perfecto!', '¡Así se hace!'];
  const OOPS = ['Casi…', 'No exactamente', 'Revisemos', 'Sigue intentando'];

  /**
   * Dibuja un ejercicio. opts: {feedback:true, onAnswered(result, answer), answerState, autofocus, level, bonus}
   * Devuelve {getAnswer(), check(), showResult, editor}
   */
  function renderExercise(container, ex, opts = {}) {
    const feedback = opts.feedback !== false;
    const t = theme(ex.topic);
    const T = SQ.Generators.TOPICS[ex.topic];
    container.innerHTML = '';
    const cardEl = document.createElement('div'); cardEl.className = 'exercise'; cardEl.style.setProperty('--tc', t.color);
    const lvl = LEVELS.find(l => l[0] === (opts.level || settings.level)) || LEVELS[1];
    const al = ANS_LABEL[ex.answerType] || ANS_LABEL.text;
    let html = `<div class="ex-top">${SQ.Badge(ex.topic, 40)}<div><div class="ex-kind">${esc(T.name)}</div><div class="ex-title">${esc(ex.title)}</div></div><span class="sp"></span><span class="chip gray">${I(al[0], 14)} ${al[1]}</span>${opts.hideLevel ? '' : `<span class="chip gray" data-tip="Nivel ${lvl[1]}">${lvlBars(lvl[2])}</span>`}</div><div class="ex-body"><div class="ex-prompt">${ex.prompt}</div>`;
    let vis = '';
    if (ex.mols && ex.mols.length) vis += `<div class="mol-row">${ex.mols.map(m => `<div class="mol-card big">${SQ.Render.svg(m.mol, { maxW: 420, maxH: 280, numbering: m.numbers ? SQ.Namer.longestPath(m.mol) : null })}${m.caption ? `<div class="cap">${esc(m.caption)}</div>` : ''}</div>`).join('')}</div>`;
    if (ex.reaction) vis += `<div class="equation-wrap">${SQ.Render.reaction(ex.reaction, { hideProducts: true, maxW: 230, maxH: 170 })}</div>`;
    if (!vis && ex.visual && SQ.Visuals) { const sc = SQ.Visuals.scene(ex.visual); if (sc) vis = `<div class="scene">${sc}</div>`; }
    if (vis) html += `<div class="ex-visual">${vis}</div>`;
    html += `<div class="ex-answer"></div><div class="ex-tools"></div><div class="hint-box" hidden></div><div class="feedback" hidden></div></div>`;
    cardEl.innerHTML = html;
    container.appendChild(cardEl);
    const ansBox = cardEl.querySelector('.ex-answer'), tools = cardEl.querySelector('.ex-tools');
    const fb = cardEl.querySelector('.feedback'), hintBox = cardEl.querySelector('.hint-box');
    let getAnswer, editor = null, choiceVal = null, answered = false, usedHint = false;
    const submit = () => {
      if (answered && feedback) return;
      const a = getAnswer();
      if (feedback && (a == null || a === '' || (a.atoms && !a.atoms.length))) { toast(`${I('alert', 18)} Primero escribe o dibuja tu respuesta.`, 'error'); return; }
      if (feedback) {
        const r = ex.check(a);
        answered = true;
        if (usedHint && r.score >= 1) r.score = 0.8;
        r.usedHint = usedHint;
        let xp = 0;
        if (opts.onAnswered) xp = opts.onAnswered(r, a) || 0;
        showResult(r, xp);
      } else if (opts.onAnswered) opts.onAnswered(null, a);
    };
    const showResult = (r, xp = 0) => {
      const kind = r.score >= 1 ? 'ok' : r.score > 0 ? 'partial' : 'bad';
      fb.hidden = false; fb.className = 'feedback ' + kind;
      const pick = a => a[Math.floor(Math.random() * a.length)];
      const title = r.revealed ? 'Solución' : kind === 'ok' ? pick(PRAISE) : kind === 'partial' ? 'Parcialmente correcto' : pick(OOPS);
      let s = `<div class="fb-head">${SQ.Visuals.fbIcon(r.revealed ? 'partial' : kind)}<div><div class="fb-title">${title}</div><div class="fb-msg">${esc(r.feedback)}</div></div>${xp > 0 ? `<span class="fb-xp">+${xp} XP</span>` : ''}</div>`;
      let sol = ex.solution || '';
      if (ex.solutionMols) sol += `<div class="mol-row">${ex.solutionMols.map(m => `<div class="mol-card">${SQ.Render.svg(m.mol, { maxW: 340, maxH: 230 })}<div class="cap">${esc(SQ.Namer.name(m.mol).name || '')}</div></div>`).join('')}</div>`;
      if (ex.solutionReaction) sol += `<div class="equation-wrap">${SQ.Render.reaction(ex.solutionReaction, { maxW: 230, maxH: 170 })}</div>`;
      if (sol) s += kind === 'ok' && !r.revealed ? `<details class="acc" style="margin-top:12px"><summary>${I('book', 17)} Ver explicación <span class="chev">${I('chevDown', 16)}</span></summary><div class="acc-body solution">${sol}</div></details>` : `<div class="solution-box"><div class="lbl">${I('bulb', 15)} Solución paso a paso</div><div class="solution">${sol}</div></div>`;
      s += `<div class="next-row"></div>`;
      fb.innerHTML = s;
      cardEl.querySelectorAll('.choice').forEach(b => { if (ex.answer === b.dataset.v) b.classList.add('right'); else if (choiceVal === b.dataset.v) b.classList.add('wrong'); b.disabled = true; });
      const inp = cardEl.querySelector('.answer-row .input'); if (inp) { inp.disabled = true; inp.classList.add(kind === 'ok' ? 'valid' : 'invalid'); }
      cardEl.querySelectorAll('.answer-row .btn, .ex-tools .btn').forEach(b => b.disabled = true);
      if (kind === 'ok' && !r.revealed) SQ.Visuals.confetti(fb.querySelector('.fb-icon'));
      requestAnimationFrame(() => fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    };
    switch (ex.answerType) {
      case 'choice': {
        const wrap = document.createElement('div'); wrap.className = 'choices';
        ex.options.forEach((o, i) => {
          const b = document.createElement('button'); b.className = 'choice'; b.dataset.v = o.text; b.innerHTML = `<span class="letter">${'ABCDEF'[i]}</span><span>${o.text}</span>`;
          if (opts.answerState && opts.answerState === o.text) b.classList.add('picked');
          b.onclick = () => { choiceVal = o.text; wrap.querySelectorAll('.choice').forEach(x => x.classList.remove('picked')); b.classList.add('picked'); submit(); };
          wrap.appendChild(b);
        });
        ansBox.appendChild(wrap);
        getAnswer = () => choiceVal;
        if (opts.answerState) choiceVal = opts.answerState;
        break;
      }
      case 'draw': {
        const holder = document.createElement('div'); holder.className = 'mini-editor';
        ansBox.appendChild(holder);
        editor = new SQ.Editor(holder, { compact: true, onChange: () => { if (!feedback && opts.onAnswered) opts.onAnswered(null, editor.getMolecule()); } });
        if (opts.answerState && opts.answerState.atoms) editor.setMolecule(opts.answerState);
        if (feedback) {
          const row = document.createElement('div'); row.className = 'answer-row'; row.style.justifyContent = 'flex-end';
          const b = document.createElement('button'); b.className = 'btn primary lg'; b.innerHTML = `${I('check')} Comprobar`; b.onclick = submit; row.appendChild(b);
          ansBox.appendChild(row);
        }
        getAnswer = () => editor.getMolecule();
        break;
      }
      default: {
        const row = document.createElement('div'); row.className = 'answer-row';
        const wrap = document.createElement('div'); wrap.className = 'input-wrap'; wrap.style.flex = '1';
        const inp = document.createElement('input');
        inp.className = 'input lg'; inp.autocomplete = 'off'; inp.spellcheck = false;
        inp.placeholder = ex.answerType === 'number' ? 'Tu resultado, ej. 2.45' : ex.answerType === 'name' ? 'Nombre, ej. 3-metil-2-pentanol' : 'Tu respuesta';
        if (ex.answerType === 'number') inp.inputMode = 'decimal';
        if (opts.answerState != null) inp.value = opts.answerState;
        const state = document.createElement('span'); state.className = 'state';
        wrap.appendChild(inp); wrap.appendChild(state);
        // validación en vivo (solo de forma, nunca revela la respuesta)
        const live = () => {
          const v = inp.value.trim(); state.innerHTML = ''; state.className = 'state'; inp.classList.remove('invalid', 'valid');
          if (!v) return;
          if (ex.answerType === 'number') {
            const n = SQ.Generators.parseNumber(v);
            if (n == null || isNaN(n)) { inp.classList.add('invalid'); state.innerHTML = `${I('alert', 15)} no es un número`; }
            else { state.classList.add('ok'); state.innerHTML = `${I('check', 15)} ${SQ.Gases ? SQ.Gases.fmt(n, 4) : n}`; }
          } else if (ex.answerType === 'name' && SQ.Parser) {
            const p = SQ.Parser.parse(v);
            if (p.ok) { state.classList.add('ok'); state.innerHTML = `${I('check', 15)} ${p.mol.formula()}`; }
            else { state.innerHTML = `${I('pencil', 15)} nombre incompleto`; }
          }
        };
        inp.onkeydown = e => { if (e.key === 'Enter') submit(); };
        inp.oninput = () => { live(); if (!feedback && opts.onAnswered) opts.onAnswered(null, inp.value); };
        row.appendChild(wrap);
        if (ex.unit) { const u = document.createElement('span'); u.className = 'unit'; u.innerHTML = ex.unit; row.appendChild(u); }
        if (feedback) { const b = document.createElement('button'); b.className = 'btn primary lg'; b.innerHTML = `${I('check')} Comprobar`; b.onclick = submit; row.appendChild(b); }
        ansBox.appendChild(row);
        if (ex.answerType === 'number') ansBox.insertAdjacentHTML('beforeend', `<div class="hint">${I('info', 14)} Acepta punto o coma decimal y notación 6.022e23 o 6.022x10^23 · tolerancia ±2 %</div>`);
        if (ex.answerType === 'name') ansBox.insertAdjacentHTML('beforeend', `<div class="hint">${I('info', 14)} Mientras escribes verás si el nombre corresponde a una estructura válida (y su fórmula).</div>`);
        getAnswer = () => inp.value;
        live();
        setTimeout(() => { if (opts.autofocus !== false) inp.focus({ preventScroll: true }); }, 60);
      }
    }
    if (feedback) {
      const hint = SQ.Visuals.hintFor(ex);
      if (hint) {
        const hb = document.createElement('button'); hb.className = 'btn ghost sm'; hb.innerHTML = `${I('bulb', 16)} Pista`;
        hb.onclick = () => { usedHint = true; hintBox.hidden = false; hintBox.innerHTML = `${I('bulb', 18)}<div>${hint}<div class="small muted" style="margin-top:4px">Usar la pista da 80 % de los puntos.</div></div>`; hb.disabled = true; };
        tools.appendChild(hb);
      }
      const show = document.createElement('button'); show.className = 'btn ghost sm'; show.innerHTML = `${I('eye', 16)} Ver solución`;
      show.onclick = () => { if (!answered) { answered = true; const r = { score: 0, correct: false, revealed: true, feedback: 'Revisa la solución y genera otro ejercicio similar para practicar.' }; if (opts.onAnswered) opts.onAnswered(r, null); showResult(r); } };
      tools.appendChild(show);
    }
    return { getAnswer: () => getAnswer(), check: () => ex.check(getAnswer()), showResult, editor, card: cardEl };
  }

  /** Practicador de un tema: HUD con aciertos, racha, XP y meta diaria; selector visual de tipo y nivel. */
  function Runner(container, topic, opts = {}) {
    const gens = SQ.Generators.GEN[topic];
    const t = theme(topic);
    container.innerHTML = `<div class="runner" style="--tc:${t.color}">
      <div class="practice-hud">
        <div class="row" style="margin:0;gap:12px">${SQ.Badge(topic, 46)}<div><b>${esc(SQ.Generators.TOPICS[topic].name)}</b><div class="small muted">Ejercicios generados al momento · nunca se repiten</div></div></div>
        <div class="hud-stats" style="justify-content:center">
          <div class="hud-stat"><b class="st-ok">0/0</b><span>Aciertos</span></div>
          <div class="hud-stat flame"><b class="st-streak">0</b><span>Racha</span></div>
          <div class="hud-stat xp"><b class="st-xp">0</b><span>XP sesión</span></div>
        </div>
        <div class="goal" style="min-width:180px"><div class="row" style="justify-content:space-between"><span>${I('target', 14)} Meta de hoy</span><span class="g-txt"></span></div><div class="bar"><i class="g-bar"></i></div></div>
      </div>
      <div class="row wrap" style="justify-content:space-between;margin-bottom:12px">
        <div class="kind-picker" style="margin:0"><button class="chip-btn" data-k="">${I('dice', 15)} Mezcla</button>${gens.map(g => `<button class="chip-btn" data-k="${g.id}">${esc(g.label)}</button>`).join('')}</div>
        <div class="seg level">${LEVELS.map(l => `<button data-l="${l[0]}">${lvlBars(l[2])} ${l[1]}</button>`).join('')}</div>
      </div>
      <div class="runner-body"></div>
    </div>`;
    const body = container.querySelector('.runner-body');
    let kind = opts.kind || '', level = settings.level;
    let ok = 0, tot = 0, st = 0, xpS = 0;
    const paint = () => {
      container.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('active', b.dataset.k === kind));
      container.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('active', b.dataset.l === level));
      container.querySelector('.st-ok').textContent = `${ok}/${tot}`;
      container.querySelector('.st-streak').innerHTML = `${st}${st >= 3 ? ' ' + I('flame', 16) : ''}`;
      container.querySelector('.st-xp').textContent = xpS;
      const d = progress.days[today()] || 0, g = settings.goal || 10;
      container.querySelector('.g-txt').textContent = `${Math.min(d, g)}/${g}`;
      container.querySelector('.g-bar').style.width = Math.min(100, d / g * 100) + '%';
    };
    const next = () => {
      body.innerHTML = '<div class="loading"><div class="spinner"></div> Generando ejercicio…</div>';
      setTimeout(() => {
        let ex;
        try { ex = SQ.Generators.generate(topic, kind || null, level); }
        catch (e) { body.innerHTML = `<div class="alert error">${I('alert')} <div>No se pudo generar el ejercicio: ${esc(e.message)}. Intenta de nuevo.</div></div>`; return; }
        const r0 = renderExercise(body, ex, { level, onAnswered: (r, a) => {
          tot++; if (r.score >= 1) { ok++; st++; } else st = 0;
          const xp = record(topic, ex.kindId, r.score, Math.min(10, (st - 1) * 2), { ex, result: r, answer: a, level });
          xpS += xp; paint();
          setTimeout(() => {
            const row = r0.card.querySelector('.next-row');
            const nb = document.createElement('button'); nb.className = 'btn primary lg'; nb.innerHTML = `Siguiente ejercicio ${I('arrowRight')}`; nb.onclick = next;
            row.appendChild(nb);
            if (st >= 3 && r.score >= 1) row.insertAdjacentHTML('afterbegin', `<span class="chip warn">${I('flame', 14)} ¡Racha de ${st}! +${Math.min(10, (st - 1) * 2)} XP extra</span>`);
            nb.focus({ preventScroll: true });
          }, 0);
          return xp;
        } });
      }, 30);
    };
    container.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; paint(); next(); });
    container.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { level = b.dataset.l; settings.level = level; saveSettings(); paint(); next(); });
    paint(); next();
  }

  // ------------------------------------------------------------------ bloques vivos dentro de la teoría
  const SYN = { nitracion: ['benceno_nitracion', {}], bromacion: ['benceno_halogenacion', { X: 'Br' }], cloracion: ['benceno_halogenacion', { X: 'Cl' }], sulfonacion: ['benceno_sulfonacion', {}] };
  const rxCache = new Map();
  function runCatalog(id, mols, opts) { const r = SQ.Reactions.CATALOG.find(x => x.id === id); return r ? r.fn(mols, opts || {}) : { ok: false, error: 'Reacción desconocida' }; }
  /** Dibuja los bloques data-rx, data-syn y data-mol que estén visibles (no dentro de un <details> cerrado). */
  function hydrate(rootEl) {
    if (!rootEl || !SQ.Reactions) return;
    rootEl.querySelectorAll('[data-rx]:not([data-done]), [data-syn]:not([data-done]), [data-mol]:not([data-done])').forEach(n => {
      const closed = n.closest('details:not([open])'); if (closed) return;
      n.dataset.done = '1';
      try {
        if (n.dataset.mol) {
          const p = SQ.Parser.parse(n.dataset.mol);
          n.className += ' mol-card';
          n.innerHTML = p.ok ? `${SQ.Render.svg(p.mol, { maxW: 170, maxH: 120 })}<div class="cap">${esc(n.dataset.mol)}</div>` : '';
          return;
        }
        if (n.dataset.syn) {
          let mol = SQ.Parser.parse('benceno').mol; let html = '';
          n.dataset.syn.split(',').forEach((k, i) => {
            const [id, o] = SYN[k]; const r = runCatalog(id, [mol], o);
            html += `<div class="rg-step"><span class="sn">${i + 1}</span>${SQ.Render.reaction(r, { maxW: 150, maxH: 120 })}</div>`;
            mol = r.products.find(x => x.mol).mol;
          });
          n.innerHTML = html; return;
        }
        const key = n.dataset.rx + '|' + n.dataset.ex + '|' + n.dataset.opts;
        let r = rxCache.get(key);
        if (!r) {
          const names = n.dataset.ex ? n.dataset.ex.split('|') : [];
          const mols = names.map(x => SQ.Parser.parse(x).mol);
          r = runCatalog(n.dataset.rx, mols, JSON.parse(n.dataset.opts || '{}'));
          rxCache.set(key, r);
        }
        n.innerHTML = r.ok === false ? '' : SQ.Render.reaction(r, { maxW: 170, maxH: 130 });
      } catch (e) { n.innerHTML = ''; }
    });
  }
  document.addEventListener('toggle', e => { if (e.target.tagName === 'DETAILS' && e.target.open) hydrate(e.target); }, true);

  // ------------------------------------------------------------------ navegación
  const NAV = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'constructor', label: 'Laboratorio molecular' },
    { group: 'Repaso · Química II' },
    { id: 'nomenclatura', label: 'Nomenclatura' },
    { id: 'isomeria', label: 'Isomería' },
    { group: 'Unidad 1 · Reacciones orgánicas' },
    { id: 'mecanismos', label: 'Tipos y mecanismos' },
    { id: 'reacciones', label: 'Simulador de reacciones' },
    { id: 'benceno', label: 'Benceno' },
    { group: 'Unidad 2' },
    { id: 'gases', label: 'Estado gaseoso' },
    { group: 'Unidad 3' },
    { id: 'disoluciones', label: 'Disoluciones' },
    { group: 'Evaluación' },
    { id: 'practica', label: 'Práctica por tema' },
    { id: 'examen', label: 'Exámenes y simulacros' },
    { id: 'progreso', label: 'Mi progreso' },
    { group: 'Consulta' },
    { id: 'teoria', label: 'Guía de estudio' },
    { id: 'tabla', label: 'Tabla periódica' },
    { group: 'Cuenta' },
    { id: 'cuenta', label: 'Mi cuenta' }
  ];
  const UNIT_OF = {}; { let g = ''; NAV.forEach(n => { if (n.group) g = n.group; else UNIT_OF[n.id] = g; }); }
  const views = {};
  function registerView(id, fn) { views[id] = fn; }

  function buildShell() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <aside class="sidebar">
        <a class="brand" href="#/inicio" style="color:inherit;text-decoration:none"><div class="brand-logo">${I('atom', 22)}</div><div><b>Química III Lab</b><small>Estudio interactivo · NMS IPN</small></div></a>
        <nav class="nav">${NAV.map(n => n.group ? `<div class="nav-group">${n.group}</div>` : `<a href="#/${n.id}" data-id="${n.id}" style="--tc:${theme(n.id).color}"><span class="nic">${I(theme(n.id).icon, 17)}</span>${n.label}</a>`).join('')}</nav>
        <div class="side-foot">
          <span class="lbl">Tipo de fórmula</span>
          <div class="seg" id="set-mode"><button data-m="condensed" data-tip="CH₃–CH₂–OH">Semidesarr.</button><button data-m="full" data-tip="Todos los enlaces">Desarr.</button><button data-m="skeletal" data-tip="Zigzag sin H">Esqueleto</button></div>
          <button class="btn ghost sm" id="set-theme"></button>
        </div>
      </aside>
      <div class="main">
        <header class="topbar"><button class="ibtn menu-btn" id="menu-btn" aria-label="Menú">${I('menu')}</button><div class="crumb" id="crumb"></div><div class="hud-mini"></div></header>
        <main id="view" class="view"></main>
      </div>`;
    const paintSet = () => {
      document.querySelectorAll('#set-mode button').forEach(b => b.classList.toggle('active', b.dataset.m === settings.mode));
      document.getElementById('set-theme').innerHTML = settings.theme === 'dark' ? `${I('sun', 16)} Tema claro` : `${I('moon', 16)} Tema oscuro`;
    };
    document.querySelectorAll('#set-mode button').forEach(b => b.onclick = () => { settings.mode = b.dataset.m; saveSettings(); paintSet(); route(); });
    document.getElementById('set-theme').onclick = () => { settings.theme = settings.theme === 'dark' ? 'light' : 'dark'; saveSettings(); paintSet(); };
    document.getElementById('menu-btn').onclick = () => document.body.classList.toggle('nav-open');
    document.body.addEventListener('click', e => { if (document.body.classList.contains('nav-open') && (e.target.closest('.nav a') || !e.target.closest('.sidebar, #menu-btn'))) document.body.classList.remove('nav-open'); });
    paintSet(); updateHud();
    if (SQ.Cloud) { SQ.Cloud.on(() => updateHud()); SQ.Cloud.init(); }
  }

  function route() {
    const hash = location.hash.replace(/^#\/?/, '') || 'inicio';
    const [id, ...rest] = hash.split('/');
    const view = views[id] ? id : 'inicio';
    document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.dataset.id === view));
    const nav = NAV.find(n => n.id === view);
    const t = theme(view);
    document.getElementById('crumb').innerHTML = `<span style="color:${t.color};display:inline-flex">${I(t.icon, 18)}</span>${UNIT_OF[view] ? `<span class="muted">${UNIT_OF[view]}</span><span class="muted">${I('chevRight', 14)}</span>` : ''}<span>${nav ? nav.label : ''}</span>`;
    document.querySelectorAll('.atom-tip, .ctx-menu').forEach(x => x.remove());
    updateHud();
    const el = document.getElementById('view');
    el.innerHTML = '';
    el.className = 'view view-' + view;
    el.style.setProperty('--tc', t.color);
    window.scrollTo(0, 0);
    try { views[view](el, rest.map(decodeURIComponent)); }
    catch (e) { console.error(e); el.innerHTML = `<div class="alert error">${I('alert')}<div>Error al mostrar la sección: ${esc(e.message)}</div></div>`; }
  }

  function start() {
    applySettings();
    buildShell();
    let pend = false;
    new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; hydrate(document.getElementById('view')); }); }).observe(document.getElementById('view'), { childList: true, subtree: true });
    window.addEventListener('hashchange', route);
    route();
  }

  SQ.App = { settings, saveSettings, store, progress, saveProgress, useCloudProgress, useGuestProgress, isCloud: () => cloudMode, record, streak, levelInfo, updateHud, toast, modal, tabs, pageHead, card, molCard, openInBuilder, renderExercise, Runner, registerView, start, hydrate, esc, NAV, route, pendingMol: null, LEVELS, lvlBars };
})(typeof window !== 'undefined' ? window : globalThis);
