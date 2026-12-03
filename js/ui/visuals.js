/* Ilustraciones generadas: escenas de ejercicios, anillos de progreso, íconos de retroalimentación y confeti. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sub = s => String(s).replace(/(\d)/g, m => '₀₁₂₃₄₅₆₇₈₉'[+m]);
  const fmt = (x, s) => (SQ.Gases ? SQ.Gases.fmt(x, s) : String(x));
  const fsub = f => String(f).replace(/([A-Za-z\)])(\d+)/g, (m, a, d) => a + sub(d));

  /** Anillo de progreso (0–1). */
  function ring(pct, size = 64, label = null, color = null, stroke = 7) {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(1, pct)));
    return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"${color ? ` style="--tc:${color}"` : ''}><circle class="bg" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${stroke}"/><circle class="fg" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>${label != null ? `<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-size="${size * 0.24}">${label}</text>` : ''}</svg>`;
  }

  /** Ícono animado de resultado. */
  function fbIcon(kind) {
    const col = kind === 'ok' ? 'var(--ok)' : kind === 'partial' ? 'var(--warn)' : 'var(--bad)';
    const mark = kind === 'ok' ? '<path d="M16 27l7 7 14-15"/>' : kind === 'partial' ? '<path d="M26 15v14M26 36v.5"/>' : '<path d="M18 18l16 16M34 18 18 34"/>';
    return `<svg class="fb-icon" viewBox="0 0 52 52" style="stroke:${col}"><circle cx="26" cy="26" r="23"/>${mark}</svg>`;
  }

  /** Confeti desde un elemento. */
  function confetti(el, n = 34) {
    const r = el.getBoundingClientRect();
    const colors = ['#14b8a6', '#6366f1', '#f59e0b', '#ec4899', '#22c55e', '#0ea5e9'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i');
      c.className = 'confetti';
      c.style.left = (r.left + r.width / 2) + 'px';
      c.style.top = (r.top + 20) + 'px';
      c.style.background = colors[i % colors.length];
      c.style.setProperty('--dx', (Math.random() * 520 - 260).toFixed(0) + 'px');
      c.style.setProperty('--dy', (Math.random() * 300 - 260).toFixed(0) + 'px');
      c.style.setProperty('--rot', (Math.random() * 720 - 360).toFixed(0) + 'deg');
      c.style.animationDelay = (Math.random() * 0.12) + 's';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 1400);
    }
  }

  // ------------------------------------------------------------------ escenas
  const tempColor = K => { const t = Math.max(0, Math.min(1, (K - 200) / 500)); return `hsl(${(220 - 220 * t).toFixed(0)},80%,55%)`; };

  /** Cilindro con émbolo. */
  function cylinder(x, y, w, hMax, s, unkKeys, idx) {
    const V = s.V, hFrac = V != null ? s.vFrac : 0.6;
    const h = Math.max(30, hMax * hFrac);
    const top = y + hMax - h;
    const col = s.T != null ? tempColor(s.T) : '#38bdf8';
    let parts = '';
    const n = 18;
    for (let i = 0; i < n; i++) { const px = x + 10 + ((i * 37) % (w - 20)); const py = top + 12 + ((i * 53) % Math.max(10, h - 22)); parts += `<circle cx="${px}" cy="${py}" r="3.6" fill="${col}" opacity=".9"/>`; }
    const pist = `<rect x="${x - 4}" y="${top - 12}" width="${w + 8}" height="12" rx="3" fill="#64748b"/><rect x="${x + w / 2 - 4}" y="${top - 54}" width="8" height="42" fill="#94a3b8"/>`;
    // manómetro
    const gx = x + w + 30, gy = y + 26;
    const pf = s.P != null ? Math.max(0.05, Math.min(0.95, s.pFrac)) : 0.5;
    const ang = Math.PI * (1 - pf);
    const needle = `<line x1="${gx}" y1="${gy}" x2="${(gx + Math.cos(ang) * 17).toFixed(1)}" y2="${(gy - Math.sin(ang) * 17).toFixed(1)}" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/>`;
    const gauge = `<path d="M${gx - 22} ${gy} A22 22 0 0 1 ${gx + 22} ${gy}" class="s-line" stroke-width="2.5"/><circle cx="${gx}" cy="${gy}" r="3" fill="#ef4444"/>${needle}<line x1="${x + w}" y1="${y + 40}" x2="${gx - 8}" y2="${gy + 4}" class="s-line" stroke-width="2"/>`;
    // termómetro (color)
    const therm = s.T != null ? `<rect x="${x - 26}" y="${y + 20}" width="10" height="${hMax - 30}" rx="5" class="s-panel"/><rect x="${x - 24}" y="${y + 20 + (hMax - 30) * (1 - Math.min(1, Math.max(0.08, (s.T - 150) / 650)))}" width="6" height="${(hMax - 30) * Math.min(1, Math.max(0.08, (s.T - 150) / 650))}" rx="3" fill="${col}"/>` : '';
    return `<g><rect x="${x}" y="${top}" width="${w}" height="${h + (y + hMax - top - h)}" fill="${col}" opacity=".12"/>${parts}<path d="M${x} ${y - 20} V${y + hMax} H${x + w} V${y - 20}" class="s-glass"/>${pist}${gauge}${therm}</g>`;
  }

  function lab(x, y, text, unk, anchor = 'middle') {
    return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="14" class="${unk ? 's-unk' : 's-ink'}" font-weight="700">${esc(text)}</text>`;
  }

  function gasScene(v) {
    const law = SQ.Gases.LAWS[v.lawId];
    const get = k => (v.inputs[k] && v.inputs[k].value != null ? v.inputs[k] : null);
    const base = (k) => { const g = get(k); if (!g) return null; try { return SQ.Gases.toBase(law.vars[k].kind, +g.value, g.unit || SQ.Gases.UNITS[law.vars[k].kind].base).value; } catch (e) { return null; } };
    const txt = k => { const g = get(k); const sym = law.vars[k] ? law.vars[k].sym : k; if (k === v.unknown) return `${sym} = ?`; return g ? `${sym} = ${fmt(+g.value)} ${g.unit || ''}`.trim() : ''; };
    const two = Object.keys(law.vars).some(k => /1$/.test(k));
    if (two) {
      const s = [1, 2].map(i => ({ P: base('P' + i), V: base('V' + i), T: base('T' + i) }));
      const Vs = s.map(x => x.V).filter(x => x != null), Ps = s.map(x => x.P).filter(x => x != null);
      const vmax = Math.max(...Vs, 1e-9), pmax = Math.max(...Ps, 1e-9);
      s.forEach(x => { x.vFrac = x.V != null ? 0.35 + 0.6 * x.V / vmax : 0.6; x.pFrac = x.P != null ? 0.25 + 0.6 * x.P / pmax : 0.5; });
      // el estado desconocido se infiere de la tendencia de la ley
      const keys = Object.keys(law.vars);
      const constTxt = { boyle: 'T constante · isotérmico', charles: 'P constante · isobárico', gaylussac: 'V constante · isocórico', combinada: 'masa constante' }[v.lawId] || '';
      let svg = `<svg viewBox="0 0 640 300">`;
      [0, 1].forEach(i => {
        const x = i ? 400 : 80;
        svg += cylinder(x, 70, 110, 150, s[i], [], i);
        svg += `<text x="${x + 55}" y="28" text-anchor="middle" font-size="13" class="s-mut" font-weight="800">ESTADO ${i + 1}</text>`;
        const ks = keys.filter(k => k.endsWith(String(i + 1)));
        ks.forEach((k, j) => { svg += lab(x + 55, 250 + j * 19, txt(k), k === v.unknown); });
      });
      svg += `<line x1="250" y1="145" x2="370" y2="145" class="s-line" stroke-width="3"/><path d="M362 137l10 8-10 8" class="s-line" stroke-width="3"/><text x="310" y="132" text-anchor="middle" font-size="12" class="s-mut" font-weight="700">${esc(constTxt)}</text>`;
      return svg + '</svg>';
    }
    // estado único
    const st = { P: base('P'), V: base('V'), T: base('T') };
    st.vFrac = 0.75; st.pFrac = 0.55;
    let svg = `<svg viewBox="0 0 640 270">` + cylinder(120, 60, 130, 150, st, [], 0);
    const ks = Object.keys(law.vars).filter(k => !law.vars[k].constant);
    ks.forEach((k, j) => { svg += lab(330, 80 + j * 30, txt(k) || `${law.vars[k].sym}`, k === v.unknown, 'start'); });
    if (v.formula) svg += `<rect x="150" y="120" width="70" height="34" rx="17" fill="var(--panel)" stroke="var(--line-2)"/><text x="185" y="142" text-anchor="middle" font-size="15" font-weight="800" class="s-ink">${esc(fsub(v.formula))}</text>`;
    if (v.lawId !== 'boyle') svg += `<text x="330" y="${80 + ks.length * 30 + 6}" font-size="12" class="s-mut" font-weight="700">R = 0.082 L·atm/(mol·K)</text>`;
    return svg + '</svg>';
  }

  function beakerSVG(x, y, w, h, fill, solutePts, label1, label2, unk1, unk2) {
    let s = `<path d="M${x} ${y} V${y + h - 12} Q${x} ${y + h} ${x + 12} ${y + h} H${x + w - 12} Q${x + w} ${y + h} ${x + w} ${y + h - 12} V${y}" class="s-glass"/>`;
    const lvl = y + h * (1 - fill);
    s += `<rect x="${x + 2}" y="${lvl}" width="${w - 4}" height="${y + h - lvl - 2}" rx="8" fill="#38bdf8" opacity=".22"/>`;
    for (let i = 0; i < solutePts; i++) s += `<circle cx="${x + 10 + ((i * 29) % (w - 20))}" cy="${lvl + 8 + ((i * 41) % Math.max(10, y + h - lvl - 18))}" r="3" fill="#0284c7"/>`;
    for (let k = 1; k < 4; k++) s += `<line x1="${x}" y1="${y + h * k / 4}" x2="${x + 12}" y2="${y + h * k / 4}" class="s-line" stroke-width="1.5"/>`;
    if (label1) s += lab(x + w / 2, y + h + 26, label1, unk1);
    if (label2) s += lab(x + w / 2, y + h + 46, label2, unk2);
    return s;
  }

  function solutionScene(v) {
    const law = SQ.Solutions.LAWS[v.lawId];
    const txt = k => { const g = v.inputs[k]; const sym = law.vars[k].sym; if (k === v.unknown) return `${sym} = ?`; return g ? `${sym} = ${fmt(+g.value)} ${g.unit || ''}`.trim() : ''; };
    const keys = Object.keys(law.vars);
    if (v.lawId === 'dilucion' || v.lawId === 'equivalencia') {
      const isEq = v.lawId === 'equivalencia';
      let s = `<svg viewBox="0 0 640 280">`;
      if (isEq) {
        // bureta sobre matraz
        s += `<rect x="300" y="18" width="22" height="140" rx="4" class="s-glass"/><rect x="302" y="40" width="18" height="116" fill="#f472b6" opacity=".35"/><path d="M311 158v16" class="s-line" stroke-width="3"/><circle cx="311" cy="186" r="3" fill="#f472b6"/>`;
        s += `<path d="M285 200 L255 255 Q252 262 260 262 H362 Q370 262 367 255 L337 200 V190 H285 Z" class="s-glass"/><path d="M262 250 H360 L348 228 H274 Z" fill="#38bdf8" opacity=".25"/>`;
        s += lab(130, 80, 'Bureta (ácido)', false) + lab(130, 104, txt('N2'), 'N2' === v.unknown) + lab(130, 126, txt('V2'), 'V2' === v.unknown);
        s += lab(500, 210, 'Matraz (base)', false) + lab(500, 234, txt('N1'), 'N1' === v.unknown) + lab(500, 256, txt('V1'), 'V1' === v.unknown);
        s += `<text x="320" y="275" text-anchor="middle" font-size="12" class="s-mut" font-weight="700">N₁·V₁ = N₂·V₂ (punto de equivalencia)</text>`;
      } else {
        s += beakerSVG(90, 50, 140, 150, 0.7, 34, txt('C1'), txt('V1'), 'C1' === v.unknown, 'V1' === v.unknown);
        s += `<line x1="260" y1="125" x2="370" y2="125" class="s-line" stroke-width="3"/><path d="M362 117l10 8-10 8" class="s-line" stroke-width="3"/><text x="315" y="112" text-anchor="middle" font-size="12" class="s-mut" font-weight="700">+ agua</text>`;
        s += beakerSVG(400, 30, 160, 170, 0.85, 12, txt('C2'), txt('V2'), 'C2' === v.unknown, 'V2' === v.unknown);
        s += `<text x="160" y="30" text-anchor="middle" font-size="12" class="s-mut" font-weight="800">CONCENTRADA</text><text x="480" y="20" text-anchor="middle" font-size="12" class="s-mut" font-weight="800">DILUIDA</text>`;
      }
      return s + '</svg>';
    }
    let s = `<svg viewBox="0 0 640 260">` + beakerSVG(110, 40, 160, 160, 0.72, 26, v.solute ? `soluto: ${fsub(v.solute)}` : '', '', false, false);
    keys.forEach((k, j) => { s += lab(330, 70 + j * 32, txt(k), k === v.unknown, 'start'); });
    return s + '</svg>';
  }

  function thermoScene(v) {
    const all = SQ.Gases.temperatureAll(+v.value, v.from);
    const fr = Math.max(0.05, Math.min(0.95, (all.C + 220) / 650));
    const sc = ['°C', 'K', '°F', 'R'];
    let s = `<svg viewBox="0 0 640 230"><rect x="80" y="20" width="26" height="160" rx="13" class="s-panel"/><circle cx="93" cy="195" r="22" fill="${tempColor(all.K)}"/><rect x="86" y="${20 + 160 * (1 - fr)}" width="14" height="${160 * fr + 10}" rx="7" fill="${tempColor(all.K)}"/>`;
    for (let k = 0; k <= 5; k++) s += `<line x1="108" y1="${30 + k * 28}" x2="118" y2="${30 + k * 28}" class="s-line" stroke-width="1.5"/>`;
    sc.forEach((u, i) => {
      const x = 180 + i * 112, isFrom = u === v.from, isTo = u === v.to;
      s += `<rect x="${x}" y="80" width="100" height="64" rx="14" fill="var(--panel)" stroke="${isFrom ? 'var(--tc)' : isTo ? 'var(--warn)' : 'var(--line)'}" stroke-width="${isFrom || isTo ? 2.5 : 1}"/>`;
      s += `<text x="${x + 50}" y="105" text-anchor="middle" font-size="13" class="s-mut" font-weight="800">${u}</text>`;
      s += `<text x="${x + 50}" y="131" text-anchor="middle" font-size="18" class="${isTo ? 's-unk' : 's-ink'}" font-weight="800">${isFrom ? fmt(+v.value) : isTo ? '?' : '·'}</text>`;
    });
    return s + '</svg>';
  }

  function convertScene(v) {
    const ic = { P: 'gauge', V: 'flask', m: 'scale' }[v.kind] || 'sliders';
    return `<svg viewBox="0 0 640 150"><g transform="translate(40 45) scale(2.4)" style="color:var(--tc)" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${SQ.Icons[ic]}</g>
      <rect x="140" y="40" width="170" height="70" rx="16" fill="var(--panel)" stroke="var(--tc)" stroke-width="2.5"/><text x="225" y="84" text-anchor="middle" font-size="22" font-weight="800" class="s-ink">${esc(fmt(+v.value))} ${esc(v.from)}</text>
      <line x1="320" y1="75" x2="400" y2="75" class="s-line" stroke-width="3"/><path d="M392 67l10 8-10 8" class="s-line" stroke-width="3"/>
      <rect x="410" y="40" width="170" height="70" rx="16" fill="var(--panel)" stroke="var(--warn)" stroke-width="2.5" stroke-dasharray="6 4"/><text x="495" y="84" text-anchor="middle" font-size="22" font-weight="800" class="s-unk">? ${esc(v.to)}</text></svg>`;
  }

  function molScene(v) {
    const target = { moles: '? mol', particulas: '? partículas', volumen: '? L (CNPT)' }[v.ask] || '?';
    return `<svg viewBox="0 0 640 190"><path d="M60 150h170M145 150V50M80 70h130" class="s-line" stroke-width="3"/><path d="M80 70l-20 40h40zM210 70l-20 40h40z" class="s-line" stroke-width="2.5"/><path d="M62 110a18 8 0 0 0 36 0M192 110a18 8 0 0 0 36 0" class="s-line" stroke-width="2.5"/>
      <circle cx="80" cy="102" r="7" fill="var(--tc)"/><circle cx="72" cy="104" r="5" fill="var(--tc)" opacity=".7"/><circle cx="88" cy="104" r="5" fill="var(--tc)" opacity=".7"/>
      <rect x="250" y="55" width="150" height="70" rx="16" fill="var(--panel)" stroke="var(--tc)" stroke-width="2.5"/><text x="325" y="86" text-anchor="middle" font-size="20" font-weight="800" class="s-ink">${esc(fmt(+v.grams))} g</text><text x="325" y="108" text-anchor="middle" font-size="15" font-weight="700" class="s-mut">${esc(fsub(v.formula))}</text>
      <line x1="410" y1="90" x2="460" y2="90" class="s-line" stroke-width="3"/><path d="M452 82l10 8-10 8" class="s-line" stroke-width="3"/>
      <rect x="470" y="55" width="150" height="70" rx="16" fill="var(--panel)" stroke="var(--warn)" stroke-width="2.5" stroke-dasharray="6 4"/><text x="545" y="96" text-anchor="middle" font-size="18" font-weight="800" class="s-unk">${target}</text>
      <text x="325" y="160" text-anchor="middle" font-size="12" class="s-mut" font-weight="700">n = m / PM · 1 mol = 6.022 × 10²³ partículas = 22.4 L (CNPT)</text></svg>`;
  }

  function satScene(v) {
    let s = `<svg viewBox="0 0 640 230">` + beakerSVG(120, 30, 160, 160, 0.75, Math.min(60, Math.round(v.g * 0.7)), `100 g de agua`, '', false, false);
    s += lab(330, 80, `Solubilidad: ${v.sol} g / 100 g`, false, 'start') + lab(330, 112, `Se disuelven: ${v.g} g`, false, 'start') + lab(330, 144, `¿Qué tipo de disolución es?`, true, 'start');
    return s + '</svg>';
  }

  function topicScene(v) {
    const t = SQ.Themes[v.topic] || SQ.Themes.inicio;
    return `<svg viewBox="0 0 640 150"><defs><linearGradient id="tg-${v.topic}" x1="0" x2="1"><stop offset="0" stop-color="${t.color}" stop-opacity=".18"/><stop offset="1" stop-color="${t.color}" stop-opacity=".02"/></linearGradient></defs><rect x="0" y="0" width="640" height="150" rx="16" fill="url(#tg-${v.topic})"/>
      <g opacity=".35" stroke="${t.color}" stroke-width="2" fill="none"><circle cx="520" cy="40" r="14"/><circle cx="580" cy="95" r="10"/><circle cx="470" cy="110" r="8"/><path d="M532 50l38 36M510 52l-34 50"/></g>
      <rect x="40" y="35" width="80" height="80" rx="22" fill="${t.color}"/><g transform="translate(56 51) scale(2)" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${SQ.Icons[t.icon]}</g>
      <text x="145" y="72" font-size="13" font-weight="800" fill="${t.color}" font-family="var(--font)" letter-spacing="1.5">PREGUNTA DE TEORÍA</text><text x="145" y="98" font-size="20" font-weight="800" class="s-ink">${esc(SQ.Generators ? SQ.Generators.TOPICS[v.topic].name : '')}</text></svg>`;
  }

  function speciesScene(v) {
    return `<svg viewBox="0 0 640 140"><rect x="220" y="25" width="200" height="90" rx="22" fill="var(--panel)" stroke="var(--tc)" stroke-width="3"/><text x="320" y="85" text-anchor="middle" font-size="40" font-weight="800" class="s-ink">${esc(v.text)}</text></svg>`;
  }

  function bondScene(v) {
    return `<svg viewBox="0 0 640 140"><text x="230" y="85" text-anchor="end" font-size="38" font-weight="800" class="s-ink">${esc(v.a)}</text><circle cx="306" cy="66" r="6" fill="var(--warn)"/><circle cx="330" cy="66" r="6" fill="var(--warn)"/><text x="410" y="85" font-size="38" font-weight="800" class="s-ink">${esc(v.b)}</text><text x="320" y="122" text-anchor="middle" font-size="13" class="s-mut" font-weight="700">par de electrones del enlace · ruptura ${esc(v.mode)}</text><path d="M318 30v14M318 92v14" stroke="var(--bad)" stroke-width="3" stroke-dasharray="4 4"/></svg>`;
  }

  function formulaScene(v) {
    return `<svg viewBox="0 0 640 120"><rect x="200" y="20" width="240" height="80" rx="20" fill="var(--panel)" stroke="var(--tc)" stroke-width="3"/><text x="320" y="72" text-anchor="middle" font-size="34" font-weight="800" class="s-ink">${esc(fsub(v.formula))}</text></svg>`;
  }

  function scene(v) {
    if (!v) return '';
    try {
      switch (v.type) {
        case 'gas': return gasScene(v);
        case 'solution': return solutionScene(v);
        case 'thermo': return thermoScene(v);
        case 'convert': return convertScene(v);
        case 'mol': return molScene(v);
        case 'sat': return satScene(v);
        case 'topic': return topicScene(v);
        case 'species': return speciesScene(v);
        case 'bond': return bondScene(v);
        case 'formula': return formulaScene(v);
      }
    } catch (e) { return ''; }
    return '';
  }

  // ------------------------------------------------------------------ pistas por tipo de ejercicio
  const HINTS = {
    'nomenclatura/nombrar': 'Ubica la cadena más larga que contenga al grupo funcional, numera desde el extremo más cercano a él y escribe los radicales en orden alfabético.',
    'nomenclatura/dibujar': 'Dibuja primero la cadena principal (herramienta Cadena), luego coloca el grupo funcional y al final los radicales en sus posiciones.',
    'nomenclatura/opcion': 'Compara los localizadores: el nombre correcto tiene los números más bajos posibles y la cadena más larga.',
    'nomenclatura/familia': 'Busca el grupo funcional: –OH alcohol, –CHO aldehído, C=O interno cetona, –COOH ácido, –COO– éster, –NH₂ amina…',
    'nomenclatura/carbonos': 'Cuenta a cuántos carbonos está unido cada carbono: 1 = primario, 2 = secundario, 3 = terciario, 4 = cuaternario.',
    'nomenclatura/formula': 'Cuenta los carbonos, luego los heteroátomos y al final los hidrógenos (cada C forma 4 enlaces).',
    'mecanismos/ruptura': 'Homolítica: un electrón para cada átomo (radicales). Heterolítica: el más electronegativo se queda con el par (anión).',
    'mecanismos/reactivo': 'Negativo o con pares libres → nucleófilo. Positivo o con octeto incompleto → electrófilo. Electrón desapareado → radical.',
    'mecanismos/tipo': '¿Se rompe un enlace múltiple y entran átomos? Adición. ¿Se forma un doble enlace al salir átomos? Eliminación. ¿Se cambia uno por otro? Sustitución.',
    'mecanismos/inductivo': 'El efecto inductivo es mayor junto al átomo electronegativo y disminuye con la distancia.',
    'hidrocarburos/producto': 'Identifica el tipo de reacción y aplica la regla que corresponde (Markovnikov para HX y H₂O, Saytzeff para deshidratación).',
    'hidrocarburos/dibuja': 'Dibuja el reactivo y modifícalo: rompe el enlace π y agrega los átomos que entran.',
    'hidrocarburos/combustion': 'Balancea: C → CO₂, H → H₂O y al final cuenta los oxígenos. O₂ = C + H/4 − O/2.',
    'hidrocarburos/monohalogenados': 'Cuenta los tipos de hidrógeno no equivalentes (por simetría).',
    'hidrocarburos/markovnikov': 'El nucleófilo va al carbono del doble enlace que tiene MENOS hidrógenos.',
    'hidrocarburos/zaitsev': 'El hidrógeno sale del carbono vecino que tiene MENOS hidrógenos: gana el alqueno más sustituido.',
    'hidrocarburos/polimero': 'El nombre del polímero es "poli" + nombre del monómero.',
    'oxigenados/producto': '1° → aldehído → ácido; 2° → cetona; 3° no se oxida. La reducción hace lo contrario.',
    'oxigenados/oxidacion': 'Cuenta cuántos carbonos están unidos al carbono que tiene el –OH.',
    'oxigenados/ester': 'Ácido "-oico" → "-oato"; el alcohol se vuelve "de …-ilo".',
    'oxigenados/hidrolisis': 'Ácida: ácido + alcohol. Alcalina: sal (…-oato de sodio) + alcohol.',
    'oxigenados/reduccion': 'Ácido → aldehído → alcohol 1°; cetona → alcohol 2°.',
    'benceno/nombrar': 'Si hay un grupo con nombre común (–OH fenol, –NH₂ anilina, –CH₃ tolueno…), su carbono es el 1.',
    'benceno/dibujar': 'Coloca el anillo y numera: los sustituyentes van en las posiciones indicadas.',
    'benceno/omp': 'orto = vecinos (1,2), meta = uno en medio (1,3), para = opuestos (1,4).',
    'benceno/director': '–OH, –NH₂, –R y halógenos dirigen a orto-para; –NO₂, –SO₃H, –COOH, –CHO dirigen a meta.',
    'benceno/reaccion': 'Aplica el efecto director del sustituyente que ya tiene el anillo.',
    'isomeria/tipo': 'Distinto grupo funcional → función; distinto esqueleto → cadena; mismo esqueleto y grupo en otro lugar → posición.',
    'isomeria/contar': 'Dibuja sistemáticamente: cadena lineal, luego quita un carbono y ramifícalo, etc.',
    'isomeria/dibuja': 'Mantén la fórmula: cambia la posición del grupo, la ramificación o el grupo funcional.',
    'gases/temperatura': 'K = °C + 273 · °F = 1.8 °C + 32 · R = °F + 460.',
    'gases/unidades': '1 atm = 760 mmHg = 101 325 Pa · 1 L = 1000 mL · 1 kg = 1000 g.',
    'gases/boyle': 'P₁V₁ = P₂V₂: si la presión aumenta, el volumen disminuye.',
    'gases/charles': 'V₁/T₁ = V₂/T₂ con temperaturas en kelvin.',
    'gases/gaylussac': 'P₁/T₁ = P₂/T₂ con temperaturas en kelvin.',
    'gases/combinada': 'P₁V₁/T₁ = P₂V₂/T₂. CNPT: 760 mmHg y 273 K.',
    'gases/ideal': 'PV = nRT con P en atm, V en L, T en K y R = 0.082. n = m/PM.',
    'gases/densidad': 'd = P·PM / (R·T) con P en atm y T en K.',
    'gases/mol': 'n = m / PM. Partículas = n × 6.022×10²³. V(CNPT) = n × 22.4 L.',
    'disoluciones/pmm': '% m/m = m soluto / (m soluto + m disolvente) × 100.',
    'disoluciones/pmv': '% m/v = g de soluto / mL de disolución × 100.',
    'disoluciones/pvv': '% v/v = V soluto / V disolución × 100.',
    'disoluciones/ppm': 'ppm = mg de soluto / L de disolución.',
    'disoluciones/molaridad': 'M = m / (PM · V) con V en litros.',
    'disoluciones/molalidad': 'm = (m soluto / PM) / kg de disolvente.',
    'disoluciones/normalidad': 'Primero Peq = PM / eq; luego N = m / (Peq · V).',
    'disoluciones/peq': 'Ácido: PM/H⁺ · Base: PM/OH⁻ · Sal: PM/carga total del catión.',
    'disoluciones/equivalencia': 'N₁V₁ = N₂V₂ (las mismas unidades de volumen en ambos lados).',
    'disoluciones/dilucion': 'C₁V₁ = C₂V₂: la cantidad de soluto no cambia al diluir.',
    'disoluciones/fraccion': 'X = n soluto / (n soluto + n disolvente).',
    'disoluciones/empirica': 'Compara la masa disuelta con la solubilidad: menor → diluida o concentrada; igual → saturada; mayor → sobresaturada.'
  };
  function hintFor(ex) {
    if (ex.kindId === 'teoria') return 'Lee con atención cada opción y descarta las que contradicen la definición.';
    return HINTS[ex.topic + '/' + ex.kindId] || 'Revisa la guía de estudio de este tema.';
  }

  SQ.Visuals = { ring, fbIcon, confetti, scene, hintFor };
})(typeof window !== 'undefined' ? window : globalThis);
