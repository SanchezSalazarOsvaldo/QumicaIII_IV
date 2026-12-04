/* Cuentas y sincronización con Supabase.
   Si js/cloud/config.js no tiene URL y llave, la app funciona igual pero solo en este navegador. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const CFG = root.Q3_CONFIG || {};
  const enabled = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
  const CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
  const QKEY = 'q3lab.cloudQueue';
  const listeners = new Set();
  let client = null, user = null, profile = null, status = enabled ? 'idle' : 'off', loading = null, urlError = null, recovery = false;

  const emit = () => listeners.forEach(fn => { try { fn(api); } catch (e) { console.error(e); } });
  const setStatus = s => { status = s; emit(); };
  const strip = h => String(h == null ? '' : h).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
  const cap = (s, n) => { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const answerText = a => { if (a == null || a === '') return null; if (Array.isArray(a)) return cap(a.map(x => x || '-').join(', '), 380); if (a.atoms) { try { const r = SQ.Namer.name(a); return a.atoms.length ? cap(r.ok ? r.name : a.formula(), 380) : null; } catch (e) { return 'estructura'; } } return cap(a, 380); };

  /** Traduce cualquier error de Supabase a un mensaje claro en español. */
  function errMsg(e) {
    if (!e) return 'Ocurrió un error desconocido.';
    const code = e.code || e.error_code || '';
    const m = String(e.message || e.error_description || e.msg || e);
    const wait = m.match(/after (\d+) seconds?/i);
    if (wait) return `Por seguridad, espera ${wait[1]} segundos antes de volver a intentarlo.`;
    const BY_CODE = {
      invalid_credentials: 'Correo o contraseña incorrectos. Si no recuerdas tu contraseña, usa "¿Olvidaste tu contraseña?".',
      email_not_confirmed: 'Todavía no confirmas tu correo. Escribe el código que te enviamos o pide uno nuevo.',
      user_already_exists: 'Ese correo ya tiene una cuenta. Inicia sesión o recupera tu contraseña.',
      email_exists: 'Ese correo ya tiene una cuenta. Inicia sesión o recupera tu contraseña.',
      weak_password: 'La contraseña es muy débil: usa al menos 8 caracteres con letras y números.',
      same_password: 'La nueva contraseña debe ser distinta de la anterior.',
      otp_expired: 'El código o enlace ya expiró o no es correcto. Pide uno nuevo.',
      over_email_send_rate_limit: 'Se enviaron demasiados correos en poco tiempo. Espera unos minutos e inténtalo otra vez.',
      over_request_rate_limit: 'Demasiados intentos. Espera un momento e inténtalo otra vez.',
      email_address_not_authorized: 'El servidor de correo todavía no está configurado (falta conectar Brevo en Supabase).',
      email_address_invalid: 'Ese correo no es válido.',
      signup_disabled: 'El registro de cuentas está desactivado por ahora.',
      reauthentication_needed: 'Por seguridad, vuelve a iniciar sesión antes de cambiar tu contraseña.',
      session_not_found: 'Tu sesión expiró. Vuelve a iniciar sesión.',
      user_not_found: 'No encontramos esa cuenta.',
      flow_state_not_found: 'Ese enlace se abrió en otro navegador. Ábrelo en el mismo navegador donde lo pediste o usa el código de 6 dígitos del correo.',
      bad_code_verifier: 'Ese enlace se abrió en otro navegador. Ábrelo en el mismo navegador donde lo pediste o usa el código de 6 dígitos del correo.',
      '23505': 'Ese nombre ya está en uso.',
      P0001: m
    };
    if (BY_CODE[code]) return BY_CODE[code];
    const BY_TEXT = [
      [/Invalid login credentials/i, BY_CODE.invalid_credentials], [/Email not confirmed/i, BY_CODE.email_not_confirmed],
      [/already registered|already been registered/i, BY_CODE.user_already_exists], [/expired|invalid.*(token|otp)|token.*invalid/i, BY_CODE.otp_expired],
      [/rate limit/i, BY_CODE.over_email_send_rate_limit], [/not authorized/i, BY_CODE.email_address_not_authorized],
      [/Password should|weak/i, BY_CODE.weak_password], [/different from the old/i, BY_CODE.same_password],
      [/Failed to fetch|NetworkError|network/i, 'Sin conexión con el servidor. Revisa tu internet e inténtalo de nuevo.'],
      [/invalid format|Unable to validate email/i, BY_CODE.email_address_invalid], [/code verifier|flow state/i, BY_CODE.flow_state_not_found]
    ];
    for (const [re, t] of BY_TEXT) if (re.test(m)) return t;
    return m;
  }

  /** Errores que Supabase deja en la URL al abrir un enlace vencido o inválido. */
  function readUrlError() {
    const sources = [location.search.slice(1), location.hash.replace(/^#\/?/, '')];
    for (const src of sources) {
      if (!/error/.test(src)) continue;
      const p = new URLSearchParams(src.includes('?') ? src.split('?')[1] : src);
      if (p.get('error') || p.get('error_code')) return { code: p.get('error_code') || p.get('error'), message: p.get('error_description') || '' };
    }
    return null;
  }
  function cleanUrl() {
    const h = location.hash;
    const bad = /(^#(error|access_token|code)=|[?&](error|error_code|error_description|code)=)/.test(h);
    if (location.search || bad) history.replaceState(null, '', location.pathname + (bad ? '#/cuenta' : h));
  }

  function loadLib() {
    if (root.supabase && root.supabase.createClient) return Promise.resolve();
    return new Promise((ok, bad) => { const s = document.createElement('script'); s.src = CDN; s.onload = ok; s.onerror = () => bad(new Error('No se pudo cargar la librería de cuentas (¿sin internet?).')); document.head.appendChild(s); });
  }

  async function init() {
    if (!enabled) return api;
    if (loading) return loading;
    loading = (async () => {
      const ue = readUrlError();
      if (ue) urlError = errMsg(ue);
      try {
        setStatus('connecting');
        await loadLib();
        client = root.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } });
        client.auth.onAuthStateChange((ev, session) => {
          if (ev === 'PASSWORD_RECOVERY') { recovery = true; location.hash = '#/cuenta/nueva-clave'; }
          const u = session ? session.user : null;
          if ((u && u.id) !== (user && user.id)) setTimeout(() => setUser(u), 0);
          else if (ev === 'USER_UPDATED' && u) { user = u; emit(); }
        });
        const { data, error } = await client.auth.getSession();
        if (error && !urlError) urlError = errMsg(error);
        cleanUrl();
        await setUser(data.session ? data.session.user : null);
        root.addEventListener('online', flush);
      } catch (e) { console.warn(e); urlError = urlError || errMsg(e); setStatus('error'); }
      return api;
    })();
    return loading;
  }

  async function setUser(u) {
    user = u; profile = null; api.stats = null;
    if (!u) { setStatus('guest'); if (SQ.App && SQ.App.useGuestProgress) SQ.App.useGuestProgress(); return; }
    setStatus('syncing');
    try {
      const { data, error } = await client.from('profiles').select('id, username, display_name, avatar_symbol, show_in_ranking, created_at').eq('id', u.id).maybeSingle();
      if (error) throw error;
      profile = data;
      await flush();
      await pull();
      setStatus('online');
      if (SQ.App && SQ.App.offerImport) setTimeout(() => SQ.App.offerImport(u.id), 600);
    } catch (e) { console.warn(e); setStatus('error'); }
  }

  // ---------------------------------------------------------------- cola de escrituras (funciona sin conexión)
  const readQ = () => { try { return JSON.parse(localStorage.getItem(QKEY) || '[]'); } catch (e) { return []; } };
  const writeQ = q => { try { localStorage.setItem(QKEY, JSON.stringify(q.slice(-500))); } catch (e) { /* lleno */ } };
  function enqueue(op) { if (!enabled || !user) return; const q = readQ(); q.push(Object.assign({ uid: user.id }, op)); writeQ(q); flush(); }
  let flushing = false;
  async function flush() {
    if (!client || !user || flushing) return;
    flushing = true;
    const dropFirst = () => { const cur = readQ(); cur.shift(); writeQ(cur); };
    try {
      for (let q = readQ(); q.length; q = readQ()) {
        const op = q[0];
        if (op.uid === user.id) {
          try { await run(op); }
          catch (e) {
            // Errores de datos (no de red) no se reintentan para no bloquear la cola.
            if (e && (e.code === '23505' || e.code === '23503' || e.code === '23514' || e.code === 'P0001' || e.code === '42501')) console.warn('Operación descartada:', op.t, e.message);
            else throw e;
          }
        }
        dropFirst();
      }
      if (status === 'error') setStatus('online');
    } catch (e) { console.warn('Sincronización pendiente:', e); setStatus('error'); }
    flushing = false;
  }
  async function run(op) {
    const chk = r => { if (r.error) throw r.error; return r.data; };
    switch (op.t) {
      case 'attempt': chk(await client.from('exercise_attempts').insert(op.row)); break;
      case 'exam': {
        const e = chk(await client.from('exams').insert(op.exam).select('id').single());
        if (op.topics.length) chk(await client.from('exam_topics').insert(op.topics.map(t => ({ exam_id: e.id, topic_code: t }))));
        if (op.rows.length) chk(await client.from('exercise_attempts').insert(op.rows.map((r, i) => Object.assign({}, r, { exam_id: e.id, question_no: i + 1 }))));
        break;
      }
      case 'challenge':
        chk(await client.from('daily_challenge_results').insert(op.row));
        if (op.rows.length) chk(await client.from('exercise_attempts').insert(op.rows));
        break;
      case 'wildcard': chk(await client.rpc('use_wildcard', { p_context: op.context })); break;
      case 'settings': chk(await client.from('user_settings').update(op.row).eq('user_id', user.id)); break;
      case 'plan': op.done ? chk(await client.from('study_plan_progress').upsert({ week_no: op.week })) : chk(await client.from('study_plan_progress').delete().eq('week_no', op.week).eq('user_id', user.id)); break;
      case 'award': {
        const r = await client.rpc('award_achievements');
        if (!r.error && r.data && r.data.length) { api.newAchievements = r.data; emit(); }
        break;
      }
    }
  }

  // ---------------------------------------------------------------- traer el progreso de la nube
  async function pull() {
    if (!client || !user) return;
    const since = new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10);
    const q = (t, f) => f(client.from(t).select('*').eq('user_id', user.id));
    const [tp, kp, st, da, ex, pl, se, ch, ac] = await Promise.all([
      q('topic_progress', x => x), q('kind_progress', x => x), q('user_stats', x => x.maybeSingle()),
      q('daily_activity', x => x.gte('day', since)),
      q('exam_results', x => x.not('finished_at', 'is', null).order('started_at', { ascending: false }).limit(30)),
      q('study_plan_progress', x => x), q('user_settings', x => x.maybeSingle()),
      q('daily_challenge_results', x => x.order('challenge_date', { ascending: false }).limit(60)),
      q('user_achievements', x => x)
    ]);
    const firstErr = [tp, kp, st, da, ex, pl, se, ch, ac].find(r => r.error);
    if (firstErr) throw firstErr.error;
    const P = { topics: {}, exams: [], plan: {}, days: {}, xp: 0, challenges: {}, wildcardsUsed: 0, achievements: [] };
    (tp.data || []).forEach(t => { P.topics[t.topic_code] = { attempts: t.attempts, points: t.attempts * Number(t.avg_pct) / 100, correct: t.correct, kinds: {} }; });
    (kp.data || []).forEach(k => { const t = P.topics[k.topic_code]; if (t) t.kinds[k.kind_code] = { attempts: k.attempts, points: k.attempts * Number(k.avg_pct) / 100 }; });
    (da.data || []).forEach(d => { P.days[d.day] = d.attempts; });
    (ex.data || []).reverse().forEach(e => P.exams.push({ date: Date.parse(e.started_at), label: e.label, total: e.questions, points: Number(e.points), grade: Number(e.grade), seconds: e.duration_s || 0 }));
    (pl.data || []).forEach(p => { P.plan[p.week_no - 1] = true; });
    (ch.data || []).forEach(c => { P.challenges[c.challenge_date] = { correct: c.correct, total: c.total, seconds: c.seconds }; P.days[c.challenge_date] = P.days[c.challenge_date] || 1; });
    P.achievements = (ac.data || []).map(a => a.achievement_code);
    P.xp = st.data ? Number(st.data.total_xp) : 0;
    P.cloudWildcards = st.data ? Number(st.data.wildcards) : null;
    api.stats = st.data || null;
    if (SQ.App && SQ.App.useCloudProgress) SQ.App.useCloudProgress(P, se.data);
  }

  // ---------------------------------------------------------------- API pública
  const need = () => { if (!client) throw new Error('Las cuentas no están configuradas.'); };
  const needUser = () => { need(); if (!user) throw new Error('Tu sesión expiró. Vuelve a iniciar sesión.'); };
  const chk = ({ data, error }) => { if (error) throw error; return data; };

  const api = {
    get enabled() { return enabled; }, get status() { return status; }, get user() { return user; }, get profile() { return profile; },
    get client() { return client; }, get recovery() { return recovery; },
    stats: null, newAchievements: null, init, errMsg, pull, flush,
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    takeUrlError() { const e = urlError; urlError = null; return e; },

    // ----- registro e inicio de sesión
    async usernameAvailable(name) { need(); return chk(await client.rpc('username_available', { p_username: name })); },
    async signUp({ email, password, username, displayName }) {
      need();
      const data = chk(await client.auth.signUp({ email, password, options: { data: { username, display_name: displayName }, emailRedirectTo: location.origin + location.pathname } }));
      // Si el correo ya existe, Supabase responde sin identidades (para no revelar cuentas a extraños).
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) { const e = new Error('exists'); e.code = 'user_already_exists'; throw e; }
      return { needsConfirm: !data.session };
    },
    async resendSignup(email) { need(); chk(await client.auth.resend({ type: 'signup', email, options: { emailRedirectTo: location.origin + location.pathname } })); },
    async signIn(email, password) { need(); chk(await client.auth.signInWithPassword({ email, password })); },
    /** Entrar sin contraseña: manda un código de acceso al correo (solo a cuentas existentes). */
    async sendLoginCode(email) { need(); chk(await client.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname } })); },
    /** Verifica un código de 6 dígitos. type: 'email' (registro o acceso) o 'recovery' (contraseña). */
    async verifyCode(email, token, type) {
      need();
      const data = chk(await client.auth.verifyOtp({ email, token: String(token).replace(/\D/g, ''), type }));
      if (type === 'recovery') recovery = true;
      return data;
    },
    async sendRecovery(email) { need(); chk(await client.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })); },
    async setNewPassword(password) { needUser(); chk(await client.auth.updateUser({ password })); recovery = false; },
    /** Cambiar contraseña con sesión iniciada: primero confirma la contraseña actual. */
    async changePassword(current, next) {
      needUser();
      const r = await client.auth.signInWithPassword({ email: user.email, password: current });
      if (r.error) { const e = new Error('La contraseña actual no es correcta.'); e.code = 'wrong_current'; throw e; }
      chk(await client.auth.updateUser({ password: next }));
    },
    async changeEmail(email) { needUser(); chk(await client.auth.updateUser({ email }, { emailRedirectTo: location.origin + location.pathname })); },
    async signOut(everywhere) { try { sessionStorage.removeItem('q3lab.pendingAuth'); } catch (e) { /* nada */ } if (client) await client.auth.signOut({ scope: everywhere ? 'global' : 'local' }); },
    /** Confirma la identidad con la contraseña (sin cambiar la sesión). */
    async checkPassword(password) {
      needUser();
      const r = await client.auth.signInWithPassword({ email: user.email, password });
      if (r.error) { const e = new Error('La contraseña no es correcta.'); e.code = 'wrong_current'; throw e; }
    },
    /** Confirma la identidad con un código enviado al correo (para quien no recuerda su contraseña). */
    async sendReauthCode() { needUser(); chk(await client.auth.signInWithOtp({ email: user.email, options: { shouldCreateUser: false } })); },
    async checkReauthCode(code) { needUser(); chk(await client.auth.verifyOtp({ email: user.email, token: String(code).replace(/\D/g, ''), type: 'email' })); },
    /** Sube el progreso que se hizo sin cuenta en este navegador. Devuelve un resumen. */
    async importGuest(P) {
      needUser();
      const kinds = new Set(); Object.keys(SQ.Generators.GEN).forEach(t => SQ.Generators.GEN[t].forEach(g => kinds.add(t + '/' + g.id)));
      const old = new Date(Date.now() - 8 * 864e5).toISOString(); // fuera de la semana: no cuenta para el ranking
      const rows = [];
      Object.entries(P.topics || {}).forEach(([topic, t]) => Object.entries(t.kinds || {}).forEach(([kind, k]) => {
        if (!kinds.has(topic + '/' + kind) || !k.attempts) return;
        const n = Math.min(k.attempts, 200), avg = Math.max(0, Math.min(1, k.points / k.attempts));
        for (let i = 0; i < n; i++) rows.push({ topic_code: topic, kind_code: kind, level_code: 'medio', answer_type: 'text', prompt_text: 'Importado del modo sin cuenta', score: Math.round(avg * 100) / 100, created_at: old });
      }));
      const capped = rows.slice(0, 1500);
      for (let i = 0; i < capped.length; i += 200) chk(await client.from('exercise_attempts').insert(capped.slice(i, i + 200)));
      const weeks = Object.keys(P.plan || {}).filter(k => P.plan[k]).map(k => ({ week_no: +k + 1 }));
      if (weeks.length) chk(await client.from('study_plan_progress').upsert(weeks, { onConflict: 'user_id,week_no', ignoreDuplicates: true }));
      const today = new Date(), keys = [0, 1].map(d => { const x = new Date(today.getTime() - d * 864e5); return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10); });
      let ch = 0;
      for (const k of keys) { const c = (P.challenges || {})[k]; if (c) { const r = await client.from('daily_challenge_results').insert({ challenge_date: k, correct: c.correct, total: c.total, seconds: c.seconds || 0 }); if (!r.error) ch++; } }
      await client.rpc('award_achievements');
      await pull();
      return { attempts: capped.length, weeks: weeks.length, challenges: ch };
    },
    async deleteAccount() { needUser(); chk(await client.rpc('delete_my_account')); try { localStorage.removeItem(QKEY); sessionStorage.removeItem('q3lab.pendingAuth'); } catch (e) { /* nada */ } await client.auth.signOut({ scope: 'local' }); },
    async updateProfile(fields) {
      needUser();
      profile = chk(await client.from('profiles').update(fields).eq('id', user.id).select('id, username, display_name, avatar_symbol, show_in_ranking, created_at').single());
      emit();
    },

    // ----- progreso
    recordAttempt({ ex, result, answer, level }) {
      if (!user) return;
      enqueue({ t: 'attempt', row: attemptRow(ex, result, answer, level) });
      if (Math.random() < 0.3) enqueue({ t: 'award' });
    },
    recordExam(cfg, qs, startedAt, finishedAt) {
      if (!user) return;
      enqueue({ t: 'exam', exam: { label: cap(cfg.label || 'Examen', 120), preset_code: cfg.preset || null, mode: cfg.mode === 'guia' ? 'guiado' : 'simulacro', level_code: ['facil', 'medio', 'dificil'].includes(cfg.level) ? cfg.level : null, time_limit_min: cfg.time || null, started_at: new Date(startedAt).toISOString(), finished_at: new Date(finishedAt).toISOString() }, topics: [...new Set(cfg.topics)], rows: qs.map(q => attemptRow(q.ex, q.result, q.answer, q.ex._level || 'medio')) });
      enqueue({ t: 'award' });
    },
    recordChallenge(date, qs, seconds) {
      if (!user) return;
      const correct = qs.filter(q => q.result && q.result.score >= 1).length;
      enqueue({ t: 'challenge', row: { challenge_date: date, correct, total: qs.length, seconds: Math.round(seconds) }, rows: qs.map(q => attemptRow(q.ex, q.result, q.answer, 'medio')) });
      enqueue({ t: 'award' });
    },
    useWildcard(context) { if (user) enqueue({ t: 'wildcard', context }); },
    saveSettings(s) { if (!user) return; enqueue({ t: 'settings', row: { formula_mode: s.mode, theme: s.theme, exact_temp: !!s.exactTemp, default_level: s.level, daily_goal: s.goal || 10 } }); },
    setPlan(index, done) { if (!user) return; enqueue({ t: 'plan', week: index + 1, done: !!done }); },
    async ranking(limit = 20) { needUser(); return chk(await client.rpc('weekly_ranking', { p_limit: limit })) || []; },
    async achievementsCatalog() { need(); return chk(await client.from('achievements').select('*').order('xp_reward')); },

    // ----- moléculas
    async saveMolecule(title, mol) {
      needUser();
      chk(await client.from('saved_molecules').upsert({ title: cap(title, 120), formula: cap(mol.formula(), 60), structure: mol.toJSON() }, { onConflict: 'user_id,title' }));
      enqueue({ t: 'award' });
    },
    async listMolecules() { needUser(); return chk(await client.from('saved_molecules').select('id, title, formula, structure, updated_at').order('updated_at', { ascending: false })); },
    async deleteMolecule(id) { needUser(); chk(await client.from('saved_molecules').delete().eq('id', id)); }
  };

  function attemptRow(ex, r, answer, level) {
    return {
      topic_code: ex.topic, kind_code: ex.kindId, level_code: ['facil', 'medio', 'dificil'].includes(level) ? level : 'medio',
      answer_type: ex.answerType || 'text', prompt_text: cap(strip(ex.prompt), 780), user_answer: answerText(answer),
      correct_answer: ex.answer == null ? null : cap(typeof ex.answer === 'object' ? (ex.answer.formula ? ex.answer.formula() : JSON.stringify(ex.answer)) : ex.answer, 380),
      score: Math.max(0, Math.min(1, Math.round(((r && r.score) || 0) * 100) / 100)), used_hint: !!(r && r.usedHint), revealed: !!(r && r.revealed)
    };
  }

  SQ.Cloud = api;
})(typeof window !== 'undefined' ? window : globalThis);
