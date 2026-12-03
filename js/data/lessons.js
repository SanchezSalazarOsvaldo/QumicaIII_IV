/* Lecciones paso a paso: primero la teoría (corta y visual), luego un ejemplo resuelto y una pregunta rápida.
 * Tipos de diapositiva (k):
 *   idea      concepto explicado en pocas líneas
 *   regla     la regla que hay que memorizar, resaltada
 *   ver       algo dibujado: moléculas (mols), reacciones (rx) o una escena (visual)
 *   ejemplo   problema + pasos que se revelan uno a uno (steps: [[título, html]])
 *   pregunta  opción múltiple con retroalimentación (q, options, ok, why)
 * Las moléculas y reacciones se dibujan en vivo con el motor del sistema (data-mol / data-rx). */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  const T = (rows, head) => `<table class="tbl lz-tbl">${head ? `<tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>` : ''}${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

  SQ.Lessons = {
    // =================================================================== NOMENCLATURA
    nomenclatura: [
      { id: 'nom-1', title: 'Cadena principal y numeración', mins: 5, goal: 'Nombrar un compuesto con un grupo funcional y ramificaciones.', slides: [
        { k: 'idea', title: 'Todo nombre tiene tres partes', html: `<p>Un nombre orgánico responde tres preguntas:</p><div class="lz-parts"><div><b>¿Qué ramas tiene?</b><span>prefijos: metil, etil, cloro…</span></div><div><b>¿Cuántos carbonos tiene la cadena?</b><span>raíz: met, et, prop, but, pent…</span></div><div><b>¿Qué función es?</b><span>sufijo: -ano, -eno, -ol, -al, -ona…</span></div></div><p class="lz-big">3-metil-<u>pent</u>-2-<b>ol</b> → ramas · cadena · función</p>` },
        { k: 'regla', title: 'Los 4 pasos para cualquier compuesto', html: `<ol class="lz-steps"><li><b>Encuentra el grupo funcional</b> (decide el sufijo).</li><li><b>Elige la cadena más larga que CONTENGA al carbono funcional.</b></li><li><b>Numera</b> dando el número más bajo al carbono funcional; si empata, a las ramas.</li><li><b>Escribe</b> las ramas en orden alfabético con su número, luego la cadena y el sufijo.</li></ol><p class="tip">En el orden alfabético NO cuentan di-, tri-, sec-, ter-; iso y neo sí cuentan.</p>` },
        { k: 'ver', title: 'Mismo esqueleto, distinta función', html: `<p>Los cuatro tienen 4 carbonos; solo cambia el grupo funcional y por eso cambia la terminación.</p>`, mols: ['2-butanol', 'butanal', 'butanona', 'ácido butanoico'] },
        { k: 'ejemplo', title: 'Nombra este alcohol', problem: `<p>Nombra el compuesto CH₃–CH(OH)–CH(CH₃)–CH₂–CH₃</p>`, mols: ['3-metil-2-pentanol'], steps: [
          ['Función', 'Tiene –OH → es un <b>alcohol</b>, termina en <b>-ol</b>.'],
          ['Cadena principal', 'La cadena más larga que incluye el C del –OH tiene <b>5 carbonos</b> → <b>pent</b>.'],
          ['Numeración', 'Empezamos por el extremo más cercano al –OH: el –OH queda en el <b>C2</b> y el metil en el <b>C3</b>. (Del otro lado el –OH quedaría en C4.)'],
          ['Nombre', '<b>3-metil-2-pentanol</b> (IUPAC actual: 3-metilpentan-2-ol).']] },
        { k: 'pregunta', q: '¿Por qué en el 3-metil-2-pentanol se numera desde la izquierda?', options: ['Para que el –OH tenga el número más bajo', 'Para que el metil tenga el número más bajo', 'Porque siempre se numera de izquierda a derecha', 'Por orden alfabético'], ok: 0, why: 'El carbono funcional manda: primero se le da el número más bajo al grupo funcional y solo si empata se mira a las ramas.' }
      ] },
      { id: 'nom-2', title: 'Funciones terminales, ésteres y sales', mins: 4, goal: 'Saber cuándo no se escribe el localizador y cómo se nombran los ésteres.', slides: [
        { k: 'regla', title: 'Funciones terminales: su carbono siempre es el 1', html: `<p>Aldehídos, ácidos carboxílicos, ésteres, sales y amidas solo pueden estar en un <b>extremo</b> de la cadena. Por eso su carbono es siempre el C1 y <b>no se escribe</b> el número.</p>${T([['Aldehído', '-al', 'butanal'], ['Ácido', 'ácido …-oico', 'ácido butanoico'], ['Éster', '…-oato de …-ilo', 'etanoato de propilo'], ['Sal', '…-oato de metal', 'etanoato de sodio'], ['Amida', '…-amida', 'butanamida']], ['Función', 'Se nombra', 'Ejemplo'])}` },
        { k: 'ver', title: 'Ésteres: la parte del ácido va primero', html: `<p>Un éster R–COO–R' se lee en dos partes: la del ácido (<b>-oato</b>) y la del alcohol (<b>-ilo</b>).</p>`, mols: ['etanoato de propilo', 'metanoato de etilo', 'acetato de sodio'] },
        { k: 'ejemplo', title: 'Nombra el éster CH₃–CH₂–COO–CH₃', problem: `<p>Nombra CH₃–CH₂–COO–CH₃.</p>`, mols: ['propanoato de metilo'], steps: [
          ['Corta en el oxígeno', 'Del lado del C=O: CH₃–CH₂–CO– (3 C, viene del ácido propanoico). Del otro lado: –CH₃.'],
          ['Parte del ácido', 'ácido propan<b>oico</b> → propan<b>oato</b>.'],
          ['Parte del alcohol', '–CH₃ es <b>metilo</b>.'],
          ['Nombre', '<b>propanoato de metilo</b>.']] },
        { k: 'pregunta', q: '¿Cuál de estos nombres está MAL escrito?', options: ['1-butanal', 'butanal', 'ácido butanoico', '2-butanol'], ok: 0, why: 'El aldehído es terminal: su carbono siempre es el 1, así que el número sobra. Se escribe simplemente butanal.' }
      ] }
    ],

    // =================================================================== ISOMERÍA
    isomeria: [
      { id: 'iso-1', title: 'Isómeros estructurales', mins: 5, goal: 'Distinguir isomería de cadena, de posición y de función.', slides: [
        { k: 'idea', title: 'Misma fórmula, distinto compuesto', html: `<p>Dos compuestos son <b>isómeros</b> si tienen la <b>misma fórmula molecular</b> pero sus átomos están unidos de otra forma. Por eso tienen propiedades diferentes (punto de ebullición, reactividad…).</p><p class="lz-big">C₄H₁₀O puede ser un alcohol… o un éter.</p>`, mols: ['1-butanol', '2-butanol', 'metoxipropano'] },
        { k: 'regla', title: 'Los tres tipos que vienen en el examen', html: T([['<b>De cadena</b>', 'cambia el esqueleto (lineal ↔ ramificado)', 'pentano / 2-metilbutano'], ['<b>De posición</b>', 'mismo grupo, en otro carbono', '1-butanol / 2-butanol'], ['<b>De función</b>', 'cambia el grupo funcional', 'etanol / metoximetano']], ['Tipo', 'Qué cambia', 'Ejemplo']) + `<p class="tip">Parejas de función típicas: alcohol ↔ éter · aldehído ↔ cetona · ácido ↔ éster.</p>` },
        { k: 'ver', title: 'Isomería de cadena', html: `<p>Los tres son C₅H₁₂: solo cambia cómo se ramifica la cadena.</p>`, mols: ['pentano', '2-metilbutano', '2,2-dimetilpropano'] },
        { k: 'ejemplo', title: '¿Qué tipo de isomería?', problem: `<p>Clasifica cada pareja: (a) propanal y propanona; (b) 1-cloropropano y 2-cloropropano.</p>`, mols: ['propanal', 'propanona', '1-cloropropano', '2-cloropropano'], steps: [
          ['Comprueba la fórmula', 'propanal y propanona: ambos C₃H₆O. Los cloropropanos: ambos C₃H₇Cl. Sí son isómeros.'],
          ['(a)', 'Uno es aldehído (–CHO) y el otro cetona (C=O en medio): cambió el grupo funcional → <b>de función</b>.'],
          ['(b)', 'Mismo grupo (–Cl) en otro carbono, misma cadena → <b>de posición</b>.']] },
        { k: 'pregunta', q: 'El etanol (CH₃–CH₂–OH) y el metoximetano (CH₃–O–CH₃) presentan isomería…', options: ['de función', 'de posición', 'de cadena', 'no son isómeros'], ok: 0, why: 'Ambos son C₂H₆O, pero uno es alcohol y el otro éter: cambió la función.' }
      ] },
      { id: 'iso-2', title: 'Contar isómeros sin repetir', mins: 4, goal: 'Encontrar todos los isómeros de una fórmula de forma ordenada.', slides: [
        { k: 'regla', title: 'Método para no repetir', html: `<ol class="lz-steps"><li>Dibuja la cadena <b>más larga</b> posible.</li><li>Acorta la cadena 1 carbono y coloca ese carbono como rama en todas las posiciones <b>distintas</b>.</li><li>Repite acortando otra vez.</li><li>Nombra cada uno: si dos tienen el mismo nombre, son el mismo compuesto.</li></ol><p class="tip">Una rama metilo nunca va en el C1 (alargaría la cadena).</p>` },
        { k: 'ejemplo', title: '¿Cuántos isómeros tiene C₅H₁₂?', problem: '<p>Encuentra todos los isómeros estructurales de C₅H₁₂.</p>', steps: [
          ['Cadena de 5', '<b>pentano</b>.'],
          ['Cadena de 4 + 1 metil', 'El metil solo puede ir en C2 (en C3 sería el mismo al numerar al revés) → <b>2-metilbutano</b>.'],
          ['Cadena de 3 + 2 metilos', 'Ambos en el C2 → <b>2,2-dimetilpropano</b>.'],
          ['Total', '<b>3 isómeros</b>.']], mols: ['pentano', '2-metilbutano', '2,2-dimetilpropano'] },
        { k: 'pregunta', q: '¿Cuántos isómeros estructurales tiene C₄H₁₀?', options: ['2', '3', '4', '1'], ok: 0, why: 'butano y 2-metilpropano (isobutano). No hay más formas de acomodar 4 carbonos.' }
      ] }
    ],

    // =================================================================== MECANISMOS
    mecanismos: [
      { id: 'mec-1', title: 'Cómo se rompe un enlace', mins: 4, goal: 'Diferenciar ruptura homolítica y heterolítica, nucleófilos y electrófilos.', slides: [
        { k: 'idea', title: 'Un enlace = un par de electrones', html: `<p>Al reaccionar, los enlaces se rompen. Lo importante es <b>quién se queda con los dos electrones</b>.</p>${T([['<b>Homolítica</b>', 'cada átomo se lleva 1 electrón', 'radicales libres (Cl·)', 'luz UV o calor, enlaces poco polares'], ['<b>Heterolítica</b>', 'el más electronegativo se lleva los 2', 'iones (catión + anión)', 'enlaces polares, disolventes polares']], ['Ruptura', 'Electrones', 'Se forman', 'Cuándo'])}` },
        { k: 'regla', title: 'Nucleófilo vs electrófilo', html: `<div class="lz-two"><div><b>Nucleófilo</b> (busca +)<p>Tiene carga negativa o pares libres: <b>OH⁻, CN⁻, Cl⁻, H₂O, NH₃</b>.</p></div><div><b>Electrófilo</b> (busca –)<p>Tiene carga positiva o le faltan electrones: <b>H⁺, NO₂⁺, Br⁺, carbocatión, AlCl₃</b>.</p></div></div><p class="tip">Truco: “nucleo” = núcleo = positivo → el nucleófilo ama lo positivo porque él es rico en electrones.</p>` },
        { k: 'pregunta', q: 'Con luz UV, el Cl₂ se rompe en 2 Cl·. ¿Qué tipo de ruptura es?', options: ['Homolítica', 'Heterolítica', 'Iónica', 'No es una ruptura'], ok: 0, why: 'Cada cloro se lleva un electrón y quedan radicales libres: ruptura homolítica (típica con luz UV).' },
        { k: 'pregunta', q: '¿Cuál es un electrófilo?', options: ['NO₂⁺', 'OH⁻', 'NH₃', 'CN⁻'], ok: 0, why: 'El ion nitronio NO₂⁺ es positivo, le faltan electrones: ataca al anillo del benceno en la nitración.' }
      ] },
      { id: 'mec-2', title: 'Los 4 tipos de reacción', mins: 5, goal: 'Reconocer sustitución, adición, eliminación y oxidación en una ecuación.', slides: [
        { k: 'regla', title: 'Cómo reconocerlas', html: T([['<b>Sustitución</b>', 'un átomo sale y otro entra en su lugar', 'alcanos, benceno'], ['<b>Adición</b>', 'se rompe un doble/triple enlace y se suman átomos', 'alquenos, alquinos'], ['<b>Eliminación</b>', 'salen átomos vecinos y se forma un doble enlace', 'alcoholes, halogenuros'], ['<b>Oxidación</b>', 'el carbono gana O o pierde H', 'alcoholes, combustión']], ['Tipo', 'Qué pasa', 'Típica de']) },
        { k: 'ver', title: 'Sustitución: un H sale, un Cl entra', rx: [{ id: 'halogenacion_alcano', ex: ['metano'], opts: { X: 'Cl' } }] },
        { k: 'ver', title: 'Adición: el doble enlace se abre', rx: [{ id: 'halogenacion_adicion', ex: ['eteno'], opts: { X: 'Br', eq: '1' } }] },
        { k: 'ver', title: 'Eliminación: sale agua, se forma C=C', rx: [{ id: 'deshidratacion', ex: ['etanol'] }] },
        { k: 'pregunta', q: 'Propeno + H₂ (Ni) → propano. ¿Qué tipo de reacción es?', options: ['Adición', 'Sustitución', 'Eliminación', 'Oxidación'], ok: 0, why: 'Se rompe el doble enlace y se suman dos hidrógenos: adición (hidrogenación).' }
      ] }
    ],

    // =================================================================== HIDROCARBUROS
    hidrocarburos: [
      { id: 'hc-1', title: 'Alcanos: sustitución y combustión', mins: 5, goal: 'Saber qué le pasa a un alcano con halógenos y con oxígeno.', slides: [
        { k: 'idea', title: 'Los alcanos son poco reactivos', html: `<p>Solo tienen enlaces sencillos (σ). No pueden “abrir” nada, así que solo reaccionan por <b>sustitución</b> (cambiar un H) o se <b>queman</b>.</p>` },
        { k: 'ver', title: 'Halogenación: necesita luz', html: `<p><b>Reactivo:</b> X₂ (Cl₂ o Br₂) · <b>Sobre la flecha:</b> luz UV (hν). Un H se cambia por el halógeno y sale HX.</p>`, rx: [{ id: 'halogenacion_alcano', ex: ['propano'], opts: { X: 'Br' } }] },
        { k: 'ver', title: 'Combustión: con O₂ y una chispa', html: `<p><b>Reactivo:</b> O₂ en exceso · <b>Sobre la flecha:</b> chispa o flama. Siempre da CO₂ + H₂O.</p>`, rx: [{ id: 'combustion', ex: ['propano'] }] },
        { k: 'ejemplo', title: 'Balancea la combustión del butano', problem: '<p>C₄H₁₀ + O₂ → CO₂ + H₂O</p>', steps: [
          ['Carbonos', '4 C a la izquierda → <b>4 CO₂</b>.'],
          ['Hidrógenos', '10 H → <b>5 H₂O</b>.'],
          ['Oxígenos', 'A la derecha: 4×2 + 5 = 13 O → <b>13/2 O₂</b>.'],
          ['Quita la fracción', 'Multiplica todo por 2: <b>2 C₄H₁₀ + 13 O₂ → 8 CO₂ + 10 H₂O</b>.']] },
        { k: 'pregunta', q: '¿Qué va sobre la flecha en la halogenación de un alcano?', options: ['luz UV (hν)', 'FeCl₃', 'H₂SO₄', 'Ni o Pt'], ok: 0, why: 'La luz rompe el X₂ en radicales (ruptura homolítica). El FeCl₃ es para el benceno.' }
      ] },
      { id: 'hc-2', title: 'Alquenos: adición y Markovnikov', mins: 6, goal: 'Predecir el producto de una adición a un doble enlace.', slides: [
        { k: 'idea', title: 'El doble enlace se abre', html: `<p>El enlace π del C=C es débil: se rompe y cada carbono recibe un átomo. Por eso los alquenos dan <b>adición</b>.</p>` },
        { k: 'regla', title: 'Tabla rápida: reactivo y lo que va sobre la flecha', html: T([['Hidrogenación', 'H₂', 'Ni, Pt o Pd', 'alcano'], ['Halogenación', 'Br₂ o Cl₂', 'CCl₄ (disolvente)', 'dihalogenuro vecinal'], ['Hidrohalogenación', 'HBr, HCl', '— (sin catalizador)', 'halogenuro (Markovnikov)'], ['Hidratación', 'H₂O', 'H₂SO₄', 'alcohol (Markovnikov)']], ['Reacción', 'Reactivo', 'Sobre la flecha', 'Producto']) },
        { k: 'regla', title: 'Regla de Markovnikov', html: `<p class="lz-big">“Al que más tiene, más se le da”</p><p>Cuando se adiciona HX o H₂O a un alqueno <b>asimétrico</b>, el <b>H</b> va al carbono del doble enlace que ya tiene <b>más hidrógenos</b>, y el X (u OH) al que tiene menos.</p>` },
        { k: 'ver', title: 'Propeno + HBr', html: '<p>El H entra al CH₂ (tenía 2 H) y el Br al CH (tenía 1 H): se forma <b>2-bromopropano</b>, no 1-bromopropano.</p>', rx: [{ id: 'hidrohalogenacion', ex: ['propeno'], opts: { X: 'Br', eq: '1' } }] },
        { k: 'ejemplo', title: '2-metilpropeno + HCl', problem: '<p>Completa: CH₂=C(CH₃)–CH₃ + HCl →</p>', rx: [{ id: 'hidrohalogenacion', ex: ['2-metilpropeno'], opts: { X: 'Cl', eq: '1' } }], steps: [
          ['Tipo', 'Alqueno + HCl sin catalizador → <b>adición (hidrohalogenación)</b>.'],
          ['Cuenta hidrógenos', 'C1 (CH₂) tiene 2 H; C2 no tiene H.'],
          ['Markovnikov', 'H → C1; Cl → C2.'],
          ['Producto', '<b>2-metil-2-cloropropano</b> (estilo del curso: halógeno al final) o 2-cloro-2-metilpropano (IUPAC actual).']] },
        { k: 'pregunta', q: 'En la hidratación del propeno (H₂O / H₂SO₄), el producto principal es…', options: ['2-propanol', '1-propanol', 'propanal', 'propano'], ok: 0, why: 'Markovnikov: el –OH va al carbono con menos hidrógenos (el C2).' }
      ] },
      { id: 'hc-3', title: 'Obtener alquenos: Saytzeff', mins: 5, goal: 'Predecir el alqueno principal en una eliminación.', slides: [
        { k: 'ver', title: 'Deshidratación de alcoholes', html: '<p><b>Reactivo:</b> el alcohol · <b>Sobre la flecha:</b> H₂SO₄ concentrado · <b>Bajo la flecha:</b> calor (≈170 °C). Sale una molécula de agua.</p>', rx: [{ id: 'deshidratacion', ex: ['2-butanol'] }] },
        { k: 'regla', title: 'Regla de Saytzeff (Zaitsev)', html: `<p class="lz-big">“Al que menos tiene, se le quita”</p><p>El H que sale junto con el –OH (o el halógeno) se toma del carbono vecino que tiene <b>menos hidrógenos</b>. Resultado: el doble enlace más <b>sustituido</b> (más hacia el centro).</p><p class="tip">Markovnikov es para AÑADIR; Saytzeff es para QUITAR.</p>` },
        { k: 'ver', title: 'Con KOH alcohólico pasa lo mismo', html: '<p>Un halogenuro de alquilo + KOH en alcohol (calor) pierde HX: <b>deshidrohalogenación</b>.</p>', rx: [{ id: 'deshidrohalogenacion', ex: ['2-bromobutano'] }] },
        { k: 'pregunta', q: '¿Qué alqueno se obtiene principalmente al deshidratar el 2-butanol?', options: ['2-buteno', '1-buteno', 'butano', 'ciclobuteno'], ok: 0, why: 'El H sale del C3 (CH₂, con menos H que el CH₃): se forma el doble enlace interno, 2-buteno.' }
      ] }
    ],

    // =================================================================== OXIGENADOS
    oxigenados: [
      { id: 'ox-1', title: 'Oxidación de alcoholes', mins: 5, goal: 'Saber qué da un alcohol primario, secundario o terciario al oxidarse.', slides: [
        { k: 'idea', title: '¿Qué tipo de alcohol es?', html: `<p>Mira el carbono que tiene el –OH y cuenta cuántos carbonos tiene pegados.</p>${T([['Primario (1°)', '1 carbono vecino', '1-propanol'], ['Secundario (2°)', '2 carbonos vecinos', '2-propanol'], ['Terciario (3°)', '3 carbonos vecinos', '2-metil-2-propanol']], ['Tipo', 'Carbono del –OH unido a', 'Ejemplo'])}`, mols: ['1-propanol', '2-propanol', '2-metil-2-propanol'] },
        { k: 'regla', title: 'Qué da cada uno con KMnO₄ o K₂Cr₂O₇', html: `<div class="lz-flow"><span>1°</span>→<span>aldehído</span>→<span>ácido carboxílico</span></div><div class="lz-flow"><span>2°</span>→<span>cetona</span>→<span class="off">ya no sigue</span></div><div class="lz-flow"><span>3°</span>→<span class="off">no se oxida</span></div><p class="tip">El oxidante se escribe sobre la flecha (KMnO₄ o K₂Cr₂O₇) y en la ecuación aparece como [O].</p>` },
        { k: 'ver', title: 'Primario → aldehído → ácido', rx: [{ id: 'oxidacion', ex: ['1-propanol'], opts: { etapa: 'ácido' } }] },
        { k: 'ver', title: 'Secundario → cetona', rx: [{ id: 'oxidacion', ex: ['2-propanol'] }] },
        { k: 'pregunta', q: 'Al oxidar 2-butanol con K₂Cr₂O₇ se obtiene…', options: ['butanona', 'butanal', 'ácido butanoico', 'no reacciona'], ok: 0, why: 'Es un alcohol secundario: da una cetona (butanona) y ahí se detiene.' }
      ] },
      { id: 'ox-2', title: 'Esterificación e hidrólisis', mins: 6, goal: 'Formar un éster y romperlo (hidrólisis ácida o saponificación).', slides: [
        { k: 'regla', title: 'Ácido + alcohol ⇄ éster + agua', html: `<p><b>Sobre la flecha:</b> H⁺ (H₂SO₄) · <b>Bajo la flecha:</b> calor · es <b>reversible</b>.</p><p>El ácido pierde su –OH y el alcohol su H: juntos forman el agua.</p>` },
        { k: 'ver', title: 'Ácido acético + etanol', rx: [{ id: 'esterificacion', ex: ['ácido etanoico', 'etanol'] }] },
        { k: 'ejemplo', title: '¿Qué éster forman?', problem: '<p>Ácido propanoico + metanol (H₂SO₄, Δ) → ?</p>', rx: [{ id: 'esterificacion', ex: ['ácido propanoico', 'metanol'] }], steps: [
          ['Parte del ácido', 'propanoico → <b>propanoato</b>.'],
          ['Parte del alcohol', 'metanol → <b>metilo</b>.'],
          ['Producto', '<b>propanoato de metilo + H₂O</b>.']] },
        { k: 'ver', title: 'Saponificación: éster + NaOH', html: '<p>Con una base fuerte el éster se rompe y da la <b>sal</b> del ácido (jabón, si la cadena es larga) y el alcohol. Ya no es reversible.</p>', rx: [{ id: 'hidrolisis_alcalina', ex: ['etanoato de etilo'], opts: { base: 'NaOH' } }] },
        { k: 'pregunta', q: 'En la hidrólisis alcalina (NaOH) del butanoato de metilo se obtienen…', options: ['butanoato de sodio + metanol', 'ácido butanoico + metanol', 'butanol + ácido metanoico', 'butanal + metanol'], ok: 0, why: 'Con NaOH sale la SAL del ácido (butanoato de sodio) y el alcohol (metanol).' }
      ] },
      { id: 'ox-3', title: 'Reducción: el camino de regreso', mins: 3, goal: 'Reducir ácidos, aldehídos y cetonas a alcoholes.', slides: [
        { k: 'regla', title: 'Es la oxidación al revés', html: `<div class="lz-flow"><span>ácido</span>→<span>aldehído</span>→<span>alcohol 1°</span></div><div class="lz-flow"><span>cetona</span>→<span>alcohol 2°</span></div><p><b>Reactivo:</b> H₂ · <b>Sobre la flecha:</b> Ni, Pt o Pd (o LiAlH₄).</p>` },
        { k: 'ver', title: 'Cetona → alcohol secundario', rx: [{ id: 'reduccion', ex: ['propanona'] }] },
        { k: 'pregunta', q: 'Al reducir el butanal se obtiene…', options: ['1-butanol', '2-butanol', 'ácido butanoico', 'butanona'], ok: 0, why: 'Un aldehído se reduce a alcohol PRIMARIO.' }
      ] }
    ],

    // =================================================================== BENCENO
    benceno: [
      { id: 'bz-1', title: 'Nombres de los derivados del benceno', mins: 6, goal: 'Escribir TODOS los nombres posibles de un derivado (como en el examen).', slides: [
        { k: 'idea', title: 'Un anillo muy estable', html: `<p>El benceno (C₆H₆) es un hexágono plano: sus 6 electrones π están repartidos en todo el anillo (<b>resonancia</b>). Por eso <b>no hace adiciones</b> como un alqueno: prefiere <b>sustituir</b> un H.</p>`, mols: ['benceno', 'tolueno', 'fenol', 'anilina', 'ácido benzoico', 'benzaldehído'] },
        { k: 'regla', title: 'Dos sustituyentes: orto, meta, para', html: T([['<b>o-</b> orto', '1,2', 'vecinos'], ['<b>m-</b> meta', '1,3', 'un carbono entre ellos'], ['<b>p-</b> para', '1,4', 'opuestos']], ['Prefijo', 'Posiciones', 'Cómo se ven']) + '<p class="tip">Con TRES o más sustituyentes ya no se usan o-, m-, p-: solo números.</p>', mols: ['o-xileno', 'm-xileno', 'p-xileno'] },
        { k: 'regla', title: 'Tabla de prioridades: ¿quién es el carbono 1?', html: `<p>El grupo de mayor prioridad da el <b>nombre base</b> y su carbono es el <b>1</b>:</p><ol class="lz-prio"><li>–COOH <small>ácido benzoico</small></li><li>–SO₃H <small>ácido bencensulfónico</small></li><li>–COOR <small>benzoato de…</small></li><li>–CHO <small>benzaldehído</small></li><li>–OH <small>fenol</small></li><li>–NH₂ <small>anilina</small></li><li>–CH₃ <small>tolueno</small></li></ol><p>Halógenos, –NO₂, –OR y otros alquilos solo van como prefijos, en orden alfabético.</p>` },
        { k: 'ejemplo', title: 'Todos los nombres del o-cresol', problem: '<p>Escribe todos los nombres posibles de este compuesto.</p>', mols: ['2-metilfenol'], steps: [
          ['Prioridad', '–OH gana a –CH₃ → nombre base <b>fenol</b>, el C del –OH es el 1.'],
          ['Con números', 'El metil queda al lado, en el 2 → <b>2-metilfenol</b>.'],
          ['Con prefijo', '1,2 = orto → <b>o-metilfenol</b>.'],
          ['Como derivado del benceno', 'Ambos como prefijos en orden alfabético: <b>1-hidroxi-2-metilbenceno</b> o <b>o-hidroximetilbenceno</b>.'],
          ['Nombre común', '<b>o-cresol</b>.']] },
        { k: 'pregunta', q: '¿Cuál es el nombre base del compuesto con –COOH y –NH₂ en posición para?', options: ['ácido p-aminobenzoico', 'p-carboxianilina', '4-aminobenceno', 'p-aminotolueno'], ok: 0, why: '–COOH tiene la mayor prioridad: el nombre base es ácido benzoico y el –NH₂ va como prefijo amino.' }
      ] },
      { id: 'bz-2', title: 'Sustitución: reactivo + catalizador', mins: 7, goal: 'Saber qué reactivo y qué catalizador lleva cada reacción del benceno.', slides: [
        { k: 'regla', title: 'Las 4 reacciones del benceno (memorízalas así)', html: T([['<b>Halogenación</b>', 'Cl₂ · Br₂ · I₂', 'FeCl₃ · FeBr₃ (o Fe)', '–Cl, –Br, –I', 'HX'], ['<b>Nitración</b>', 'HNO₃', 'H₂SO₄ conc.', '–NO₂', 'H₂O'], ['<b>Sulfonación</b>', 'H₂SO₄', 'SO₃ (fumante)', '–SO₃H', 'H₂O'], ['<b>Alquilación</b> (Friedel-Crafts)', 'R–X (CH₃Cl, CH₃Br)', 'AlCl₃', '–R', 'HX']], ['Reacción', 'Reactivo', 'Sobre la flecha', 'Entra', 'Sale']) + `<p class="tip">Siempre sale un H del anillo. Ese H se lleva lo que sobra del reactivo: por eso salen HX o H₂O.</p>` },
        { k: 'ver', title: 'Halogenación', html: '<p>Cl₂ con <b>FeCl₃</b> sobre la flecha: un Cl entra, sale HCl.</p>', rx: [{ id: 'benceno_halogenacion', ex: ['benceno'], opts: { X: 'Cl' } }] },
        { k: 'ver', title: 'Nitración', html: '<p>HNO₃ con <b>H₂SO₄</b> sobre la flecha: entra –NO₂, sale H₂O.</p>', rx: [{ id: 'benceno_nitracion', ex: ['benceno'] }] },
        { k: 'ver', title: 'Sulfonación', html: '<p>H₂SO₄ con <b>SO₃</b> sobre la flecha: entra –SO₃H, sale H₂O.</p>', rx: [{ id: 'benceno_sulfonacion', ex: ['benceno'] }] },
        { k: 'ver', title: 'Alquilación de Friedel-Crafts', html: '<p>Un halogenuro de alquilo con <b>AlCl₃</b> sobre la flecha: entra el alquilo, sale HX.</p>', rx: [{ id: 'benceno_friedel', ex: ['benceno', 'clorometano'] }] },
        { k: 'pregunta', q: '¿Qué va sobre la flecha en la nitración del benceno?', options: ['H₂SO₄', 'FeBr₃', 'AlCl₃', 'luz UV'], ok: 0, why: 'El H₂SO₄ concentrado convierte al HNO₃ en NO₂⁺, el electrófilo que ataca al anillo.' },
        { k: 'pregunta', q: 'C₆H₆ + CH₃CH₂Cl con AlCl₃ da…', options: ['etilbenceno + HCl', 'clorobenceno + etano', 'tolueno + HCl', 'no reacciona'], ok: 0, why: 'Es una alquilación de Friedel-Crafts: entra el grupo etilo y sale HCl.' }
      ] },
      { id: 'bz-3', title: 'Efecto director: ¿dónde entra el segundo grupo?', mins: 7, goal: 'Predecir si el nuevo grupo entra en orto/para o en meta.', slides: [
        { k: 'regla', title: 'El grupo que ya está decide', html: `<div class="lz-two"><div><b>Orto-para (1er orden)</b><p>–NH₂, –OH, –OR, –R (alquilos), –X (halógenos)</p><p class="small">Tienen pares libres o donan electrones. Dan <b>dos productos</b>: orto y para.</p></div><div><b>Meta (2º orden)</b><p>–NO₂, –SO₃H, –COOH, –CHO, –COR, –CN</p><p class="small">Jalan electrones (tienen dobles enlaces con O o N). Dan <b>un producto</b>: meta.</p></div></div><p class="tip">Truco: si el átomo pegado al anillo tiene un doble enlace o carga +, es meta.</p>` },
        { k: 'ver', title: 'Orto-para: fenol + Cl₂', html: '<p>El –OH manda a orto y para: se forman <b>2-clorofenol</b> y <b>4-clorofenol</b>. En el examen escribe los dos.</p>', rx: [{ id: 'benceno_halogenacion', ex: ['fenol'], opts: { X: 'Cl' } }] },
        { k: 'ver', title: 'Meta: nitrobenceno + Br₂', html: '<p>El –NO₂ manda a meta: solo se forma <b>1-bromo-3-nitrobenceno</b>.</p>', rx: [{ id: 'benceno_halogenacion', ex: ['nitrobenceno'], opts: { X: 'Br' } }] },
        { k: 'ejemplo', title: 'Nitración del tolueno', problem: '<p>Tolueno + HNO₃ (H₂SO₄) → ?</p>', rx: [{ id: 'benceno_nitracion', ex: ['tolueno'] }], steps: [
          ['Tipo', 'HNO₃ con H₂SO₄ → <b>nitración</b>: entra –NO₂, sale H₂O.'],
          ['Director', '–CH₃ es un alquilo → <b>orto-para</b>.'],
          ['Productos', '<b>2-nitrotolueno (o-nitrotolueno) + 4-nitrotolueno (p-nitrotolueno)</b> + H₂O.']] },
        { k: 'regla', title: 'Si hay que hacer dos reacciones, el orden importa', html: `<p>El primer grupo que entra decide dónde entra el segundo. Para obtener <b>m-bromonitrobenceno</b>: primero nitra (–NO₂ es meta) y después broma.</p><div data-syn="nitracion,bromacion"></div>` },
        { k: 'pregunta', q: 'En la sulfonación del clorobenceno, el –SO₃H entra en…', options: ['orto y para', 'meta', 'solo para', 'no reacciona'], ok: 0, why: 'Los halógenos desactivan un poco el anillo, pero siguen siendo directores orto-para.' }
      ] }
    ],

    // =================================================================== GASES
    gases: [
      { id: 'gas-1', title: 'Variables y conversiones', mins: 6, goal: 'Pasar presión, volumen y temperatura a las unidades que pide la fórmula.', slides: [
        { k: 'idea', title: 'Un gas se describe con P, V, T y n', html: T([['P', 'presión', 'atm · mmHg · cmHg · pulg Hg · psi (lb/pulg²) · kg/cm²'], ['V', 'volumen', 'L · mL · cm³ · gal · pie³'], ['T', 'temperatura', '<b>siempre en escala absoluta: K o R</b>'], ['n', 'moles', 'n = masa / PM']], ['Símbolo', 'Variable', 'Unidades']) },
        { k: 'regla', title: 'Equivalencias que más se usan', html: T([['1 atm', '760 mmHg = 76 cmHg = 29.92 pulg Hg = 14.7 lb/pulg² = 1.033 kg/cm²'], ['1 L', '1000 mL = 1000 cm³'], ['1 gal', '3.785 L'], ['1 pie³', '28.32 L'], ['1 lb', '454 g'], ['K', '°C + 273'], ['R', '°F + 460'], ['K', 'R ÷ 1.8']], ['Unidad', 'Equivale a']) + '<p class="tip">CNPT (condiciones normales): 273 K y 1 atm. Un mol de gas ocupa 22.4 L.</p>' },
        { k: 'ejemplo', title: 'Convierte 104 °F a kelvin', problem: '<p>Pasa 104 °F a K.</p>', visual: { type: 'thermo', value: 104, from: '°F', to: 'K' }, steps: [
          ['A Rankine', 'R = °F + 460 = 104 + 460 = <b>564 R</b>.'],
          ['A kelvin', 'K = R ÷ 1.8 = 564 ÷ 1.8 = <b>313.3 K</b>.'],
          ['Comprueba', 'Por °C: (104 – 32) ÷ 1.8 = 40 °C → 40 + 273 = 313 K. ✔']] },
        { k: 'ejemplo', title: 'Convierte 31 pulg Hg a mmHg', problem: '<p>31 pulg Hg → mmHg</p>', steps: [
          ['Factor', '1 pulg = 2.54 cm = 25.4 mm, así que 1 pulg Hg = 25.4 mmHg.'],
          ['Multiplica', '31 pulg Hg × 25.4 mmHg/pulg Hg = <b>787.4 mmHg</b>.'],
          ['Comprueba', '787.4 ÷ 760 = 1.04 atm (tiene sentido: es poco más que 1 atm).']] },
        { k: 'pregunta', q: '¿Por qué la temperatura se pasa a K o R antes de usar las leyes?', options: ['Porque las leyes son proporcionales a la temperatura absoluta', 'Porque los °C no existen en química', 'Solo por costumbre', 'Para que el resultado salga positivo siempre'], ok: 0, why: 'A 0 °C el gas sí tiene volumen; las proporciones solo funcionan desde el cero absoluto (0 K).' }
      ] },
      { id: 'gas-2', title: 'Boyle, Charles y Gay-Lussac', mins: 6, goal: 'Elegir la ley correcta según qué permanece constante.', slides: [
        { k: 'regla', title: 'Busca la palabra “constante”', html: T([['<b>Boyle</b>', 'T constante (isotérmico)', 'P₁V₁ = P₂V₂', 'si P sube, V baja'], ['<b>Charles</b>', 'P constante (isobárico)', 'V₁/T₁ = V₂/T₂', 'si T sube, V sube'], ['<b>Gay-Lussac</b>', 'V constante (isocórico, tanque rígido)', 'P₁/T₁ = P₂/T₂', 'si T sube, P sube'], ['<b>General</b>', 'nada constante', 'P₁V₁/T₁ = P₂V₂/T₂', '—']], ['Ley', 'Qué no cambia', 'Fórmula', 'Idea']) },
        { k: 'ver', title: 'Boyle: comprimir sube la presión', visual: { type: 'gas', lawId: 'boyle', inputs: { P1: { value: 60, unit: 'cmHg' }, V1: { value: 1500, unit: 'mL' }, V2: { value: 1000, unit: 'mL' } }, unknown: 'P2' }, html: '<p>Mismo gas, misma temperatura: si el volumen baja a 2/3, la presión sube 3/2.</p>' },
        { k: 'ver', title: 'Gay-Lussac: tanque rígido', visual: { type: 'gas', lawId: 'gaylussac', inputs: { P1: { value: 2, unit: 'atm' }, T1: { value: 300, unit: 'K' }, T2: { value: 450, unit: 'K' } }, unknown: 'P2' }, html: '<p>El volumen no puede cambiar, así que al calentar sube la presión.</p>' },
        { k: 'ejemplo', title: 'Problema tipo examen (Boyle)', problem: '<p>Un gas ocupa 12 L a 1.5 atm. A temperatura constante se comprime hasta 4 L. ¿Cuál es la nueva presión?</p>', steps: [
          ['Datos', 'V₁ = 12 L · P₁ = 1.5 atm · V₂ = 4 L · P₂ = ?'],
          ['Fórmula', 'T constante → Boyle: P₁V₁ = P₂V₂ → <b>P₂ = P₁V₁ / V₂</b>'],
          ['Sustitución', 'P₂ = (1.5 atm)(12 L) / 4 L'],
          ['Resultado', '<b>P₂ = 4.5 atm</b>']] },
        { k: 'pregunta', q: '“Un tanque de acero contiene un gas y se calienta”. ¿Qué ley usas?', options: ['Gay-Lussac', 'Boyle', 'Charles', 'Avogadro'], ok: 0, why: 'El tanque de acero es rígido: el volumen es constante → Gay-Lussac (P/T).' }
      ] },
      { id: 'gas-3', title: 'Ley general y gas ideal', mins: 6, goal: 'Resolver problemas con dos estados o con masa del gas.', slides: [
        { k: 'regla', title: '¿Dos estados o uno solo?', html: `<div class="lz-two"><div><b>Dos estados</b> (antes y después)<p class="lz-big">P₁V₁/T₁ = P₂V₂/T₂</p><p class="small">Si pide “en condiciones normales”, el estado 2 es 1 atm y 273 K.</p></div><div><b>Un estado</b> (te dan masa o moles)<p class="lz-big">PV = nRT</p><p class="small">R = 0.082 atm·L/(mol·K), así que P en atm, V en L, T en K.</p></div></div>` },
        { k: 'ver', title: 'Gas ideal', visual: { type: 'gas', lawId: 'idealMasa', inputs: { P: { value: 1.5, unit: 'atm' }, m: { value: 88, unit: 'g' }, PM: { value: 44 }, T: { value: 300, unit: 'K' } }, unknown: 'V', formula: 'CO2' }, html: '<p>Cuando te dan la masa: primero n = m / PM y después PV = nRT.</p>' },
        { k: 'ejemplo', title: 'Problema tipo examen (gas ideal)', problem: '<p>¿Qué volumen ocupan 64 g de O₂ a 27 °C y 2 atm?</p>', steps: [
          ['Datos', 'm = 64 g · PM(O₂) = 32 g/mol · T = 27 + 273 = 300 K · P = 2 atm'],
          ['Moles', 'n = 64 / 32 = <b>2 mol</b>'],
          ['Fórmula', 'V = nRT / P'],
          ['Sustitución', 'V = (2)(0.082)(300) / 2'],
          ['Resultado', '<b>V = 24.6 L</b>']] },
        { k: 'pregunta', q: 'En PV = nRT con R = 0.082, ¿en qué unidades debe ir la presión?', options: ['atm', 'mmHg', 'kPa', 'psi'], ok: 0, why: 'R = 0.082 atm·L/(mol·K): las unidades de P, V y T tienen que coincidir con las de R.' }
      ] }
    ],

    // =================================================================== DISOLUCIONES
    disoluciones: [
      { id: 'dis-1', title: 'Concentración en porcentaje y ppm', mins: 5, goal: 'Calcular % m/m, % m/v, % v/v y ppm.', slides: [
        { k: 'idea', title: 'Soluto + disolvente = disolución', html: `<p>El <b>soluto</b> es lo que se disuelve (la sal) y el <b>disolvente</b> donde se disuelve (el agua). La concentración dice cuánto soluto hay en cierta cantidad de <b>disolución</b>.</p>` },
        { k: 'regla', title: 'Fórmulas', html: T([['% m/m', '(g soluto / g disolución) × 100', 'g disolución = g soluto + g disolvente'], ['% m/v', '(g soluto / mL disolución) × 100', ''], ['% v/v', '(mL soluto / mL disolución) × 100', 'alcohol en bebidas'], ['ppm', 'mg soluto / L disolución', 'contaminantes en agua']], ['Unidad', 'Fórmula', 'Ojo']) },
        { k: 'ejemplo', title: '% m/m', problem: '<p>Se disuelven 15 g de NaCl en 135 g de agua. Calcula el % m/m.</p>', visual: { type: 'solution', lawId: 'pmm', inputs: { ms: { value: 15, unit: 'g' }, md: { value: 150, unit: 'g' } }, unknown: 'pct', solute: 'NaCl' }, steps: [
          ['Masa de disolución', '15 g + 135 g = <b>150 g</b> (¡no uses los 135 g!).'],
          ['Sustitución', '% m/m = (15 / 150) × 100'],
          ['Resultado', '<b>10 %</b>']] },
        { k: 'pregunta', q: 'Si disuelves 20 g de azúcar en 80 g de agua, el % m/m es…', options: ['20 %', '25 %', '80 %', '16 %'], ok: 0, why: '20 / (20 + 80) × 100 = 20 %. La masa de la disolución incluye al soluto.' }
      ] },
      { id: 'dis-2', title: 'Molaridad, normalidad y molalidad', mins: 7, goal: 'Calcular M, N y m, incluyendo el peso equivalente.', slides: [
        { k: 'regla', title: 'Tres concentraciones químicas', html: T([['<b>M</b> molaridad', 'mol soluto / L disolución', 'n = g / PM'], ['<b>N</b> normalidad', 'eq soluto / L disolución', 'eq = g / Peq'], ['<b>m</b> molalidad', 'mol soluto / kg disolvente', 'ojo: kg de DISOLVENTE']], ['Símbolo', 'Fórmula', 'Clave']) },
        { k: 'regla', title: 'Peso equivalente: divide el PM entre…', html: T([['Ácido', 'número de H⁺', 'H₂SO₄: 98 / 2 = 49'], ['Base', 'número de OH⁻', 'Ca(OH)₂: 74 / 2 = 37'], ['Sal', 'carga total del catión', 'Al₂(SO₄)₃: 342 / 6 = 57']], ['Compuesto', 'Divide entre', 'Ejemplo']) + '<p class="tip">N = M × (número de H⁺, OH⁻ o carga total).</p>' },
        { k: 'ejemplo', title: 'Molaridad', problem: '<p>Se disuelven 20 g de NaOH en agua hasta 500 mL. Calcula M.</p>', steps: [
          ['PM', 'NaOH = 23 + 16 + 1 = <b>40 g/mol</b>'],
          ['Moles', 'n = 20 / 40 = <b>0.5 mol</b>'],
          ['Volumen en L', '500 mL = <b>0.5 L</b>'],
          ['Resultado', 'M = 0.5 / 0.5 = <b>1 M</b>']] },
        { k: 'ejemplo', title: 'Normalidad', problem: '<p>Se disuelven 49 g de H₂SO₄ hasta 1 L. Calcula N.</p>', steps: [
          ['Peso equivalente', 'H₂SO₄ tiene 2 H⁺ → Peq = 98 / 2 = <b>49 g/eq</b>'],
          ['Equivalentes', 'eq = 49 / 49 = <b>1 eq</b>'],
          ['Resultado', 'N = 1 eq / 1 L = <b>1 N</b> (y es 0.5 M).']] },
        { k: 'pregunta', q: 'Una disolución 0.5 M de H₂SO₄ es…', options: ['1 N', '0.5 N', '0.25 N', '2 N'], ok: 0, why: 'El H₂SO₄ libera 2 H⁺: N = 2 × M = 2 × 0.5 = 1 N.' }
      ] },
      { id: 'dis-3', title: 'Dilución y titulación', mins: 5, goal: 'Usar C₁V₁ = C₂V₂ y N₁V₁ = N₂V₂.', slides: [
        { k: 'regla', title: 'Al diluir, el soluto no cambia', html: `<p class="lz-big">C₁V₁ = C₂V₂</p><p>Agregas agua: el volumen sube, la concentración baja, pero la cantidad de soluto es la misma. Usa la MISMA unidad de concentración en ambos lados.</p>`, visual: { type: 'solution', lawId: 'dilucion', inputs: { C1: { value: 6 }, C2: { value: 1.5 }, V2: { value: 500, unit: 'mL' } }, unknown: 'V1' } },
        { k: 'ejemplo', title: 'Dilución', problem: '<p>¿Cuántos mL de HCl 6 M se necesitan para preparar 500 mL de HCl 1.5 M?</p>', steps: [
          ['Fórmula', 'V₁ = C₂V₂ / C₁'],
          ['Sustitución', 'V₁ = (1.5)(500) / 6'],
          ['Resultado', '<b>V₁ = 125 mL</b> (y se completa con agua hasta 500 mL).']] },
        { k: 'regla', title: 'Titulación (neutralización)', html: `<p class="lz-big">N<sub>ácido</sub>·V<sub>ácido</sub> = N<sub>base</sub>·V<sub>base</sub></p><p>En el punto de equivalencia, los equivalentes del ácido igualan a los de la base. Aquí siempre se usa <b>normalidad</b>.</p>` },
        { k: 'pregunta', q: '20 mL de NaOH se neutralizan con 10 mL de HCl 0.2 N. La normalidad de la base es…', options: ['0.1 N', '0.2 N', '0.4 N', '0.05 N'], ok: 0, why: 'N = (0.2)(10) / 20 = 0.1 N.' }
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
