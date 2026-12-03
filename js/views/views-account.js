/* Vista: cuenta de usuario (inicio de sesión, registro, perfil, grupos y moléculas guardadas). */
(function (root) {
  const SQ = root.SQ;
  const A = SQ.App, esc = A.esc;
  const I = (n, z, o) => SQ.Icon(n, Object.assign({ size: z || 18 }, o || {}));
  const C = () => SQ.Cloud;
  const busy = (btn, on) => { if (!btn) return; btn.disabled = on; if (on) { btn.dataset.l = btn.innerHTML; btn.innerHTML = '<span class="spinner sm"></span> Un momento…'; } else if (btn.dataset.l) btn.innerHTML = btn.dataset.l; };
  const msg = (el, type, text) => { el.innerHTML = text ? `<div class="alert ${type} sm">${I(type === 'ok' ? 'check' : type === 'info' ? 'info' : 'alert')}<div>${text}</div></div>` : ''; };
  const field = (id, label, type = 'text', extra = '') => `<div class="field"><label for="${id}">${label}</label><input class="input" id="${id}" type="${type}" ${extra}></div>`;

  A.registerView('cuenta', (el, params) => {
    A.pageHead(el, 'cuenta', 'Mi cuenta', 'Con una cuenta tu progreso, exámenes y moléculas se guardan en la nube y los ves en cualquier dispositivo. Sin cuenta todo funciona igual, pero solo en este navegador.');
    const box = document.createElement('div'); el.appendChild(box);
    if (!C() || !C().enabled) {
      box.innerHTML = `<div class="card"><div class="alert info">${I('info')}<div><b>Las cuentas aún no están activadas en esta instalación.</b><br>Quien administre el sitio debe poner la URL y la llave pública de Supabase en <code>js/cloud/config.js</code> (o en las variables de entorno de Vercel/Render). Las instrucciones están en el README, sección "Cuentas y base de datos".</div></div><p class="muted">Mientras tanto tu progreso se guarda en este navegador.</p></div>`;
      return;
    }
    const render = () => {
      const c = C();
      if (c.status === 'connecting' || c.status === 'idle' || (c.user && !c.profile && c.status === 'syncing')) { box.innerHTML = `<div class="loading"><div class="spinner"></div> Conectando…</div>`; return; }
      if (c.status === 'error' && !c.client) { box.innerHTML = `<div class="alert error">${I('alert')}<div>No se pudo conectar con el servidor de cuentas. Revisa tu conexión e intenta de nuevo.</div></div>`; return; }
      if (params[0] === 'nueva-clave' && c.user) return newPassword();
      if (!c.user) return authForms();
      return dashboard();
    };
    const off = C().on(() => { if (!document.body.contains(box)) return off(); render(); });
    C().init();
    render();

    // ------------------------------------------------------------ entrar / registrarse / recuperar
    function authForms() {
      box.innerHTML = `<div class="auth-box card"><div id="auth-tabs"></div></div>`;
      A.tabs(box.querySelector('#auth-tabs'), [
        { id: 'in', label: 'Iniciar sesión', icon: 'lock', render: b => {
          b.innerHTML = `<form id="f">${field('em', 'Correo', 'email', 'autocomplete="email" required')}${field('pw', 'Contraseña', 'password', 'autocomplete="current-password" required')}<div id="m"></div><button class="btn primary" style="width:100%">${I('arrowRight')} Entrar</button></form><p class="small muted" style="margin-top:10px">¿Olvidaste tu contraseña? Usa la pestaña "Recuperar".</p>`;
          b.querySelector('#f').onsubmit = async e => { e.preventDefault(); const btn = b.querySelector('button'); busy(btn, true); try { await C().signIn(b.querySelector('#em').value.trim(), b.querySelector('#pw').value); A.toast(`${I('check')} Sesión iniciada`, 'ok'); } catch (err) { msg(b.querySelector('#m'), 'error', esc(C().errMsg(err))); } busy(btn, false); };
        } },
        { id: 'up', label: 'Crear cuenta', icon: 'users', render: b => {
          b.innerHTML = `<form id="f">${field('dn', 'Tu nombre', 'text', 'maxlength="80" required autocomplete="name"')}${field('un', 'Nombre de usuario', 'text', 'pattern="[A-Za-z0-9_.]{3,30}" title="3 a 30 letras, números, punto o guion bajo" required autocomplete="username"')}${field('em', 'Correo', 'email', 'required autocomplete="email"')}${field('pw', 'Contraseña (mínimo 8)', 'password', 'minlength="8" required autocomplete="new-password"')}<div id="m"></div><button class="btn primary" style="width:100%">${I('check')} Crear cuenta</button></form><p class="small muted" style="margin-top:10px">Te llegará un correo para confirmar tu cuenta.</p>`;
          b.querySelector('#f').onsubmit = async e => {
            e.preventDefault(); const btn = b.querySelector('button'); busy(btn, true);
            try { const r = await C().signUp(b.querySelector('#em').value.trim(), b.querySelector('#pw').value, b.querySelector('#un').value.trim(), b.querySelector('#dn').value.trim()); msg(b.querySelector('#m'), 'ok', r.needsConfirm ? 'Cuenta creada. Revisa tu correo y abre el enlace para confirmarla.' : 'Cuenta creada.'); }
            catch (err) { msg(b.querySelector('#m'), 'error', esc(C().errMsg(err))); }
            busy(btn, false);
          };
        } },
        { id: 'rec', label: 'Recuperar', icon: 'refresh', render: b => {
          b.innerHTML = `<form id="f">${field('em', 'Correo de tu cuenta', 'email', 'required autocomplete="email"')}<div id="m"></div><button class="btn primary" style="width:100%">Enviar enlace</button></form>`;
          b.querySelector('#f').onsubmit = async e => { e.preventDefault(); const btn = b.querySelector('button'); busy(btn, true); try { await C().resetPassword(b.querySelector('#em').value.trim()); msg(b.querySelector('#m'), 'ok', 'Te enviamos un enlace para crear una nueva contraseña.'); } catch (err) { msg(b.querySelector('#m'), 'error', esc(C().errMsg(err))); } busy(btn, false); };
        } }
      ]);
    }
    function newPassword() {
      box.innerHTML = `<div class="auth-box card"><div class="card-head"><span class="ch-ic">${I('lock')}</span><h3>Nueva contraseña</h3></div><form id="f">${field('pw', 'Nueva contraseña (mínimo 8)', 'password', 'minlength="8" required autocomplete="new-password"')}<div id="m"></div><button class="btn primary" style="width:100%">Guardar</button></form></div>`;
      box.querySelector('#f').onsubmit = async e => { e.preventDefault(); const btn = box.querySelector('button'); busy(btn, true); try { await C().updatePassword(box.querySelector('#pw').value); A.toast(`${I('check')} Contraseña actualizada`, 'ok'); location.hash = '#/cuenta'; } catch (err) { msg(box.querySelector('#m'), 'error', esc(C().errMsg(err))); busy(btn, false); } };
    }

    // ------------------------------------------------------------ panel con sesión
    function dashboard() {
      const c = C(), p = c.profile || {}, s = c.stats || {};
      const teacher = p.role === 'profesor' || p.role === 'admin';
      box.innerHTML = `<div class="grid2">
        <div class="card"><div class="card-head"><span class="ch-ic">${I('users')}</span><h3>Perfil</h3><span class="sp"></span><span class="chip">${esc(p.role || 'alumno')}</span></div>
          <div class="kv"><span>Usuario</span><b>@${esc(p.username || '')}</b></div><div class="kv"><span>Correo</span><b>${esc(c.user.email || '')}</b></div>
          <form id="pf" class="row" style="margin-top:10px"><input class="input" id="dn" value="${esc(p.display_name || '')}" maxlength="80" style="flex:1"><button class="btn soft">Guardar nombre</button></form>
          <div class="row wrap" style="margin-top:12px"><button class="btn ghost sm" id="sync">${I('refresh', 15)} Sincronizar ahora</button><button class="btn danger sm" id="out">${I('arrowLeft', 15)} Cerrar sesión</button></div></div>
        <div class="card"><div class="card-head"><span class="ch-ic">${I('chart')}</span><h3>Resumen en la nube</h3></div>
          <div class="stats" style="margin:0"><div class="stat"><span>XP total</span><b>${s.total_xp || 0}</b></div><div class="stat"><span>Ejercicios</span><b>${s.attempts || 0}</b></div><div class="stat"><span>Correctos</span><b>${s.correct || 0}</b></div><div class="stat"><span>Racha</span><b>${s.current_streak || 0} días</b></div></div>
          <a class="btn soft sm" href="#/progreso" style="margin-top:12px">${I('chart', 15)} Ver mi progreso</a></div></div>
        <div class="card"><div class="card-head"><span class="ch-ic">${I('users')}</span><h3>${teacher ? 'Mis grupos (profesor)' : 'Mis grupos'}</h3></div><div id="groups"><div class="loading"><div class="spinner"></div></div></div></div>
        <div class="card"><div class="card-head"><span class="ch-ic">${I('lab')}</span><h3>Moléculas guardadas</h3><span class="sp"></span><span class="card-sub">se guardan desde el laboratorio</span></div><div id="mols"><div class="loading"><div class="spinner"></div></div></div></div>`;
      box.querySelector('#pf').onsubmit = async e => { e.preventDefault(); try { await c.updateProfile({ display_name: box.querySelector('#dn').value.trim() }); A.toast(`${I('check')} Nombre actualizado`, 'ok'); } catch (err) { A.toast(esc(c.errMsg(err)), 'error'); } };
      box.querySelector('#out').onclick = async () => { await c.signOut(); A.toast('Sesión cerrada'); };
      box.querySelector('#sync').onclick = async () => { await c.flush(); await c.pull(); A.toast(`${I('check')} Sincronizado`, 'ok'); };
      loadGroups(teacher); loadMolecules();
    }

    async function loadGroups(teacher) {
      const g = box.querySelector('#groups'); if (!g) return;
      try {
        const list = await C().myGroups();
        if (teacher) {
          g.innerHTML = `<form id="ng" class="row wrap"><input class="input" id="gn" placeholder="Nombre del grupo, ej. 4IM1" required style="flex:1;min-width:180px"><input class="input" id="gy" placeholder="Ciclo, ej. 2026-2027/1" style="max-width:200px"><button class="btn primary">${I('plus')} Crear grupo</button></form>
            ${list.length ? `<table class="tbl" style="margin-top:12px"><tr><th>Grupo</th><th>Ciclo</th><th>Código para unirse</th><th></th></tr>${list.map(x => `<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.school_year || '—')}</td><td><code class="mono">${esc(x.join_code)}</code></td><td><button class="btn soft sm" data-g="${x.id}" data-n="${esc(x.name)}">${I('chart', 15)} Avance</button></td></tr>`).join('')}</table>` : '<p class="muted">Aún no tienes grupos. Crea uno y comparte el código con tus alumnos.</p>'}<div id="gp"></div>`;
          g.querySelector('#ng').onsubmit = async e => { e.preventDefault(); try { await C().createGroup(g.querySelector('#gn').value.trim(), g.querySelector('#gy').value.trim()); loadGroups(true); } catch (err) { A.toast(esc(C().errMsg(err)), 'error'); } };
          g.querySelectorAll('[data-g]').forEach(b => b.onclick = () => groupReport(b.dataset.g, b.dataset.n, g.querySelector('#gp')));
        } else {
          g.innerHTML = `<form id="jg" class="row"><input class="input" id="code" placeholder="Código que te dio tu profesor" required style="flex:1;text-transform:uppercase"><button class="btn primary">${I('plus')} Unirme</button></form>
            ${list.length ? `<table class="tbl" style="margin-top:12px"><tr><th>Grupo</th><th>Profesor</th><th></th></tr>${list.map(x => `<tr><td><b>${esc(x.name)}</b> <span class="muted small">${esc(x.school_year || '')}</span></td><td>${esc((x.teacher && x.teacher.display_name) || '')}</td><td><button class="btn ghost sm" data-leave="${x.id}">Salir</button></td></tr>`).join('')}</table>` : '<p class="muted small">Al unirte a un grupo, tu profesor podrá ver tu avance y tus exámenes.</p>'}`;
          g.querySelector('#jg').onsubmit = async e => { e.preventDefault(); try { await C().joinGroup(g.querySelector('#code').value); A.toast(`${I('check')} Te uniste al grupo`, 'ok'); loadGroups(false); } catch (err) { A.toast(esc(C().errMsg(err)), 'error'); } };
          g.querySelectorAll('[data-leave]').forEach(b => b.onclick = () => A.modal('Salir del grupo', '<p>Tu profesor dejará de ver tu avance.</p>', [{ label: 'Cancelar', cls: 'ghost' }, { label: 'Salir', cls: 'danger solid', onClick: async () => { await C().leaveGroup(b.dataset.leave); loadGroups(false); } }]));
        }
      } catch (err) { g.innerHTML = `<div class="alert error sm">${I('alert')}<div>${esc(C().errMsg(err))}</div></div>`; }
    }

    async function groupReport(id, name, out) {
      out.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
      try {
        const rows = await C().groupProgress(id);
        const csv = () => {
          const head = ['Alumno', 'Usuario', 'XP', 'Ejercicios', 'Correctos', 'Racha', 'Promedio exámenes'];
          const lines = [head].concat(rows.map(r => [r.display_name, r.username, r.total_xp, r.attempts, r.correct, r.current_streak, r.avg_exam_grade == null ? '' : r.avg_exam_grade]));
          return '﻿' + lines.map(l => l.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
        };
        out.innerHTML = `<div class="section-title" style="margin-top:16px"><h2 style="font-size:1.05rem">Avance de ${esc(name)}</h2><span class="spacer"></span><button class="btn soft sm" id="csv">${I('download', 15)} Descargar CSV</button></div>
          ${rows.length ? `<table class="tbl"><tr><th>Alumno</th><th>XP</th><th>Ejercicios</th><th>Aciertos</th><th>Racha</th><th>Prom. exámenes</th></tr>${rows.map(r => `<tr><td><b>${esc(r.display_name)}</b> <span class="muted small">@${esc(r.username)}</span></td><td>${r.total_xp}</td><td>${r.attempts}</td><td>${r.attempts ? Math.round(r.correct / r.attempts * 100) + ' %' : '—'}</td><td>${r.current_streak}</td><td>${r.avg_exam_grade == null ? '—' : Number(r.avg_exam_grade).toFixed(1)}</td></tr>`).join('')}</table>` : '<p class="muted">Todavía no hay alumnos en este grupo.</p>'}`;
        out.querySelector('#csv').onclick = () => SQ.Render.saveBlob(new Blob([csv()], { type: 'text/csv;charset=utf-8' }), `avance-${name.replace(/\W+/g, '_')}.csv`);
      } catch (err) { out.innerHTML = `<div class="alert error sm">${I('alert')}<div>${esc(C().errMsg(err))}</div></div>`; }
    }

    async function loadMolecules() {
      const m = box.querySelector('#mols'); if (!m) return;
      try {
        const list = await C().listMolecules();
        if (!list.length) { m.innerHTML = `<p class="muted">Aún no guardas moléculas. En el laboratorio usa el botón ${I('save', 15)} "Guardar en mi cuenta".</p>`; return; }
        m.innerHTML = `<div class="mol-grid">${list.map(x => { let svg = ''; try { svg = SQ.Render.svg(SQ.Molecule.fromJSON(x.structure), { maxW: 190, maxH: 130 }); } catch (e) { /* estructura dañada */ } return `<div class="mol-card"><div class="clickable" data-open="${x.id}">${svg}</div><div class="cap">${esc(x.title)}</div><div class="row" style="justify-content:center;margin:4px 0 0"><button class="btn ghost sm" data-open="${x.id}">${I('lab', 14)} Abrir</button><button class="btn ghost sm" data-del="${x.id}">${I('trash', 14)}</button></div></div>`; }).join('')}</div>`;
        m.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { const x = list.find(y => y.id === b.dataset.open); A.openInBuilder(SQ.Molecule.fromJSON(x.structure)); });
        m.querySelectorAll('[data-del]').forEach(b => b.onclick = () => A.modal('Borrar molécula', '<p>Se borrará de tu cuenta. No se puede deshacer.</p>', [{ label: 'Cancelar', cls: 'ghost' }, { label: 'Borrar', cls: 'danger solid', onClick: async () => { await C().deleteMolecule(b.dataset.del); loadMolecules(); } }]));
      } catch (err) { m.innerHTML = `<div class="alert error sm">${I('alert')}<div>${esc(C().errMsg(err))}</div></div>`; }
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
