/* Ejercicios resueltos tipo examen. Los marcados con "Libro" vienen del cuadernillo de Química III
 * (CECyT 9, Academia de Química, JDB 27-1); los demás siguen el mismo formato.
 * try: lo que el alumno escribe antes de ver la solución
 *   { type: 'names', mol }                 escribir TODOS los nombres posibles de una estructura
 *   { type: 'products', rx | products }   escribir el/los productos de una reacción
 *   { type: 'number', value, unit, tol }  resultado numérico
 * steps: [[título, html]] se revelan uno a uno. */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const L = a => a.map(x => `<div>${x}</div>`).join('');
  const BK = (d, f, s, r) => `<div class="book-sol"><div class="bk-col"><div class="bk-h">Datos</div><div class="bk-b">${L(d)}</div></div><div class="bk-col"><div class="bk-h">Fórmula</div><div class="bk-b">${L(f)}</div></div><div class="bk-col"><div class="bk-h">Sustitución</div><div class="bk-b">${L(s)}</div></div><div class="bk-col"><div class="bk-h">Resultado</div><div class="bk-b">${L(r)}</div></div></div>`;

  // ---------------------------------------------------------------- Ej. 30 y 31: todos los nombres
  const N30 = [
    ['o-xileno', 'Los dos grupos son iguales (–CH₃): no hay uno que mande. Están vecinos → orto (1,2). El dimetilbenceno tiene nombre común: xileno.'],
    ['hidroquinona', 'Dos –OH en posiciones opuestas → para (1,4). Como son iguales se nombra dihidroxibenceno; su nombre común es hidroquinona.'],
    ['3-metilfenol', '–OH tiene más prioridad que –CH₃ → nombre base fenol y el C del –OH es el 1. El metil queda en 3 (meta). Nombre común: m-cresol.'],
    ['1-etil-3-yodobenceno', 'Etilo y yodo no dan nombre base (alquilo y halógeno solo son prefijos). Se ordenan alfabéticamente: etil antes que yodo, así que el etil recibe el 1. Posición 1,3 → meta.'],
    ['ácido 4-aminobenzoico', '–COOH es el grupo de MAYOR prioridad → ácido benzoico (C1). El –NH₂ queda enfrente: 4 o para.'],
    ['1,2-dibromobenceno', 'Dos Br iguales y vecinos → 1,2 u orto.'],
    ['4-metilanilina', '–NH₂ gana a –CH₃ → nombre base anilina. El metil está enfrente: 4 o para. Como derivado del benceno: 1-amino-4-metilbenceno.'],
    ['resorcinol', 'Dos –OH en 1,3 → meta-dihidroxibenceno. Nombre común: resorcinol.'],
    ['2-metilbenzoato de sodio', 'El –COONa es una sal del ácido benzoico → benzoato de sodio, con el C del –COONa como 1. El metil está al lado: 2 u orto.'],
    ['m-xileno', 'Dos –CH₃ en 1,3 → meta. Igual que el primero: dimetilbenceno o xileno.']
  ];
  const N31 = [
    ['4-cloro-2-etilbenzaldehído', '–CHO es el de mayor prioridad → benzaldehído, C1. Se numera hacia el etil para que los localizadores sean los más bajos: 2-etil, 4-cloro. Prefijos en orden alfabético: cloro, etil.'],
    ['ácido 3-terbutil-5-nitrobenzoico', '–COOH manda: ácido benzoico y su C es el 1. Los otros dos quedan en 3 y 5. Para el orden alfabético el prefijo ter- no cuenta: se lee «butil», que va antes que «nitro», así que el terbutil recibe el 3.'],
    ['1-fluoro-3-nitro-5-vinilbenceno', 'Ningún grupo está en la tabla de prioridades, así que todos pueden ir como prefijos en orden alfabético: fluor, nitro, vinil (1, 3, 5). Pero benceno + vinilo tiene nombre común, estireno: si lo usas como nombre base, el C del vinilo es el 1 → 3-fluoro-5-nitroestireno.'],
    ['ácido 2-amino-6-hidroxibencensulfónico', '–SO₃H es el de mayor prioridad de los tres → ácido bencensulfónico, C1. El amino y el hidroxi quedan a los lados (2 y 6); el amino recibe el 2 por orden alfabético.'],
    ['4-bromo-2-metil-6-yodofenol', '–OH es el de mayor prioridad → fenol (C1). Los vecinos son metil y yodo (2 y 6), y el bromo queda enfrente (4). Como derivado del benceno, todo va como prefijo: 5-bromo-2-hidroxi-1-metil-3-yodobenceno.'],
    ['2,4,6-trinitrotolueno', '–CH₃ da el nombre base tolueno (C1). Los tres –NO₂ quedan en 2, 4 y 6. Es el famoso explosivo TNT.']
  ];
  const EXTRA = { '1-fluoro-3-nitro-5-vinilbenceno': ['1-fluor-3-nitro-5-vinilbenceno', '3-fluoro-5-nitroestireno'], '4-metilanilina': ['p-toluidina'] };
  const namesItem = (book, n, [mol, why], i) => ({
    id: `${book}-${i + 1}`, src: `Libro · Ejercicio ${book}`, title: `Escribe todos los nombres posibles (${i + 1})`,
    prompt: 'Escribe <b>todos</b> los nombres posibles del compuesto, considerando la tabla de prioridades del benceno.',
    mols: [mol], try: { type: 'names', mol, extra: EXTRA[mol] || [] },
    steps: [['Cómo se razona', why]], namesAnswer: true
  });

  // ---------------------------------------------------------------- Ej. 33: completa las ecuaciones
  const E33 = [
    { id: '33-1', src: 'Libro · Ejercicio 33', title: 'Etilbenceno + HNO₃',
      prompt: 'Completa la ecuación. Escribe el nombre de los productos orgánicos (si son dos, sepáralos con «+»).',
      rx: { id: 'benceno_nitracion', ex: ['etilbenceno'] }, try: { type: 'products' },
      steps: [
        ['1. ¿Qué reacción es?', 'Reactivo <b>HNO₃</b> con <b>H₂SO₄</b> sobre la flecha → <b>nitración</b>. Entra –NO₂ y sale H₂O (el H del anillo + el OH del ácido).'],
        ['2. ¿Quién dirige?', 'El etilo (–CH₂CH₃) es un alquilo → director de 1er orden <b>orto-para</b>.'],
        ['3. Productos', '<b>1-etil-2-nitrobenceno</b> (o-etilnitrobenceno) <b>+ 1-etil-4-nitrobenceno</b> (p-etilnitrobenceno) + H₂O.']] },
    { id: '33-2', src: 'Libro · Ejercicio 33', title: 'Nitrobenceno + CH₃–Br',
      prompt: 'Completa la ecuación: nitrobenceno + CH₃–Br con AlCl₃.',
      rx: { id: 'benceno_friedel', ex: ['nitrobenceno', 'bromometano'] }, try: { type: 'products' },
      steps: [
        ['1. ¿Qué reacción es?', 'Halogenuro de alquilo (CH₃–Br) con <b>AlCl₃</b> sobre la flecha → <b>alquilación de Friedel-Crafts</b>. Entra el –CH₃ y sale HBr.'],
        ['2. ¿Quién dirige?', 'El –NO₂ es director de 2º orden → <b>meta</b>.'],
        ['3. Producto', '<b>3-nitrotolueno</b> (m-nitrotolueno) + HBr.'],
        ['⚠ Error común', 'En el anillo NO se escribe “CH₃–Br”: el bromo sale como HBr y al anillo solo entra el –CH₃.'],
        ['Dato extra', 'En la práctica, Friedel-Crafts casi no ocurre con nitrobenceno porque el –NO₂ desactiva mucho el anillo. En el examen se espera el producto meta; si te preguntan “¿por qué?”, menciona esto.']] },
    { id: '33-3', src: 'Libro · Ejercicio 33', title: 'Yodobenceno + H₂SO₄',
      prompt: 'Completa la ecuación: yodobenceno + H₂SO₄ con SO₃.',
      rx: { id: 'benceno_sulfonacion', ex: ['yodobenceno'] }, try: { type: 'products' },
      steps: [
        ['1. ¿Qué reacción es?', '<b>H₂SO₄</b> con <b>SO₃</b> sobre la flecha → <b>sulfonación</b>. Entra –SO₃H (el electrófilo es HSO₃⁺) y sale H₂O.'],
        ['2. ¿Quién dirige?', 'Los halógenos (–I) son directores <b>orto-para</b>.'],
        ['3. Productos', '<b>ácido 2-yodobencensulfónico + ácido 4-yodobencensulfónico</b> + H₂O. Ojo: el nombre base es el ácido bencensulfónico porque –SO₃H tiene más prioridad que –I.']] },
    { id: '33-4', src: 'Libro · Ejercicio 33', title: 'Ácido bencensulfónico + I₂',
      prompt: 'Completa la ecuación: ácido bencensulfónico + I₂ con Fe.',
      rx: { id: 'benceno_halogenacion', ex: ['ácido bencensulfónico'], opts: { X: 'I' } }, try: { type: 'products' },
      steps: [
        ['1. ¿Qué reacción es?', '<b>I₂</b> con <b>Fe</b> sobre la flecha (el hierro forma FeI₃) → <b>halogenación</b>. Entra –I y sale HI.'],
        ['2. ¿Quién dirige?', '–SO₃H es director de 2º orden → <b>meta</b>.'],
        ['3. Producto', '<b>ácido 3-yodobencensulfónico</b> (ácido m-yodobencensulfónico) + HI.']] }
  ];

  // ---------------------------------------------------------------- Ej. 38 y 40: gases
  const G = [
    { id: '38-1', src: 'Libro · Ejercicio 38', title: 'Compresión a temperatura constante',
      prompt: 'El volumen y la presión de un gas son 900 mL y 70 cmHg. ¿Cuál será el <b>aumento de presión</b>, en atm y en lb/pulg², necesario para comprimir el gas a 600 mL, permaneciendo constante la temperatura?',
      visual: { type: 'gas', lawId: 'boyle', inputs: { P1: { value: 70, unit: 'cmHg' }, V1: { value: 900, unit: 'mL' }, V2: { value: 600, unit: 'mL' } }, unknown: 'P2' },
      try: { type: 'number', value: 0.4605, unit: 'atm (aumento)', tol: 0.02 },
      steps: [
        ['¿Qué ley?', '“Temperatura constante” → <b>Boyle</b>: P₁V₁ = P₂V₂. Como las dos presiones van en cmHg y los dos volúmenes en mL, no hace falta convertir para usar la fórmula.'],
        ['Solución', BK(['V₁ = 900 mL', 'P₁ = 70 cmHg', 'V₂ = 600 mL', 'P₂ = ?', 'ΔP = ? (atm y lb/pulg²)'], ['P₁V₁ = P₂V₂', 'P₂ = P₁V₁ / V₂', 'ΔP = P₂ – P₁'], ['P₂ = (70 cmHg)(900 mL) / 600 mL', 'ΔP = 105 – 70 = 35 cmHg', '35 cmHg × (1 atm / 76 cmHg)', '0.4605 atm × (14.7 lb/pulg² / 1 atm)'], ['<b>P₂ = 105 cmHg</b>', '<b>ΔP = 0.46 atm</b>', '<b>ΔP = 6.77 lb/pulg²</b>'])],
        ['⚠ Ojo', 'Te piden el <b>aumento</b> (ΔP), no la presión final. Primero calcula P₂ y luego réstale P₁.']] },
    { id: '38-2', src: 'Libro · Ejercicio 38', title: 'Tanque de acero que cambia de temperatura',
      prompt: 'Un tanque de acero de 0.9 galones contiene nitrógeno a 70 °F y 35 pulg Hg. ¿Cuál será la presión del gas, en kg/cm² y en mmHg, si la temperatura cambia a 490.13 R?',
      visual: { type: 'gas', lawId: 'gaylussac', inputs: { P1: { value: 35, unit: 'inHg' }, T1: { value: 530, unit: 'R' }, T2: { value: 490.13, unit: 'R' } }, unknown: 'P2' },
      try: { type: 'number', value: 822.1, unit: 'mmHg', tol: 0.01 },
      steps: [
        ['¿Qué ley?', 'Tanque de acero = volumen constante → <b>Gay-Lussac</b>: P₁/T₁ = P₂/T₂. El dato de 0.9 gal no se usa.'],
        ['Temperatura absoluta', 'T₁ = 70 °F + 460 = <b>530 R</b>. T₂ ya está en R. (Nota: 490.13 R es MENOR que 530 R: en realidad la temperatura baja, aunque el enunciado diga “aumenta”).'],
        ['Solución', BK(['V = 0.9 gal (constante)', 'T₁ = 70 °F = 530 R', 'P₁ = 35 pulg Hg', 'T₂ = 490.13 R', 'P₂ = ? (kg/cm² y mmHg)'], ['P₁/T₁ = P₂/T₂', 'P₂ = P₁·T₂ / T₁'], ['P₂ = (35 pulg Hg)(490.13 R) / 530 R', '32.37 pulg Hg × (25.4 mmHg / 1 pulg Hg)', '822.1 mmHg × (1 atm / 760 mmHg) = 1.082 atm', '1.082 atm × (1.033 kg/cm² / 1 atm)'], ['P₂ = 32.37 pulg Hg', '<b>P₂ = 822.1 mmHg</b>', '<b>P₂ = 1.118 kg/cm²</b>'])]] },
    { id: '38-3', src: 'Libro · Ejercicio 38', title: 'Llevar un gas a condiciones normales',
      prompt: '¿Qué volumen en litros y en pies³ ocupará una muestra de oxígeno en <b>condiciones normales de temperatura y presión</b>, si 0.550 galones de dicho gas ejercen una presión de 15.12 lb/pulg² a 200 °F?',
      visual: { type: 'gas', lawId: 'combinada', inputs: { V1: { value: 0.55, unit: 'gal' }, P1: { value: 15.12, unit: 'psi' }, T1: { value: 366.7, unit: 'K' }, P2: { value: 1, unit: 'atm' }, T2: { value: 273, unit: 'K' } }, unknown: 'V2' },
      try: { type: 'number', value: 1.595, unit: 'L', tol: 0.02 },
      steps: [
        ['¿Qué ley?', 'Cambian P, V y T → <b>ley general</b>. “Condiciones normales” = <b>1 atm y 273 K</b>: ese es el estado 2.'],
        ['Conversiones', '0.550 gal × 3.785 L/gal = <b>2.082 L</b> · 15.12 lb/pulg² ÷ 14.7 = <b>1.029 atm</b> · 200 °F + 460 = 660 R ÷ 1.8 = <b>366.7 K</b>'],
        ['Solución', BK(['V₁ = 0.550 gal = 2.082 L', 'P₁ = 15.12 lb/pulg² = 1.029 atm', 'T₁ = 200 °F = 366.7 K', 'P₂ = 1 atm', 'T₂ = 273 K', 'V₂ = ?'], ['P₁V₁/T₁ = P₂V₂/T₂', 'V₂ = P₁V₁T₂ / (T₁P₂)'], ['V₂ = (1.029 atm)(2.082 L)(273 K) / ((366.7 K)(1 atm))', '1.595 L × (1 pie³ / 28.32 L)'], ['<b>V₂ = 1.595 L</b>', '<b>V₂ = 0.0563 pie³</b>'])]] },
    { id: '40-1', src: 'Libro · Ejercicio 40', title: '¿A qué temperatura?',
      prompt: 'Un gas ocupa 730 cm³ a 45 °C y 1500 mmHg. ¿A qué temperatura, en °C, se encontrará cuando ocupe 2.4 L y ejerza una presión de 190 cmHg?',
      visual: { type: 'gas', lawId: 'combinada', inputs: { V1: { value: 730, unit: 'cm³' }, T1: { value: 45, unit: '°C' }, P1: { value: 1500, unit: 'mmHg' }, V2: { value: 2.4, unit: 'L' }, P2: { value: 190, unit: 'cmHg' } }, unknown: 'T2' },
      try: { type: 'number', value: 1051.3, unit: '°C', tol: 0.01 },
      steps: [
        ['¿Qué ley?', 'Cambian P, V y T → <b>ley general</b>. Pon cada pareja en la misma unidad: presiones en mmHg y volúmenes en L.'],
        ['Conversiones', '730 cm³ = <b>0.730 L</b> · 190 cmHg × 10 = <b>1900 mmHg</b> · 45 °C + 273 = <b>318 K</b>'],
        ['Solución', BK(['V₁ = 730 cm³ = 0.730 L', 'T₁ = 45 °C = 318 K', 'P₁ = 1500 mmHg', 'V₂ = 2.4 L', 'P₂ = 190 cmHg = 1900 mmHg', 'T₂ = ? (°C)'], ['P₁V₁/T₁ = P₂V₂/T₂', 'T₂ = P₂V₂T₁ / (P₁V₁)'], ['T₂ = (1900 mmHg)(2.4 L)(318 K) / ((1500 mmHg)(0.730 L))', 'T₂ = 1324.3 K – 273'], ['T₂ = 1324.3 K', '<b>T₂ = 1051.3 °C</b>'])],
        ['⚠ Ojo', 'La fórmula da kelvin. Te lo piden en °C: al final réstale 273.']] },
    { id: '40-2', src: 'Libro · Ejercicio 40', title: 'Volumen a partir de la masa',
      prompt: '¿Qué volumen ocuparán 15 libras de nitrógeno gaseoso a 200 °F y 735 mmHg?',
      visual: { type: 'gas', lawId: 'idealMasa', inputs: { m: { value: 6804, unit: 'g' }, PM: { value: 28 }, T: { value: 366.7, unit: 'K' }, P: { value: 735, unit: 'mmHg' } }, unknown: 'V', formula: 'N2' },
      try: { type: 'number', value: 7555, unit: 'L', tol: 0.015 },
      steps: [
        ['¿Qué ley?', 'Te dan la masa y un solo estado → <b>gas ideal</b>: PV = nRT con n = m/PM. El nitrógeno gaseoso es <b>N₂</b> (PM = 28 g/mol).'],
        ['Conversiones', '15 lb × 453.6 g/lb = <b>6804 g</b> · 200 °F + 460 = 660 R ÷ 1.8 = <b>366.7 K</b> · 735 mmHg ÷ 760 = <b>0.9671 atm</b>'],
        ['Solución', BK(['m = 15 lb = 6804 g de N₂', 'PM = 28 g/mol', 'T = 200 °F = 366.7 K', 'P = 735 mmHg = 0.9671 atm', 'R = 0.082 atm·L/(mol·K)', 'V = ?'], ['PV = nRT', 'n = m / PM', 'V = nRT / P'], ['n = 6804 g / 28 g/mol = 243 mol', 'V = (243 mol)(0.082)(366.7 K) / 0.9671 atm'], ['<b>V ≈ 7555 L</b>'])],
        ['⚠ Por qué a veces sale 7615 L', 'Si redondeas la presión a 0.96 atm el resultado sube a ~7610 L. Usa al menos 3 decimales en las conversiones (0.967 atm) para no perder exactitud.']] }
  ];

  // ---------------------------------------------------------------- tipo examen de otros temas
  const OTROS = {
    hidrocarburos: [
      { id: 'hc-ex-1', src: 'Tipo examen', title: 'Adición de HBr a un alqueno asimétrico', prompt: 'Completa: 2-metil-2-buteno + HBr →', rx: { id: 'hidrohalogenacion', ex: ['2-metil-2-buteno'], opts: { X: 'Br', eq: '1' } }, try: { type: 'products' },
        steps: [['1. ¿Qué reacción es?', 'Alqueno + HBr, sin catalizador → <b>adición (hidrohalogenación)</b>.'], ['2. Markovnikov', 'En el doble enlace C2=C3: el C2 no tiene H y el C3 tiene 1 H. El H va al C3 y el Br al C2.'], ['3. Producto', '<b>2-metil-2-bromobutano</b> (IUPAC actual: 2-bromo-2-metilbutano).']] },
      { id: 'hc-ex-2', src: 'Tipo examen', title: 'Deshidratación (Saytzeff)', prompt: 'Completa: 2-metil-2-butanol con H₂SO₄ y calor → (alqueno principal)', rx: { id: 'deshidratacion', ex: ['2-metil-2-butanol'] }, try: { type: 'products', main: true },
        steps: [['1. ¿Qué reacción es?', 'Alcohol + H₂SO₄ concentrado + calor → <b>eliminación</b> (sale H₂O).'], ['2. Saytzeff', 'El –OH está en el C2. Sus vecinos: C1 (3 H) y C3 (2 H). Se quita el H del C3, el que tiene menos.'], ['3. Producto', '<b>2-metil-2-buteno</b> (principal) + H₂O. El 2-metil-1-buteno sale en menor cantidad.']] }
    ],
    oxigenados: [
      { id: 'ox-ex-1', src: 'Tipo examen', title: 'Oxidación de un alcohol secundario', prompt: 'Completa: 3-pentanol + KMnO₄ →', rx: { id: 'oxidacion', ex: ['3-pentanol'] }, try: { type: 'products' },
        steps: [['1. ¿Qué alcohol es?', 'El C del –OH (C3) está unido a 2 carbonos → <b>secundario</b>.'], ['2. Regla', 'Un alcohol 2° se oxida a <b>cetona</b> y ahí se detiene.'], ['3. Producto', '<b>3-pentanona</b> + H₂O.']] },
      { id: 'ox-ex-2', src: 'Tipo examen', title: 'Esterificación', prompt: 'Completa: ácido butanoico + etanol (H₂SO₄, Δ) →', rx: { id: 'esterificacion', ex: ['ácido butanoico', 'etanol'] }, try: { type: 'products' },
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
    benceno: N30.map((x, i) => namesItem(30, N30.length, x, i)).concat(N31.map((x, i) => namesItem(31, N31.length, x, i)), E33),
    gases: G
  };
  Object.keys(OTROS).forEach(k => { SQ.Solved[k] = (SQ.Solved[k] || []).concat(OTROS[k]); });
})(typeof window !== 'undefined' ? window : globalThis);
