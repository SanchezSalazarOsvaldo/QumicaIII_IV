/* Editor molecular interactivo (arrastrar y soltar) con validación estricta de valencia. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const DEG = Math.PI / 180;
  const L = 60;
  const NS = 'http://www.w3.org/2000/svg';
  const I = (n, s) => SQ.Icon(n, { size: s || 18 });
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  const GROUPS = [
    { id: 'OH', label: '–OH', smi: 'O', title: 'Hidroxilo (alcohol)' },
    { id: 'O2', label: '=O', smi: 'O', order: 2, title: 'Carbonilo (=O)' },
    { id: 'CHO', label: '–CHO', smi: 'C=O', title: 'Formilo (aldehído)' },
    { id: 'COOH', label: '–COOH', smi: 'C(=O)O', title: 'Carboxilo (ácido)' },
    { id: 'COOR', label: '–COOCH₃', smi: 'C(=O)OC', title: 'Éster metílico' },
    { id: 'COONa', label: '–COONa', smi: 'C(=O)O[Na]', title: 'Sal de sodio' },
    { id: 'CONH2', label: '–CONH₂', smi: 'C(=O)N', title: 'Amida' },
    { id: 'NH2', label: '–NH₂', smi: 'N', title: 'Amino (amina)' },
    { id: 'OCH3', label: '–OCH₃', smi: 'OC', title: 'Metoxi (éter)' },
    { id: 'NO2', label: '–NO₂', smi: '[N+](=O)[O-]', title: 'Nitro' },
    { id: 'CN', label: '–C≡N', smi: 'C#N', title: 'Nitrilo' },
    { id: 'SO3H', label: '–SO₃H', smi: 'S(=O)(=O)O', title: 'Sulfónico' }
  ];
  const RADICALS = [
    { id: 'Me', label: 'metilo', smi: 'C', title: '–CH₃' },
    { id: 'Et', label: 'etilo', smi: 'CC', title: '–CH₂–CH₃' },
    { id: 'Pr', label: 'propilo', smi: 'CCC', title: '–CH₂–CH₂–CH₃' },
    { id: 'iPr', label: 'isopropilo', smi: 'C(C)C', title: '–CH(CH₃)₂' },
    { id: 'iBu', label: 'isobutilo', smi: 'CC(C)C', title: '–CH₂–CH(CH₃)₂' },
    { id: 'sBu', label: 'secbutilo', smi: 'C(C)CC', title: '–CH(CH₃)–CH₂–CH₃' },
    { id: 'tBu', label: 'terbutilo', smi: 'C(C)(C)C', title: '–C(CH₃)₃' },
    { id: 'vinyl', label: 'vinilo', smi: 'C=C', title: '–CH=CH₂' },
    { id: 'Ph', label: 'fenilo', smi: 'c1ccccc1', title: '–C₆H₅' },
    { id: 'iPe', label: 'isopentilo', smi: 'CCC(C)C', title: '–CH₂–CH₂–CH(CH₃)₂' }
  ];
  const RINGS = [
    { id: 'benz', icon: 'benzene', smi: 'c1ccccc1', title: 'Benceno' },
    { id: 'c3', icon: 'ring3', smi: 'C1CC1', title: 'Ciclopropano' },
    { id: 'c4', icon: 'ring4', smi: 'C1CCC1', title: 'Ciclobutano' },
    { id: 'c5', icon: 'ring5', smi: 'C1CCCC1', title: 'Ciclopentano' },
    { id: 'c6', icon: 'ring6', smi: 'C1CCCCC1', title: 'Ciclohexano' }
  ];
  const ATOMS = [
    ['C', '#374151', 'Carbono'], ['H', '#94a3b8', 'Hidrógeno'], ['O', '#ef4444', 'Oxígeno'], ['N', '#3b82f6', 'Nitrógeno'],
    ['Cl', '#16a34a', 'Cloro'], ['Br', '#b45309', 'Bromo'], ['I', '#7c3aed', 'Yodo'], ['F', '#22c55e', 'Flúor'],
    ['S', '#ca8a04', 'Azufre'], ['P', '#f97316', 'Fósforo'], ['Na', '#8b5cf6', 'Sodio'], ['K', '#a855f7', 'Potasio']
  ];
  const ATOM_NAME = Object.fromEntries(ATOMS.map(a => [a[0], a[2]]));

  /** Número máximo de enlaces que puede formar un átomo (regla estricta del editor). */
  function maxBonds(el, charge = 0) {
    switch (el) {
      case 'C': case 'Si': return charge ? 3 : 4;
      case 'N': return charge > 0 ? 4 : charge < 0 ? 2 : 3;
      case 'O': return charge > 0 ? 3 : charge < 0 ? 1 : 2;
      case 'S': return charge < 0 ? 1 : 6;
      case 'P': return 5;
      case 'B': return 3;
      case 'H': case 'F': case 'Cl': case 'Br': case 'I': return charge ? 0 : 1;
      case '*': return 1;
      default: {
        const v = (SQ.Elements && SQ.Elements.VALENCE[el]) || [1];
        return Math.max(...v);
      }
    }
  }
  const VALENCE_TXT = el => `${ATOM_NAME[el] || el} forma como máximo ${maxBonds(el)} enlace${maxBonds(el) === 1 ? '' : 's'}`;

  function angDiff(a, b) { let d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; }
  function distSeg(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y; const l2 = dx * dx + dy * dy || 1;
    let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2; t = Math.max(0, Math.min(1, t));
    return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
  }

  class Editor {
    constructor(container, opts = {}) {
      this.opts = opts;
      this.mol = new SQ.Molecule();
      this.tool = 'atom'; this.element = 'C'; this.bondOrder = 1; this.template = null;
      this.mode = opts.mode || (SQ.App ? SQ.App.settings.mode : 'condensed');
      this.selection = new Set(); this.history = []; this.future = []; this.overlay = {};
      this.view = { x: -320, y: -220, w: 640, h: 440 };
      this.shell = document.createElement('div');
      this.shell.className = 'editor-shell' + (opts.compact ? ' compact' : '');
      this.shell.innerHTML = `<div class="toolbar"></div><div class="editor" tabindex="0"></div><div class="statusbar"><span class="st-tool"></span><span class="st-msg"></span><span class="st-count"></span></div>`;
      container.appendChild(this.shell);
      this.root = this.shell.querySelector('.editor');
      this.uid = Math.random().toString(36).slice(2, 7);
      this.svg = document.createElementNS(NS, 'svg');
      this.svg.setAttribute('class', 'canvas');
      this.svg.innerHTML = `<defs><pattern id="grid-${this.uid}" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1.1" class="grid-dot"/></pattern></defs><rect x="-5000" y="-5000" width="10000" height="10000" fill="url(#grid-${this.uid})"/><g class="world"></g><g class="preview"></g><rect class="rubber" style="display:none"/>`;
      this.root.appendChild(this.svg);
      this.world = this.svg.querySelector('.world');
      this.previewG = this.svg.querySelector('.preview');
      this.rubber = this.svg.querySelector('.rubber');
      this.empty = document.createElement('div'); this.empty.className = 'editor-empty';
      this.root.appendChild(this.empty);
      this.tip = document.createElement('div'); this.tip.className = 'atom-tip'; this.tip.style.display = 'none';
      document.body.appendChild(this.tip);
      this.buildToolbar();
      if (opts.compact) this.shell.insertBefore(palette(this, { compact: true }), this.root);
      this.buildEmpty();
      this.bind();
      this.applyView();
      this.setTool('atom', 'C');
      this.render();
      // limpieza del tooltip cuando el editor sale del DOM
      const obs = new MutationObserver(() => { if (!this.shell.isConnected) { this.tip.remove(); obs.disconnect(); } });
      obs.observe(document.body, { childList: true, subtree: true });
    }

    // ------------------------------------------------------------ interfaz del editor
    buildToolbar() {
      const tb = this.shell.querySelector('.toolbar');
      const t = (tool, icon, label, tip) => `<button class="tool" data-tool="${tool}" data-tip="${tip}" data-tip-pos="bottom">${I(icon)}<span>${label}</span></button>`;
      const a = (act, icon, label, tip, cls = '') => `<button class="tool ${cls}" data-act="${act}" data-tip="${tip}" data-tip-pos="bottom">${I(icon)}<span>${label}</span></button>`;
      const compact = this.opts.compact;
      tb.innerHTML = `<div class="tgroup">${t('atom', 'pencil', 'Dibujar', 'Átomos y enlaces (D)')}${t('chain', 'chain', 'Cadena', 'Arrastra para varios carbonos (K)')}${t('select', 'move', 'Mover', 'Mover y seleccionar (M)')}${t('erase', 'eraser', 'Borrar', 'Borrar átomo o enlace (E)')}${compact ? '' : t('charge', 'charge', 'Carga', 'Cambiar carga 0/+/−')}</div>
        <div class="tgroup">${a('undo', 'undo', 'Deshacer', 'Ctrl+Z')}${a('redo', 'redo', 'Rehacer', 'Ctrl+Y')}</div>
        <div class="tgroup">${a('layout', 'wand', 'Ordenar', 'Acomodar automáticamente')}${a('fit', 'fit', 'Centrar', 'Ajustar a la vista')}${compact ? '' : a('zin', 'zoomIn', 'Acercar', 'Rueda del ratón') + a('zout', 'zoomOut', 'Alejar', 'Rueda del ratón')}</div>
        <div class="tgroup">${a('clear', 'trash', 'Limpiar', 'Borrar todo', 'danger')}</div>`;
      tb.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.tool) this.setTool(b.dataset.tool, b.dataset.tool === 'atom' ? this.element : undefined);
        const act = b.dataset.act;
        if (act === 'undo') this.undo(); if (act === 'redo') this.redo(); if (act === 'layout') this.autoLayout(); if (act === 'fit') this.fit();
        if (act === 'zin') this.zoom(1 / 1.2); if (act === 'zout') this.zoom(1.2); if (act === 'clear') this.clear();
      });
    }
    buildEmpty() {
      const starters = this.opts.compact ? [] : [['metano', 'Metano'], ['etanol', 'Etanol'], ['ácido acético', 'Ácido acético'], ['2-metilpropano', 'Isobutano'], ['benceno', 'Benceno']];
      this.empty.innerHTML = `<div><div class="ill">${SQ.Icon('lab', { size: 64, sw: 1.4 })}</div><b>${this.opts.compact ? 'Dibuja aquí tu respuesta' : 'Empieza a construir'}</b><p>Haz clic en el lienzo para colocar un carbono, arrastra desde un átomo para enlazar, o arrastra grupos desde la paleta.</p>${starters.length ? `<div class="quick" style="justify-content:center">${starters.map(([n, l]) => `<button class="chip-btn" data-start="${n}">${l}</button>`).join('')}</div>` : ''}</div>`;
      this.empty.querySelectorAll('[data-start]').forEach(b => b.onclick = () => { const p = SQ.Parser.parse(b.dataset.start); if (p.ok) this.setMolecule(p.mol); });
    }
    statusMsg() {
      const tpl = this.template ? this.template.title || this.template.label : '';
      return {
        atom: [`Dibujar ${this.element}${this.bondOrder > 1 ? ' · enlace ' + ['', 'sencillo', 'doble', 'triple'][this.bondOrder] : ''}`, `Clic en el lienzo coloca ${this.element} · clic en un átomo agrega un ${this.element} unido · arrastra de un átomo a otro para enlazarlos · clic en un enlace lo hace doble/triple`],
        chain: ['Cadena', 'Arrastra desde un átomo o desde el lienzo; verás cuántos carbonos se agregan'],
        select: ['Mover', 'Arrastra átomos para moverlos · arrastra en vacío para seleccionar varios · Supr borra la selección'],
        erase: ['Borrar', 'Clic en un átomo o en un enlace para eliminarlo'],
        charge: ['Carga', 'Clic en un átomo: 0 → + → −'],
        template: [`Unir ${tpl}`, 'Clic sobre un átomo con enlaces libres para unirlo, o en el lienzo para colocarlo suelto']
      }[this.tool] || ['', ''];
    }
    updateStatus(msg) {
      const [t, m] = this.statusMsg();
      this.shell.querySelector('.st-tool').innerHTML = `${I({ atom: 'pencil', chain: 'chain', select: 'move', erase: 'eraser', charge: 'charge', template: 'sparkles' }[this.tool] || 'pencil', 16)} ${esc(t)}`;
      const sm = this.shell.querySelector('.st-msg');
      sm.innerHTML = msg ? `<span style="color:var(--bad);font-weight:700">${esc(msg)}</span>` : esc(m);
      const n = this.mol.atoms.length;
      this.shell.querySelector('.st-count').textContent = n ? `${n} átomo${n > 1 ? 's' : ''} · ${this.mol.formula()}` : '';
      clearTimeout(this._stT);
      if (msg) this._stT = setTimeout(() => this.updateStatus(), 3500);
    }

    // ------------------------------------------------------------ coordenadas
    applyView() { const v = this.view; this.svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`); }
    toWorld(evt) {
      const r = this.svg.getBoundingClientRect();
      const s = Math.max(this.view.w / r.width, this.view.h / r.height);
      const ox = this.view.x + (this.view.w - r.width * s) / 2, oy = this.view.y + (this.view.h - r.height * s) / 2;
      return { x: ox + (evt.clientX - r.left) * s, y: oy + (evt.clientY - r.top) * s, scale: s };
    }
    hitTest(p) {
      const s = p.scale || 1;
      let best = null, bd = 18 * Math.max(1, s * 0.9);
      for (const a of this.mol.atoms) { const d = Math.hypot(a.x - p.x, a.y - p.y); if (d < bd) { bd = d; best = { atom: a }; } }
      if (best) return best;
      let bb = null, bdd = 9 * Math.max(1, s);
      for (const b of this.mol.bonds) { const d = distSeg(p, this.mol.atom(b.a), this.mol.atom(b.b)); if (d < bdd) { bdd = d; bb = { bond: b }; } }
      return bb || {};
    }

    // ------------------------------------------------------------ valencia
    used(a) { return this.mol.bondOrderSum(a.id); }
    free(a) { return maxBonds(a.el, a.charge || 0) - this.used(a); }
    deny(a, msg) {
      this.updateStatus(msg);
      if (SQ.App) SQ.App.toast(`${SQ.Icon('lock', { size: 18 })} ${esc(msg)}`, 'error');
      if (a) { const g = this.world.querySelector(`[data-atom="${a.id}"]`); if (g) { g.classList.remove('deny'); void g.getBBox; g.classList.add('deny'); setTimeout(() => g.classList.remove('deny'), 600); } }
      return false;
    }
    fullMsg(a) { const m = maxBonds(a.el, a.charge || 0), u = this.used(a); return u >= m ? `El ${(ATOM_NAME[a.el] || a.el).toLowerCase()} ya tiene sus ${m} enlace${m === 1 ? '' : 's'} (valencia completa).` : `Al ${(ATOM_NAME[a.el] || a.el).toLowerCase()} solo le queda${m - u === 1 ? '' : 'n'} ${m - u} enlace${m - u === 1 ? '' : 's'} libre${m - u === 1 ? '' : 's'}.`; }

    // ------------------------------------------------------------ historial
    snapshot() { return JSON.stringify(this.mol.toJSON()); }
    commit() { this.history.push(this.snapshot()); if (this.history.length > 150) this.history.shift(); this.future = []; }
    undo() { if (!this.history.length) return; this.future.push(this.snapshot()); this.mol = SQ.Molecule.fromJSON(JSON.parse(this.history.pop())); this.selection.clear(); this.changed(); }
    redo() { if (!this.future.length) return; this.history.push(this.snapshot()); this.mol = SQ.Molecule.fromJSON(JSON.parse(this.future.pop())); this.changed(); }
    changed() {
      this.render();
      if (this.opts.onChange) this.opts.onChange(this.mol);
      if (this.opts.autosaveKey) try { localStorage.setItem(this.opts.autosaveKey, this.snapshot()); } catch (e) { /* sin almacenamiento */ }
    }

    // ------------------------------------------------------------ API
    setMolecule(mol, fit = true) {
      this.commit();
      this.mol = mol.clone();
      if (!this.mol.hasCoords() || this.mode === 'skeletal') SQ.Layout.layout(this.mol, { style: this.mode === 'skeletal' ? 'zigzag' : 'ortogonal', bond: L });
      else SQ.Layout.normalizeScale(this.mol, L);
      this.selection.clear();
      this.changed();
      if (fit) requestAnimationFrame(() => this.fit());
    }
    getMolecule() { return this.mol.clone(); }
    clear() { if (!this.mol.atoms.length) return; this.commit(); this.mol = new SQ.Molecule(); this.selection.clear(); this.changed(); }
    setMode(mode) { this.mode = mode; this.render(); }
    setTool(tool, param) {
      if (tool === 'bond') { this.bondOrder = param || 1; tool = 'atom'; }
      this.tool = tool;
      if (tool === 'atom' && param) this.element = param;
      if (tool === 'template') this.template = param;
      this.root.dataset.tool = this.tool;
      this.shell.querySelectorAll('.toolbar [data-tool]').forEach(b => b.classList.toggle('active', b.dataset.tool === tool || (tool === 'template' && b.dataset.tool === 'atom' && false)));
      this.shell.querySelectorAll('.pal-atom').forEach(b => b.classList.toggle('active', tool === 'atom' && b.dataset.el === this.element));
      this.shell.querySelectorAll('.pal-chip[data-order]').forEach(b => b.classList.toggle('active', tool === 'atom' && +b.dataset.order === this.bondOrder));
      this.shell.querySelectorAll('.pal-chip[data-tpl]').forEach(b => b.classList.toggle('active', tool === 'template' && this.template && this.template.id === b.dataset.tpl));
      if (this.opts.onTool) this.opts.onTool(this);
      this.updateStatus();
    }
    autoLayout() { if (!this.mol.atoms.length) return; this.commit(); SQ.Layout.layout(this.mol, { style: this.mode === 'skeletal' ? 'zigzag' : 'ortogonal', bond: L }); this.changed(); this.fit(); }
    fit() {
      if (!this.mol.atoms.length) { this.view = { x: -320, y: -220, w: 640, h: 440 }; this.applyView(); return; }
      const b = this.mol.bounds();
      const r = this.svg.getBoundingClientRect();
      const aspect = r.width && r.height ? r.width / r.height : 1.45;
      let w = Math.max(b.w + 170, 380), h = Math.max(b.h + 150, 260);
      if (w / h > aspect) h = w / aspect; else w = h * aspect;
      this.view = { x: b.cx - w / 2, y: b.cy - h / 2, w, h };
      this.applyView();
    }
    zoom(f, cx, cy) {
      const v = this.view;
      if (cx == null) { cx = v.x + v.w / 2; cy = v.y + v.h / 2; }
      const nw = Math.min(5000, Math.max(140, v.w * f)), k = nw / v.w;
      this.view = { x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k, w: nw, h: v.h * k };
      this.applyView();
    }
    setOverlay(o) { this.overlay = o || {}; this.render(); }

    render() {
      const errors = new Set(this.mol.validate().map(i => i.atomId));
      const highlight = new Map();
      this.selection.forEach(id => highlight.set(id, 'sel'));
      const r = SQ.Render.inner(this.mol, Object.assign({ mode: this.mode, interactive: true, errors, highlight, fontSize: 17 }, this.overlay));
      this.world.innerHTML = r.svg;
      this.mol.atoms.forEach(a => { if (this.free(a) <= 0) { const g = this.world.querySelector(`[data-atom="${a.id}"]`); if (g) g.classList.add('full'); } });
      this.empty.style.display = this.mol.atoms.length ? 'none' : '';
      this.updateStatus();
    }

    // ------------------------------------------------------------ operaciones (todas validan la valencia)
    freeDirection(a) {
      const nbs = this.mol.neighbors(a.id);
      const ang = nbs.map(n => Math.atan2(n.atom.y - a.y, n.atom.x - a.x));
      let cands;
      if (!ang.length) cands = [0, -30 * DEG, 30 * DEG, 90 * DEG, -90 * DEG, 180 * DEG];
      else if (ang.length === 1) {
        const t = ang[0];
        const lin = this.mol.bondsOf(a.id).some(b => b.order === 3);
        cands = lin ? [t + Math.PI] : this.mode === 'skeletal' ? [t + 120 * DEG, t - 120 * DEG, t + Math.PI] : [t + Math.PI, t + 90 * DEG, t - 90 * DEG, t + 120 * DEG, t - 120 * DEG];
      } else {
        const s = ang.map(x => (x + 2 * Math.PI) % (2 * Math.PI)).sort((x, y) => x - y);
        let bestGap = -1, st = 0;
        for (let i = 0; i < s.length; i++) { const x = s[i], y = i + 1 < s.length ? s[i + 1] : s[0] + 2 * Math.PI; if (y - x > bestGap) { bestGap = y - x; st = x; } }
        cands = [st + bestGap / 2, st + bestGap / 3, st + 2 * bestGap / 3];
        if (this.mode !== 'skeletal') { const ortho = [0, 90, 180, 270].map(d => d * DEG).filter(o => ang.every(x => angDiff(x, o) > 40 * DEG)); cands = ortho.concat(cands); }
      }
      let best = cands[0], bs = Infinity;
      for (const t of cands) {
        const p = { x: a.x + Math.cos(t) * L, y: a.y + Math.sin(t) * L };
        let score = 0;
        for (const o of this.mol.atoms) { const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < L * 0.85) score += 100 - d; }
        if (score < bs) { bs = score; best = t; }
        if (score === 0) break;
      }
      return best;
    }
    addAtomAt(p, el) { this.commit(); const a = this.mol.addAtom(el || this.element, p.x, p.y); this.changed(); return a; }
    growFrom(a, el, order) {
      el = el || this.element; order = order || this.bondOrder;
      if (this.free(a) < order) return this.deny(a, this.free(a) <= 0 ? this.fullMsg(a) : `${ATOM_NAME[a.el] || a.el} solo tiene ${this.free(a)} enlace libre; no cabe un enlace ${['', 'sencillo', 'doble', 'triple'][order]}.`);
      if (maxBonds(el) < order) return this.deny(a, `${VALENCE_TXT(el)}; no puede tener un enlace ${['', 'sencillo', 'doble', 'triple'][order]}.`);
      this.commit();
      const t = this.freeDirection(a);
      const n = this.mol.addAtom(el, a.x + Math.cos(t) * L, a.y + Math.sin(t) * L);
      this.mol.addBond(a.id, n.id, order);
      this.changed();
      return n;
    }
    cycleBond(b) {
      const A = this.mol.atom(b.a), B = this.mol.atom(b.b);
      if (b.order < 3 && this.free(A) >= 1 && this.free(B) >= 1) { this.commit(); b.order++; this.changed(); return; }
      if (b.order === 1) { const full = this.free(A) < 1 ? A : B; return this.deny(full, `No se puede hacer doble: ${this.fullMsg(full)}`); }
      this.commit(); b.order = 1; this.changed();
    }
    setBondOrder(b, order) {
      const A = this.mol.atom(b.a), B = this.mol.atom(b.b), d = order - b.order;
      if (d > 0 && (this.free(A) < d || this.free(B) < d)) { const full = this.free(A) < d ? A : B; return this.deny(full, `No cabe un enlace ${['', 'sencillo', 'doble', 'triple'][order]}: ${this.fullMsg(full)}`); }
      this.commit(); b.order = order; this.changed();
    }
    removeAtoms(ids) { if (!ids.length) return; this.commit(); ids.forEach(id => this.mol.removeAtom(id)); ids.forEach(id => this.selection.delete(id)); this.changed(); }
    setElement(a, el) {
      if (a.el === el) return;
      if (this.used(a) > maxBonds(el)) return this.deny(a, `${VALENCE_TXT(el)} y este átomo ya tiene ${this.used(a)}.`);
      this.commit(); a.el = el; a.charge = 0; this.changed();
    }
    cycleCharge(a) {
      const seq = [0, 1, -1];
      let i = seq.indexOf(a.charge || 0);
      for (let k = 1; k <= 3; k++) {
        const q = seq[(i + k) % 3];
        if (this.used(a) <= maxBonds(a.el, q)) { this.commit(); a.charge = q; this.changed(); return; }
      }
    }
    insertTemplate(tpl, p, target) {
      const order = tpl.order || 1;
      if (target && this.free(target) < order) return this.deny(target, this.free(target) <= 0 ? this.fullMsg(target) : `Solo queda ${this.free(target)} enlace libre en este átomo.`);
      const frag = SQ.Smiles.parse(tpl.smi, { layout: false });
      SQ.Layout.layout(frag, { style: tpl.smi.includes('1') ? 'zigzag' : (this.mode === 'skeletal' ? 'zigzag' : 'ortogonal'), bond: L });
      const first = frag.atoms[0];
      let cx = 0, cy = 0; frag.atoms.forEach(a => { cx += a.x; cy += a.y; }); cx /= frag.atoms.length; cy /= frag.atoms.length;
      this.commit();
      let anchor, dir;
      if (target) { dir = this.freeDirection(target); anchor = { x: target.x + Math.cos(dir) * L, y: target.y + Math.sin(dir) * L }; }
      else { anchor = p; dir = 0; }
      const cur = frag.atoms.length > 1 ? Math.atan2(cy - first.y, cx - first.x) : 0;
      const rot = (target ? dir : 0) - cur, cos = Math.cos(rot), sin = Math.sin(rot);
      const map = new Map();
      frag.atoms.forEach(a => { const dx = a.x - first.x, dy = a.y - first.y; map.set(a.id, this.mol.addAtom(a.el, anchor.x + dx * cos - dy * sin, anchor.y + dx * sin + dy * cos, { charge: a.charge }).id); });
      frag.bonds.forEach(b => this.mol.addBond(map.get(b.a), map.get(b.b), b.order));
      if (target) this.mol.addBond(target.id, map.get(first.id), order);
      this.changed();
    }

    // ------------------------------------------------------------ eventos
    bind() {
      let st = null;
      const svg = this.svg;
      svg.addEventListener('contextmenu', e => e.preventDefault());
      svg.addEventListener('pointerdown', e => {
        this.root.focus({ preventScroll: true });
        this.hideTip();
        const p = this.toWorld(e);
        const hit = this.hitTest(p);
        svg.setPointerCapture(e.pointerId);
        if (e.button === 1 || e.button === 2 || (e.button === 0 && this.spaceDown)) { st = { type: 'pan', sx: e.clientX, sy: e.clientY, view: Object.assign({}, this.view), hit, button: e.button, moved: false }; return; }
        st = { type: 'press', p0: p, hit, moved: false, clientX: e.clientX, clientY: e.clientY, shift: e.shiftKey };
        if (this.tool === 'select' && hit.atom) {
          if (!this.selection.has(hit.atom.id)) { if (!e.shiftKey) this.selection.clear(); this.selection.add(hit.atom.id); }
          st.dragIds = [...this.selection]; st.orig = st.dragIds.map(id => ({ id, x: this.mol.atom(id).x, y: this.mol.atom(id).y }));
          this.render();
        }
      });
      svg.addEventListener('pointermove', e => {
        const p = this.toWorld(e);
        if (!st) { this.hover(p, e); return; }
        if (st.type === 'pan') {
          const r = svg.getBoundingClientRect(); const s = Math.max(st.view.w / r.width, st.view.h / r.height);
          if (Math.abs(e.clientX - st.sx) + Math.abs(e.clientY - st.sy) > 4) st.moved = true;
          this.view = Object.assign({}, st.view, { x: st.view.x - (e.clientX - st.sx) * s, y: st.view.y - (e.clientY - st.sy) * s });
          this.applyView(); return;
        }
        if (!st.moved && Math.hypot(e.clientX - st.clientX, e.clientY - st.clientY) > 6) { st.moved = true; if (this.tool === 'select' && st.dragIds) this.commit(); }
        if (!st.moved) return;
        if (this.tool === 'select') {
          if (st.dragIds) { const dx = p.x - st.p0.x, dy = p.y - st.p0.y; st.orig.forEach(o => { const a = this.mol.atom(o.id); a.x = o.x + dx; a.y = o.y + dy; }); this.render(); }
          else {
            const x = Math.min(p.x, st.p0.x), y = Math.min(p.y, st.p0.y);
            this.rubber.style.display = ''; this.rubber.setAttribute('x', x); this.rubber.setAttribute('y', y);
            this.rubber.setAttribute('width', Math.abs(p.x - st.p0.x)); this.rubber.setAttribute('height', Math.abs(p.y - st.p0.y));
            st.rect = { x, y, w: Math.abs(p.x - st.p0.x), h: Math.abs(p.y - st.p0.y) };
          }
          return;
        }
        if (this.tool === 'atom') this.previewBond(st, p);
        if (this.tool === 'chain') this.previewChain(st, p);
      });
      const end = e => {
        if (!st) return;
        const p = this.toWorld(e); const s = st; st = null;
        this.previewG.innerHTML = '';
        this.world.querySelectorAll('.can').forEach(x => x.classList.remove('can'));
        if (s.type === 'pan') { if (!s.moved && s.button === 2) this.contextMenu(e, s.hit); return; }
        if (this.tool === 'select') {
          this.rubber.style.display = 'none';
          if (s.dragIds && s.moved) { this.changed(); return; }
          if (s.rect) { if (!s.shift) this.selection.clear(); this.mol.atoms.forEach(a => { if (a.x >= s.rect.x && a.x <= s.rect.x + s.rect.w && a.y >= s.rect.y && a.y <= s.rect.y + s.rect.h) this.selection.add(a.id); }); this.render(); return; }
          if (!s.hit.atom && !s.shift) { this.selection.clear(); this.render(); }
          if (s.hit.bond && !s.moved) this.cycleBond(s.hit.bond);
          return;
        }
        if (this.tool === 'erase') {
          if (s.hit.atom) this.removeAtoms([s.hit.atom.id]);
          else if (s.hit.bond) { this.commit(); this.mol.removeBond(s.hit.bond.id); this.changed(); }
          return;
        }
        if (this.tool === 'charge') { if (s.hit.atom) this.cycleCharge(s.hit.atom); return; }
        if (this.tool === 'template') { if (this.template) this.insertTemplate(this.template, s.p0, s.hit.atom || null); return; }
        if (this.tool === 'chain') { this.commitChain(s, p); return; }
        if (s.moved) { this.commitBond(s, p); return; }
        if (s.hit.atom) { if (s.hit.atom.el !== this.element) this.setElement(s.hit.atom, this.element); else this.growFrom(s.hit.atom); }
        else if (s.hit.bond) this.cycleBond(s.hit.bond);
        else this.addAtomAt(s.p0);
      };
      svg.addEventListener('pointerup', end);
      svg.addEventListener('pointercancel', () => { st = null; this.previewG.innerHTML = ''; });
      svg.addEventListener('pointerleave', () => this.hideTip());
      svg.addEventListener('wheel', e => { e.preventDefault(); const p = this.toWorld(e); this.zoom(e.deltaY > 0 ? 1.12 : 1 / 1.12, p.x, p.y); }, { passive: false });
      this.root.addEventListener('keydown', e => this.key(e));
      this.root.addEventListener('keyup', e => { if (e.code === 'Space') this.spaceDown = false; });
      this.root.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; this.hover(this.toWorld(e)); });
      this.root.addEventListener('drop', e => {
        e.preventDefault();
        let data; try { data = JSON.parse(e.dataTransfer.getData('application/json') || e.dataTransfer.getData('text/plain')); } catch (err) { return; }
        this.dropItem(data, this.toWorld(e));
      });
    }
    dropItem(data, p) {
      const hit = this.hitTest(p);
      if (data.type === 'atom') {
        if (hit.atom) { if (hit.atom.el === data.el) this.growFrom(hit.atom, data.el, 1); else this.setElement(hit.atom, data.el); }
        else this.addAtomAt(p, data.el);
      } else if (data.type === 'template') this.insertTemplate(data.tpl, p, hit.atom || null);
      else if (data.type === 'bond') {
        if (hit.bond) this.setBondOrder(hit.bond, data.order);
        else if (hit.atom) this.growFrom(hit.atom, 'C', data.order);
        else { this.commit(); const a = this.mol.addAtom('C', p.x - L / 2, p.y), b = this.mol.addAtom('C', p.x + L / 2, p.y); this.mol.addBond(a.id, b.id, data.order); this.changed(); }
      }
    }
    hover(p, evt) {
      const h = this.hitTest(p);
      this.hovered = h;
      this.world.querySelectorAll('.hover').forEach(x => x.classList.remove('hover'));
      if (h.atom) {
        const g = this.world.querySelector(`[data-atom="${h.atom.id}"]`); if (g) g.classList.add('hover');
        if (evt) this.showTip(h.atom, evt);
      } else {
        this.hideTip();
        if (h.bond) { const g = this.world.querySelector(`[data-bond="${h.bond.id}"]`); if (g) g.classList.add('hover'); }
      }
    }
    showTip(a, evt) {
      const max = maxBonds(a.el, a.charge || 0), used = this.used(a), h = this.mol.implicitH(a);
      const slots = Array.from({ length: max }, (_, i) => `<i class="${i < used ? 'used' : i < used + h ? 'h' : ''}"></i>`).join('');
      const hyb = this.mol.hybridization(a.id);
      const cls = a.el === 'C' ? ['', 'primario', 'secundario', 'terciario', 'cuaternario'][Math.min(4, this.mol.carbonClass(a.id))] || 'aislado' : '';
      const free = max - used;
      this.tip.innerHTML = `<b>${ATOM_NAME[a.el] || a.el}${a.charge ? (a.charge > 0 ? ' (+)' : ' (−)') : ''}</b><div class="slots">${slots}</div><div class="row2">${used} enlace${used === 1 ? '' : 's'}${h ? ` · ${h} H` : ''} · ${free > 0 ? `<span style="color:#5eead4">${free} libre${free > 1 ? 's' : ''}</span>` : '<span style="color:#fca5a5">completo</span>'}</div>${hyb || cls ? `<div class="row2">${hyb ? hyb.replace('3', '³').replace('2', '²') : ''}${cls ? ' · C ' + cls : ''}</div>` : ''}`;
      this.tip.style.display = '';
      this.tip.style.left = (evt.clientX + 16) + 'px'; this.tip.style.top = (evt.clientY + 14) + 'px';
    }
    hideTip() { this.tip.style.display = 'none'; }
    previewBond(s, p) {
      this.hideTip();
      const start = s.hit.atom || s.p0;
      const tgt = this.hitTest(p).atom;
      const startOk = !s.hit.atom || this.free(s.hit.atom) >= this.bondOrder;
      const tgtOk = !tgt || tgt === s.hit.atom || this.free(tgt) >= (this.mol.bondBetween(start.id, tgt.id) ? 1 : this.bondOrder);
      const ok = startOk && tgtOk;
      if (!s.markedCan) { s.markedCan = true; this.mol.atoms.forEach(a => { if (a !== s.hit.atom && this.free(a) >= this.bondOrder) { const g = this.world.querySelector(`[data-atom="${a.id}"]`); if (g) g.classList.add('can'); } }); }
      const end = tgt || p;
      this.previewG.innerHTML = `<line class="pv ${ok ? '' : 'bad'}" x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}"/>` + (tgt ? `<circle class="pv-target ${ok ? '' : 'bad'}" cx="${tgt.x}" cy="${tgt.y}" r="16"/>` : `<circle class="pv-dot" cx="${end.x}" cy="${end.y}" r="5"/>`);
      this.updateStatus(ok ? null : (startOk ? this.fullMsg(tgt) : this.fullMsg(s.hit.atom)));
    }
    commitBond(s, p) {
      const tgt = this.hitTest(p).atom;
      let a = s.hit.atom;
      if (a && this.free(a) < this.bondOrder && !(tgt && this.mol.bondBetween(a.id, tgt.id))) return this.deny(a, this.fullMsg(a));
      if (tgt && tgt !== a) {
        const ex = a ? this.mol.bondBetween(a.id, tgt.id) : null;
        if (ex) return this.cycleBond(ex);
        if (this.free(tgt) < this.bondOrder) return this.deny(tgt, this.fullMsg(tgt));
        this.commit();
        if (!a) a = this.mol.addAtom(this.element, s.p0.x, s.p0.y);
        this.mol.addBond(a.id, tgt.id, this.bondOrder);
      } else if (!tgt) {
        if (maxBonds(this.element) < this.bondOrder) return this.deny(a, `${VALENCE_TXT(this.element)}.`);
        this.commit();
        if (!a) a = this.mol.addAtom(this.element, s.p0.x, s.p0.y);
        let t = Math.atan2(p.y - a.y, p.x - a.x); t = Math.round(t / (30 * DEG)) * 30 * DEG;
        const n = this.mol.addAtom(this.element, a.x + Math.cos(t) * L, a.y + Math.sin(t) * L);
        this.mol.addBond(a.id, n.id, this.bondOrder);
      } else return;
      this.changed();
    }
    chainPoints(s, p) {
      const start = s.hit.atom || s.p0;
      const dx = p.x - start.x, dy = p.y - start.y, dist = Math.hypot(dx, dy);
      let t = Math.atan2(dy, dx); t = Math.round(t / (15 * DEG)) * 15 * DEG;
      const n = Math.max(1, Math.round(dist / (L * (this.mode === 'skeletal' ? 0.866 : 1))));
      const pts = [];
      for (let i = 1; i <= n; i++) {
        if (this.mode === 'skeletal') { const al = i * L * 0.866, side = (i % 2 ? 1 : 0) * L * 0.5; pts.push({ x: start.x + Math.cos(t) * al - Math.sin(t) * side, y: start.y + Math.sin(t) * al + Math.cos(t) * side }); }
        else pts.push({ x: start.x + Math.cos(t) * i * L, y: start.y + Math.sin(t) * i * L });
      }
      return { start, pts };
    }
    previewChain(s, p) {
      this.hideTip();
      const full = s.hit.atom && this.free(s.hit.atom) < 1;
      const { start, pts } = this.chainPoints(s, p);
      let d = `M${start.x},${start.y}`; pts.forEach(q => { d += ` L${q.x},${q.y}`; });
      this.previewG.innerHTML = `<path class="pv ${full ? 'bad' : ''}" d="${d}"/>` + pts.map(q => `<circle class="pv-dot" cx="${q.x}" cy="${q.y}" r="4.5"/>`).join('') + `<text class="pv-count" x="${p.x + 14}" y="${p.y - 14}">${full ? 'sin enlaces libres' : '+' + pts.length + ' C'}</text>`;
    }
    commitChain(s, p) {
      if (s.hit.atom && this.free(s.hit.atom) < 1) return this.deny(s.hit.atom, this.fullMsg(s.hit.atom));
      if (!s.moved) { if (s.hit.atom) this.growFrom(s.hit.atom, 'C', 1); else this.addAtomAt(s.p0, 'C'); return; }
      const { start, pts } = this.chainPoints(s, p);
      this.commit();
      let prev = s.hit.atom || this.mol.addAtom('C', start.x, start.y);
      pts.forEach(q => { const n = this.mol.addAtom('C', q.x, q.y); this.mol.addBond(prev.id, n.id, 1); prev = n; });
      this.changed();
    }
    key(e) {
      if (e.target.tagName === 'INPUT') return;
      const k = e.key;
      if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? this.redo() : this.undo(); return; }
      if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'y') { e.preventDefault(); this.redo(); return; }
      if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'a') { e.preventDefault(); this.mol.atoms.forEach(a => this.selection.add(a.id)); this.render(); return; }
      if (e.code === 'Space') { this.spaceDown = true; e.preventDefault(); return; }
      if (k === 'Delete' || k === 'Backspace') {
        e.preventDefault();
        if (this.selection.size) this.removeAtoms([...this.selection]);
        else if (this.hovered && this.hovered.atom) this.removeAtoms([this.hovered.atom.id]);
        else if (this.hovered && this.hovered.bond) { this.commit(); this.mol.removeBond(this.hovered.bond.id); this.changed(); }
        return;
      }
      if (k === 'Escape') { this.selection.clear(); this.render(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tools = { d: 'atom', k: 'chain', m: 'select', e: 'erase' };
      if (tools[k.toLowerCase()] && !(this.hovered && this.hovered.atom)) { this.setTool(tools[k.toLowerCase()]); return; }
      const map = { c: 'C', o: 'O', n: 'N', h: 'H', s: 'S', f: 'F', l: 'Cl', b: 'Br', i: 'I' };
      if (map[k.toLowerCase()]) { const el = map[k.toLowerCase()]; if (this.hovered && this.hovered.atom) this.setElement(this.hovered.atom, el); this.setTool('atom', el); return; }
      if (['1', '2', '3'].includes(k) && this.hovered && this.hovered.bond) this.setBondOrder(this.hovered.bond, +k);
    }
    contextMenu(e, hit) {
      document.querySelectorAll('.ctx-menu').forEach(x => x.remove());
      if (!hit.atom && !hit.bond) return;
      const menu = document.createElement('div'); menu.className = 'ctx-menu';
      const item = (icon, label, fn, disabled) => { const b = document.createElement('button'); b.innerHTML = `${I(icon, 16)} ${label}`; b.disabled = !!disabled; b.onclick = () => { fn(); menu.remove(); }; menu.appendChild(b); };
      if (hit.atom) {
        const a = hit.atom;
        menu.insertAdjacentHTML('beforeend', `<div class="ctx-title">Cambiar elemento</div>`);
        const row = document.createElement('div'); row.className = 'ctx-els';
        ['C', 'O', 'N', 'H', 'S', 'F', 'Cl', 'Br', 'I', 'Na', 'K', 'P'].forEach(el => { const b = document.createElement('button'); b.textContent = el; b.style.color = SQ.Render.color(el); b.disabled = this.used(a) > maxBonds(el); b.title = b.disabled ? VALENCE_TXT(el) : ''; b.onclick = () => { this.setElement(a, el); menu.remove(); }; row.appendChild(b); });
        menu.appendChild(row);
        item('lab', 'Agregar carbono unido', () => this.growFrom(a, 'C', 1), this.free(a) < 1);
        item('charge', 'Cambiar carga', () => this.cycleCharge(a));
        item('trash', 'Eliminar átomo', () => this.removeAtoms([a.id]));
      } else {
        const b = hit.bond, A = this.mol.atom(b.a), B = this.mol.atom(b.b);
        const can = o => o <= b.order || (this.free(A) >= o - b.order && this.free(B) >= o - b.order);
        menu.insertAdjacentHTML('beforeend', `<div class="ctx-title">Tipo de enlace</div>`);
        item('bond1', 'Sencillo', () => this.setBondOrder(b, 1));
        item('bond2', 'Doble', () => this.setBondOrder(b, 2), !can(2));
        item('bond3', 'Triple', () => this.setBondOrder(b, 3), !can(3));
        item('trash', 'Eliminar enlace', () => { this.commit(); this.mol.removeBond(b.id); this.changed(); });
      }
      document.body.appendChild(menu);
      menu.style.left = Math.min(e.clientX, innerWidth - 210) + 'px'; menu.style.top = Math.min(e.clientY, innerHeight - 300) + 'px';
      setTimeout(() => document.addEventListener('pointerdown', function off(ev) { if (!menu.contains(ev.target)) { menu.remove(); document.removeEventListener('pointerdown', off); } }), 0);
    }
  }

  /** Paleta visual de átomos, enlaces, grupos, radicales y anillos. */
  function palette(editor, opts = {}) {
    const el = document.createElement('div');
    el.className = 'palette' + (opts.compact ? ' compact' : '');
    const drag = (node, data) => { node.draggable = true; node.addEventListener('dragstart', e => { e.dataTransfer.setData('application/json', JSON.stringify(data)); e.dataTransfer.setData('text/plain', JSON.stringify(data)); e.dataTransfer.effectAllowed = 'copy'; }); };
    const card = (icon, title, cls, items) => {
      const c = document.createElement('div'); c.className = 'pal-card';
      c.innerHTML = `<div class="pal-head">${I(icon, 15)} ${title}</div>`;
      const g = document.createElement('div'); g.className = cls; items.forEach(i => g.appendChild(i)); c.appendChild(g);
      el.appendChild(c); return c;
    };
    const atomList = opts.compact ? ATOMS.filter(a => ['C', 'O', 'N', 'H', 'Cl', 'Br', 'I', 'F', 'Na'].includes(a[0])) : ATOMS;
    card('atom', 'Átomos', 'pal-atoms', atomList.map(([s, c, n]) => {
      const b = document.createElement('button'); b.className = 'pal-atom'; b.dataset.el = s; b.style.setProperty('--ac', c);
      b.innerHTML = `${s}<small>${maxBonds(s)}</small>`; b.title = `${n}: forma ${maxBonds(s)} enlace${maxBonds(s) > 1 ? 's' : ''} · clic para elegir o arrastra al lienzo`;
      b.onclick = () => editor.setTool('atom', s); drag(b, { type: 'atom', el: s }); return b;
    }));
    card('bond2', 'Enlaces', 'pal-bonds', [[1, 'bond1', 'Sencillo'], [2, 'bond2', 'Doble'], [3, 'bond3', 'Triple']].map(([o, ic, l]) => {
      const b = document.createElement('button'); b.className = 'pal-chip'; b.dataset.order = o; b.innerHTML = `${I(ic, 18)}${opts.compact ? '' : `<span>${l}</span>`}`; b.title = `Enlace ${l.toLowerCase()} (arrástralo sobre un enlace)`;
      b.onclick = () => editor.setTool('bond', o); drag(b, { type: 'bond', order: o }); return b;
    }));
    const chip = t => { const b = document.createElement('button'); b.className = 'pal-chip'; b.dataset.tpl = t.id; b.innerHTML = t.icon ? I(t.icon, 22) : t.label; b.title = `${t.title} · clic y luego clic sobre un átomo, o arrástralo`; b.onclick = () => editor.setTool('template', t); drag(b, { type: 'template', tpl: t }); return b; };
    card('layers', 'Grupos funcionales', 'pal-groups', (opts.compact ? GROUPS.filter(g => ['OH', 'O2', 'CHO', 'COOH', 'NH2', 'OCH3', 'NO2'].includes(g.id)) : GROUPS).map(chip));
    card('chain', 'Radicales', 'pal-groups', (opts.compact ? RADICALS.filter(r => ['Me', 'Et', 'iPr', 'tBu'].includes(r.id)) : RADICALS).map(chip));
    card('benzene', 'Anillos', 'pal-rings', (opts.compact ? RINGS.slice(0, 1).concat(RINGS.slice(4)) : RINGS).map(chip));
    if (!opts.compact) el.insertAdjacentHTML('beforeend', `<div class="pal-note">${I('info', 14)} El número en cada átomo es cuántos enlaces puede formar. El editor no permite excederlo.</div>`);
    setTimeout(() => editor.setTool(editor.tool, editor.tool === 'atom' ? editor.element : editor.tool === 'template' ? editor.template : undefined), 0);
    return el;
  }

  SQ.Editor = Editor;
  SQ.EditorPalette = palette;
  SQ.EditorData = { GROUPS, RINGS, RADICALS, ATOMS, maxBonds };
})(typeof window !== 'undefined' ? window : globalThis);
