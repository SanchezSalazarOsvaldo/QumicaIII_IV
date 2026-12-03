/* Guía visual de reacciones: qué se necesita, qué va sobre la flecha, ecuación general y ejemplos dibujados.
   Reemplaza las notas de hidrocarburos, oxigenados y benceno con tarjetas más claras.
   Los bloques data-rx, data-syn y data-mol se dibujan en vivo (ver SQ.Views.hydrate en app.js). */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});

  const G = [
    // ---------------------------------------------------------------- HIDROCARBUROS
    { id: 'dumas', fam: 'hidrocarburos', title: 'Obtención de alcanos: descarboxilación (Dumas)',
      idea: 'Una sal de sodio de ácido carboxílico pierde el grupo –COONa y queda un alcano con <b>un carbono menos</b>.',
      need: 'sal de sodio (R–COONa) + NaOH', above: 'CaO (cal sodada)', below: 'Δ calor',
      general: 'R–COONa + NaOH → R–H + Na₂CO₃',
      ex: [['propanoato de sodio']], tip: 'El CaO evita que la sosa se hidrate o se carbonate.' },
    { id: 'halogenacion_alcano', fam: 'hidrocarburos', title: 'Halogenación de alcanos (sustitución)',
      idea: 'Un halógeno <b>sustituye</b> a un hidrógeno del alcano por medio de radicales libres.',
      need: 'alcano + X₂ (Cl₂, Br₂)', above: 'luz UV (hν)', below: '—',
      general: 'R–H + X₂ → R–X + HX',
      ex: [['metano'], ['propano']], tip: 'Los alcanos solo tienen enlaces σ: no pueden adicionar, solo sustituir.' },
    { id: 'combustion', fam: 'hidrocarburos', title: 'Oxidación total (combustión)',
      idea: 'El compuesto arde con oxígeno en exceso y se transforma en CO₂ y H₂O liberando energía.',
      need: 'hidrocarburo + O₂ (exceso)', above: 'chispa o flama', below: 'Δ',
      general: 'CₓHᵧ + O₂ → CO₂ + H₂O + energía',
      ex: [['propano'], ['etanol']], tip: 'Balancea en este orden: C, luego H y al final O. Si el O₂ queda fraccionario, multiplica todo por 2. Con poco oxígeno se forma CO (tóxico).' },
    { id: 'cracking', fam: 'hidrocarburos', title: 'Cracking (pirólisis)',
      idea: 'Un alcano de cadena larga se rompe en un alcano más corto y un alqueno.',
      need: 'alcano de cadena larga', above: 'catalizador', below: '≈700 °C, sin aire',
      general: 'CₙH₂ₙ₊₂ → alcano menor + alqueno',
      ex: [['decano']], tip: 'Así se obtiene gasolina de fracciones del petróleo de menor valor.' },
    { id: 'deshidratacion', fam: 'hidrocarburos', title: 'Obtención de alquenos: deshidratación de alcoholes',
      idea: 'El alcohol pierde una molécula de agua (el –OH y un H vecino) y se forma un doble enlace.',
      need: 'alcohol', above: 'H₂SO₄ concentrado', below: 'Δ ≈170 °C',
      general: 'R–CH₂–CH₂–OH → R–CH=CH₂ + H₂O',
      rule: '<b>Regla de Saytzeff (Zaitsev):</b> el H sale del carbono vecino con <b>menos hidrógenos</b>; el doble enlace queda hacia el carbono más sustituido.',
      ex: [['2-butanol']] },
    { id: 'deshidrohalogenacion', fam: 'hidrocarburos', title: 'Deshidrohalogenación',
      idea: 'Un halogenuro de alquilo pierde HX y se forma un alqueno.',
      need: 'halogenuro de alquilo + KOH', above: 'KOH alcohólico', below: 'Δ',
      general: 'R–CH₂–CH₂–X + KOH → R–CH=CH₂ + KX + H₂O',
      rule: 'También sigue la <b>regla de Saytzeff</b>.',
      ex: [['2-bromobutano']] },
    { id: 'acetileno', fam: 'hidrocarburos', title: 'Obtención del etino (acetileno)',
      idea: 'El carburo de calcio reacciona con agua y libera acetileno.',
      need: 'CaC₂ + 2 H₂O', above: '—', below: 'temperatura ambiente',
      general: 'CaC₂ + 2 H₂O → HC≡CH + Ca(OH)₂',
      ex: [[]], tip: 'Wöhler, 1862. La flama oxiacetilénica supera los 3 000 °C. Fórmula de los alquinos: CₙH₂ₙ₋₂.' },
    { id: 'hidrogenacion', fam: 'hidrocarburos', title: 'Hidrogenación catalítica (reducción)',
      idea: 'Se adiciona H₂ a un doble o triple enlace hasta saturarlo.',
      need: 'alqueno o alquino + H₂', above: 'Pt, Pd o Ni', below: 'P, T',
      general: 'R–CH=CH₂ + H₂ → R–CH₂–CH₃',
      ex: [['propeno'], ['1-butino', { modo: 'parcial' }]], tip: 'Alquino + 1 H₂ → alqueno; alquino + 2 H₂ → alcano (hidrogenación total).' },
    { id: 'halogenacion_adicion', fam: 'hidrocarburos', title: 'Halogenación de alquenos y alquinos (adición)',
      idea: 'Se rompe el enlace π y cada carbono del enlace múltiple recibe un halógeno.',
      need: 'alqueno o alquino + X₂', above: 'CCl₄ (disolvente)', below: 'temp. ambiente',
      general: 'R–CH=CH₂ + X₂ → R–CHX–CH₂X',
      ex: [['propeno']], tip: 'Un alquino puede adicionar 1 o 2 moles de X₂ (di- o tetrahalogenado).' },
    { id: 'hidrohalogenacion', fam: 'hidrocarburos', title: 'Hidrohalogenación (adición de HX)',
      idea: 'Un hidrácido (HCl, HBr, HI) se adiciona al doble o triple enlace.',
      need: 'alqueno o alquino + HX', above: 'sin catalizador', below: 'temp. ambiente',
      general: 'R–CH=CH₂ + HX → R–CHX–CH₃',
      rule: '<b>Regla de Markovnikov:</b> el H⁺ va al carbono que <b>ya tiene más H</b> y el X⁻ al que tiene menos ("el rico se hace más rico").',
      ex: [['propeno'], ['2-metilpropeno', { X: 'Cl' }]] },
    { id: 'hidratacion', fam: 'hidrocarburos', title: 'Hidratación de alquenos',
      idea: 'Se adiciona agua al doble enlace y se forma un alcohol. Es la inversa de la deshidratación.',
      need: 'alqueno + H₂O', above: 'H₂SO₄ (catalizador)', below: 'H₂O, Δ',
      general: 'R–CH=CH₂ + H₂O → R–CHOH–CH₃',
      rule: 'Sigue la <b>regla de Markovnikov</b>: el –OH va al carbono con menos H.',
      ex: [['propeno']] },
    { id: 'polimerizacion', fam: 'hidrocarburos', title: 'Polimerización por adición',
      idea: 'Muchas moléculas pequeñas con doble enlace (monómeros) se unen en una cadena muy larga.',
      need: 'monómero con C=C', above: 'P, T', below: 'catalizador o iniciador',
      general: 'n CH₂=CHR → –[CH₂–CHR]ₙ–',
      ex: [['cloroeteno']],
      extra: '<table class="tbl compact"><tr><th>Monómero</th><th>Polímero</th><th>Usos</th></tr><tr><td>eteno</td><td>polietileno (PE)</td><td>bolsas, envases</td></tr><tr><td>propeno</td><td>polipropileno (PP)</td><td>tapas, fibras</td></tr><tr><td>cloruro de vinilo</td><td>PVC</td><td>tuberías</td></tr><tr><td>estireno</td><td>poliestireno (PS)</td><td>unicel</td></tr><tr><td>tetrafluoroeteno</td><td>teflón (PTFE)</td><td>sartenes</td></tr></table>',
      tip: 'Etapas: iniciación, propagación y terminación. 2 = dímero, 3 = trímero, 5 o más = polímero.' },

    // ---------------------------------------------------------------- OXIGENADOS
    { id: 'oxidacion', fam: 'oxigenados', title: 'Oxidación parcial de alcoholes y aldehídos',
      idea: 'El oxidante [O] quita hidrógenos del carbono que tiene el –OH.',
      need: 'alcohol o aldehído + [O]', above: 'KMnO₄ o K₂Cr₂O₇', below: 'H⁺',
      general: 'alcohol 1° → aldehído → ácido · alcohol 2° → cetona · alcohol 3° → no reacciona',
      ex: [['etanol', { etapa: 'aldehido' }], ['2-propanol']],
      extra: '<div class="rg-ladder"><span>Alcohol 1°</span>→<span>Aldehído</span>→<span>Ácido</span></div><div class="rg-ladder"><span>Alcohol 2°</span>→<span>Cetona</span>→<span class="off">no sigue</span></div><div class="rg-ladder"><span>Alcohol 3°</span>→<span class="off">no reacciona</span></div>',
      tip: 'Alcoholímetro: el dicromato naranja pasa a Cr³⁺ verde al oxidar el etanol.' },
    { id: 'reduccion', fam: 'oxigenados', title: 'Reducción (hidrogenación) de ácidos, aldehídos y cetonas',
      idea: 'Es la inversa de la oxidación: el reductor [H] adiciona hidrógenos al C=O.',
      need: 'ácido, aldehído o cetona + H₂', above: 'H₂ con Pt, Pd o Ni (o NaBH₄, LiAlH₄)', below: '—',
      general: 'ácido → aldehído → alcohol 1° · cetona → alcohol 2°',
      ex: [['propanona'], ['etanal']] },
    { id: 'esterificacion', fam: 'oxigenados', title: 'Esterificación de Fischer',
      idea: 'Un ácido carboxílico y un alcohol se unen formando un éster y agua.',
      need: 'ácido carboxílico + alcohol', above: 'H⁺ (H₂SO₄)', below: 'Δ, reversible',
      general: 'R–COOH + R′–OH ⇌ R–COO–R′ + H₂O',
      rule: 'El –OH sale del <b>ácido</b> y el H sale del <b>alcohol</b>. El nombre es "…oato de …ilo": la parte del ácido primero.',
      ex: [['ácido etanoico', 'etanol']],
      tip: 'Olores: butanoato de metilo (piña), etanoato de pentilo (plátano), etanoato de octilo (naranja).' },
    { id: 'hidrolisis_acida', fam: 'oxigenados', title: 'Hidrólisis ácida de ésteres',
      idea: 'El agua rompe el éster y regresa al ácido y al alcohol (inversa de la esterificación).',
      need: 'éster + H₂O', above: 'H⁺ (H₂SO₄ diluido)', below: 'Δ',
      general: 'R–COO–R′ + H₂O ⇌ R–COOH + R′–OH',
      ex: [['etanoato de etilo']] },
    { id: 'hidrolisis_alcalina', fam: 'oxigenados', title: 'Hidrólisis alcalina y saponificación',
      idea: 'Con una base fuerte el éster da una sal orgánica y un alcohol. Si el éster es una grasa, la sal es un jabón.',
      need: 'éster + NaOH o KOH', above: 'H₂O', below: 'Δ',
      general: 'R–COO–R′ + NaOH → R–COONa + R′–OH',
      ex: [['etanoato de metilo'], ['tripalmitina']], tip: 'Grasa + NaOH → jabón (sales de ácidos grasos) + glicerina.' },

    // ---------------------------------------------------------------- BENCENO
    { id: 'benceno_obtencion', fam: 'benceno', title: 'Obtención del benceno',
      idea: 'Descarboxilación del benzoato de sodio, igual que el método de Dumas.',
      need: 'benzoato de sodio + NaOH', above: 'CaO (cal sodada)', below: 'Δ',
      general: 'C₆H₅–COONa + NaOH → C₆H₆ + Na₂CO₃',
      ex: [['benzoato de sodio']] },
    { id: 'benceno_halogenacion', fam: 'benceno', title: 'Halogenación del benceno',
      idea: 'Un halógeno sustituye a un H del anillo (sustitución electrofílica aromática).',
      need: 'benceno + X₂', above: 'FeX₃ (FeCl₃ o FeBr₃)', below: '—',
      general: 'C₆H₆ + X₂ → C₆H₅–X + HX',
      ex: [['benceno', { X: 'Br' }], ['tolueno', { X: 'Cl' }]] },
    { id: 'benceno_nitracion', fam: 'benceno', title: 'Nitración del benceno',
      idea: 'Entra un grupo –NO₂ en lugar de un H.',
      need: 'benceno + HNO₃', above: 'H₂SO₄ concentrado', below: '≈50 °C',
      general: 'C₆H₆ + HNO₃ → C₆H₅–NO₂ + H₂O',
      ex: [['benceno'], ['ácido benzoico']] },
    { id: 'benceno_sulfonacion', fam: 'benceno', title: 'Sulfonación del benceno',
      idea: 'Entra un grupo –SO₃H (ácido bencensulfónico).',
      need: 'benceno + H₂SO₄', above: 'SO₃ (ácido fumante)', below: '—',
      general: 'C₆H₆ + H₂SO₄ → C₆H₅–SO₃H + H₂O',
      ex: [['benceno']] },
    { id: 'benceno_friedel', fam: 'benceno', title: 'Alquilación de Friedel-Crafts',
      idea: 'Un halogenuro de alquilo une su radical al anillo.',
      need: 'benceno + R–X', above: 'AlCl₃', below: '—',
      general: 'C₆H₆ + R–X → C₆H₅–R + HX',
      ex: [['benceno', '2-bromopropano']], tip: 'No ocurre si el anillo tiene un director meta (–NO₂, –COOH…): está muy desactivado.' }
  ];

  const norm = e => ({ names: e.filter(x => typeof x === 'string'), opts: e.find(x => x && typeof x === 'object' && !Array.isArray(x)) || {} });
  const syn = (s, title, why) => `<div class="rg-syn"><b>${title}</b><div data-syn="${s}"></div><p class="hint">${why}</p></div>`;
  function card(g) {
    const exAttr = g.ex.map(norm).map(e => `<div class="rg-ex" data-rx="${g.id}" data-ex="${e.names.join('|')}" data-opts='${JSON.stringify(e.opts)}'></div>`).join('');
    return `<div class="rx-guide">
      <p class="rg-idea">${g.idea}</p>
      <div class="rg-need"><div><span>Reactivos</span><b>${g.need}</b></div><div class="arrowbox"><span>Sobre la flecha</span><b>${g.above}</b><i></i><span>Debajo</span><b>${g.below}</b></div></div>
      <div class="rg-general"><span>Ecuación general</span><code>${g.general}</code></div>
      ${g.rule ? `<div class="rg-rule">${g.rule}</div>` : ''}
      ${g.extra || ''}
      <div class="rg-examples"><span class="rg-lbl">Ejemplo${g.ex.length > 1 ? 's' : ''}</span>${exAttr}</div>
      ${g.tip ? `<p class="tip">${g.tip}</p>` : ''}</div>`;
  }

  const intro = {
    hidrocarburos: ['Cómo leer una reacción', `<p>En cada ecuación los <b>reactivos</b> van a la izquierda y los <b>productos</b> a la derecha. Lo que va <b>sobre la flecha</b> es el catalizador o el reactivo especial que hace posible la reacción; <b>debajo</b> van las condiciones (calor Δ, presión, temperatura, luz).</p>
      <div class="rg-legend"><span><b>Sustitución</b> un átomo cambia por otro (alcanos, benceno)</span><span><b>Adición</b> se rompe un enlace π y se agregan átomos (alquenos, alquinos)</span><span><b>Eliminación</b> salen átomos y se forma un enlace múltiple</span></div>`],
    oxigenados: ['Oxidación y reducción en orgánica', `<p><b>Oxidar</b> = ganar oxígeno o perder hidrógeno (agente [O]). <b>Reducir</b> = ganar hidrógeno o perder oxígeno (agente [H]).</p><div class="rg-ladder"><span>alcano</span>→<span>alcohol</span>→<span>aldehído / cetona</span>→<span>ácido</span>→<span>CO₂</span></div><p class="hint">Hacia la derecha se oxida; hacia la izquierda se reduce.</p>`]
  };

  const benzNotes = [
    ['Características y resonancia', `<p>C₆H₆: líquido incoloro, volátil, inflamable, <b>tóxico y cancerígeno</b>. Faraday lo aisló en 1825. Sus seis carbonos son equivalentes: al halogenarse da un solo derivado.</p>
      <p>Kekulé (1865) propuso un hexágono con enlaces simples y dobles alternados. En realidad es un <b>híbrido de resonancia</b>: todos los enlaces C–C miden 1.39 Å (entre C–C 1.54 Å y C=C 1.34 Å). Cada carbono es <b>sp²</b> y los 6 electrones π forman una nube deslocalizada arriba y abajo del anillo; por eso el benceno prefiere la <b>sustitución</b> a la adición.</p>`],
    ['Nomenclatura', `<ul><li><b>Un sustituyente</b>: sustituyente + benceno (clorobenceno), o nombre común.</li><li><b>Dos sustituyentes</b>: orto (1,2), meta (1,3), para (1,4).</li><li><b>Tres o más</b>: números con los localizadores más bajos.</li></ul>
      <div class="mol-grid rg-mols"><div data-mol="tolueno"></div><div data-mol="fenol"></div><div data-mol="anilina"></div><div data-mol="ácido benzoico"></div><div data-mol="benzaldehído"></div><div data-mol="estireno"></div></div>`],
    ['Prioridad para nombrar (¿qué grupo es el carbono 1?)', `<p>Cuando hay varios grupos, el de <b>mayor prioridad</b> da el nombre base y su carbono es el <b>1</b>. Los demás se nombran como prefijos en orden alfabético con los localizadores más bajos.</p>
      <ol class="rg-prio"><li><b>–COOH</b><span>ácido benzoico</span></li><li><b>–SO₃H</b><span>ácido bencensulfónico</span></li><li><b>–COOR</b><span>benzoato de …</span></li><li><b>–CONH₂</b><span>benzamida</span></li><li><b>–CHO</b><span>benzaldehído</span></li><li><b>–OH</b><span>fenol</span></li><li><b>–NH₂</b><span>anilina</span></li><li><b>–CH₃</b><span>tolueno</span></li><li><b>–X, –NO₂, –OR</b><span>solo prefijos (cloro, nitro, metoxi)</span></li></ol>
      <div class="mol-grid rg-mols"><div data-mol="ácido 3-nitrobenzoico"></div><div data-mol="4-aminofenol"></div><div data-mol="2-cloro-4-nitrofenol"></div><div data-mol="4-bromoanilina"></div></div>
      <p class="tip">Si ningún grupo da nombre común, todos son prefijos en orden alfabético: 1-bromo-4-nitrobenceno.</p>`],
    ['Efecto director: ¿dónde entra el segundo grupo?', `<p>El grupo que ya está en el anillo decide la posición del que entra:</p>
      <div class="rg-two"><div class="rg-col op"><b>1er orden · orto y para</b><span>–NH₂, –OH, –OR, –R (alquilo), –C₆H₅</span><span class="muted">activan el anillo</span><span>–F, –Cl, –Br, –I</span><span class="muted">desactivan poco, pero dirigen orto-para</span></div>
      <div class="rg-col m"><b>2º orden · meta</b><span>–NO₂, –SO₃H, –COOH, –CHO, –COR, –COOR, –CN</span><span class="muted">desactivan el anillo</span></div></div>
      <div class="rg-examples"><div class="rg-ex" data-rx="benceno_nitracion" data-ex="tolueno" data-opts='{}'></div><div class="rg-ex" data-rx="benceno_halogenacion" data-ex="nitrobenceno" data-opts='{"X":"Br"}'></div></div>`],
    ['Prioridad cuando hay varios grupos en el anillo', `<p>Si el anillo ya tiene dos o más grupos y entra uno nuevo, <b>manda el activante más fuerte</b>:</p>
      <div class="rg-ladder strong"><span>–NH₂, –OH</span>&gt;<span>–OR</span>&gt;<span>–R, –C₆H₅</span>&gt;<span>–X</span>&gt;<span>directores meta</span></div>
      <div class="rg-examples"><div class="rg-ex" data-rx="benceno_nitracion" data-ex="4-metilfenol" data-opts='{}'></div><div class="rg-ex" data-rx="benceno_halogenacion" data-ex="4-nitrotolueno" data-opts='{"X":"Br"}'></div></div>
      <p class="hint">En el 4-metilfenol dirigen el –OH y el –CH₃, pero gana el –OH: el –NO₂ entra junto a él. En el 4-nitrotolueno manda el –CH₃ (activante) sobre el –NO₂.</p>`],
    ['Orden de las reacciones (síntesis en varios pasos)', `<p>Cuando necesitas meter dos grupos, <b>el orden importa</b>: el primero que entra decide dónde se coloca el segundo.</p>
      ${syn('nitracion,bromacion', 'Para obtener 1-bromo-3-nitrobenceno (meta): primero nitrar', 'El –NO₂ es director meta: el bromo entra en posición 3.')}
      ${syn('bromacion,nitracion', 'Para obtener 1-bromo-4-nitrobenceno (para): primero bromar', 'El –Br es director orto-para: el –NO₂ entra en 2 y 4 (el para es el principal).')}
      <p class="tip">Regla práctica: si quieres los grupos en <b>meta</b>, mete primero el director meta; si los quieres en <b>orto/para</b>, mete primero el director orto-para. La alquilación de Friedel-Crafts no funciona sobre un anillo con director meta.</p>`]
  ];

  function build() {
    if (!SQ.Notes) return;
    const ord = fam => G.filter(g => g.fam === fam).map(g => [g.title, card(g)]);
    SQ.Notes.hidrocarburos = [intro.hidrocarburos].concat(ord('hidrocarburos'));
    SQ.Notes.oxigenados = [intro.oxigenados].concat(ord('oxigenados'), [(SQ.Notes.oxigenados || []).find(n => /Combustión/.test(n[0]))].filter(Boolean));
    const eco = (SQ.Notes.benceno || []).find(n => /ecológico/.test(n[0]));
    SQ.Notes.benceno = benzNotes.concat([['Reacciones del benceno', `<p>Por su estabilidad, el benceno da <b>sustitución electrofílica aromática</b>, no adición. Todas necesitan un catalizador sobre la flecha.</p>`]], ord('benceno'), eco ? [eco] : []);
  }
  build();
  SQ.ReactionGuide = { list: G, card, build, norm };
})(typeof window !== 'undefined' ? window : globalThis);
