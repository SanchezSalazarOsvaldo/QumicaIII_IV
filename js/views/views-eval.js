/* Vistas: práctica por tema y exámenes / simulacros. */
(function (root) {
  const SQ = root.SQ;
  const A = SQ.App, esc = A.esc;
  const T = () => SQ.Generators.TOPICS;
  const I = (n, z, o) => SQ.Icon(n, Object.assign({ size: z || 18 }, o || {}));
  const col = id => (SQ.Themes[id] || SQ.Themes.inicio).color;

  // ------------------------------------------------------------------ PRÁCTICA
  A.registerView('practica', (el, params) => {
    const topic = params[0];
    if (topic === 'repaso') return smartReview(el);
    if (topic && SQ.Generators.GEN[topic]) {
      const t = T()[topic];
      el.insertAdjacentHTML('beforeend', `<a class="btn ghost sm" href="#/practica" style="margin-bottom:12px">${I('arrowLeft', 16)} Todos los temas</a>`);
      el.style.setProperty('--tc', col(topic));
      const run = document.createElement('div'); el.appendChild(run);
      A.Runner(run, topic, { kind: params[1] });
      return;
    }
    A.pageHead(el, 'practica', 'Práctica por tema', 'Elige un tema (o un tipo de ejercicio). Moléculas, reactivos y valores se crean al momento: nunca verás dos ejercicios iguales.');
    const d = A.progress.days[A.today()] || 0, g = A.settings.goal || 10;
    el.insertAdjacentHTML('beforeend', `<div class="practice-hud" style="--tc:${col('practica')}">
        <div class="row" style="margin:0;gap:12px">${SQ.Visuals.ring(Math.min(1, d / g), 52, `${Math.min(d, g)}/${g}`, 'var(--brand)', 5)}<div><b>Meta de hoy</b><div class="small muted">${d >= g ? '¡Meta cumplida! Sigue sumando XP.' : `Te faltan ${g - d} ejercicios`}</div></div></div>
        <div class="hud-stats" style="justify-content:center"><div class="hud-stat flame"><b>${A.streak()}</b><span>Días seguidos</span></div><div class="hud-stat xp"><b>${A.progress.xp || 0}</b><span>XP total</span></div><div class="hud-stat"><b>${A.levelInfo().lvl}</b><span>Nivel</span></div></div>
        <div class="field"><label>Meta diaria</label><div class="seg" id="goal">${[5, 10, 20, 30].map(x => `<button data-g="${x}" class="${x === g ? 'active' : ''}">${x}</button>`).join('')}</div></div></div>
      ${todayCards()}<div class="section-title">${I('grid', 20)}<h2>Por tema</h2></div><div class="topic-grid" style="grid-template-columns:repeat(auto-fill,minmax(320px,1fr))">${Object.entries(T()).map(([id, t]) => {
        const p = A.progress.topics[id]; const pc = p && p.attempts ? p.points / p.attempts : 0;
        return `<div class="tcard" style="--tc:${col(id)};flex-direction:column;cursor:default"><div class="row" style="margin:0;gap:12px;align-items:flex-start">${SQ.Badge(id, 46)}<div class="tc-body"><span class="tc-unit">${esc(t.unit)}</span><b>${esc(t.name)}</b><p>${p ? p.attempts : 0} intentos · ${p ? p.correct : 0} correctos</p></div>${SQ.Visuals.ring(pc, 46, Math.round(pc * 100) + '%', 'var(--brand)', 5)}</div>
          <div class="kind-picker" style="margin:4px 0 0">${SQ.Generators.GEN[id].map(gg => `<a class="chip-btn" href="#/practica/${id}/${gg.id}">${esc(gg.label)}</a>`).join('')}</div>
          <a class="btn tc" href="#/practica/${id}" style="margin-top:8px">${I('play', 16)} Practicar mezcla</a></div>`;
      }).join('')}</div>`);
    el.querySelectorAll('#goal button').forEach(b => b.onclick = () => { A.settings.goal = +b.dataset.g; A.saveSettings(); A.route(); });
  });

  // ------------------------------------------------------------------ EXÁMENES
  const PRESETS = [
    { id: 'u1', label: 'Unidad 1 · Reacciones orgánicas', topics: ['mecanismos', 'hidrocarburos', 'oxigenados', 'benceno'], n: 15, time: 45, theme: 'reacciones' },
    { id: 'u2', label: 'Unidad 2 · Estado gaseoso', topics: ['gases'], n: 10, time: 40, theme: 'gases' },
    { id: 'u3', label: 'Unidad 3 · Disoluciones', topics: ['disoluciones'], n: 10, time: 40, theme: 'disoluciones' },
    { id: 'rep', label: 'Diagnóstico de repaso (Química II)', topics: ['nomenclatura', 'isomeria'], n: 12, time: 30, theme: 'nomenclatura' },
    { id: 'final', label: 'Examen final (todo el curso)', topics: Object.keys(SQ.Generators.TOPICS), n: 25, time: 90, theme: 'examen' },
    { id: 'rapido', label: 'Repaso rápido', topics: Object.keys(SQ.Generators.TOPICS), n: 5, time: 0, theme: 'practica' }
  ];

  A.registerView('examen', el => {
    A.pageHead(el, 'examen', 'Exámenes y simulacros', 'Simulacros cronometrados con calificación sobre 10, desglose por tema y revisión de cada respuesta.');
    const opts = { n: 10, lv: 'medio', tm: 30, md: 'sim' };
    const seg = (id, list) => `<div class="seg" id="${id}">${list.map(([v, l]) => `<button data-v="${v}" class="${String(v) === String(opts[id]) ? 'active' : ''}">${l}</button>`).join('')}</div>`;
    el.insertAdjacentHTML('beforeend', `<div class="section-title">${I('zap', 20)}<h2>Simulacros listos</h2></div>
      <div class="preset-grid">${PRESETS.map(p => `<button class="preset" data-p="${p.id}" style="--tc:${col(p.theme)}">${SQ.Badge(p.theme, 40)}<b>${esc(p.label)}</b><div class="meta"><span>${I('list' in SQ.Icons ? 'list' : 'exam', 14)} ${p.n} preguntas</span><span>${I('clock', 14)} ${p.time ? p.time + ' min' : 'sin límite'}</span></div></button>`).join('')}</div>
      <div class="section-title" style="margin-top:24px">${I('sliders', 20)}<h2>Examen personalizado</h2></div>
      <div class="card"><div class="field"><label>Temas incluidos</label></div><div class="topic-checks">${Object.entries(T()).map(([id, t]) => `<label class="tcheck on" style="--tc:${col(id)}"><input type="checkbox" value="${id}" checked><span class="box">${I('check', 14)}</span>${I((SQ.Themes[id] || {}).icon || 'atom', 16)} ${esc(t.name)}</label>`).join('')}</div>
        <div class="grid2" style="gap:14px">
          <div class="field"><label>Número de preguntas</label>${seg('n', [5, 10, 15, 20, 30].map(x => [x, x]))}</div>
          <div class="field"><label>Nivel</label>${seg('lv', [['facil', 'Básico'], ['medio', 'Intermedio'], ['dificil', 'Avanzado'], ['mixto', 'Mixto']])}</div>
          <div class="field"><label>Tiempo</label>${seg('tm', [[0, 'Libre'], [15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '60 min'], [90, '90 min']])}</div>
          <div class="field"><label>Modo</label>${seg('md', [['sim', `${I('exam', 15)} Simulacro`], ['guia', `${I('bulb', 15)} Guiado`]])}<div class="hint" id="mdh"></div></div>
        </div>
        <label class="check-row" style="margin-top:12px"><input type="checkbox" id="nodraw"> Excluir preguntas de dibujar estructuras</label>
        <button class="btn primary lg" id="start" style="margin-top:12px">${I('play')} Comenzar examen</button></div>
      <div class="section-title" style="margin-top:24px">${I('clock', 20)}<h2>Exámenes anteriores</h2></div>
      <div class="card">${A.progress.exams.length ? `<table class="tbl">${A.progress.exams.slice(-8).reverse().map(e => `<tr><td>${new Date(e.date).toLocaleDateString()}</td><td>${esc(e.label || '')}</td><td>${e.total} preguntas</td><td><span class="chip ${e.grade >= 8 ? 'ok' : e.grade >= 6 ? 'warn' : 'bad'}">${e.grade.toFixed(1)}</span></td></tr>`).join('')}</table>` : `<div class="empty">${I('exam', 40, { sw: 1.4 })}<p>Aún no hay exámenes registrados.</p></div>`}</div>`);
    const mdh = () => { el.querySelector('#mdh').textContent = opts.md === 'sim' ? 'Calificación al final, como en el examen real.' : 'Retroalimentación y solución después de cada pregunta.'; };
    ['n', 'lv', 'tm', 'md'].forEach(id => el.querySelector('#' + id).onclick = e => { const b = e.target.closest('button'); if (!b) return; opts[id] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; el.querySelectorAll(`#${id} button`).forEach(x => x.classList.toggle('active', x === b)); mdh(); });
    mdh();
    el.querySelectorAll('.tcheck input').forEach(c => c.onchange = () => c.closest('.tcheck').classList.toggle('on', c.checked));
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const p = PRESETS.find(x => x.id === b.dataset.p); runExam(el, { topics: p.topics, n: p.n, level: 'mixto', time: p.time, mode: 'sim', label: p.label, preset: p.id, nodraw: false }); });
    el.querySelector('#start').onclick = () => {
      const topics = [...el.querySelectorAll('.tcheck input:checked')].map(x => x.value);
      if (!topics.length) { A.toast(`${I('alert')} Elige al menos un tema`, 'error'); return; }
      runExam(el, { topics, n: opts.n, level: opts.lv, time: opts.tm, mode: opts.md, label: 'Personalizado', nodraw: el.querySelector('#nodraw').checked });
    };
  });

  function buildQuestions(cfg) {
    const qs = [];
    const levels = ['facil', 'medio', 'dificil'];
    const order = [];
    for (let i = 0; i < cfg.n; i++) order.push(cfg.topics[i % cfg.topics.length]);
    order.sort(() => Math.random() - 0.5);
    const usedKinds = {};
    for (const topic of order) {
      let ex = null;
      for (let t = 0; t < 8 && !ex; t++) {
        const kinds = SQ.Generators.GEN[topic].filter(g => !(cfg.nodraw && /dibuj/.test(g.id + g.label)));
        const used = usedKinds[topic] || [];
        const fresh = kinds.filter(k => !used.includes(k.id));
        const pool = fresh.length ? fresh : kinds;
        const g = pool[Math.floor(Math.random() * pool.length)];
        const lv = cfg.level === 'mixto' ? levels[Math.floor(Math.random() * 3)] : cfg.level;
        try { ex = SQ.Generators.generate(topic, g.id, lv); ex._level = lv; (usedKinds[topic] = used).push(g.id); } catch (e) { ex = null; }
      }
      if (ex) qs.push({ ex, answer: null, result: null });
    }
    return qs;
  }
  const answered = q => !(q.answer == null || q.answer === '' || (q.answer.atoms && !q.answer.atoms.length) || (Array.isArray(q.answer) && !q.answer.some(Boolean)));

  function runExam(el, cfg) {
    el.innerHTML = `<div class="loading"><div class="spinner"></div> Generando examen…</div>`;
    setTimeout(() => {
      const qs = buildQuestions(cfg);
      const t0 = Date.now();
      let cur = 0, timer = null, finished = false;
      el.innerHTML = `<div class="exam"><div class="exam-bar card">${SQ.Badge('examen', 36)}<div style="min-width:0"><b>${esc(cfg.label)}</b><div class="small muted">${cfg.mode === 'guia' ? 'Modo guiado' : 'Simulacro'} · <span id="cnt"></span></div></div><div class="pills"></div><span class="clock" id="clk"></span><button class="btn danger sm" id="fin">${I('check', 16)} Calificar</button><div class="bar exam-progress" style="flex-basis:100%"><i id="prog"></i></div></div>
        <div id="q" style="margin:14px 0"></div><div class="row" style="justify-content:space-between"><button class="btn" id="prev">${I('arrowLeft')} Anterior</button><button class="btn primary" id="next"></button></div></div>`;
      const pills = el.querySelector('.pills');
      const drawPills = () => {
        pills.innerHTML = qs.map((q, i) => `<button class="qpill ${i === cur ? 'cur' : ''} ${answered(q) ? 'ans' : ''} ${q.result && cfg.mode === 'guia' ? (q.result.score >= 1 ? 'ok' : 'bad') : ''}" data-i="${i}">${i + 1}</button>`).join('');
        pills.querySelectorAll('.qpill').forEach(p => p.onclick = () => go(+p.dataset.i));
        const n = qs.filter(answered).length;
        el.querySelector('#cnt').textContent = `${n} de ${qs.length} respondidas`;
        el.querySelector('#prog').style.width = (n / qs.length * 100) + '%';
      };
      const show = () => {
        const q = qs[cur];
        const box = el.querySelector('#q');
        box.innerHTML = '';
        const r = A.renderExercise(box, q.ex, {
          feedback: cfg.mode === 'guia' && !q.result,
          answerState: q.answer, autofocus: true, level: q.ex._level,
          wildcard: q.result ? null : 'examen', wildcardUsed: q.wc, eliminated: q.elim, onWildcard: v => { q.wc = true; q.elim = v; },
          onAnswered: (res, a) => { q.answer = a; if (res) q.result = res; drawPills(); return 0; }
        });
        if (cfg.mode === 'guia' && q.result) r.showResult(q.result);
        box.querySelector('.ex-top .sp').insertAdjacentHTML('afterend', `<span class="chip">Pregunta ${cur + 1} / ${qs.length}</span>`);
        el.querySelector('#prev').disabled = cur === 0;
        el.querySelector('#next').innerHTML = cur === qs.length - 1 ? `${I('check')} Calificar` : `Siguiente ${I('arrowRight')}`;
        drawPills();
      };
      const go = i => { cur = Math.max(0, Math.min(qs.length - 1, i)); show(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
      el.querySelector('#prev').onclick = () => go(cur - 1);
      el.querySelector('#next').onclick = () => { if (cur === qs.length - 1) confirmFinish(); else go(cur + 1); };
      el.querySelector('#fin').onclick = confirmFinish;
      function confirmFinish() {
        const missing = qs.filter(q => !answered(q)).length;
        if (missing) A.modal('¿Terminar el examen?', `<div class="alert warn">${I('alert')}<div>Tienes <b>${missing}</b> pregunta(s) sin responder; contarán como incorrectas.</div></div>`, [{ label: 'Seguir respondiendo', cls: 'ghost' }, { label: 'Calificar', cls: 'primary', onClick: finish }]);
        else finish();
      }
      function finish() {
        if (finished) return; finished = true;
        clearInterval(timer);
        const secs = Math.round((Date.now() - t0) / 1000);
        let xp = 0;
        qs.forEach(q => { if (!q.result) { try { q.result = !answered(q) ? { score: 0, correct: false, feedback: 'Sin respuesta.' } : q.ex.check(q.answer); } catch (e) { q.result = { score: 0, feedback: 'Respuesta no válida.' }; } } xp += A.record(q.ex.topic, q.ex.kindId, q.result.score, 0, { skipCloud: true }); });
        if (SQ.Cloud) SQ.Cloud.recordExam(cfg, qs, t0, Date.now());
        const pts = qs.reduce((s, q) => s + q.result.score, 0);
        const grade = qs.length ? pts / qs.length * 10 : 0;
        A.progress.exams.push({ date: Date.now(), label: cfg.label, topics: cfg.topics, total: qs.length, points: pts, grade, seconds: secs });
        A.saveProgress();
        const byTopic = {};
        qs.forEach(q => { const b = byTopic[q.ex.topic] || (byTopic[q.ex.topic] = { n: 0, p: 0 }); b.n++; b.p += q.result.score; });
        const gc = grade >= 8 ? 'var(--ok)' : grade >= 6 ? 'var(--warn)' : 'var(--bad)';
        const R = 62, C = 2 * Math.PI * R;
        el.innerHTML = `<div class="card pad-lg"><div class="result-hero">
          <svg class="grade-ring" width="160" height="160" viewBox="0 0 160 160"><circle cx="80" cy="80" r="${R}" fill="none" stroke="var(--panel-3)" stroke-width="14"/><circle cx="80" cy="80" r="${R}" fill="none" stroke="${gc}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 80 80)" id="gr"/><text class="g" x="80" y="84" text-anchor="middle" fill="${gc}">${grade.toFixed(1)}</text><text class="l" x="80" y="106" text-anchor="middle">DE 10</text></svg>
          <div><h2 style="margin:0 0 4px">${grade >= 9 ? '¡Excelente!' : grade >= 8 ? '¡Muy bien!' : grade >= 6 ? 'Aprobado, sigue practicando' : 'Necesitas repasar'}</h2>
          <div class="row wrap" style="margin:8px 0 14px"><span class="chip">${I('check', 14)} ${pts.toFixed(1)} / ${qs.length} puntos</span><span class="chip gray">${I('clock', 14)} ${Math.floor(secs / 60)} min ${secs % 60} s</span><span class="chip warn">${I('star', 14)} +${xp} XP</span></div>
          <div class="bars" style="margin:0;max-width:520px">${Object.entries(byTopic).map(([t, b]) => `<div class="bar-row" style="grid-template-columns:170px 1fr 70px"><span>${esc(T()[t].name)}</span><div class="bar"><i style="width:${b.p / b.n * 100}%;background:${col(t)}"></i></div><a href="#/practica/${t}" class="small">${b.p.toFixed(1)}/${b.n}</a></div>`).join('')}</div>
          <div class="row wrap" style="margin-top:16px"><button class="btn primary" id="again">${I('refresh')} Nuevo examen</button><a class="btn ghost" href="#/progreso">${I('chart')} Mi progreso</a></div></div></div></div>
          <div class="section-title" style="margin-top:20px">${I('eye', 20)}<h2>Revisión</h2><span class="muted small">Toca una pregunta para ver la solución</span></div><div id="review"></div>`;
        requestAnimationFrame(() => setTimeout(() => { const g = el.querySelector('#gr'); if (g) { g.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)'; g.setAttribute('stroke-dashoffset', C * (1 - grade / 10)); } if (grade >= 8) SQ.Visuals.confetti(el.querySelector('.grade-ring'), 50); }, 60));
        el.querySelector('#again').onclick = () => A.route();
        const rv = el.querySelector('#review');
        qs.forEach((q, i) => {
          const k = q.result.score >= 1 ? 'ok' : q.result.score > 0 ? 'partial' : 'bad';
          const d = document.createElement('details'); d.className = 'review ' + k;
          const ans = q.answer && q.answer.atoms ? (q.answer.atoms.length ? SQ.Render.svg(q.answer, { maxW: 220, maxH: 140 }) : '—') : esc(!answered(q) ? '—' : Array.isArray(q.answer) ? q.answer.map(x => x || '–').join(' · ') : q.answer);
          d.innerHTML = `<summary><span class="rv-n">${i + 1}</span><span style="color:${k === 'ok' ? 'var(--ok)' : k === 'partial' ? 'var(--warn)' : 'var(--bad)'};display:inline-flex">${I(k === 'ok' ? 'check' : k === 'partial' ? 'alert' : 'x', 18)}</span>${esc(q.ex.title)} <span class="muted small">· ${esc(T()[q.ex.topic].name)}</span><span class="spacer"></span>${I('chevDown', 16)}</summary><div class="rv-body"><div class="ex-prompt" style="font-size:1rem">${q.ex.prompt}</div>${q.ex.mols ? `<div class="mol-row">${q.ex.mols.map(m => `<div class="mol-card">${SQ.Render.svg(m.mol, { maxW: 260, maxH: 170 })}</div>`).join('')}</div>` : ''}<div class="kv"><span>Tu respuesta</span><b>${ans}</b></div><div class="alert ${k === 'ok' ? 'ok' : k === 'partial' ? 'warn' : 'error'} sm">${I(k === 'ok' ? 'check' : 'info')}<div>${esc(q.result.feedback)}</div></div><div class="solution-box"><div class="lbl">${I('bulb', 15)} Solución</div><div class="solution">${q.ex.solution || ''}${q.ex.solutionMols ? `<div class="mol-row">${q.ex.solutionMols.map(m => `<div class="mol-card">${SQ.Render.svg(m.mol, { maxW: 260, maxH: 170 })}</div>`).join('')}</div>` : ''}${q.ex.solutionReaction ? SQ.Render.reaction(q.ex.solutionReaction, { maxW: 200, maxH: 140, strip: false }) : ''}</div></div></div>`;
          rv.appendChild(d);
        });
        window.scrollTo(0, 0);
      }
      if (cfg.time) {
        const end = t0 + cfg.time * 60000;
        const tick = () => { const left = Math.max(0, end - Date.now()); const m = Math.floor(left / 60000), s = Math.floor(left % 60000 / 1000); const c = el.querySelector('#clk'); if (!c) { clearInterval(timer); return; } c.innerHTML = `${I('clock', 16)} ${m}:${String(s).padStart(2, '0')}`; c.classList.toggle('low', left < 60000); if (!left) { A.toast(`${I('clock')} Se acabó el tiempo`); finish(); } };
        timer = setInterval(tick, 500); tick();
      } else el.querySelector('#clk').innerHTML = `${I('clock', 16)} libre`;
      window.addEventListener('hashchange', () => clearInterval(timer), { once: true });
      show();
    }, 30);
  }

  // ------------------------------------------------------------------ tarjetas "Hoy" (reto y repaso)
  SQ.Views.todayCards = () => todayCards();
  function todayCards() {
    const d = A.today(), done = (A.progress.challenges || {})[d];
    const weak = weakKinds().slice(0, 3).map(w => `${esc(T()[w.topic].name.split(':')[0])}: ${esc(w.label)}`);
    return `<div class="today-grid">
      <a class="today-card" href="#/reto"><div class="tc-ic">${I('calendar', 22)}</div><div><b>Reto diario</b><p>${done ? `Hoy: ${done.correct}/${done.total} · vuelve mañana` : '5 preguntas, las mismas para todos hoy. Hasta +40 XP y un comodín.'}</p></div><span class="chip ${done ? 'ok' : ''}">${done ? 'Hecho' : 'Pendiente'}</span></a>
      <a class="today-card" href="#/practica/repaso"><div class="tc-ic">${I('target', 22)}</div><div><b>Repaso inteligente</b><p>${weak.length ? 'Practica lo que más se te dificulta: ' + weak.join(' · ') : '10 ejercicios de los temas que menos has practicado.'}</p></div><span class="chip">10</span></a></div>`;
  }

  /** Tipos de ejercicio ordenados del más débil al más fuerte (los no practicados cuentan como débiles). */
  function weakKinds() {
    const out = [];
    Object.keys(SQ.Generators.GEN).forEach(topic => SQ.Generators.GEN[topic].forEach(g => {
      if (g.id === 'teoria') return;
      const k = ((A.progress.topics[topic] || {}).kinds || {})[g.id];
      const avg = k && k.attempts ? k.points / k.attempts : null;
      // puntaje de prioridad: no practicado = 0.45; si no, promedio con un poco de peso por pocos intentos
      const pr = avg == null ? 0.45 : avg + Math.min(0.25, k.attempts * 0.03);
      out.push({ topic, kind: g.id, label: g.label, pr, avg, attempts: k ? k.attempts : 0 });
    }));
    return out.sort((a, b) => a.pr - b.pr);
  }

  function smartReview(el) {
    el.insertAdjacentHTML('beforeend', `<a class="btn ghost sm" href="#/practica" style="margin-bottom:12px">${I('arrowLeft', 16)} Práctica</a>`);
    A.pageHead(el, 'practica', 'Repaso inteligente', 'Elegimos 10 ejercicios de los tipos que menos dominas o que no has practicado. Al final verás en qué mejoraste.');
    const pool = weakKinds().slice(0, 12);
    const plan = Array.from({ length: 10 }, (_, i) => pool[i % Math.max(1, Math.min(pool.length, 8))]);
    const box = document.createElement('div'); el.appendChild(box);
    const res = [];
    let i = 0;
    const bar = () => `<div class="exam-bar card" style="margin-bottom:12px"><b>Ejercicio ${Math.min(i + 1, plan.length)} de ${plan.length}</b><div class="bar exam-progress" style="flex:1"><i style="width:${i / plan.length * 100}%"></i></div><span class="chip">${res.filter(r => r.score >= 1).length} correctos</span></div>`;
    const next = () => {
      if (i >= plan.length) return summary();
      const p = plan[i];
      let ex; try { ex = SQ.Generators.generate(p.topic, p.kind, A.settings.level); } catch (e) { i++; return next(); }
      box.innerHTML = bar() + '<div id="ex"></div>';
      const r0 = A.renderExercise(box.querySelector('#ex'), ex, { onAnswered: (r, a) => {
        res.push({ p, score: r.score });
        const xp = A.record(ex.topic, ex.kindId, r.score, 0, { ex, result: r, answer: a, level: A.settings.level });
        setTimeout(() => { const row = r0.card.querySelector('.next-row'); const b = document.createElement('button'); b.className = 'btn primary lg'; b.innerHTML = i + 1 >= plan.length ? `${I('check')} Ver resumen` : `Siguiente ${I('arrowRight')}`; b.onclick = () => { i++; next(); }; row.appendChild(b); b.focus({ preventScroll: true }); }, 0);
        return xp;
      } });
    };
    const summary = () => {
      const ok = res.filter(r => r.score >= 1).length;
      const byKind = {};
      res.forEach(r => { const k = r.p.topic + '/' + r.p.kind; (byKind[k] = byKind[k] || { p: r.p, n: 0, s: 0 }); byKind[k].n++; byKind[k].s += r.score; });
      box.innerHTML = `<div class="card pad-lg"><div class="result-hero">${SQ.Visuals.ring(ok / Math.max(1, res.length), 130, `${ok}/${res.length}`, 'var(--brand)', 10)}<div><h2 style="margin:0 0 6px">${ok >= 8 ? '¡Gran repaso!' : ok >= 5 ? 'Vas mejorando' : 'Sigue practicando estos temas'}</h2><p class="muted">Cada repaso actualiza qué se te dificulta, así que el siguiente se adapta a ti.</p>
        <div class="bars" style="max-width:520px">${Object.values(byKind).map(k => `<div class="bar-row" style="grid-template-columns:220px 1fr 50px"><span>${esc(k.p.label)}</span><div class="bar"><i style="width:${k.s / k.n * 100}%;background:var(--brand)"></i></div><b>${Math.round(k.s / k.n * 100)} %</b></div>`).join('')}</div>
        <div class="row wrap" style="margin-top:14px"><button class="btn primary" id="again">${I('refresh')} Otro repaso</button><a class="btn ghost" href="#/progreso">${I('chart')} Mi progreso</a></div></div></div></div>`;
      box.querySelector('#again').onclick = () => A.route();
    };
    next();
  }

  // ------------------------------------------------------------------ RETO DIARIO
  /** Generador pseudoaleatorio con semilla: todos obtienen las mismas preguntas el mismo día. */
  function seeded(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function challengeQuestions(date) {
    const orig = Math.random;
    Math.random = seeded('q3lab-reto-' + date);
    try {
      const topics = Object.keys(SQ.Generators.GEN).sort(() => Math.random() - 0.5).slice(0, 5);
      return topics.map(t => {
        for (let k = 0; k < 12; k++) {
          try { const ex = SQ.Generators.generate(t, null, 'medio'); if (ex.answerType !== 'draw') return { ex, answer: null, result: null }; } catch (e) { /* otro intento */ }
        }
        return null;
      }).filter(Boolean);
    } finally { Math.random = orig; }
  }
  const nextMidnight = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d; };

  A.registerView('reto', el => {
    const date = A.today();
    A.pageHead(el, 'reto', 'Reto diario', `Cinco preguntas de distintos temas, iguales para todos los que juegan hoy (${new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}).`);
    const box = document.createElement('div'); el.appendChild(box);
    const done = (A.progress.challenges || {})[date];
    const history = () => {
      const days = []; const d = new Date(); d.setDate(d.getDate() - 13);
      for (let k = 0; k < 14; k++) { const key = A.localDate(d); days.push([key, (A.progress.challenges || {})[key], d.toLocaleDateString('es-MX', { weekday: 'narrow' })]); d.setDate(d.getDate() + 1); }
      return `<div class="ch-history">${days.map(([k, c, w]) => `<div class="ch-day ${c ? (c.correct === c.total ? 'perfect' : c.correct / c.total >= 0.8 ? 'good' : 'done') : ''}" title="${k}${c ? `: ${c.correct}/${c.total}` : ''}"><i>${c ? c.correct : ''}</i><span>${w}</span></div>`).join('')}</div>`;
    };
    if (done) {
      const tick = () => { const ms = nextMidnight() - new Date(); const h = Math.floor(ms / 36e5), m = Math.floor(ms % 36e5 / 6e4); const c = box.querySelector('#cd'); if (c) c.textContent = `${h} h ${m} min`; else clearInterval(iv); };
      box.innerHTML = `<div class="grid2"><div class="card"><div class="result-hero">${SQ.Visuals.ring(done.correct / done.total, 120, `${done.correct}/${done.total}`, 'var(--brand)', 10)}<div><h2 style="margin:0">${done.correct === done.total ? '¡Reto perfecto!' : 'Reto de hoy completado'}</h2><p class="muted">Ganaste <b>${A.challengeXp(done.correct, done.total)} XP</b>${done.correct / done.total >= 0.8 ? ' y <b>1 comodín</b>' : ''}. El siguiente reto se abre en <b id="cd"></b>.</p><a class="btn ghost sm" href="#/practica/repaso">${I('target', 15)} Mientras tanto, repaso inteligente</a></div></div></div>
        <div class="card"><div class="card-head"><span class="ch-ic">${I('calendar')}</span><h3>Últimos 14 días</h3></div>${history()}<p class="hint">Verde intenso = perfecto · verde = 4 o más · gris = jugado.</p></div></div>`;
      const iv = setInterval(tick, 30000); tick();
      return;
    }
    box.innerHTML = `<div class="grid2"><div class="card"><div class="card-head"><span class="ch-ic">${I('zap')}</span><h3>Cómo funciona</h3></div>
      <ul class="lv-list"><li>${I('target', 16)} 5 preguntas de temas distintos, generadas para este día.</li><li>${I('star', 16)} <b>+5 XP</b> por acierto y <b>+15 XP</b> extra si son perfectas.</li><li>${I('sparkles', 16)} Con 4 o 5 aciertos ganas <b>1 comodín</b>.</li><li>${I('bulb', 16)} No hay pistas, pero puedes usar tus comodines (tienes <b>${A.wildcards()}</b>).</li><li>${I('lock', 16)} Solo se juega una vez al día.</li></ul>
      <button class="btn primary lg" id="go" style="margin-top:10px">${I('play')} Empezar el reto</button></div>
      <div class="card"><div class="card-head"><span class="ch-ic">${I('calendar')}</span><h3>Últimos 14 días</h3></div>${history()}</div></div>`;
    box.querySelector('#go').onclick = () => play();
    function play() {
      const qs = challengeQuestions(date);
      const t0 = Date.now();
      let i = 0;
      const step = () => {
        if (i >= qs.length) return finish();
        const q = qs[i];
        box.innerHTML = `<div class="exam"><div class="exam-bar card"><b>Pregunta ${i + 1} de ${qs.length}</b><div class="pills">${qs.map((x, k) => `<span class="qpill ${k === i ? 'cur' : ''} ${x.result ? (x.result.score >= 1 ? 'ok' : 'bad') : ''}">${k + 1}</span>`).join('')}</div></div><div id="ex" style="margin-top:12px"></div></div>`;
        const r0 = A.renderExercise(box.querySelector('#ex'), q.ex, { hideLevel: true, noHints: true, wildcard: 'reto', onWildcard: () => { q.wc = true; }, onAnswered: (r, a) => {
          if (r.usedHint) { r.score = r.score >= 0.8 ? 1 : r.score; }
          q.answer = a; q.result = r;
          setTimeout(() => { const row = r0.card.querySelector('.next-row'); const b = document.createElement('button'); b.className = 'btn primary lg'; b.innerHTML = i + 1 >= qs.length ? `${I('check')} Ver resultado` : `Siguiente ${I('arrowRight')}`; b.onclick = () => { i++; step(); }; row.appendChild(b); b.focus({ preventScroll: true }); }, 0);
          return 0;
        } });
      };
      const finish = () => {
        const r = A.recordChallenge(date, qs, (Date.now() - t0) / 1000);
        if (r.correct === qs.length) setTimeout(() => SQ.Visuals.confetti(document.querySelector('.result-hero'), 40), 100);
        A.route();
      };
      step();
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
