/* Pestaña «Aprende»: lecciones por diapositivas (teoría → ejemplo → pregunta) y ejercicios resueltos tipo examen.
 * SQ.LessonUI.panel(body, topics, { onPractice }) */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const I = (n, s) => SQ.Icon ? SQ.Icon(n, { size: s || 18 }) : '';
  const A = () => SQ.App;
  const KIND = { idea: ['Concepto', 'bulb'], regla: ['Regla clave', 'star'], ver: ['Míralo', 'eye'], ejemplo: ['Ejemplo resuelto', 'pencil'], pregunta: ['Compruébalo', 'target'] };

  const done = () => (A() && A().store.get('lessons', {})) || {};
  const markDone = id => { const d = done(); d[id] = Date.now(); A().store.set('lessons', d); };
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  // ------------------------------------------------------------------ bloques visuales
  const molRow = (mols, nocap) => mols && mols.length ? `<div class="mol-row lz-mols">${mols.map(n => `<div data-mol="${esc(n)}"${nocap ? ' data-nocap="1"' : ''}></div>`).join('')}</div>` : '';
  const rxBlocks = rx => rx && rx.length ? rx.map(r => `<div class="equation-wrap lz-rx" data-rx="${esc(r.id)}" data-ex="${esc((r.ex || []).join('|'))}" data-opts="${esc(JSON.stringify(r.opts || {}))}"></div>`).join('') : '';
  const scene = v => v && SQ.Visuals ? `<div class="scene lz-scene">${SQ.Visuals.scene(v)}</div>` : '';
  const runRx = r => { const c = SQ.Reactions.CATALOG.find(x => x.id === r.id); return c.fn((r.ex || []).map(n => SQ.Parser.parse(n).mol), r.opts || {}); };

  // ------------------------------------------------------------------ inicio de la pestaña
  function panel(body, topics, opts = {}) {
    topics = [].concat(topics);
    const lessons = topics.flatMap(t => (SQ.Lessons[t] || []).map(l => Object.assign({ topic: t }, l)));
    const solved = topics.flatMap(t => (SQ.Solved[t] || []).map(s => Object.assign({ topic: t }, s)));
    const home = () => {
      const d = done(); const n = lessons.filter(l => d[l.id]).length;
      const next = lessons.find(l => !d[l.id]);
      const groups = {}; solved.forEach(s => { (groups[s.src + (s.src.startsWith('Libro') ? '' : ' · ' + s.topic)] = groups[s.src + (s.src.startsWith('Libro') ? '' : ' · ' + s.topic)] || []).push(s); });
      body.innerHTML = `<div class="lz-home">
        <div class="card lz-hero"><div class="lz-hero-txt"><span class="unit-tag">Método</span><h3>1 · Aprende &nbsp;→&nbsp; 2 · Mira un ejemplo &nbsp;→&nbsp; 3 · Practica</h3><p class="muted">Cada lección es corta: la regla, un dibujo, un ejemplo resuelto paso a paso y una pregunta para comprobar. Después pasa a la práctica.</p></div>
          <div class="lz-hero-ring">${SQ.Visuals ? SQ.Visuals.ring(lessons.length ? n / lessons.length : 0, 74, `${n}/${lessons.length}`) : ''}<small>lecciones</small></div></div>
        ${next ? `<button class="btn primary lg lz-go" data-l="${next.id}">${I('play', 18)} ${n ? 'Continuar' : 'Empezar'}: ${esc(next.title)}</button>` : `<div class="alert ok sm">${I('check')}<div>Terminaste todas las lecciones de este tema. Repásalas cuando quieras o resuelve los ejercicios tipo examen.</div></div>`}
        <div class="lz-path">${lessons.map((l, i) => `<button class="lz-card ${d[l.id] ? 'done' : ''}" data-l="${l.id}"><span class="lz-num">${d[l.id] ? I('check', 16) : i + 1}</span><span class="lz-ct"><b>${esc(l.title)}</b><small>${esc(l.goal)}</small></span><span class="lz-meta">${l.slides.length} pasos · ${l.mins} min</span></button>`).join('')}</div>
        ${solved.length ? `<div class="lz-sec"><h3>${I('exam', 19)} Ejercicios resueltos tipo examen</h3><p class="muted small">Intenta primero; después ve la solución paso a paso, con el formato del cuaderno.</p>${Object.entries(groups).map(([g, items]) => `<div class="sv-group"><div class="sv-gh">${esc(g)}</div><div class="sv-list">${items.map(s => `<button class="sv-item" data-s="${s.id}">${s.mols && s.try && s.try.type === 'names' ? `<span class="sv-thumb">${SQ.Render.svg(SQ.Parser.parse(s.mols[0]).mol, { maxW: 70, maxH: 56, pad: 8 })}</span>` : `<span class="sv-ic">${I(s.try && s.try.type === 'number' ? 'calc' : 'flask', 18)}</span>`}<span>${esc(s.title)}</span></button>`).join('')}</div></div>`).join('')}</div>` : ''}
      </div>`;
      body.querySelectorAll('[data-l]').forEach(b => b.onclick = () => player(lessons.find(l => l.id === b.dataset.l)));
      body.querySelectorAll('[data-s]').forEach(b => b.onclick = () => solvedView(solved.find(s => s.id === b.dataset.s)));
    };

    // ---------------------------------------------------------------- reproductor de lecciones
    function player(lesson) {
      let i = 0; const st = lesson.slides.map(() => ({ step: 0, answered: null, order: null }));
      body.innerHTML = `<div class="lz-player"><div class="lz-top"><button class="btn ghost sm" id="lz-back">${I('arrowLeft', 16)} Lecciones</button><b class="lz-ttl">${esc(lesson.title)}</b><span class="lz-count"></span></div><div class="lz-bar"><i></i></div><div class="lz-slide card"></div><div class="lz-nav"><button class="btn ghost" id="lz-prev">${I('arrowLeft', 16)} Anterior</button><span class="lz-hint muted small"></span><button class="btn primary" id="lz-next"></button></div></div>`;
      const $ = s => body.querySelector(s);
      const slideEl = $('.lz-slide');
      $('#lz-back').onclick = home;
      const total = lesson.slides.length;
      const paint = () => {
        if (i >= total) return finish();
        const s = lesson.slides[i], S = st[i];
        const [kl, ki] = KIND[s.k] || KIND.idea;
        $('.lz-count').textContent = `${i + 1} / ${total}`;
        $('.lz-bar i').style.width = (i / total * 100) + '%';
        let html = `<span class="lz-kind k-${s.k}">${I(ki, 14)} ${kl}</span>`;
        if (s.k === 'pregunta') {
          if (!S.order) S.order = shuffle(s.options.map((t, j) => ({ t, ok: j === s.ok })));
          html += `<h3 class="lz-q">${s.q}</h3><div class="lz-opts">${S.order.map((o, j) => `<button class="lz-opt ${S.answered != null ? (o.ok ? 'right' : (S.answered === j ? 'wrong' : 'dim')) : ''}" data-o="${j}" ${S.answered != null ? 'disabled' : ''}>${o.t}</button>`).join('')}</div>${S.answered != null ? `<div class="alert ${S.order[S.answered].ok ? 'ok' : 'warn'} sm">${I(S.order[S.answered].ok ? 'check' : 'info')}<div><b>${S.order[S.answered].ok ? '¡Bien!' : 'Casi.'}</b> ${s.why}</div></div>` : ''}`;
        } else {
          html += `<h3>${s.title || ''}</h3>`;
          if (s.k === 'ejemplo') html += `<div class="lz-problem">${s.problem || ''}</div>`;
          if (s.html) html += `<div class="lz-html">${s.html}</div>`;
          html += molRow(s.mols, s.k === 'ejemplo' && S.step < s.steps.length) + rxBlocks(s.rx) + scene(s.visual);
          if (s.k === 'ejemplo') html += `<div class="lz-steps-rev">${s.steps.slice(0, S.step).map((p, j) => `<div class="lz-step"><span class="sn">${j + 1}</span><div><b>${p[0]}</b><div>${p[1]}</div></div></div>`).join('')}</div>`;
        }
        slideEl.innerHTML = html;
        slideEl.classList.remove('lz-in'); void slideEl.offsetWidth; slideEl.classList.add('lz-in');
        slideEl.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { S.answered = +b.dataset.o; paint(); });
        if (A()) A().hydrate(slideEl);
        // botones
        const next = $('#lz-next'), hint = $('.lz-hint');
        $('#lz-prev').disabled = i === 0;
        hint.textContent = '';
        next.disabled = false;
        if (s.k === 'ejemplo' && S.step < s.steps.length) { next.innerHTML = `${I('bulb', 16)} ${S.step ? 'Siguiente paso' : 'Ver el primer paso'} (${S.step + 1}/${s.steps.length})`; hint.textContent = 'Piénsalo antes de ver cada paso.'; }
        else if (s.k === 'pregunta' && S.answered == null) { next.innerHTML = `Siguiente ${I('arrowRight', 16)}`; next.disabled = true; hint.textContent = 'Elige una respuesta.'; }
        else next.innerHTML = i === total - 1 ? `${I('check', 16)} Terminar` : `Siguiente ${I('arrowRight', 16)}`;
      };
      const forward = () => { const s = lesson.slides[i], S = st[i]; if (!s) return; if (s.k === 'ejemplo' && S.step < s.steps.length) { S.step++; paint(); const last = slideEl.querySelector('.lz-step:last-child'); if (last) last.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; } if (s.k === 'pregunta' && S.answered == null) return; i++; paint(); };
      $('#lz-next').onclick = forward;
      $('#lz-prev').onclick = () => { if (i > 0) { i--; paint(); } };
      const key = e => { if (!body.isConnected || !body.querySelector('.lz-player')) return document.removeEventListener('keydown', key); if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return; if (e.key === 'ArrowRight') forward(); else if (e.key === 'ArrowLeft' && i > 0 && i < total) { i--; paint(); } };
      document.addEventListener('keydown', key);
      function finish() {
        markDone(lesson.id);
        $('.lz-bar i').style.width = '100%'; $('.lz-count').textContent = `${total} / ${total}`;
        const rules = lesson.slides.filter(s => s.k === 'regla').map(s => s.title);
        const qs = st.filter((x, j) => lesson.slides[j].k === 'pregunta'); const good = qs.filter(x => x.answered != null && x.order[x.answered].ok).length;
        const idx = lessons.indexOf(lesson); const nx = lessons[idx + 1];
        slideEl.innerHTML = `<div class="lz-end"><div class="lz-end-ic">${I('trophy', 34)}</div><h3>¡Lección completada!</h3>${qs.length ? `<p class="muted">Preguntas: ${good} de ${qs.length} a la primera.</p>` : ''}${rules.length ? `<div class="lz-recap"><b>Lo que debes recordar</b><ul>${rules.map(r => `<li>${r}</li>`).join('')}</ul></div>` : ''}<div class="row wrap center"><button class="btn primary" id="lz-pr">${I('target', 16)} Practicar ahora</button>${nx ? `<button class="btn soft" id="lz-nx">${I('play', 16)} Siguiente: ${esc(nx.title)}</button>` : ''}<button class="btn ghost" id="lz-hm">Ver todas</button></div></div>`;
        if (SQ.Visuals && good === qs.length && qs.length) SQ.Visuals.confetti(slideEl, 24);
        $('#lz-next').style.visibility = 'hidden'; $('.lz-hint').textContent = '';
        slideEl.querySelector('#lz-pr').onclick = () => opts.onPractice ? opts.onPractice(lesson.topic) : home();
        if (nx) slideEl.querySelector('#lz-nx').onclick = () => player(nx);
        slideEl.querySelector('#lz-hm').onclick = home;
        $('#lz-prev').onclick = () => { i = total - 1; $('#lz-next').style.visibility = ''; paint(); };
      }
      paint();
    }

    // ---------------------------------------------------------------- ejercicio resuelto
    function solvedView(item) {
      const list = solved; const idx = list.indexOf(item);
      const t = item.try || {};
      let res = null; let products = [];
      if (item.rx) { res = runRx(item.rx); products = res.ok ? res.products.filter(p => p.mol && !p.polymer) : []; if (t.main) products = products.slice(0, 1); }
      let step = 0; let tried = false;
      body.innerHTML = `<div class="sv-view"><div class="lz-top"><button class="btn ghost sm" id="sv-back">${I('arrowLeft', 16)} Volver</button><span class="unit-tag">${esc(item.src)}</span><span class="lz-count">${idx + 1} / ${list.length}</span></div>
        <div class="card"><h3>${esc(item.title)}</h3><div class="lz-problem">${item.prompt}</div>${molRow(item.mols, true)}${res ? `<div class="equation-wrap" id="sv-eq">${SQ.Render.reaction(res, { hideProducts: !!t.type, maxW: 200, maxH: 150 })}</div>` : ''}${scene(item.visual)}
          ${t.type ? `<div class="sv-try"><div class="sv-try-h">${I('pencil', 16)} Intenta primero</div><div class="row"><input class="input" id="sv-in" placeholder="${t.type === 'number' ? 'Tu resultado' + (t.unit ? ' en ' + esc(t.unit) : '') : t.type === 'names' ? 'Escribe los nombres separados por ; o +' : 'Nombre del producto (si son dos, sepáralos con +)'}" ${t.type === 'number' ? 'inputmode="decimal"' : ''}><button class="btn primary" id="sv-chk">${I('check', 16)} Comprobar</button></div><div id="sv-fb"></div></div>` : ''}
        </div>
        <div class="card sv-sol"><div class="sv-sol-h">${I('bulb', 17)} Solución paso a paso</div><div id="sv-steps"></div><div class="row wrap" id="sv-btns"></div></div>
        <div class="lz-nav"><button class="btn ghost" id="sv-prev" ${idx ? '' : 'disabled'}>${I('arrowLeft', 16)} Anterior</button><span></span><button class="btn soft" id="sv-next" ${idx < list.length - 1 ? '' : 'disabled'}>Siguiente ejercicio ${I('arrowRight', 16)}</button></div></div>`;
      const $ = s => body.querySelector(s);
      A().hydrate(body);
      $('#sv-back').onclick = home;
      $('#sv-prev').onclick = () => idx && solvedView(list[idx - 1]);
      $('#sv-next').onclick = () => idx < list.length - 1 && solvedView(list[idx + 1]);
      const allNames = () => { const m = SQ.Parser.parse(t.mol).mol; const r = SQ.Namer.name(m); return [...new Set([r.name, r.iupac, ...(r.alternatives || []), ...(r.common || []), ...(t.extra || [])].filter(Boolean))]; };
      const finalHTML = () => {
        if (item.namesAnswer) { const typed = (($('#sv-in') || {}).value || ''); const tp = SQ.Generators.splitNames(typed).map(x => x.toLowerCase().replace(/\s+/g, ' ')); return `<div class="sv-names"><b>Nombres aceptados</b>${allNames().map(n => `<span class="chip ${tp.includes(n.toLowerCase()) ? 'ok' : ''}">${esc(n)}</span>`).join('')}</div>`; }
        return '';
      };
      const paintSteps = () => {
        const S = item.steps || [];
        $('#sv-steps').innerHTML = S.slice(0, step).map((p, j) => `<div class="lz-step"><span class="sn">${j + 1}</span><div><b>${p[0]}</b><div>${p[1]}</div></div></div>`).join('') + (step >= S.length ? finalHTML() : '');
        A().hydrate($('#sv-steps'));
        const b = $('#sv-btns');
        b.innerHTML = step < S.length ? `<button class="btn soft" id="sv-one">${I('bulb', 16)} ${step ? 'Siguiente paso' : (tried || !t.type ? 'Ver el primer paso' : 'Ver el primer paso (sin intentar)')} (${step + 1}/${S.length})</button><button class="btn ghost" id="sv-all">Ver todo</button>` : '';
        if (step < S.length) { $('#sv-one').onclick = () => { step++; paintSteps(); }; $('#sv-all').onclick = () => { step = S.length; paintSteps(); reveal(); }; }
        if (step >= S.length) reveal();
      };
      const reveal = () => { const eq = $('#sv-eq'); if (eq && res && t.type === 'products') eq.innerHTML = SQ.Render.reaction(res, { maxW: 200, maxH: 150 }); };
      if ($('#sv-chk')) {
        const chk = () => {
          const v = $('#sv-in').value.trim(); if (!v) return;
          tried = true; let r;
          if (t.type === 'number') r = SQ.Generators.numericCheck(t.value, { tol: t.tol || 0.02, unit: t.unit })(v);
          else if (t.type === 'products') r = SQ.Generators.nameCheck(products.map(p => p.mol))(v);
          else {
            const m = SQ.Parser.parse(t.mol).mol; const parts = SQ.Generators.splitNames(v);
            const okN = parts.filter(p => { const c = SQ.Parser.check(p, m); return c.status === 'correcto' || c.status === 'correcto-nota'; });
            const total = allNames().length; const wrong = parts.length - okN.length;
            r = { score: okN.length ? (wrong ? 0.5 : 1) : 0, correct: okN.length > 0 && !wrong, feedback: okN.length ? `Escribiste ${okN.length} nombre${okN.length > 1 ? 's' : ''} correcto${okN.length > 1 ? 's' : ''}${wrong ? ` y ${wrong} que no corresponde${wrong > 1 ? 'n' : ''}` : ''}. Hay ${total} formas de nombrarlo; revisa la solución para ver las que te faltan.` : 'Ninguno de esos nombres corresponde a la estructura. Revisa la tabla de prioridades.' };
          }
          $('#sv-fb').innerHTML = `<div class="alert ${r.correct ? 'ok' : r.score > 0 ? 'warn' : 'error'} sm">${I(r.correct ? 'check' : 'info')}<div>${esc(r.feedback)}</div></div>`;
          if (step === 0) { step = (item.steps || []).length; paintSteps(); }
          else paintSteps();
        };
        $('#sv-chk').onclick = chk; $('#sv-in').onkeydown = e => { if (e.key === 'Enter') chk(); };
      }
      paintSteps();
    }

    home();
    return { home };
  }

  SQ.LessonUI = { panel };
})(typeof window !== 'undefined' ? window : globalThis);
