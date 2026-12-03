/* Ejercicios resueltos tipo examen, con el formato de los cuadernillos del curso
 * (todos los nombres, completa la ecuación, y problemas con DATOS · FÓRMULA · SUSTITUCIÓN · RESULTADO).
 * try: lo que el alumno escribe antes de ver la solución
 *   { type: 'names', mol }                 escribir TODOS los nombres posibles de una estructura
 *   { type: 'products' }                   escribir el/los productos de la reacción rx
 *   { type: 'number', value, unit, tol }  resultado numérico
 * steps: [[título, html]] se revelan uno a uno. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const L = a => a.map(x => `<div>${x}</div>`).join('');
  const BK = (d, f, s, r) => `<div class="book-sol"><div class="bk-col"><div class="bk-h">Datos</div><div class="bk-b">${L(d)}</div></div><div class="bk-col"><div class="bk-h">Fórmula</div><div class="bk-b">${L(f)}</div></div><div class="bk-col"><div class="bk-h">Sustitución</div><div class="bk-b">${L(s)}</div></div><div class="bk-col"><div class="bk-h">Resultado</div><div class="bk-b">${L(r)}</div></div></div>`;

  // ---------------------------------------------------------------- benceno: todos los nombres
  const NOM2 = [
    ['4-nitrofenol', '–OH está en la tabla de prioridades y –NO₂ no (solo va como prefijo) → nombre base fenol, C1 en el –OH. El nitro queda enfrente: 4 o para.'],
    ['2-cloroanilina', '–NH₂ da el nombre base anilina; el cloro es solo prefijo. Están vecinos → 2 u orto. Como derivado del benceno: amino y cloro en orden alfabético.'],
    ['1,2-dihidroxibenceno', 'Dos –OH iguales y vecinos → 1,2 u orto. Nombre común: catecol.'],
    ['ácido 3-bromobenzoico', '–COOH es el de mayor prioridad → ácido benzoico. El bromo queda en 3: meta.'],
    ['p-xileno', 'Dos –CH₃ iguales en posiciones opuestas → 1,4 o para. Dimetilbenceno = xileno.'],
    ['1-bromo-3-clorobenceno', 'Ninguno está en la tabla (los halógenos son solo prefijos). Orden alfabético: bromo antes que cloro, así que el bromo es el 1. Posiciones 1,3 → meta.'],
    ['4-metilbenzaldehído', '–CHO gana a –CH₃ → benzaldehído (C1). El metil queda enfrente: 4 o para.'],
    ['1-etil-2-metilbenceno', 'El –CH₃ con el anillo forma el tolueno, así que puede ser nombre base: 2-etiltolueno. También se puede nombrar como benceno con dos prefijos en orden alfabético (etil antes que metil).']
  ];
  const NOM3 = [
    ['2,4-dinitrofenol', '–OH manda (fenol, C1). Los dos –NO₂ quedan en 2 y 4. Con tres grupos ya no se usan o-, m-, p-.'],
    ['ácido 3,5-dinitrobenzoico', '–COOH manda (ácido benzoico, C1). Los dos –NO₂ quedan simétricos en 3 y 5.'],
    ['2-bromo-4-clorotolueno', '–CH₃ da el nombre base tolueno (C1). Se numera hacia el bromo para tener 2 y 4. Prefijos en orden alfabético: bromo, cloro.'],
    ['4-amino-3-nitrofenol', '–OH tiene más prioridad que –NH₂ → fenol (C1). El amino queda en 4 y el nitro en 3. Como derivado del benceno, todo va como prefijo: 1-amino-4-hidroxi-2-nitrobenceno.'],
    ['2,4,6-tribromoanilina', '–NH₂ manda (anilina, C1). Los tres bromos quedan en 2, 4 y 6.'],
    ['3-etil-5-yodobenzaldehído', '–CHO manda (benzaldehído, C1). El etil y el yodo quedan en 3 y 5; el etil recibe el 3 por orden alfabético.']
  ];
  const namesItem = (grp, [mol, why], i) => ({
    id: `nm${grp}-${i + 1}`, src: grp === 2 ? 'Todos los nombres · dos sustituyentes' : 'Todos los nombres · tres o más sustituyentes', title: `Compuesto ${i + 1}`,
    prompt: 'Escribe <b>todos</b> los nombres posibles del compuesto, considerando la tabla de prioridades del benceno.',
    mols: [mol], try: { type: 'names', mol },
    steps: [['Cómo se razona', why]], namesAnswer: true
  });

  // ---------------------------------------------------------------- benceno: completa la ecuación
  const ECU = [
    { id: 'ec-1', src: 'Completa la ecuación', title: 'Tolueno + Br₂',
      prompt: 'Completa la ecuación: tolueno + Br₂ con FeBr₃. Escribe el nombre de los productos orgánicos (si son dos, sepáralos con «+»).',
      rx: { id: 'benceno_halogenacion', ex: ['tolueno'], opts: { X: 'Br' } }, try: { type: 'products' },
      steps: [
        ['1. ¿Qué reacción es?', 'Reactivo <b>Br₂</b> con <b>FeBr₃</b> sobre la flecha → <b>halogenación</b>. Entra –Br y sale HBr.'],
        ['2. ¿Quién dirige?', 'El –CH₃ es un alquilo → director de 1er orden <b>orto-para</b>.'],
        ['3. Productos', '<b>2-bromotolueno</b> (o-bromotolueno) <b>+ 4-bromotolueno</b> (p-bromotolueno) + HBr.']] },
    { id: 'ec-2', src: 'Completa la ecuación', title: 'Benzaldehído + HNO₃',
      prompt: 'Completa la ecuación: benzaldehído + HNO₃ con H₂SO₄.',
      rx: { id: 'benceno_nitracion', ex: ['benzaldehído'] }, try: { type: 'products' },
      steps: [
        ['1. ¿Qué reacción es?', '<b>HNO₃</b> con <b>H₂SO₄</b> sobre la flecha → <b>nitración</b>. Entra –NO₂ y sale H₂O (el H del anillo + el OH del ácido).'],
        ['2. ¿Quién dirige?', 'El –CHO tiene un doble enlace C=O pegado al anillo → director de 2º orden <b>meta</b>.'],
        ['3. Producto', '<b>3-nitrobenzaldehído</b> (m-nitrobenzaldehído) + H₂O. Es un solo producto porque los meta dan solo uno.']] },
    { id: 'ec-3', src: 'Completa la ecuación', title: 'Clorobenceno + CH₃–CH₂–Cl',
      prompt: 'Completa la ecuación: clorobenceno + CH₃–CH₂–Cl con AlCl₃.',
      rx: { id: 'benceno_friedel', ex: ['clorobenceno', 'cloroetano'] }, try: { type: 'products' },
      steps: [
        ['1. ¿Qué reacción es?', 'Halogenuro de alquilo con <b>AlCl₃</b> sobre la flecha → <b>alquilación de Friedel-Crafts</b>. Al anillo entra solo el –CH₂CH₃; el Cl sale como HCl.'],
        ['2. ¿Quién dirige?', 'El –Cl ya presente es halógeno → <b>orto-para</b>.'],
        ['3. Productos', '<b>1-cloro-2-etilbenceno + 1-cloro-4-etilbenceno</b> + HCl.'],
        ['⚠ Error común', 'No escribas “CH₂CH₃–Cl” pegado al anillo: el halógeno del reactivo nunca entra, sale con el H del anillo.']] },
    { id: 'ec-4', src: 'Completa la ecuación', title: 'Ácido benzoico + Cl₂',
      prompt: 'Completa la ecuación: ácido benzoico + Cl₂ con Fe.',
      rx: { id: 'benceno_halogenacion', ex: ['ácido benzoico'], opts: { X: 'Cl' } }, try: { type: 'products' },
      steps: [
        ['1. ¿Qué reacción es?', '<b>Cl₂</b> con <b>Fe</b> sobre la flecha (el hierro forma FeCl₃) → <b>halogenación</b>. Sale HCl.'],
        ['2. ¿Quién dirige?', '–COOH es director de 2º orden → <b>meta</b>.'],
        ['3. Producto', '<b>ácido 3-clorobenzoico</b> (ácido m-clorobenzoico) + HCl.']] },
    { id: 'ec-5', src: 'Completa la ecuación', title: 'Fenol + H₂SO₄',
      prompt: 'Completa la ecuación: fenol + H₂SO₄ con SO₃.',
      rx: { id: 'benceno_sulfonacion', ex: ['fenol'] }, try: { type: 'products' },
      steps: [
        ['1. ¿Qué reacción es?', '<b>H₂SO₄</b> con <b>SO₃</b> sobre la flecha → <b>sulfonación</b>. Entra –SO₃H y sale H₂O.'],
        ['2. ¿Quién dirige?', '–OH → <b>orto-para</b> (y además activa mucho el anillo).'],
        ['3. Productos', '<b>ácido 2-hidroxibencensulfónico + ácido 4-hidroxibencensulfónico</b> + H₂O. El nombre base es el ácido bencensulfónico porque –SO₃H tiene más prioridad que –OH.']] }
  ];

  // ---------------------------------------------------------------- gases
  const G = [
    { id: 'g-1', src: 'Problemas de gases', title: 'Aumento de presión al comprimir',
      prompt: 'Un gas ocupa 1.5 L a 60 cmHg. ¿Cuál será el <b>aumento de presión</b>, en atm y en lb/pulg², necesario para comprimirlo hasta 1 L sin cambiar la temperatura?',
      visual: { type: 'gas', lawId: 'boyle', inputs: { P1: { value: 60, unit: 'cmHg' }, V1: { value: 1.5, unit: 'L' }, V2: { value: 1, unit: 'L' } }, unknown: 'P2' },
      try: { type: 'number', value: 0.3947, unit: 'atm (aumento)', tol: 0.02 },
      steps: [
        ['¿Qué ley?', '“Sin cambiar la temperatura” → <b>Boyle</b>: P₁V₁ = P₂V₂. Las presiones ya están en la misma unidad (cmHg) y los volúmenes también (L).'],
        ['Solución', BK(['V₁ = 1.5 L', 'P₁ = 60 cmHg', 'V₂ = 1 L', 'P₂ = ?', 'ΔP = ? (atm y lb/pulg²)'], ['P₁V₁ = P₂V₂', 'P₂ = P₁V₁ / V₂', 'ΔP = P₂ – P₁'], ['P₂ = (60 cmHg)(1.5 L) / 1 L', 'ΔP = 90 – 60 = 30 cmHg', '30 cmHg × (1 atm / 76 cmHg)', '0.3947 atm × (14.7 lb/pulg² / 1 atm)'], ['P₂ = 90 cmHg', '<b>ΔP = 0.395 atm</b>', '<b>ΔP = 5.80 lb/pulg²</b>'])],
        ['⚠ Ojo', 'Piden el <b>aumento</b> (ΔP), no la presión final: primero calcula P₂ y luego réstale P₁.']] },
    { id: 'g-2', src: 'Problemas de gases', title: 'Cilindro de acero que se calienta',
      prompt: 'Un cilindro de acero de 2 galones contiene oxígeno a 50 °F y 28 pulg Hg. ¿Cuál será la presión, en mmHg y en kg/cm², si se calienta hasta 600 R?',
      visual: { type: 'gas', lawId: 'gaylussac', inputs: { P1: { value: 28, unit: 'inHg' }, T1: { value: 510, unit: 'R' }, T2: { value: 600, unit: 'R' } }, unknown: 'P2' },
      try: { type: 'number', value: 836.7, unit: 'mmHg', tol: 0.01 },
      steps: [
        ['¿Qué ley?', 'Cilindro de acero = volumen constante → <b>Gay-Lussac</b>: P₁/T₁ = P₂/T₂. El dato de 2 gal no se usa.'],
        ['Temperatura absoluta', 'T₁ = 50 °F + 460 = <b>510 R</b>. T₂ ya está en R, así que no hace falta pasar a K (las dos en la misma escala absoluta).'],
        ['Solución', BK(['V = 2 gal (constante)', 'T₁ = 50 °F = 510 R', 'P₁ = 28 pulg Hg', 'T₂ = 600 R', 'P₂ = ? (mmHg y kg/cm²)'], ['P₁/T₁ = P₂/T₂', 'P₂ = P₁·T₂ / T₁'], ['P₂ = (28 pulg Hg)(600 R) / 510 R', '32.94 pulg Hg × (25.4 mmHg / 1 pulg Hg)', '836.7 mmHg × (1 atm / 760 mmHg) = 1.101 atm', '1.101 atm × (1.033 kg/cm² / 1 atm)'], ['P₂ = 32.94 pulg Hg', '<b>P₂ = 836.7 mmHg</b>', '<b>P₂ = 1.138 kg/cm²</b>'])]] },
    { id: 'g-3', src: 'Problemas de gases', title: 'Llevar un gas a condiciones normales',
      prompt: '¿Qué volumen, en litros y en pies³, ocupará en <b>condiciones normales de temperatura y presión</b> una muestra de nitrógeno que ocupa 0.8 galones a 18 lb/pulg² y 140 °F?',
      visual: { type: 'gas', lawId: 'combinada', inputs: { V1: { value: 0.8, unit: 'gal' }, P1: { value: 18, unit: 'psi' }, T1: { value: 333.3, unit: 'K' }, P2: { value: 1, unit: 'atm' }, T2: { value: 273, unit: 'K' } }, unknown: 'V2' },
      try: { type: 'number', value: 3.038, unit: 'L', tol: 0.02 },
      steps: [
        ['¿Qué ley?', 'Cambian P, V y T → <b>ley general</b>. “Condiciones normales” = <b>1 atm y 273 K</b>: ese es el estado 2.'],
        ['Conversiones', '0.8 gal × 3.785 L/gal = <b>3.028 L</b> · 18 lb/pulg² ÷ 14.7 = <b>1.225 atm</b> · 140 °F + 460 = 600 R ÷ 1.8 = <b>333.3 K</b>'],
        ['Solución', BK(['V₁ = 0.8 gal = 3.028 L', 'P₁ = 18 lb/pulg² = 1.225 atm', 'T₁ = 140 °F = 333.3 K', 'P₂ = 1 atm', 'T₂ = 273 K', 'V₂ = ?'], ['P₁V₁/T₁ = P₂V₂/T₂', 'V₂ = P₁V₁T₂ / (T₁P₂)'], ['V₂ = (1.225 atm)(3.028 L)(273 K) / ((333.3 K)(1 atm))', '3.038 L × (1 pie³ / 28.32 L)'], ['<b>V₂ = 3.038 L</b>', '<b>V₂ = 0.107 pie³</b>'])]] },
    { id: 'g-4', src: 'Problemas de gases', title: '¿A qué temperatura?',
      prompt: 'Un gas ocupa 500 cm³ a 25 °C y 800 mmHg. ¿A qué temperatura, en °C, ocupará 1.2 L con una presión de 95 cmHg?',
      visual: { type: 'gas', lawId: 'combinada', inputs: { V1: { value: 500, unit: 'cm³' }, T1: { value: 25, unit: '°C' }, P1: { value: 800, unit: 'mmHg' }, V2: { value: 1.2, unit: 'L' }, P2: { value: 95, unit: 'cmHg' } }, unknown: 'T2' },
      try: { type: 'number', value: 576.3, unit: '°C', tol: 0.01 },
      steps: [
        ['¿Qué ley?', 'Cambian P, V y T → <b>ley general</b>. Pon cada pareja en la misma unidad: presiones en mmHg y volúmenes en L.'],
        ['Conversiones', '500 cm³ = <b>0.5 L</b> · 95 cmHg × 10 = <b>950 mmHg</b> · 25 °C + 273 = <b>298 K</b>'],
        ['Solución', BK(['V₁ = 500 cm³ = 0.5 L', 'T₁ = 25 °C = 298 K', 'P₁ = 800 mmHg', 'V₂ = 1.2 L', 'P₂ = 95 cmHg = 950 mmHg', 'T₂ = ? (°C)'], ['P₁V₁/T₁ = P₂V₂/T₂', 'T₂ = P₂V₂T₁ / (P₁V₁)'], ['T₂ = (950 mmHg)(1.2 L)(298 K) / ((800 mmHg)(0.5 L))', 'T₂ = 849.3 K – 273'], ['T₂ = 849.3 K', '<b>T₂ = 576.3 °C</b>'])],
        ['⚠ Ojo', 'La fórmula da kelvin. Si lo piden en °C, al final réstale 273.']] },
    { id: 'g-5', src: 'Problemas de gases', title: 'Volumen a partir de la masa',
      prompt: '¿Qué volumen ocuparán 8 libras de dióxido de carbono a 150 °F y 700 mmHg?',
      visual: { type: 'gas', lawId: 'idealMasa', inputs: { m: { value: 3629, unit: 'g' }, PM: { value: 44 }, T: { value: 338.9, unit: 'K' }, P: { value: 700, unit: 'mmHg' } }, unknown: 'V', formula: 'CO2' },
      try: { type: 'number', value: 2488, unit: 'L', tol: 0.015 },
      steps: [
        ['¿Qué ley?', 'Te dan la masa y un solo estado → <b>gas ideal</b>: PV = nRT con n = m/PM. CO₂: PM = 12 + 2(16) = <b>44 g/mol</b>.'],
        ['Conversiones', '8 lb × 453.6 g/lb = <b>3629 g</b> · 150 °F + 460 = 610 R ÷ 1.8 = <b>338.9 K</b> · 700 mmHg ÷ 760 = <b>0.921 atm</b>'],
        ['Solución', BK(['m = 8 lb = 3629 g de CO₂', 'PM = 44 g/mol', 'T = 150 °F = 338.9 K', 'P = 700 mmHg = 0.921 atm', 'R = 0.082 atm·L/(mol·K)', 'V = ?'], ['PV = nRT', 'n = m / PM', 'V = nRT / P'], ['n = 3629 g / 44 g/mol = 82.47 mol', 'V = (82.47 mol)(0.082)(338.9 K) / 0.921 atm'], ['<b>V ≈ 2488 L</b>'])],
        ['⚠ Redondeo', 'Usa al menos 3 decimales en las conversiones (0.921 atm, no 0.9): un redondeo brusco cambia el resultado varias decenas de litros.']] }
  ];

  // ---------------------------------------------------------------- tipo examen de otros temas
  const OTROS = {
    hidrocarburos: [
      { id: 'hc-ex-1', src: 'Hidrocarburos', title: 'Adición de HBr a un alqueno asimétrico', prompt: 'Completa: 2-metil-2-buteno + HBr →', rx: { id: 'hidrohalogenacion', ex: ['2-metil-2-buteno'], opts: { X: 'Br', eq: '1' } }, try: { type: 'products' },
        steps: [['1. ¿Qué reacción es?', 'Alqueno + HBr, sin catalizador → <b>adición (hidrohalogenación)</b>.'], ['2. Markovnikov', 'En el doble enlace C2=C3: el C2 no tiene H y el C3 tiene 1 H. El H va al C3 y el Br al C2.'], ['3. Producto', '<b>2-metil-2-bromobutano</b> (IUPAC actual: 2-bromo-2-metilbutano).']] },
      { id: 'hc-ex-2', src: 'Hidrocarburos', title: 'Deshidratación (Saytzeff)', prompt: 'Completa: 2-metil-2-butanol con H₂SO₄ y calor → (alqueno principal)', rx: { id: 'deshidratacion', ex: ['2-metil-2-butanol'] }, try: { type: 'products', main: true },
        steps: [['1. ¿Qué reacción es?', 'Alcohol + H₂SO₄ concentrado + calor → <b>eliminación</b> (sale H₂O).'], ['2. Saytzeff', 'El –OH está en el C2. Sus vecinos: C1 (3 H) y C3 (2 H). Se quita el H del C3, el que tiene menos.'], ['3. Producto', '<b>2-metil-2-buteno</b> (principal) + H₂O. El 2-metil-1-buteno sale en menor cantidad.']] }
    ],
    oxigenados: [
      { id: 'ox-ex-1', src: 'Oxigenados', title: 'Oxidación de un alcohol secundario', prompt: 'Completa: 3-pentanol + KMnO₄ →', rx: { id: 'oxidacion', ex: ['3-pentanol'] }, try: { type: 'products' },
        steps: [['1. ¿Qué alcohol es?', 'El C del –OH (C3) está unido a 2 carbonos → <b>secundario</b>.'], ['2. Regla', 'Un alcohol 2° se oxida a <b>cetona</b> y ahí se detiene.'], ['3. Producto', '<b>3-pentanona</b> + H₂O.']] },
      { id: 'ox-ex-2', src: 'Oxigenados', title: 'Esterificación', prompt: 'Completa: ácido butanoico + etanol (H₂SO₄, Δ) →', rx: { id: 'esterificacion', ex: ['ácido butanoico', 'etanol'] }, try: { type: 'products' },
        steps: [['1. ¿Qué reacción es?', 'Ácido + alcohol con H⁺ → <b>esterificación</b> (reversible). Sale H₂O.'], ['2. Nombre', 'butanoico → butanoato; etanol → etilo.'], ['3. Producto', '<b>butanoato de etilo</b> + H₂O (huele a piña).']] }
    ],
    disoluciones: [
      { id: 'dis-ex-1', src: 'Tipo examen', title: 'Normalidad de una base', prompt: 'Se disuelven 18.5 g de Ca(OH)₂ en agua hasta completar 250 mL. Calcula la normalidad.', try: { type: 'number', value: 2, unit: 'N', tol: 0.02 },
        steps: [['Peso equivalente', 'PM Ca(OH)₂ = 40 + 2(16 + 1) = 74 g/mol. Tiene 2 OH⁻ → Peq = 74 / 2 = <b>37 g/eq</b>.'], ['Solución', BK(['m = 18.5 g', 'Peq = 37 g/eq', 'V = 250 mL = 0.25 L', 'N = ?'], ['N = eq / V', 'eq = m / Peq'], ['eq = 18.5 / 37 = 0.5 eq', 'N = 0.5 eq / 0.25 L'], ['<b>N = 2 eq/L</b>'])]] },
      { id: 'dis-ex-2', src: 'Tipo examen', title: 'Molaridad', prompt: '¿Cuántos gramos de NaCl se necesitan para preparar 750 mL de disolución 0.4 M?', try: { type: 'number', value: 17.53, unit: 'g', tol: 0.02 },
        steps: [['Solución', BK(['V = 750 mL = 0.75 L', 'M = 0.4 mol/L', 'PM NaCl = 58.44 g/mol', 'm = ?'], ['M = n / V', 'n = m / PM', 'm = M · V · PM'], ['m = (0.4)(0.75)(58.44)'], ['<b>m = 17.53 g</b>'])]] }
    ],
    nomenclatura: [
      { id: 'nom-ex-1', src: 'Tipo examen', title: 'Nombra el compuesto', prompt: 'Escribe el nombre del compuesto.', mols: ['4-etil-2-metilhexano'], try: { type: 'names', mol: '4-etil-2-metilhexano' },
        steps: [['Cadena', 'La más larga tiene 6 carbonos → hexano.'], ['Numeración', 'Desde el extremo más cercano a una rama: metil en 2 y etil en 4 (del otro lado serían 3 y 5).'], ['Orden alfabético', 'etil antes que metil → <b>4-etil-2-metilhexano</b>.']], namesAnswer: true }
    ],
    isomeria: [
      { id: 'iso-ex-1', src: 'Tipo examen', title: 'Isómeros de C₄H₈O', prompt: 'El butanal y la butanona tienen la misma fórmula (C₄H₈O). ¿Qué tipo de isomería presentan y por qué?', mols: ['butanal', 'butanona'],
        steps: [['Fórmula', 'Ambos son C₄H₈O → sí son isómeros.'], ['Grupo funcional', 'butanal: –CHO en el extremo (aldehído). butanona: C=O en medio (cetona).'], ['Respuesta', 'Isomería <b>de función</b> (aldehído ↔ cetona).']] }
    ],
    mecanismos: [
      { id: 'mec-ex-1', src: 'Tipo examen', title: 'Clasifica la reacción', prompt: 'CH₃–CH=CH₂ + Br₂ (CCl₄) → CH₃–CHBr–CH₂Br. ¿Qué tipo de reacción es y qué tipo de reactivo es el Br₂?', rx: { id: 'halogenacion_adicion', ex: ['propeno'], opts: { X: 'Br', eq: '1' } },
        steps: [['Tipo', 'El doble enlace desaparece y se suman dos Br → <b>adición</b>.'], ['Reactivo', 'El Br₂ se polariza al acercarse a la nube π: el Br que ataca primero actúa como <b>electrófilo</b> (Br⁺). Es una adición electrofílica.']] }
    ]
  };

  SQ.Solved = {
    benceno: NOM2.map((x, i) => namesItem(2, x, i)).concat(NOM3.map((x, i) => namesItem(3, x, i)), ECU),
    gases: G
  };
  Object.keys(OTROS).forEach(k => { SQ.Solved[k] = (SQ.Solved[k] || []).concat(OTROS[k]); });
})(typeof window !== 'undefined' ? window : globalThis);
