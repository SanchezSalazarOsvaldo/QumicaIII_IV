/* Guía de estudio por tema (resumen de los materiales del curso). */
(function (root) {
  const SQ = root.SQ || (root.SQ = {});
  SQ.Notes = {
    nomenclatura: [
      ['Función química y grupo funcional', `<p>Una <b>función química</b> es un conjunto de compuestos con propiedades y comportamiento químico muy parecidos porque comparten un <b>grupo funcional</b>: un átomo o conjunto de átomos con conectividad específica que da a la molécula su reactividad característica. En los compuestos orgánicos, el grupo funcional sustituye a hidrógenos de la cadena hidrocarbonada.</p>`],
      ['Reglas básicas de nomenclatura (curso)', `<ol>
        <li>Identificar la función química (prefijo o sufijo).</li>
        <li>Localizar la <b>cadena más larga</b> que contenga al carbono funcional (cadena base). Si hay empate: la de más ramificaciones; después, la de ramificaciones en posiciones más bajas; después, orden alfabético.</li>
        <li>Identificar los radicales.</li>
        <li>Numerar la cadena base: en alcanos, posiciones más bajas a los radicales (si es indistinto, por orden alfabético). En las demás funciones, posición más baja al carbono funcional; si es indistinto, se aplica la regla de los alcanos. En halogenuros se empieza por el extremo más cercano al halógeno.</li>
        <li>Escribir los radicales con su posición, en <b>orden alfabético por su nombre base</b> (sin contar di-, tri-, iso-, sec-, ter-, neo-). Para el mismo nombre base: primero el lineal, luego iso, neo, sec, ter. Los radicales iguales se agrupan con di-, tri-, tetra-…</li>
        <li>Terminar con el nombre de la cadena base precedido por la posición del carbono funcional cuando sea diferente de 1, con el sufijo correspondiente.</li></ol>
        <p class="tip">El sistema acepta el estilo del curso (<i>2-butanol, 2-penteno, 3-etil-6-metil-5-isopentil-4-bromononano</i>) y el IUPAC actual (<i>butan-2-ol, pent-2-eno, 4-bromo-3-etil-5-isopentil-6-metilnonano</i>).</p>`],
      ['Tabla de grupos funcionales', `<table class="tbl"><tr><th>Función</th><th>Grupo</th><th>Hibridación / geometría del C funcional</th><th>Nomenclatura</th><th>Ejemplo</th></tr>
        <tr><td>Alcano</td><td>C–C</td><td>sp³ tetraédrica</td><td>-ano</td><td>propano</td></tr>
        <tr><td>Alqueno</td><td>C=C</td><td>sp² trigonal plana</td><td>-eno</td><td>2-buteno</td></tr>
        <tr><td>Alquino</td><td>C≡C</td><td>sp lineal</td><td>-ino</td><td>propino</td></tr>
        <tr><td>Halogenuro de alquilo</td><td>R–X</td><td>sp³ tetraédrica</td><td>halo…ano</td><td>2-cloropropano</td></tr>
        <tr><td>Alcohol</td><td>R–OH (hidroxilo)</td><td>sp³ tetraédrica</td><td>-ol</td><td>1-butanol</td></tr>
        <tr><td>Éter</td><td>R–O–R'</td><td>sp³</td><td>alcoxi…ano · R R' éter</td><td>etoxietano (dietil éter)</td></tr>
        <tr><td>Aldehído</td><td>R–CHO (carbonilo)</td><td>sp² trigonal plana</td><td>-al</td><td>butanal</td></tr>
        <tr><td>Cetona</td><td>R–CO–R'</td><td>sp² trigonal plana</td><td>-ona</td><td>butanona</td></tr>
        <tr><td>Ácido carboxílico</td><td>R–COOH (carboxilo)</td><td>sp² trigonal plana</td><td>ácido …-oico</td><td>ácido butanoico</td></tr>
        <tr><td>Éster</td><td>R–COO–R'</td><td>sp² trigonal plana</td><td>…-oato de …-ilo</td><td>butanoato de metilo</td></tr>
        <tr><td>Sal orgánica</td><td>R–COO⁻ M⁺</td><td>sp² trigonal plana</td><td>…-oato de metal</td><td>acetato de sodio</td></tr>
        <tr><td>Amina</td><td>R–NH₂, R₂NH, R₃N</td><td>sp³</td><td>amino…ano · …ilamina</td><td>2-aminobutano</td></tr>
        <tr><td>Amida</td><td>R–CONH₂</td><td>sp² trigonal plana</td><td>…-anoamida</td><td>butanoamida</td></tr></table>
        <p><b>Funciones terminales</b> (el carbono funcional es siempre el 1 y no se escribe su localizador): aldehídos, ácidos, ésteres, sales y amidas.</p>`],
      ['Nombres comunes frecuentes', `<ul><li>Alcoholes: alcohol metílico, etílico, propílico, isopropílico, butílico, secbutílico, isobutílico, terbutílico, amílico, isoamílico, teramílico, neoamílico.</li>
        <li>Ácidos: fórmico (metanoico), acético (etanoico), propiónico, butírico, valérico, palmítico (C16), esteárico (C18).</li>
        <li>Aldehídos y cetonas: formaldehído/formol (metanal), acetaldehído (etanal), acetona (propanona), etil metil cetona.</li>
        <li>Halogenuros: cloruro de metilo, bromuro de etilo… (halógeno + "uro de" + radical + "o").</li>
        <li>Éteres: dietil éter, etil metil éter. Aminas: metilamina, dimetilamina, etilmetilamina.</li></ul>`],
      ['Sales: número de oxidación del metal', `<p>La cantidad de cadenas carboxilato depende del número de oxidación del metal: el acetato de aluminio es (CH₃COO)₃Al. Con metales de varios Nox se usa el sistema Stock — <i>octanoato de cobre(II)</i> — o el tradicional — <i>octanoato cúprico</i> (-oso el menor, -ico el mayor). Nox comunes: Ag 1+; Zn, Cd 2+; Fe, Co, Ni 2+/3+; Cu, Hg 1+/2+; Pb, Sn, Pt, Pd 2+/4+; Au 1+/3+.</p>`],
      ['Serie homóloga', `<p>Compuestos con el mismo grupo funcional que difieren en el número de grupos metileno (–CH₂–). Sus propiedades varían de forma gradual y se representan con una fórmula general (p. ej. CₙH₂ₙ₊₁OH para los alcoholes).</p>`]
    ],
    isomeria: [
      ['Concepto', `<p>Los <b>isómeros</b> tienen la misma fórmula molecular pero distinta estructura, por lo que tienen diferentes propiedades físicas y químicas (color, solubilidad, punto de ebullición, reactividad). Un ejemplo trágico de la importancia de la estructura fue la talidomida (1957-1963).</p>`],
      ['Tipos de isomería estructural', `<ul><li><b>De cadena o esqueleto</b>: cambia la forma de la cadena carbonada (pentano, 2-metilbutano, 2,2-dimetilpropano: C₅H₁₂).</li>
        <li><b>De posición</b>: mismo esqueleto y mismo grupo, pero cambia la posición del doble/triple enlace, del grupo funcional o del radical (1-buteno y 2-buteno).</li>
        <li><b>De función</b>: cambia el grupo funcional manteniendo la fórmula global (alcohol ↔ éter; aldehído ↔ cetona; ácido ↔ éster; alqueno ↔ cicloalcano).</li></ul>`],
      ['Estereoisomería cis-trans', `<p>En alquenos y cicloalcanos, el isómero <b>cis</b> tiene los sustituyentes del mismo lado del doble enlace (o de la misma cara del anillo); en el <b>trans</b> están en lados contrarios. (El constructor dibuja la conectividad; la geometría cis/trans no se distingue en el nombre generado.)</p>`],
      ['Número de isómeros de alcanos', `<table class="tbl"><tr><th>Fórmula</th><td>C₄H₁₀</td><td>C₅H₁₂</td><td>C₆H₁₄</td><td>C₇H₁₆</td><td>C₈H₁₈</td><td>C₉H₂₀</td><td>C₁₀H₂₂</td><td>C₂₀H₄₂</td></tr><tr><th>Isómeros</th><td>2</td><td>3</td><td>5</td><td>9</td><td>18</td><td>35</td><td>75</td><td>366 319</td></tr></table>`]
    ],
    mecanismos: [
      ['Tipos de reacciones orgánicas', `<ul><li><b>Adición</b>: moléculas con dobles o triples enlaces rompen un enlace π e incorporan dos átomos o grupos; disminuye la insaturación (hidrogenación, halogenación, hidrohalogenación, hidratación). Pueden ser electrofílicas o nucleofílicas.</li>
        <li><b>Eliminación</b>: el sustrato pierde dos átomos o grupos de carbonos vecinos y se forma un enlace π. Son contrarias a la adición (deshidratación de alcoholes).</li>
        <li><b>Sustitución</b> (simple o doble): un átomo o grupo del sustrato se reemplaza por otro: R–X + Y → R–Y + X (halogenación de alcanos, nitración del benceno). Puede ser homolítica o heterolítica (SN1, SN2, E1, E2).</li></ul>`],
      ['Mecanismo de reacción', `<p>Es la secuencia de pasos intermedios simples que ocurren a escala molecular. Una ecuación química solo indica el estado inicial y el final; el mecanismo describe cada "etapa", como en una vuelta ciclista por etapas.</p>`],
      ['Ruptura de enlaces', `<p><b>Homolítica</b>: el enlace A:B se rompe y cada átomo se queda con un electrón → dos <b>radicales libres</b> (neutros, con un electrón desapareado, muy reactivos y de vida corta). Requiere mucha energía (luz, calor), sustancias poco polares, fase gaseosa o disolventes no polares.</p>
        <p><b>Heterolítica</b>: uno de los átomos se queda con el par de electrones → un catión y un anión. Si el carbono conserva el par es un <b>carbanión</b> (R⁻); si lo pierde, un <b>carbocatión</b> (R⁺, más frecuente). Ocurre en moléculas polares y en disolventes polares, en condiciones más suaves.</p>`],
      ['Reactivos nucleófilos y electrófilos', `<p><b>Nucleófilos</b> ("aman los núcleos"): aniones o moléculas neutras con pares de electrones no compartidos que pueden cederlos: OH⁻, CN⁻, Cl⁻, NH₃, H₂O.</p><p><b>Electrófilos</b> ("aman los electrones"): cationes o moléculas neutras con octeto incompleto (ácidos de Lewis) o enlaces muy polarizados: H⁺, NO₂⁺, Br⁺, AlCl₃, BF₃.</p>`],
      ['Efecto inductivo', `<p>Desplazamiento permanente de carga a lo largo de los enlaces σ de la cadena por la presencia de un átomo electronegativo o un grupo con carga. Características: es permanente; decrece rápidamente con la distancia (casi desaparece después de unos cuantos enlaces); se transmite por enlaces σ; no implica deslocalización, solo acercamiento de electrones; es aditivo.</p><p>Efecto −I (atractores): halógenos, –NO₂, –OH, –COOH. Efecto +I (donadores): grupos alquilo.</p>`],
      ['Teoría del octeto', `<p>G. N. Lewis (1916): los átomos tienden a completar su último nivel con 8 electrones, una configuración muy estable. Por eso los radicales y los carbocationes (con menos de 8 e⁻) son tan reactivos.</p>`]
    ],
    hidrocarburos: [
      ['Obtención de alcanos: descarboxilación (Dumas)', `<p>Una sal de sodio de un ácido carboxílico se calienta con <b>cal sodada</b> (NaOH + CaO): R–COONa + NaOH → R–H + Na₂CO₃. El alcano tiene un carbono menos. El CaO evita la hidratación y carbonatación de la sosa.</p>`],
      ['Obtención de alquenos: deshidratación de alcoholes', `<p>Con H₂SO₄ concentrado y calor (≈170 °C). Primero se forma un <b>sulfato ácido de alquilo</b> que al calentarse se descompone regenerando el ácido. <b>Regla de Saytzeff (Zaitsev)</b>: el hidrógeno sale preferentemente del carbono adyacente al funcional que tiene <b>menos hidrógenos</b>; el doble enlace queda hacia el carbono más sustituido. Fórmula general de los alquenos (olefinas): CₙH₂ₙ.</p>`],
      ['Obtención del etino', `<p>CaC₂ + 2 H₂O → HC≡CH + Ca(OH)₂ (Wöhler, 1862). El acetileno es un gas muy inflamable; con oxígeno su llama supera 3 000 °C. Alquinos: CₙH₂ₙ₋₂.</p>`],
      ['Halogenación', `<p><b>Alcanos</b> (solo enlaces σ): con luz UV dan <b>sustitución</b> por radicales libres → halogenuro de alquilo + HX. <b>Alquenos y alquinos</b>: dan <b>adición</b>; se rompen los enlaces π y se obtienen compuestos di- o tetrahalogenados (1 o 2 moles de X₂ en alquinos).</p>`],
      ['Hidrogenación (reducción catalítica)', `<p>Adición de H₂ a enlaces múltiples con catalizador (Pt, Pd, Ni), temperatura y presión. Alquino + 1 H₂ → alqueno; + 2 H₂ → alcano (hidrogenación total, agotante o saturación). También se usan reductores como NaBH₄ o LiAlH₄.</p>`],
      ['Hidrohalogenación y regla de Markovnikov', `<p>Adición electrofílica de HX (HF, HCl, HBr, HI) a alquenos o alquinos. <b>Regla de Markovnikov</b> (1869): el nucleófilo (X⁻) se une al carbono del enlace múltiple que tiene <b>menos hidrógenos</b> y el H⁺ al que tiene más ("el rico se hace más rico"). En alquinos: 1 mol de HX → haluro de vinilo; 2 moles → dihalogenuro geminal.</p>`],
      ['Hidratación de alquenos', `<p>Alqueno + H₂O con H₂SO₄ como catalizador → alcohol, siguiendo Markovnikov (el –OH al carbono con menos H). Pasa por un sulfato ácido de alquilo. Es la reacción inversa de la deshidratación.</p>`],
      ['Oxidación total (combustión)', `<p>Los hidrocarburos arden con O₂ en exceso ante una flama o chispa: CₓHᵧ + O₂ → CO₂ + H₂O + energía. Con poco oxígeno se forma CO (tóxico). Balanceo: primero C, luego H y al final O; si el O₂ queda fraccionario, multiplica todo.</p><p class="tip">Repercusiones: el CO₂ contribuye al efecto invernadero; el CO es tóxico; los óxidos de azufre y nitrógeno generan lluvia ácida. Medidas: eficiencia energética, catalizadores, energías limpias.</p>`],
      ['Cracking (pirólisis)', `<p>A ≈700 °C, sin aire y con catalizadores, un alcano de cadena larga se rompe en un alcano más pequeño y un alqueno (principalmente eteno), y a veces H₂. Ej.: C₁₆H₃₄ → C₁₀H₂₀ + C₆H₁₄. Así se obtiene gasolina a partir de fracciones de menor valor (importancia del índice de octano).</p>`],
      ['Polimerización', `<p>Unión de moléculas simples (<b>monómeros</b>) para formar macromoléculas. 2 = dímero, 3 = trímero, 4 = tetrámero, 5 o más = polímero. Tipos: por <b>adición</b> (en cadena; monómeros con enlaces múltiples) y por <b>condensación</b> (por etapas, se libera una molécula pequeña). Etapas de la adición: <b>iniciación</b> (monómeros activados), <b>propagación</b> (cadena activada que crece) y <b>terminación</b>.</p>
        <table class="tbl"><tr><th>Monómero</th><th>Polímero</th><th>Usos</th></tr><tr><td>eteno</td><td>polietileno (PE)</td><td>bolsas, envases</td></tr><tr><td>propeno</td><td>polipropileno (PP)</td><td>tapas, fibras</td></tr><tr><td>cloruro de vinilo</td><td>PVC</td><td>tuberías</td></tr><tr><td>estireno</td><td>poliestireno (PS)</td><td>unicel, desechables</td></tr><tr><td>tetrafluoroeteno</td><td>teflón (PTFE)</td><td>sartenes</td></tr><tr><td>acrilonitrilo</td><td>PAN</td><td>fibras acrílicas</td></tr><tr><td>metacrilato de metilo</td><td>PMMA (plexiglás)</td><td>acrílicos</td></tr></table>`]
    ],
    oxigenados: [
      ['Oxidación de alcoholes', `<p>Agentes oxidantes [O]: KMnO₄, K₂CrO₄, K₂Cr₂O₇. La oxidación implica la pérdida de hidrógenos del carbono que tiene el –OH:</p><ul><li><b>Alcohol primario</b> → aldehído → ácido carboxílico (etanol → etanal → ácido acético, "ya se avinagró").</li><li><b>Alcohol secundario</b> → cetona.</li><li><b>Alcohol terciario</b> → no se oxida (no tiene H en el carbono funcional).</li></ul><p>Alcoholímetro: 3 CH₃CH₂OH + 2 K₂Cr₂O₇ + 8 H₂SO₄ → 3 CH₃COOH + 2 Cr₂(SO₄)₃ + 2 K₂SO₄ + 11 H₂O; el dicromato naranja pasa a Cr³⁺ verde.</p>`],
      ['Reducción (hidrogenación) de compuestos oxigenados', `<p>Agentes reductores [H]: H₂ con Pd, Pt o Ni; NaBH₄; LiAlH₄. Es la inversa de la oxidación: ácido → aldehído → alcohol primario; cetona → alcohol secundario (propanona → 2-propanol).</p>`],
      ['Esterificación de Fischer', `<p>Ácido carboxílico + alcohol ⇌ éster + agua, catalizada por un ácido fuerte (H₂SO₄). Es una sustitución nucleofílica en el grupo acilo: el –OH del ácido se reemplaza por el –OR del alcohol. Con glicerol (1,2,3-propanotriol) y ácidos grasos (12 o más carbonos) se obtienen triglicéridos.</p><p>Olores: butanoato de metilo (piña), etanoato de pentilo (plátano), pentanoato de pentilo (manzana), etanoato de octilo (naranja), octanoato de heptilo (frambuesa).</p>`],
      ['Hidrólisis de ésteres', `<p><b>Ácida</b> (H⁺, disolución diluida): inversa de la esterificación → ácido + alcohol. <b>Alcalina</b> (NaOH o KOH): el OH⁻ es mejor nucleófilo que el agua → <b>sal orgánica</b> + alcohol. Si el éster es una grasa (triglicérido), el producto es <b>jabón</b> (sales sódicas o potásicas de ácidos grasos) y glicerina: <b>saponificación</b>.</p>`],
      ['Combustión de oxigenados', `<p>Metanol, etanol, ácidos, acetona y glucosa también se oxidan totalmente a CO₂ y H₂O liberando energía (p. ej., el etanol libera ≈1 366 kJ/mol).</p>`]
    ],
    benceno: [
      ['Características', `<p>C₆H₆, líquido incoloro, volátil, muy inflamable, de olor agradable, <b>tóxico y cancerígeno</b>. Faraday lo aisló en 1825 del gas de alumbrado; está en el alquitrán de hulla y en el petróleo crudo. Al halogenarse da un solo derivado monohalogenado: sus seis carbonos son equivalentes.</p>`],
      ['Estructura de Kekulé y resonancia', `<p>Kekulé (1865) propuso un hexágono regular con enlaces simples y dobles alternados (se le ocurrió en un sueño). Como el benceno no se comporta como un alqueno, se explica con la <b>teoría de resonancia</b>: es un híbrido entre las estructuras posibles. Las distancias C–C son todas de 1.39 Å, intermedias entre C–C (1.54 Å) y C=C (1.34 Å).</p><p>Cada carbono es <b>sp²</b> (120°, plano): forma enlaces σ con dos C y un H; su orbital p puro forma con los demás una nube π de <b>6 electrones</b> deslocalizados, como dos "rosquillas" arriba y abajo del anillo.</p>`],
      ['Nomenclatura', `<ul><li><b>Monosustituidos</b>: nombre del sustituyente + benceno (clorobenceno). Nombres comunes: tolueno (metilbenceno), fenol (hidroxibenceno), anilina (aminobenceno), estireno (vinilbenceno), cumeno (isopropilbenceno); y solo por nombre común: ácido benzoico, ácido bencensulfónico, benzaldehído, benzamida, benzoato de sodio.</li>
        <li><b>Disustituidos</b>: números o prefijos orto (1,2), meta (1,3), para (1,4). Si ningún grupo da nombre común: orden alfabético + benceno (p-bromoyodobenceno). Si uno da nombre común, puede nombrarse como su derivado y ese carbono es el 1 (o-etilanilina, 2-cloro-4-nitrofenol). Si el grupo que da nombre común aparece más de una vez, se nombra como derivado del benceno (excepto xilenos: o-, m-, p-xileno; catecol, resorcinol, hidroquinona).</li>
        <li><b>Polisustituidos</b>: localizadores más bajos; si hay empate, orden alfabético; considerar los grupos con prioridad (–SO₃H y –COOH siempre cambian el nombre).</li></ul>`],
      ['Reacciones del benceno', `<p>Por su estabilidad, el benceno da <b>sustitución electrofílica aromática</b>, no adición:</p><ul><li>Obtención: benzoato de sodio + cal sodada → benceno + Na₂CO₃.</li><li>Halogenación: X₂ con FeX₃ → halobenceno + HX.</li><li>Nitración: HNO₃ + H₂SO₄ → nitrobenceno + H₂O.</li><li>Sulfonación: H₂SO₄ (SO₃) → ácido bencensulfónico + H₂O.</li><li>Alquilación de Friedel-Crafts: R–X + AlCl₃ → alquilbenceno + HX (benceno + 2-bromopropano → cumeno).</li></ul>`],
      ['Efecto director', `<table class="tbl"><tr><th>1er orden: orto-para</th><th>2º orden: meta</th></tr><tr><td>–OH, –NH₂, –NHR, –OR, –R (alquilo), –C₆H₅ (activantes); –F, –Cl, –Br, –I (desactivantes débiles)</td><td>–NO₂, –SO₃H, –COOH, –CHO, –COR, –COOR, –CN (desactivantes)</td></tr></table><p>Si hay varios grupos, manda el director más fuerte (activantes > halógenos > meta).</p>`],
      ['Impacto ecológico', `<p>El benceno y muchos derivados son tóxicos y cancerígenos; se deben manejar con ventilación, guantes y lejos de flamas, evitar usar gasolina o thinner para limpiar la piel y desechar los residuos como peligrosos.</p>`]
    ],
    gases: [
      ['Teoría cinético-molecular', `<ul><li>La materia está formada por partículas (átomos o moléculas) en continuo movimiento aleatorio.</li><li>En los gases el tamaño de las partículas es despreciable frente a la distancia que las separa; casi no interactúan salvo en los choques.</li><li>Los choques entre partículas y con las paredes son <b>elásticos</b>.</li><li>La energía cinética media depende de la temperatura.</li></ul><p><b>Gas ideal</b>: cumple estrictamente lo anterior. Un gas real se acerca al ideal a baja presión y alta temperatura, con fórmula sencilla y poca reactividad (p. ej., helio).</p><p>Gases: sin forma ni volumen fijos, se expanden, forman mezclas homogéneas. Otros estados: plasma (99 % de la materia visible), condensado de Bose-Einstein (1995).</p>`],
      ['Variables: P, V, T y n', `<p><b>Temperatura</b>: medida de la energía cinética media de las partículas (no depende de la cantidad de materia). <b>Calor</b>: energía térmica en tránsito entre cuerpos a distinta temperatura. <b>Presión</b>: P = F/A, se debe a los choques contra las paredes (SI: pascal). <b>Volumen</b>: espacio que ocupa (SI: m³; 1 cm³ = 1 mL). <b>Masa</b>: cantidad de materia (SI: kg), no confundir con peso.</p>
        <table class="tbl"><tr><th>Escalas</th><td>K = °C + 273</td><td>°F = 1.8 °C + 32</td><td>°C = (°F − 32)/1.8</td><td>R = °F + 460</td><td>R = 1.8 K</td></tr></table>
        <table class="tbl"><tr><th>Presión</th><td>1 atm = 760 mmHg = 760 torr = 101 325 Pa = 1.01325 bar = 14.7 psi = 1.033 kg/cm²</td></tr><tr><th>Volumen</th><td>1 L = 1 000 mL = 1 dm³ · 1 m³ = 1 000 L · 1 gal = 3.785 L · 1 ft³ = 28.3 L</td></tr><tr><th>Masa</th><td>1 kg = 1 000 g = 2.2 lb · 1 lb = 453.6 g</td></tr></table>`],
      ['Mol y número de Avogadro', `<p>1 mol = 6.022 × 10²³ partículas (Nₐ) = la masa molar en gramos. En condiciones normales (CNPT: 0 °C y 1 atm) un mol de gas ideal ocupa <b>22.4 L</b> (volumen molar). n = m / PM. Moléculas diatómicas gaseosas: H₂, N₂, O₂, F₂, Cl₂ (Br₂ líquido, I₂ sólido).</p>`],
      ['Leyes de los gases', `<table class="tbl"><tr><th>Ley</th><th>Constante</th><th>Proceso</th><th>Ecuación</th></tr>
        <tr><td>Boyle-Mariotte</td><td>T</td><td>isotérmico</td><td>P₁V₁ = P₂V₂</td></tr>
        <tr><td>Charles</td><td>P</td><td>isobárico</td><td>V₁/T₁ = V₂/T₂</td></tr>
        <tr><td>Gay-Lussac</td><td>V</td><td>isocórico</td><td>P₁/T₁ = P₂/T₂</td></tr>
        <tr><td>General (combinada)</td><td>masa</td><td>—</td><td>P₁V₁/T₁ = P₂V₂/T₂</td></tr>
        <tr><td>Gases ideales</td><td>—</td><td>—</td><td>PV = nRT</td></tr></table>
        <p>La temperatura <b>siempre</b> en escala absoluta (K o R). R = 0.082 L·atm/(mol·K) = 62.36 L·mmHg/(mol·K) = 8.314 J/(mol·K). Con masa y densidad: PV = (m/PM)RT, d = P·PM/(RT).</p><p>Presión atmosférica: Acapulco 760 mmHg; CDMX ≈586 mmHg; La Rinconada (Perú) ≈416 mmHg.</p>`],
      ['Repercusiones ecológicas de los gases', `<p>CO₂ y CH₄ (efecto invernadero), CO (tóxico), SO₂ y NOₓ (lluvia ácida), CFC (capa de ozono). Propuestas: transporte limpio, eficiencia energética, reforestación, verificación vehicular, energías renovables.</p>`]
    ],
    disoluciones: [
      ['Conceptos básicos', `<p><b>Disolución</b>: mezcla homogénea de dos o más sustancias. <b>Soluto</b>: lo que se disuelve (menor proporción). <b>Disolvente</b>: medio en que se disuelve (mayor proporción; el agua es el disolvente universal). <b>Concentración</b>: cantidad de soluto en una cantidad dada de disolución o disolvente.</p><p>Características: son homogéneas, no se separan por filtración ni por reposo, sus componentes se separan por métodos físicos (destilación, evaporación), y sus propiedades dependen de la concentración.</p>`],
      ['Disoluciones empíricas', `<ul><li><b>Diluida</b>: poca cantidad de soluto respecto a lo que puede disolver.</li><li><b>Concentrada</b>: cantidad considerable de soluto, aún puede disolver más.</li><li><b>Saturada</b>: la máxima cantidad de soluto que puede disolver a esa temperatura (equilibrio).</li><li><b>Sobresaturada</b>: más soluto que la saturada; es inestable (se obtiene calentando y enfriando lentamente).</li></ul>`],
      ['Disoluciones valoradas', `<table class="tbl"><tr><th>Unidad</th><th>Fórmula</th></tr>
        <tr><td>% masa/masa</td><td>(m soluto / m disolución) × 100</td></tr>
        <tr><td>% masa/volumen</td><td>(g soluto / mL disolución) × 100</td></tr>
        <tr><td>% volumen/volumen</td><td>(V soluto / V disolución) × 100</td></tr>
        <tr><td>ppm</td><td>mg soluto / L disolución (o mg/kg)</td></tr>
        <tr><td>Molaridad M</td><td>n / V(L) = m / (PM · V)</td></tr>
        <tr><td>Molalidad m</td><td>n soluto / kg disolvente</td></tr>
        <tr><td>Normalidad N</td><td>eq / V(L) = m / (Peq · V) = M × (eq/mol)</td></tr>
        <tr><td>Fracción molar X</td><td>nᵢ / n total</td></tr></table>`],
      ['Peso equivalente', `<p>Peq = PM / (equivalentes por mol). Ácidos: número de H⁺ ionizables (HCl 1, H₂SO₄ 2, H₃PO₄ 3). Bases: número de OH⁻ (NaOH 1, Mg(OH)₂ 2, Al(OH)₃ 3). Sales: carga total positiva del catión (NaCl 1, CaCO₃ 2, Al₂(SO₄)₃ 6).</p>`],
      ['Principio de equivalencia y dilución', `<p>En una neutralización completa los equivalentes de ácido igualan a los de base: <b>N₁V₁ = N₂V₂</b>. Al diluir no cambia la cantidad de soluto: <b>C₁V₁ = C₂V₂</b> (misma unidad de concentración en ambos lados). Ej.: para preparar 250 mL de 0.2 g/L a partir de 2 g/L se toman 25 mL y se aforan con agua.</p>`]
    ]
  };
  SQ.Plan = [
    { w: 'Semana 1', topics: ['Tipos de reacciones orgánicas y mecanismos (PG 1.1)', 'Reacciones de alcanos: Dumas, halogenación, combustión, cracking (PG 1.2)', 'Funcionamiento de una refinería'], links: ['mecanismos', 'reacciones'] },
    { w: 'Semana 2', topics: ['Alquenos y alquinos: Zaitsev, Markovnikov, deshidratación, hidratación, etino (PG 1.3)', 'Productos de adición y combustión de noneno y nonino (PG 1.4)'], links: ['reacciones'] },
    { w: 'Semana 3', topics: ['Práctica 1: obtención de alcanos, alquenos y alquinos', 'Polimerización: ecuación general, poliestireno, usos (PG 1.5)'], links: ['reacciones'] },
    { w: 'Semana 4', topics: ['Práctica 2: polimerización', 'Oxidación de alcoholes primarios y secundarios (PG 1.6)', 'Reducción de ácidos, aldehídos y cetonas (PG 1.7)'], links: ['reacciones'] },
    { w: 'Semana 5', topics: ['Esterificación, hidrólisis ácida y alcalina, saponificación (PG 1.8)'], links: ['reacciones'] },
    { w: 'Semana 6', topics: ['Práctica 3: oxidación', 'Características del benceno: Kekulé, resonancia, electrones π (PG 1.9)', 'Nomenclatura del benceno (PG 1.10)'], links: ['benceno'] },
    { w: 'Semana 7', topics: ['Práctica 4: esterificación e hidrólisis', 'Reacciones del benceno y directores de 1er y 2º orden (PG 1.11)', 'Práctica virtual: benceno'], links: ['benceno'] },
    { w: 'Semana 8', topics: ['TCM, gas ideal y real; variables P, V, T, n (PG 2.1-2.2)', 'Conversiones de temperatura y unidades', 'Leyes de Boyle, Charles y Gay-Lussac (PG 2.3)'], links: ['gases'] },
    { w: 'Semana 9', topics: ['Práctica 5: leyes del estado gaseoso', 'Ecuación de los gases ideales, R, volumen, densidad y masa (PG 2.4)'], links: ['gases'] },
    { w: 'Semana 10', topics: ['Ejercicios integradores de gases (Ej. 28-30)'], links: ['gases'] },
    { w: 'Semana 11', topics: ['Práctica 6: gases ideales', 'Disoluciones empíricas (PG 3.1)', 'Disoluciones valoradas (PG 3.2)'], links: ['disoluciones'] },
    { w: 'Semana 12', topics: ['% m/m, molaridad, normalidad, equivalencia (Ej. 32-37)'], links: ['disoluciones'] },
    { w: 'Semana 13', topics: ['Práctica 7: disoluciones'], links: ['disoluciones'] },
    { w: 'Semana 14', topics: ['Repaso general y simulacro de examen'], links: ['examen'] }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
