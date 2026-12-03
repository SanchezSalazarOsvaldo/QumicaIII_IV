/* Vista: Mi cuenta. Registro, verificación por código, recuperación de contraseña, acceso con código,
   perfil (avatar = elemento desbloqueado), ranking semanal, logros, moléculas y seguridad. */
(function (root) {
  const SQ = root.SQ;
  const A = SQ.App, esc = A.esc;
  const I = (n, z, o) => SQ.Icon(n, Object.assign({ size: z || 18 }, o || {}));
  const C = () => SQ.Cloud;
  const PKEY = 'q3lab.pendingAuth';

  // ------------------------------------------------------------------ validación
  const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
  const userOk = u => /^[a-zA-Z0-9_.]{3,30}$/.test(u);
  const COMMON = ['12345678', '123456789', 'password', 'contraseña', 'contrasena', 'qwerty123', '11111111', 'abc12345', 'quimica1', 'password1'];
  function pwCheck(pw, ctx = []) {
    const tips = [];
    if (pw.length < 8) tips.push('al menos 8 caracteres');
    if (!/[a-zA-ZñÑ]/.test(pw)) tips.push('una letra');
    if (!/\d/.test(pw)) tips.push('un número');
    const low = pw.toLowerCase();
    const weakWord = COMMON.includes(low) || ctx.filter(Boolean).some(c => c.length >= 3 && low.includes(c.toLowerCase()));
    let score = 0;
    if (pw.length >= 8) score++; if (pw.length >= 12) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++; if (/\d/.test(pw) && /[^a-zA-Z0-9]/.test(pw)) score++;
    if (tips.length || weakWord) score = Math.min(score, 1);
    return { ok: !tips.length && !weakWord, score, msg: tips.length ? 'Le falta: ' + tips.join(', ') + '.' : weakWord ? 'Es muy fácil de adivinar (no uses tu nombre, usuario o contraseñas comunes).' : ['Débil', 'Aceptable', 'Buena', 'Muy buena', 'Excelente'][score] };
  }
  const cooldown = {
    left(k) { try { const t = +localStorage.getItem('q3lab.cd.' + k) || 0; return Math.max(0, Math.ceil((t - Date.now()) / 1000)); } catch (e) { return 0; } },
    set(k, s = 60) { try { localStorage.setItem('q3lab.cd.' + k, Date.now() + s * 1000); } catch (e) { /* nada */ } }
  };
  const pending = {
    // Lo pendiente (correo por confirmar, código por escribir) caduca a las 2 horas.
    get() { try { const v = JSON.parse(sessionStorage.getItem(PKEY) || 'null'); if (v && Date.now() - (v.t || 0) > 72e5) { sessionStorage.removeItem(PKEY); return null; } return v; } catch (e) { return null; } },
    set(v) { try { v ? sessionStorage.setItem(PKEY, JSON.stringify(Object.assign({ t: Date.now() }, v))) : sessionStorage.removeItem(PKEY); } catch (e) { /* nada */ } }
  };

  // ------------------------------------------------------------------ piezas de formulario
  const msgBox = (type, text) => text ? `<div class="alert ${type} sm">${I(type === 'ok' ? 'check' : type === 'info' ? 'info' : 'alert')}<div>${text}</div></div>` : '';
  const field = (id, label, input, help = '') => `<div class="field"><label for="${id}">${label}</label>${input}<div class="fmsg mut" id="${id}-m">${help}</div></div>`;
  const inp = (id, type, attrs = '') => `<input class="input" id="${id}" type="${type}" ${attrs}>`;
  const pwInp = (id, attrs = '') => `<div class="pw-wrap"><input class="input" id="${id}" type="password" ${attrs}><button type="button" class="eye" data-eye="${id}" aria-label="Mostrar contraseña">${I('eye', 18)}</button></div>`;
  function wire(root) {
    root.querySelectorAll('[data-eye]').forEach(b => b.onclick = () => { const i = root.querySelector('#' + b.dataset.eye); i.type = i.type === 'password' ? 'text' : 'password'; });
    root.querySelectorAll('input[type=password]').forEach(i => i.addEventListener('keyup', e => {
      const m = root.querySelector('#' + i.id + '-m'); if (!m || !e.getModifierState) return;
      if (e.getModifierState('CapsLock')) { m.dataset.prev = m.dataset.prev || m.innerHTML; m.className = 'fmsg bad'; m.innerHTML = 'Tienes activadas las mayúsculas (Bloq Mayús).'; }
      else if (m.dataset.prev != null) { m.innerHTML = m.dataset.prev; m.className = 'fmsg mut'; delete m.dataset.prev; }
    }));
  }
  const setMsg = (root, id, cls, text) => { const m = root.querySelector('#' + id + '-m'); if (m) { m.className = 'fmsg ' + cls; m.innerHTML = text; } const i = root.querySelector('#' + id); if (i) { i.classList.toggle('invalid', cls === 'bad'); i.classList.toggle('valid', cls === 'ok'); } };
  function meter(root, id, ctxFn) {
    const i = root.querySelector('#' + id); const bar = document.createElement('div'); bar.className = 'pw-meter'; bar.innerHTML = '<i></i>';
    i.closest('.field').insertBefore(bar, root.querySelector('#' + id + '-m'));
    const upd = () => { const r = pwCheck(i.value, ctxFn ? ctxFn() : []); const c = ['var(--bad)', 'var(--warn)', 'var(--ok)', 'var(--ok)', 'var(--ok)'][r.score]; bar.firstChild.style.width = (i.value ? 20 + r.score * 20 : 0) + '%'; bar.firstChild.style.background = c; if (i.value) setMsg(root, id, r.ok ? 'ok' : 'bad', r.msg); else setMsg(root, id, 'mut', 'Mínimo 8 caracteres con letras y números.'); return r; };
    i.addEventListener('input', upd); return upd;
  }
  async function busy(btn, fn) {
    if (btn.disabled) return;
    const html = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner sm"></span> Un momento…';
    try { return await fn(); } finally { btn.disabled = false; btn.innerHTML = html; }
  }
  function cdButton(btn, key, label) {
    const tick = () => { const s = cooldown.left(key); if (!btn.isConnected) return; btn.disabled = s > 0; btn.textContent = s > 0 ? `${label} (${s} s)` : label; if (s > 0) setTimeout(tick, 1000); };
    tick(); return tick;
  }

  // ------------------------------------------------------------------ vista
  A.registerView('cuenta', (el, params) => {
    A.pageHead(el, 'cuenta', 'Mi cuenta', 'Tu cuenta guarda tu progreso en la nube, te da un lugar en el ranking semanal, logros y una colección de elementos. Sin cuenta todo funciona, pero solo en este navegador.');
    const box = document.createElement('div'); el.appendChild(box);
    if (!C() || !C().enabled) { box.innerHTML = `<div class="card">${msgBox('info', '<b>Las cuentas no están activadas en esta instalación.</b> Hay que poner la URL y la llave pública de Supabase en <code>js/cloud/config.js</code> o en las variables de Vercel/Render (ver README).')}<p class="muted">Mientras tanto, tu progreso se guarda en este navegador.</p></div>`; return; }
    let screen = params[0] || null, lastStatus = null, urlErr = null;
    const render = () => {
      if (!box.isConnected) return off();
      const c = C();
      if (['idle', 'connecting'].includes(c.status) || (c.user && !c.profile && c.status === 'syncing')) { box.innerHTML = `<div class="loading"><div class="spinner"></div> Conectando con tu cuenta…</div>`; return; }
      if (!c.client) { box.innerHTML = `<div class="card">${msgBox('error', 'No se pudo conectar con el servidor de cuentas. Revisa tu internet y recarga la página.')}</div>`; return; }
      if (!urlErr) urlErr = c.takeUrlError();
      const top = urlErr ? msgBox('error', esc(urlErr)) : '';
      if (c.user && (screen === 'nueva-clave' || c.recovery)) return newPassword(top);
      if (!c.user) return guest(top);
      return dashboard(top);
    };
    let off = () => {};

    // ============================================================ sin sesión
    function guest(top) {
      const p = pending.get();
      if (screen === 'verificar') return verify(top, p);
      if (screen === 'recuperar') return forgot(top);
      if (screen === 'codigo-clave') return recoveryCode(top, p);
      if (screen === 'entrar-codigo') return codeLogin(top);
      if (screen === 'crear') return signup(top);
      return login(top);
    }
    function go(s) { screen = s; render(); window.scrollTo({ top: 0 }); }
    function shell(title, icon, body, foot = '') { box.innerHTML = `<div class="auth-box card"><div class="card-head"><span class="ch-ic">${I(icon)}</span><h3>${title}</h3></div>${body}${foot ? `<div class="auth-foot">${foot}</div>` : ''}</div>`; wire(box); box.querySelectorAll('[data-go]').forEach(b => b.onclick = e => { e.preventDefault(); go(b.dataset.go); }); }

    function login(top) {
      const pend = pending.get();
      const banner = pend && pend.mode === 'signup' ? `<div class="alert info sm pending-banner">${I('info')}<div>Falta confirmar la cuenta de <b>${esc(pend.email)}</b>. <button class="linkbtn" data-go="verificar">Escribir el código</button> · <button class="linkbtn" id="discard">Descartar</button></div></div>` : '';
      shell('Iniciar sesión', 'lock', `${top}${banner}<form id="f" novalidate>
        ${field('em', 'Correo', inp('em', 'email', 'autocomplete="email" required'))}
        ${field('pw', 'Contraseña', pwInp('pw', 'autocomplete="current-password" required'))}
        <div id="m"></div><button class="btn primary" style="width:100%">${I('arrowRight')} Entrar</button></form>
        <div class="row wrap" style="justify-content:space-between;margin-top:12px"><button class="linkbtn" data-go="recuperar">¿Olvidaste tu contraseña?</button><button class="linkbtn" data-go="entrar-codigo">Entrar con un código al correo</button></div>`,
        `<span class="muted">¿No tienes cuenta?</span> <button class="linkbtn" data-go="crear">Crear una cuenta</button>`);
      const f = box.querySelector('#f');
      const dis = box.querySelector('#discard'); if (dis) dis.onclick = () => { pending.set(null); render(); };
      const last = pending.get(); if (last && last.email) f.em.value = last.email;
      f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button.primary'), async () => {
        const email = f.em.value.trim().toLowerCase(), pw = f.pw.value;
        if (!emailOk(email)) return setMsg(box, 'em', 'bad', 'Escribe un correo válido.');
        if (!pw) return setMsg(box, 'pw', 'bad', 'Escribe tu contraseña.');
        try { await C().signIn(email, pw); pending.set(null); A.toast(`${I('check')} ¡Hola de nuevo!`, 'ok'); }
        catch (err) {
          const m = C().errMsg(err);
          if (/confirmas tu correo/.test(m)) { pending.set({ mode: 'signup', email }); box.querySelector('#m').innerHTML = msgBox('warn', `${esc(m)} <button class="linkbtn" id="tov">Escribir el código</button>`); box.querySelector('#tov').onclick = () => go('verificar'); }
          else box.querySelector('#m').innerHTML = msgBox('error', esc(m));
        }
      }); };
    }

    function signup(top) {
      shell('Crear cuenta', 'users', `${top}<form id="f" novalidate>
        ${field('dn', 'Tu nombre', inp('dn', 'text', 'maxlength="60" autocomplete="name" placeholder="Como quieres que te vean"'))}
        ${field('un', 'Nombre de usuario', inp('un', 'text', 'maxlength="30" autocomplete="username" autocapitalize="off" placeholder="ej. osvaldo_q3"'), '3 a 30 letras, números, punto o guion bajo. Aparece en el ranking.')}
        ${field('em', 'Correo', inp('em', 'email', 'autocomplete="email"'), 'Te enviaremos un código para confirmarlo.')}
        ${field('pw', 'Contraseña', pwInp('pw', 'autocomplete="new-password"'), 'Mínimo 8 caracteres con letras y números.')}
        ${field('pw2', 'Repite la contraseña', pwInp('pw2', 'autocomplete="new-password"'))}
        <div id="m"></div><button class="btn primary" style="width:100%">${I('check')} Crear cuenta</button></form>`,
        `<span class="muted">¿Ya tienes cuenta?</span> <button class="linkbtn" data-go="">Inicia sesión</button>`);
      const f = box.querySelector('#f');
      let unState = null, unTimer = null;
      const checkUser = () => {
        const u = f.un.value.trim(); clearTimeout(unTimer); unState = null;
        if (!u) return setMsg(box, 'un', 'mut', '3 a 30 letras, números, punto o guion bajo. Aparece en el ranking.');
        if (!userOk(u)) { unState = false; return setMsg(box, 'un', 'bad', u.length < 3 ? 'Muy corto: mínimo 3 caracteres.' : 'Solo letras sin acentos, números, punto ( . ) y guion bajo ( _ ).'); }
        setMsg(box, 'un', 'mut', 'Revisando…');
        unTimer = setTimeout(async () => { try { unState = await C().usernameAvailable(u); if (f.un.value.trim() === u) setMsg(box, 'un', unState ? 'ok' : 'bad', unState ? '¡Disponible!' : 'Ese nombre ya está ocupado.'); } catch (e) { unState = true; setMsg(box, 'un', 'mut', 'No se pudo revisar ahora; se comprobará al crear la cuenta.'); } }, 450);
      };
      f.un.addEventListener('input', checkUser);
      if (!f.un.dataset.touched) f.dn.addEventListener('input', () => { if (!f.un.dataset.touched) { f.un.value = f.dn.value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_.]/g, '').slice(0, 30); checkUser(); } });
      f.un.addEventListener('keydown', () => { f.un.dataset.touched = '1'; });
      f.em.addEventListener('blur', () => { const v = f.em.value.trim(); if (v) setMsg(box, 'em', emailOk(v) ? 'ok' : 'bad', emailOk(v) ? 'Correo con formato correcto.' : 'Revisa el correo: falta algo (ej. nombre@gmail.com).'); });
      const upd = meter(box, 'pw', () => [f.un.value, f.dn.value, f.em.value.split('@')[0]]);
      const match = () => { if (!f.pw2.value) return setMsg(box, 'pw2', 'mut', ''); setMsg(box, 'pw2', f.pw2.value === f.pw.value ? 'ok' : 'bad', f.pw2.value === f.pw.value ? 'Coinciden.' : 'No coinciden.'); };
      f.pw2.addEventListener('input', match); f.pw.addEventListener('input', match);
      f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button.primary'), async () => {
        const dn = f.dn.value.trim(), un = f.un.value.trim(), email = f.em.value.trim().toLowerCase();
        let bad = false;
        if (!dn) { setMsg(box, 'dn', 'bad', 'Escribe tu nombre.'); bad = true; }
        if (!userOk(un)) { setMsg(box, 'un', 'bad', 'Elige un nombre de usuario válido.'); bad = true; }
        else if (unState === false) { bad = true; }
        if (!emailOk(email)) { setMsg(box, 'em', 'bad', 'Escribe un correo válido.'); bad = true; }
        if (!upd().ok) bad = true;
        if (f.pw.value !== f.pw2.value) { setMsg(box, 'pw2', 'bad', 'Las contraseñas no coinciden.'); bad = true; }
        if (bad) { box.querySelector('#m').innerHTML = msgBox('error', 'Revisa los campos marcados en rojo.'); return; }
        try {
          if (unState === null) { const ok = await C().usernameAvailable(un); if (!ok) { setMsg(box, 'un', 'bad', 'Ese nombre ya está ocupado.'); return; } }
          const r = await C().signUp({ email, password: f.pw.value, username: un, displayName: dn });
          if (r.needsConfirm) { pending.set({ mode: 'signup', email }); cooldown.set('signup:' + email); go('verificar'); }
          else { pending.set(null); A.toast(`${I('check')} ¡Cuenta creada! Bienvenido, ${esc(dn)}.`, 'ok'); }
        } catch (err) {
          const m = C().errMsg(err);
          box.querySelector('#m').innerHTML = msgBox('error', esc(m) + (/ya tiene una cuenta/.test(m) ? ` <button class="linkbtn" data-go="">Iniciar sesión</button> · <button class="linkbtn" data-go="recuperar">Recuperar contraseña</button>` : ''));
          box.querySelectorAll('#m [data-go]').forEach(b => b.onclick = () => { pending.set({ email }); go(b.dataset.go); });
        }
      }); };
    }

    function codeForm(title, icon, intro, email, type, onOk, resend, resendKey, backTo = '') {
      shell(title, icon, `${intro}<form id="f" novalidate>
        ${field('cd', 'Código de verificación', `<input class="input code-input" id="cd" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="000000">`, 'Revisa también la carpeta de spam o promociones.')}
        <div id="m"></div><button class="btn primary" style="width:100%">${I('check')} Verificar</button></form>
        <div class="row wrap" style="justify-content:space-between;margin-top:12px"><button class="linkbtn" id="rs">Reenviar código</button><button class="linkbtn" id="other">Usar otro correo</button></div>`,
        `<button class="linkbtn" id="cancel">Cancelar y volver a iniciar sesión</button>`);
      const f = box.querySelector('#f'); const rs = box.querySelector('#rs');
      box.querySelector('#other').onclick = () => { pending.set(null); go(backTo); };
      box.querySelector('#cancel').onclick = () => { pending.set(null); go(''); };
      f.cd.focus();
      f.cd.addEventListener('input', () => { f.cd.value = f.cd.value.replace(/\D/g, ''); if (f.cd.value.length >= 6) setMsg(box, 'cd', 'mut', ''); });
      const tick = cdButton(rs, resendKey, 'Reenviar código');
      rs.onclick = () => busy(rs, async () => { try { await resend(); cooldown.set(resendKey); box.querySelector('#m').innerHTML = msgBox('ok', `Te enviamos un código nuevo a <b>${esc(email)}</b>.`); } catch (err) { box.querySelector('#m').innerHTML = msgBox('error', esc(C().errMsg(err))); } }).then(tick);
      f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button.primary'), async () => {
        const code = f.cd.value.replace(/\D/g, '');
        if (code.length < 6) return setMsg(box, 'cd', 'bad', 'El código tiene 6 dígitos.');
        try { await C().verifyCode(email, code, type); onOk(); }
        catch (err) { box.querySelector('#m').innerHTML = msgBox('error', esc(C().errMsg(err))); f.cd.select(); }
      }); };
    }

    function verify(top, p) {
      if (!p || !p.email) return go('');
      codeForm('Confirma tu correo', 'check', `${top}<p>Te enviamos un código de 6 dígitos a <b>${esc(p.email)}</b>. Escríbelo aquí o abre el botón del correo <b>en este mismo navegador</b>.</p>`, p.email, 'email',
        () => { pending.set(null); A.toast(`${I('check')} ¡Correo confirmado! Ya tienes tu cuenta.`, 'ok'); }, () => C().resendSignup(p.email), 'signup:' + p.email, 'crear');
    }

    function forgot(top) {
      const last = pending.get();
      shell('Recuperar contraseña', 'refresh', `${top}<p class="muted">Escribe el correo de tu cuenta. Te enviaremos un código de 6 dígitos para crear una contraseña nueva.</p><form id="f" novalidate>
        ${field('em', 'Correo', inp('em', 'email', 'autocomplete="email"'))}<div id="m"></div><button class="btn primary" style="width:100%">Enviar código</button></form>
        <p class="small muted" style="margin-top:12px">¿Ya no tienes acceso a ese correo? No es posible recuperar la cuenta sin él; crea una nueva con otro correo.</p>`,
        `<button class="linkbtn" data-go="">Volver a iniciar sesión</button>`);
      const f = box.querySelector('#f'); if (last && last.email) f.em.value = last.email;
      f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button.primary'), async () => {
        const email = f.em.value.trim().toLowerCase();
        if (!emailOk(email)) return setMsg(box, 'em', 'bad', 'Escribe un correo válido.');
        const wait = cooldown.left('rec:' + email);
        if (wait) { pending.set({ mode: 'recovery', email }); return go('codigo-clave'); }
        try { await C().sendRecovery(email); cooldown.set('rec:' + email); pending.set({ mode: 'recovery', email }); go('codigo-clave'); }
        catch (err) { box.querySelector('#m').innerHTML = msgBox('error', esc(C().errMsg(err))); }
      }); };
    }

    function recoveryCode(top, p) {
      if (!p || !p.email) return go('recuperar');
      codeForm('Escribe el código', 'lock', `${top}<p>Si <b>${esc(p.email)}</b> tiene una cuenta, le llegó un código de 6 dígitos. Escríbelo para crear tu nueva contraseña.</p>`, p.email, 'recovery',
        () => { pending.set(null); go('nueva-clave'); }, () => C().sendRecovery(p.email), 'rec:' + p.email, 'recuperar');
    }

    function codeLogin(top) {
      const p = pending.get();
      if (p && p.mode === 'login') {
        return codeForm('Entrar con código', 'lock', `${top}<p>Te enviamos un código de acceso a <b>${esc(p.email)}</b>.</p>`, p.email, 'email',
          () => { pending.set(null); A.toast(`${I('check')} ¡Hola de nuevo!`, 'ok'); }, () => C().sendLoginCode(p.email), 'login:' + p.email, 'entrar-codigo');
      }
      shell('Entrar con un código', 'lock', `${top}<p class="muted">Si no recuerdas tu contraseña, te mandamos un código de un solo uso para entrar. Después puedes cambiarla en "Seguridad".</p><form id="f" novalidate>
        ${field('em', 'Correo de tu cuenta', inp('em', 'email', 'autocomplete="email"'))}<div id="m"></div><button class="btn primary" style="width:100%">Enviar código</button></form>`,
        `<button class="linkbtn" data-go="">Volver a iniciar sesión</button>`);
      const f = box.querySelector('#f');
      f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button.primary'), async () => {
        const email = f.em.value.trim().toLowerCase();
        if (!emailOk(email)) return setMsg(box, 'em', 'bad', 'Escribe un correo válido.');
        try { if (!cooldown.left('login:' + email)) { await C().sendLoginCode(email); cooldown.set('login:' + email); } pending.set({ mode: 'login', email }); render(); }
        catch (err) { const m = C().errMsg(err); box.querySelector('#m').innerHTML = msgBox('error', /No encontramos|Signups not allowed|not allowed/i.test(m + (err.message || '')) ? 'No hay ninguna cuenta con ese correo. Revisa que esté bien escrito o crea una cuenta.' : esc(m)); }
      }); };
    }

    function newPassword(top) {
      shell('Crea tu nueva contraseña', 'lock', `${top}<form id="f" novalidate>
        ${field('pw', 'Nueva contraseña', pwInp('pw', 'autocomplete="new-password"'), 'Mínimo 8 caracteres con letras y números.')}
        ${field('pw2', 'Repítela', pwInp('pw2', 'autocomplete="new-password"'))}<div id="m"></div><button class="btn primary" style="width:100%">Guardar contraseña</button></form>`);
      const f = box.querySelector('#f'); const upd = meter(box, 'pw', () => [C().profile && C().profile.username]);
      f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button.primary'), async () => {
        if (!upd().ok) return;
        if (f.pw.value !== f.pw2.value) return setMsg(box, 'pw2', 'bad', 'No coinciden.');
        try { await C().setNewPassword(f.pw.value); A.toast(`${I('check')} Contraseña actualizada`, 'ok'); screen = null; location.hash = '#/cuenta'; render(); }
        catch (err) { box.querySelector('#m').innerHTML = msgBox('error', esc(C().errMsg(err))); }
      }); };
    }

    // ============================================================ con sesión
    function dashboard(top) {
      const c = C(), p = c.profile || {}, s = c.stats || {}, L = A.levelInfo();
      box.innerHTML = `${top}<div class="acct-head card"><div class="row" style="gap:16px;margin:0">${A.elementCard(SQ.Elements.list.find(e => e.symbol === p.avatar_symbol) || L.el, true)}<div style="flex:1;min-width:0"><h2 style="margin:0">${esc(p.display_name || '')}</h2><div class="muted">@${esc(p.username || '')} · ${esc(c.user.email || '')}</div>
        <div class="row wrap" style="margin:10px 0 0;gap:8px"><span class="chip">Nivel ${L.lvl} · ${esc(L.el.name)}</span><span class="chip">${A.progress.xp || 0} XP</span><span class="chip">${I('sparkles', 14)} ${A.wildcards()} comodines</span><span class="chip">${I('flame', 14)} ${s.current_streak || A.streak()} días</span></div></div></div></div><div id="tabs"></div>`;
      A.tabs(box.querySelector('#tabs'), [
        { id: 'ranking', label: 'Ranking semanal', icon: 'trophy', render: rankingTab },
        { id: 'logros', label: 'Logros', icon: 'star', render: achievementsTab },
        { id: 'perfil', label: 'Perfil', icon: 'users', render: profileTab },
        { id: 'mols', label: 'Moléculas', icon: 'lab', render: moleculesTab },
        { id: 'seg', label: 'Seguridad', icon: 'lock', render: securityTab }
      ], null, params[0] && params[0] !== 'nueva-clave' ? params[0] : 'ranking');
    }

    async function rankingTab(b) {
      b.innerHTML = `<div class="card"><div class="card-head"><span class="ch-ic">${I('trophy')}</span><h3>Ranking de esta semana</h3><span class="sp"></span><span class="card-sub">se reinicia cada lunes</span></div><div id="rk"><div class="loading"><div class="spinner"></div></div></div><p class="hint">${I('info', 14)} Cuenta la XP ganada desde el lunes: ejercicios, exámenes y retos diarios. Puedes ocultarte en "Perfil".</p></div>`;
      try {
        const rows = await C().ranking(20);
        b.querySelector('#rk').innerHTML = rows.length ? rows.map(r => `<div class="rank-row ${r.is_me ? 'me' : ''}"><span class="pos">${r.pos <= 3 ? ['🥇', '🥈', '🥉'][r.pos - 1] : r.pos}</span><span class="av">${esc(r.avatar_symbol)}</span><span><b>${esc(r.display_name)}</b> <span class="muted small">@${esc(r.username)}</span></span><span class="chip">Nv ${r.level}</span><span class="xp">${r.week_xp} XP</span></div>`).join('') : `<div class="empty">${I('trophy', 40, { sw: 1.4 })}<p>Nadie ha ganado XP esta semana. ¡Sé el primero! Resuelve el <a href="#/reto">reto diario</a>.</p></div>`;
      } catch (err) { b.querySelector('#rk').innerHTML = msgBox('error', esc(C().errMsg(err))); }
    }

    async function achievementsTab(b) {
      b.innerHTML = `<div class="card"><div id="ach"><div class="loading"><div class="spinner"></div></div></div></div>`;
      try {
        const all = await C().achievementsCatalog(); const mine = new Set(A.progress.achievements || []);
        b.querySelector('#ach').innerHTML = `<div class="ach-grid">${all.map(a => `<div class="ach ${mine.has(a.code) ? 'on' : ''}"><span class="ach-ic">${I(mine.has(a.code) ? 'trophy' : 'lock', 22)}</span><b>${esc(a.name)}</b><span>${esc(a.description)}</span><small>+${a.xp_reward} XP</small></div>`).join('')}</div>`;
      } catch (err) { b.querySelector('#ach').innerHTML = msgBox('error', esc(C().errMsg(err))); }
    }

    function profileTab(b) {
      const p = C().profile || {}, L = A.levelInfo();
      b.innerHTML = `<div class="grid2"><div class="card"><div class="card-head"><span class="ch-ic">${I('users')}</span><h3>Datos públicos</h3></div><form id="pf" novalidate>
        ${field('dn', 'Nombre visible', inp('dn', 'text', `maxlength="60" value="${esc(p.display_name || '')}"`))}
        <div class="kv"><span>Usuario</span><b>@${esc(p.username || '')}</b></div>
        <label class="check-row"><input type="checkbox" id="rk" ${p.show_in_ranking ? 'checked' : ''}> Aparecer en el ranking semanal</label>
        <div id="m"></div><button class="btn primary">Guardar</button></form></div>
        <div class="card"><div class="card-head"><span class="ch-ic">${I('atom')}</span><h3>Tu avatar</h3><span class="sp"></span><span class="card-sub">desbloqueas un elemento por nivel</span></div>
        <div class="avatar-grid">${SQ.Elements.list.slice().sort((a, b2) => a.z - b2.z).map(e => `<button data-s="${e.symbol}" class="${p.avatar_symbol === e.symbol ? 'sel' : ''}" ${e.z > L.lvl ? 'disabled' : ''} title="${esc(e.name)}${e.z > L.lvl ? ` · se desbloquea en el nivel ${e.z}` : ''}">${esc(e.symbol)}</button>`).join('')}</div></div></div>`;
      b.querySelectorAll('.avatar-grid button:not(:disabled)').forEach(x => x.onclick = async () => {
        try { await C().updateProfile({ avatar_symbol: x.dataset.s }); b.querySelectorAll('.avatar-grid .sel').forEach(y => y.classList.remove('sel')); x.classList.add('sel'); A.updateHud(); A.toast(`${I('check')} Avatar: ${esc(x.title.split(' ·')[0])}`, 'ok'); }
        catch (err) { A.toast(esc(C().errMsg(err)), 'error'); }
      });
      const f = b.querySelector('#pf');
      f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button'), async () => {
        const dn = f.dn.value.trim(); if (!dn) return setMsg(b, 'dn', 'bad', 'El nombre no puede quedar vacío.');
        try { await C().updateProfile({ display_name: dn, show_in_ranking: f.rk.checked }); b.querySelector('#m').innerHTML = msgBox('ok', 'Guardado.'); A.updateHud(); }
        catch (err) { b.querySelector('#m').innerHTML = msgBox('error', esc(C().errMsg(err))); }
      }); };
    }

    async function moleculesTab(b) {
      b.innerHTML = `<div class="card"><div id="mols"><div class="loading"><div class="spinner"></div></div></div></div>`;
      const m = b.querySelector('#mols');
      try {
        const list = await C().listMolecules();
        if (!list.length) { m.innerHTML = `<div class="empty">${I('lab', 40, { sw: 1.4 })}<p>Aún no guardas moléculas. En el <a href="#/constructor">laboratorio</a> usa "Guardar en mi cuenta".</p></div>`; return; }
        m.innerHTML = `<div class="mol-grid">${list.map(x => { let svg = ''; try { svg = SQ.Render.svg(SQ.Molecule.fromJSON(x.structure), { maxW: 190, maxH: 130 }); } catch (e) { svg = '<p class="muted small">Sin vista previa</p>'; } return `<div class="mol-card">${svg}<div class="cap">${esc(x.title)}</div><div class="row" style="justify-content:center;margin:4px 0 0"><button class="btn ghost sm" data-open="${x.id}">${I('lab', 14)} Abrir</button><button class="btn ghost sm" data-del="${x.id}" aria-label="Borrar">${I('trash', 14)}</button></div></div>`; }).join('')}</div>`;
        m.querySelectorAll('[data-open]').forEach(x => x.onclick = () => { const it = list.find(y => y.id === x.dataset.open); try { A.openInBuilder(SQ.Molecule.fromJSON(it.structure)); } catch (e) { A.toast('No se pudo abrir esa molécula', 'error'); } });
        m.querySelectorAll('[data-del]').forEach(x => x.onclick = () => A.modal('Borrar molécula', '<p>Se borrará de tu cuenta. No se puede deshacer.</p>', [{ label: 'Cancelar', cls: 'ghost' }, { label: 'Borrar', cls: 'danger solid', onClick: async () => { try { await C().deleteMolecule(x.dataset.del); moleculesTab(b); } catch (err) { A.toast(esc(C().errMsg(err)), 'error'); } } }]));
      } catch (err) { m.innerHTML = msgBox('error', esc(C().errMsg(err))); }
    }

    /** Pide confirmar identidad con la contraseña o con un código al correo. */
    function reauth(container, label, onOk) {
      container.innerHTML = `<p class="small muted">Por seguridad, confirma que eres tú.</p>
        <form id="ra" novalidate>${field('rp', 'Tu contraseña actual', pwInp('rp', 'autocomplete="current-password"'))}<div id="rm"></div>
        <div class="row wrap"><button class="btn primary">${label}</button><button type="button" class="linkbtn" id="rc">No recuerdo mi contraseña: enviarme un código</button></div></form>`;
      wire(container);
      const f = container.querySelector('#ra');
      f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('button.primary'), async () => {
        if (!f.rp.value) return setMsg(container, 'rp', 'bad', 'Escribe tu contraseña.');
        try { await C().checkPassword(f.rp.value); onOk(f.rp.value); } catch (err) { setMsg(container, 'rp', 'bad', err.code === 'wrong_current' ? 'La contraseña no es correcta.' : esc(C().errMsg(err))); }
      }); };
      container.querySelector('#rc').onclick = e => busy(e.currentTarget, async () => {
        try {
          if (!cooldown.left('reauth')) { await C().sendReauthCode(); cooldown.set('reauth'); }
          container.innerHTML = `<p class="small">Te enviamos un código a <b>${esc(C().user.email)}</b>.</p><form id="rcf" novalidate>${field('rcd', 'Código', `<input class="input code-input" id="rcd" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="000000">`)}<div id="rm"></div><button class="btn primary">Confirmar</button></form>`;
          const g = container.querySelector('#rcf');
          g.onsubmit = ev => { ev.preventDefault(); busy(g.querySelector('button'), async () => {
            const code = g.rcd.value.replace(/\D/g, ''); if (code.length < 6) return setMsg(container, 'rcd', 'bad', 'El código tiene 6 dígitos.');
            try { await C().checkReauthCode(code); onOk(null); } catch (err) { setMsg(container, 'rcd', 'bad', esc(C().errMsg(err))); }
          }); };
        } catch (err) { container.querySelector('#rm').innerHTML = msgBox('error', esc(C().errMsg(err))); }
      });
    }

    const guestCount = () => Object.values((A.store.get('progress', {}).topics) || {}).reduce((n, t) => n + (t.attempts || 0), 0);
    function securityTab(b) {
      const c = C(), p = c.profile || {};
      const since = c.user.created_at ? new Date(c.user.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
      const row = (id, icon, title, sub, btn, danger) => `<div class="sec-row ${danger ? 'danger' : ''}" id="row-${id}"><div class="sec-top"><span class="ic-b">${I(icon, 18)}</span><div class="tx"><b>${title}</b><span>${sub}</span></div>${btn ? `<button class="btn ${danger ? 'danger' : 'soft'} sm" data-open="${id}">${btn}</button>` : ''}</div><div class="sec-body" id="body-${id}" hidden></div></div>`;
      b.innerHTML = `<div class="card"><div class="sec-list">
        ${row('pw', 'lock', 'Contraseña', 'Cámbiala si crees que alguien más la conoce.', 'Cambiar')}
        ${row('em', 'info', 'Correo', `${esc(c.user.email)}${c.user.new_email ? ` · pendiente de confirmar: <b>${esc(c.user.new_email)}</b>` : ''}`, 'Cambiar')}
        ${row('ses', 'users', 'Sesiones', 'Cierra tu sesión aquí o en todos tus dispositivos.', 'Administrar')}
        ${guestCount() && !A.store.get('imported.' + c.user.id) ? row('data', 'refresh', 'Avance sin cuenta', `En este navegador tienes ${guestCount()} ejercicios hechos sin cuenta.`, 'Pasar a mi cuenta') : ''}
        ${row('del', 'trash', 'Borrar cuenta', `Cuenta creada el ${since}. Borrarla elimina todo tu progreso en la nube.`, 'Borrar…', true)}
      </div></div>`;
      const open = (id, fill) => {
        b.querySelectorAll('.sec-body').forEach(x => { if (x.id !== 'body-' + id) { x.hidden = true; x.innerHTML = ''; } });
        const body = b.querySelector('#body-' + id); if (!body.hidden) { body.hidden = true; body.innerHTML = ''; return; }
        body.hidden = false; fill(body);
      };
      const done = (body, html) => { body.innerHTML = msgBox('ok', html); setTimeout(() => { if (body.isConnected) { body.hidden = true; body.innerHTML = ''; } }, 6000); };
      const handlers = {
        pw: body => {
          body.innerHTML = `<form id="cp" novalidate>${field('cur', 'Contraseña actual', pwInp('cur', 'autocomplete="current-password"'))}
            ${field('np', 'Nueva contraseña', pwInp('np', 'autocomplete="new-password"'), 'Mínimo 8 caracteres con letras y números.')}
            ${field('np2', 'Repite la nueva', pwInp('np2', 'autocomplete="new-password"'))}<div id="m1"></div>
            <div class="row wrap"><button class="btn primary">Guardar</button><button type="button" class="linkbtn" id="forgot">No recuerdo la actual</button></div></form>`;
          wire(body);
          const cp = body.querySelector('#cp'); const upd = meter(body, 'np', () => [p.username, p.display_name]);
          cp.onsubmit = e => { e.preventDefault(); busy(cp.querySelector('button.primary'), async () => {
            if (!cp.cur.value) return setMsg(body, 'cur', 'bad', 'Escribe tu contraseña actual.');
            if (!upd().ok) return;
            if (cp.np.value === cp.cur.value) return setMsg(body, 'np', 'bad', 'La nueva debe ser distinta de la actual.');
            if (cp.np.value !== cp.np2.value) return setMsg(body, 'np2', 'bad', 'No coinciden.');
            try { await c.changePassword(cp.cur.value, cp.np.value); done(body, 'Tu contraseña se cambió.'); }
            catch (err) { if (err.code === 'wrong_current') setMsg(body, 'cur', 'bad', 'La contraseña actual no es correcta.'); else body.querySelector('#m1').innerHTML = msgBox('error', esc(c.errMsg(err))); }
          }); };
          body.querySelector('#forgot').onclick = () => reauth(body, 'Continuar', () => {
            body.innerHTML = `<form id="np" novalidate>${field('n1', 'Nueva contraseña', pwInp('n1', 'autocomplete="new-password"'), 'Mínimo 8 caracteres con letras y números.')}${field('n2', 'Repítela', pwInp('n2', 'autocomplete="new-password"'))}<div id="m1"></div><button class="btn primary">Guardar</button></form>`;
            wire(body); const u2 = meter(body, 'n1', () => [p.username, p.display_name]); const g = body.querySelector('#np');
            g.onsubmit = ev => { ev.preventDefault(); busy(g.querySelector('button'), async () => {
              if (!u2().ok) return; if (g.n1.value !== g.n2.value) return setMsg(body, 'n2', 'bad', 'No coinciden.');
              try { await c.setNewPassword(g.n1.value); done(body, 'Tu contraseña se cambió.'); } catch (err) { body.querySelector('#m1').innerHTML = msgBox('error', esc(c.errMsg(err))); }
            }); };
          });
        },
        em: body => {
          body.innerHTML = `<form id="ce" novalidate>${field('ne', 'Nuevo correo', inp('ne', 'email', 'autocomplete="email"'), 'Te llegará un enlace a cada correo; el cambio se aplica al confirmar los dos.')}<div id="m2"></div><button class="btn primary">Enviar confirmación</button></form>`;
          const ce = body.querySelector('#ce');
          ce.onsubmit = e => { e.preventDefault(); busy(ce.querySelector('button'), async () => {
            const ne = ce.ne.value.trim().toLowerCase();
            if (!emailOk(ne)) return setMsg(body, 'ne', 'bad', 'Escribe un correo válido.');
            if (ne === c.user.email) return setMsg(body, 'ne', 'bad', 'Es el mismo correo que ya tienes.');
            try { await c.changeEmail(ne); body.innerHTML = msgBox('ok', `Revisa <b>${esc(ne)}</b> y tu correo actual, y abre los enlaces de confirmación.`); }
            catch (err) { body.querySelector('#m2').innerHTML = msgBox('error', esc(c.errMsg(err))); }
          }); };
        },
        ses: body => {
          body.innerHTML = `<div class="row wrap"><button class="btn ghost" id="out">Cerrar sesión aquí</button><button class="btn ghost" id="outall">Cerrar sesión en todos mis dispositivos</button></div><p class="hint">Usa "todos" si entraste en una computadora prestada o crees que alguien más usa tu cuenta.</p>`;
          body.querySelector('#out').onclick = async () => { await c.signOut(false); A.toast('Sesión cerrada'); };
          body.querySelector('#outall').onclick = () => A.modal('Cerrar sesión en todos lados', '<p>Se cerrará tu sesión en todos los navegadores y dispositivos, incluido este.</p>', [{ label: 'Cancelar', cls: 'ghost' }, { label: 'Cerrar todas', cls: 'primary', onClick: async () => { await c.signOut(true); A.toast('Sesiones cerradas'); } }]);
        },
        data: () => { A.offerImport(c.user.id, true); },
        del: body => {
          body.innerHTML = `<div class="alert error sm">${I('alert')}<div>Se borran <b>para siempre</b> tu cuenta, tu XP, retos, logros y moléculas. No se puede deshacer.</div></div><div id="ra"></div>`;
          reauth(body.querySelector('#ra'), 'Continuar', () => {
            body.innerHTML = `<p>Último paso: escribe <b>${esc(p.username || '')}</b> para confirmar.</p>${field('dc', 'Tu usuario', inp('dc', 'text', 'autocomplete="off"'))}<div id="m3"></div><button class="btn danger solid" id="del" disabled>Borrar mi cuenta para siempre</button>`;
            const dc = body.querySelector('#dc'), del = body.querySelector('#del');
            dc.oninput = () => { del.disabled = dc.value.trim().toLowerCase() !== String(p.username || '').toLowerCase(); };
            del.onclick = () => busy(del, async () => { try { await c.deleteAccount(); A.toast('Tu cuenta fue borrada. Puedes crear una nueva cuando quieras.'); screen = null; location.hash = '#/cuenta'; } catch (err) { body.querySelector('#m3').innerHTML = msgBox('error', esc(c.errMsg(err))); } });
          });
        }
      };
      b.querySelectorAll('[data-open]').forEach(x => x.onclick = () => x.dataset.open === 'data' ? handlers.data() : open(x.dataset.open, handlers[x.dataset.open]));
    }

    off = C().on(() => { const st = C().status + (C().user ? C().user.id : ''); if (st !== lastStatus) { lastStatus = st; render(); } });
    C().init().then(render);
    render();
  });
})(typeof window !== 'undefined' ? window : globalThis);
