/* Cuentas y sincronización con Supabase.
   Si js/cloud/config.js no tiene URL y llave, la app funciona igual pero solo en este navegador. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const CFG = root.Q3_CONFIG || {};
  const enabled = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
  const CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
  const QKEY = 'q3lab.cloudQueue';
  const listeners = new Set();
  let client = null, user = null, profile = null, status = enabled ? 'idle' : 'off', loading = null;

  const emit = () => listeners.forEach(fn => { try { fn(api); } catch (e) { console.error(e); } });
  const setStatus = s => { status = s; emit(); };
  const strip = h => String(h == null ? '' : h).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
  const cap = (s, n) => { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const answerText = a => { if (a == null) return null; if (a.atoms) { try { const r = SQ.Namer.name(a); return a.atoms.length ? (r.ok ? r.name : a.formula()) : null; } catch (e) { return 'estructura'; } } return cap(a, 300); };
  const errMsg = e => {
    const m = (e && (e.message || e.error_description || e.msg)) || String(e);
    const T = { 'Invalid login credentials': 'Correo o contraseña incorrectos.', 'Email not confirmed': 'Confirma tu correo antes de entrar (revisa tu bandeja).', 'User already registered': 'Ese correo ya tiene cuenta.', 'Password should be at least 6 characters': 'La contraseña debe tener al menos 6 caracteres.' };
    return T[m] || m;
  };

  function loadLib() {
    if (root.supabase && root.supabase.createClient) return Promise.resolve();
    return new Promise((ok, bad) => { const s = document.createElement('script'); s.src = CDN; s.onload = ok; s.onerror = () => bad(new Error('No se pudo cargar la librería de Supabase (¿sin internet?)')); document.head.appendChild(s); });
  }

  async function init() {
    if (!enabled) return api;
    if (loading) return loading;
    loading = (async () => {
      try {
        setStatus('connecting');
        await loadLib();
        client = root.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } });
        const { data } = await client.auth.getSession();
        await setUser(data.session ? data.session.user : null);
        client.auth.onAuthStateChange((ev, session) => { if (ev === 'PASSWORD_RECOVERY') location.hash = '#/cuenta/nueva-clave'; const u = session ? session.user : null; if ((u && u.id) !== (user && user.id)) setUser(u); });
        root.addEventListener('online', flush);
      } catch (e) { console.warn(e); setStatus('error'); }
      return api;
    })();
    return loading;
  }

  async function setUser(u) {
    user = u; profile = null;
    if (!u) { setStatus('guest'); SQ.App && SQ.App.useGuestProgress && SQ.App.useGuestProgress(); return; }
    setStatus('syncing');
    const { data } = await client.from('profiles').select('id, username, display_name, role, school_id').eq('id', u.id).maybeSingle();
    profile = data;
    await flush();
    await pull();
    setStatus('online');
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
        if (op.uid === user.id) await run(op);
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
      case 'settings': chk(await client.from('user_settings').update(op.row).eq('user_id', user.id)); break;
      case 'plan': op.done ? chk(await client.from('study_plan_progress').upsert({ week_no: op.week })) : chk(await client.from('study_plan_progress').delete().eq('week_no', op.week).eq('user_id', user.id)); break;
      case 'award': await client.rpc('award_achievements'); break;
    }
  }

  // ---------------------------------------------------------------- traer el progreso de la nube
  async function pull() {
    if (!client || !user) return;
    const since = new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10);
    const [tp, st, da, ex, pl, se] = await Promise.all([
      client.from('topic_progress').select('*').eq('user_id', user.id),
      client.from('user_stats').select('*').eq('user_id', user.id).maybeSingle(),
      client.from('daily_activity').select('*').eq('user_id', user.id).gte('day', since),
      client.from('exam_results').select('*').eq('user_id', user.id).not('finished_at', 'is', null).order('started_at', { ascending: false }).limit(30),
      client.from('study_plan_progress').select('week_no').eq('user_id', user.id),
      client.from('user_settings').select('*').eq('user_id', user.id).maybeSingle()
    ]);
    const P = { topics: {}, exams: [], plan: {}, days: {}, xp: 0 };
    (tp.data || []).forEach(t => { P.topics[t.topic_code] = { attempts: t.attempts, points: t.attempts * Number(t.avg_pct) / 100, correct: t.correct, kinds: {} }; });
    (da.data || []).forEach(d => { P.days[d.day] = d.attempts; });
    (ex.data || []).reverse().forEach(e => P.exams.push({ date: Date.parse(e.started_at), label: e.label, total: e.questions, points: Number(e.points), grade: Number(e.grade), seconds: e.duration_s || 0 }));
    (pl.data || []).forEach(p => { P.plan[p.week_no - 1] = true; });
    P.xp = st.data ? Number(st.data.total_xp) : 0;
    api.stats = st.data || null;
    if (SQ.App && SQ.App.useCloudProgress) SQ.App.useCloudProgress(P, se.data);
  }

  // ---------------------------------------------------------------- API pública
  const need = () => { if (!client) throw new Error('Las cuentas no están configuradas.'); };
  const api = {
    get enabled() { return enabled; }, get status() { return status; }, get user() { return user; }, get profile() { return profile; }, get client() { return client; },
    stats: null, apiUrl: CFG.apiUrl || '', init, on(fn) { listeners.add(fn); return () => listeners.delete(fn); }, errMsg,
    async signUp(email, password, username, displayName) {
      need();
      const { data, error } = await client.auth.signUp({ email, password, options: { data: { username, display_name: displayName }, emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
      return { needsConfirm: !data.session };
    },
    async signIn(email, password) { need(); const { error } = await client.auth.signInWithPassword({ email, password }); if (error) throw error; },
    async resetPassword(email) { need(); const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }); if (error) throw error; },
    async updatePassword(password) { need(); const { error } = await client.auth.updateUser({ password }); if (error) throw error; },
    async signOut() { if (client) await client.auth.signOut(); },
    async updateProfile(fields) { need(); const { data, error } = await client.from('profiles').update(fields).eq('id', user.id).select().single(); if (error) throw error; profile = data; emit(); },

    /** Registra un intento de práctica. meta: {ex, result, answer, level} */
    recordAttempt(meta) {
      if (!user) return;
      const { ex, result, answer, level } = meta;
      enqueue({ t: 'attempt', row: attemptRow(ex, result, answer, level) });
      if (Math.random() < 0.25) enqueue({ t: 'award' });
    },
    /** Registra un examen completo con sus preguntas. */
    recordExam(cfg, qs, startedAt, finishedAt) {
      if (!user) return;
      enqueue({ t: 'exam', exam: { label: cap(cfg.label || 'Examen', 120), preset_code: cfg.preset || null, mode: cfg.mode === 'guia' ? 'guiado' : 'simulacro', level_code: ['facil', 'medio', 'dificil'].includes(cfg.level) ? cfg.level : null, time_limit_min: cfg.time || null, started_at: new Date(startedAt).toISOString(), finished_at: new Date(finishedAt).toISOString() }, topics: [...new Set(cfg.topics)], rows: qs.map(q => attemptRow(q.ex, q.result, q.answer, q.ex._level || 'medio')) });
      enqueue({ t: 'award' });
    },
    saveSettings(s) { if (!user) return; enqueue({ t: 'settings', row: { formula_mode: s.mode, theme: s.theme, exact_temp: !!s.exactTemp, default_level: s.level, daily_goal: s.goal || 10 } }); },
    setPlan(index, done) { if (!user) return; enqueue({ t: 'plan', week: index + 1, done: !!done }); },
    async saveMolecule(title, mol) {
      need();
      const row = { title: cap(title, 120), formula: mol.formula(), structure: mol.toJSON() };
      const { error } = await client.from('saved_molecules').upsert(row, { onConflict: 'user_id,title' });
      if (error) throw error;
    },
    async listMolecules() { need(); const { data, error } = await client.from('saved_molecules').select('id, title, formula, structure, updated_at, is_public').order('updated_at', { ascending: false }); if (error) throw error; return data; },
    async deleteMolecule(id) { need(); const { error } = await client.from('saved_molecules').delete().eq('id', id); if (error) throw error; },
    async joinGroup(code) { need(); const { data, error } = await client.rpc('join_group', { p_code: code }); if (error) throw error; return data; },
    async leaveGroup(id) { need(); const { error } = await client.from('group_members').delete().eq('group_id', id).eq('student_id', user.id); if (error) throw error; },
    async createGroup(name, schoolYear) { need(); const { data, error } = await client.from('class_groups').insert({ teacher_id: user.id, name, school_year: schoolYear || null }).select().single(); if (error) throw error; return data; },
    async myGroups() {
      need();
      if (profile && profile.role !== 'alumno') { const { data, error } = await client.from('class_groups').select('*').eq('teacher_id', user.id).order('created_at'); if (error) throw error; return data; }
      const { data, error } = await client.from('class_groups').select('id, name, school_year, teacher:profiles!class_groups_teacher_id_fkey(display_name)').order('created_at'); if (error) throw error; return data;
    },
    async groupProgress(groupId) { need(); const { data, error } = await client.from('group_progress').select('*').eq('group_id', groupId).order('display_name'); if (error) throw error; return data; },
    async accessToken() { if (!client) return null; const { data } = await client.auth.getSession(); return data.session ? data.session.access_token : null; },
    pull, flush
  };

  function attemptRow(ex, r, answer, level) {
    return {
      topic_code: ex.topic, kind_code: ex.kindId, level_code: ['facil', 'medio', 'dificil'].includes(level) ? level : 'medio',
      answer_type: ex.answerType || 'text', prompt_text: cap(strip(ex.prompt), 600), user_answer: answerText(answer),
      correct_answer: ex.answer == null ? null : cap(typeof ex.answer === 'object' ? (ex.answer.formula ? ex.answer.formula() : JSON.stringify(ex.answer)) : ex.answer, 300),
      score: Math.max(0, Math.min(1, Math.round(((r && r.score) || 0) * 100) / 100)), used_hint: !!(r && r.usedHint), revealed: !!(r && r.revealed)
    };
  }

  SQ.Cloud = api;
})(typeof window !== 'undefined' ? window : globalThis);
