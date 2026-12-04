# Química III Lab

Sistema de estudio interactivo para **Química III (NMS del IPN)**, basado en los materiales del curso y en el programa de *La Liga Química*:

- **Unidad 1.** Reacciones químicas de compuestos orgánicos (tipos y mecanismos, hidrocarburos, polímeros, compuestos oxigenados, benceno).
- **Unidad 2.** Estado gaseoso.
- **Unidad 3.** Disoluciones.
- **Repaso de Química II:** nomenclatura orgánica e isomería.

No necesita instalar paquetes ni compilar: es HTML, CSS y JavaScript puro.

---

## 1. Cómo abrirlo en Visual Studio Code

1. Descomprime el `.zip` y abre la carpeta `quimica3-lab` en VS Code (**Archivo → Abrir carpeta…**).
2. Elige **una** de estas opciones:

| Opción | Qué necesitas | Pasos |
|---|---|---|
| **A. Live Server (recomendada)** | Extensión **Live Server** (Ritwick Dey). VS Code te la sugerirá al abrir la carpeta. | Clic derecho sobre `index.html` → **Open with Live Server**. Se abre en `http://127.0.0.1:5500`. Se recarga solo cuando guardas cambios. |
| **B. Node.js** | [Node.js](https://nodejs.org) 16 o más reciente. | En la terminal de VS Code (**Ctrl+ñ** o **Terminal → Nueva terminal**): `npm start` (o `node server.js`). Abre `http://localhost:5173`. |
| **C. Sin nada** | Solo un navegador. | Doble clic en `index.html`. También funciona sin servidor. |

> Usa Chrome, Edge o Firefox actualizados. Tu progreso (ejercicios, exámenes, plan de estudio y el último dibujo) se guarda en el navegador (`localStorage`).

### Pruebas automáticas (opcional)
Con Node.js instalado: `npm test`. Verifica la nomenclatura (estructura → nombre → estructura), las reacciones, los problemas de referencia con análisis dimensional (`tests/dimensional.js`), los isómeros, los cálculos de gases y disoluciones, y que los generadores produzcan ejercicios con respuestas correctas.

---

## 2. Secciones

| Sección | Qué puedes hacer |
|---|---|
| **Laboratorio molecular** | Armar compuestos estilo Canva: arrastra átomos, grupos funcionales, radicales y anillos; dibuja cadenas arrastrando; clic en un enlace para hacerlo doble o triple. **La valencia se respeta siempre**: un carbono solo acepta 4 enlaces, el oxígeno 2, el nitrógeno 3, los halógenos 1…; si intentas pasarte, el átomo se sacude y aparece un aviso. Al pasar el cursor sobre un átomo ves sus enlaces usados y libres, sus H, su hibridación y si es carbono 1°, 2°, 3° o 4°. Obtienes al instante el **nombre** (estilo del curso, IUPAC actual y nombre común), la explicación de por qué se llama así, la fórmula molecular y semidesarrollada, la masa molar, el tipo de carbonos (1°, 2°, 3°, 4°), la hibridación y la numeración. Puedes **validar el nombre que tú escribas**, dibujar a partir de un nombre, descargar la imagen en PNG y guardarla en tu cuenta. |
| **Nomenclatura** | Nombre ↔ estructura en ambos sentidos, reglas, tabla de grupos funcionales, radicales y raíces numéricas, y práctica. |
| **Isomería** | Genera **todos** los isómeros estructurales de una fórmula (C₅H₁₂, C₄H₁₀O, C₄H₈O₂…) y clasifica el tipo de isomería entre dos compuestos. |
| **Tipos y mecanismos** | Rupturas homolítica y heterolítica animadas, reactivos nucleófilos, electrófilos y radicales, y efecto inductivo visual. |
| **Simulador de reacciones** | 22 reacciones que trabajan sobre la estructura real: Dumas, halogenación, combustión balanceada, cracking, deshidratación (Saytzeff), hidrogenación, hidrohalogenación e hidratación (Markovnikov), polimerización, oxidación y reducción, esterificación, hidrólisis ácida y alcalina, saponificación y reacciones del benceno con efecto director. Incluye un **modo reto** que oculta los productos. Cada reacción muestra qué reactivos necesita, qué va **sobre y debajo de la flecha** (catalizador y condiciones), la ecuación general y ejemplos dibujados. |
| **Benceno** | Ejercicios «Completa la ecuación» (falta un reactivo, un producto o el subproducto) y «Relaciona las columnas». Arma derivados en el anillo, obtén sus nombres (derivado del benceno o del nombre común, o-/m-/p-), visualiza los efectos directores, la resonancia y las reacciones. Incluye la **prioridad para nombrar** (qué grupo es el carbono 1), **qué grupo manda cuando hay varios** en el anillo y el **orden de síntesis** (por qué importa qué reacción haces primero), con ejercicios generados de cada caso. |
| **Estado gaseoso** | Problemas con análisis dimensional y unidades mezcladas (lb, gal, pie³, lb/pulg², kg/cm², torr, cmHg, °F, R), Gay-Lussac y ley combinada con temperatura final, gas recogido sobre agua (Dalton) e identificación de un gas desconocido. Conversiones (°C, K, °F, R; presión, volumen, masa), mol y masa molar, leyes de Boyle, Charles, Gay-Lussac, combinada, gases ideales y densidad **con procedimiento completo** (datos, conversión, despeje, sustitución y resultado), gráficas y un simulador de partículas. Incluye una **tabla general de unidades**: qué representa cada una y su equivalencia. |
| **Disoluciones** | % m/m, % m/v, % v/v, ppm, molaridad, molalidad, normalidad, fracción molar, dilución y principio de equivalencia con procedimiento; peso equivalente automático y un vaso interactivo para las disoluciones empíricas. |
| **Reto diario** | 5 preguntas iguales para todos ese día, con XP extra y comodines. También hay un **repaso inteligente** que elige lo que más se te dificulta. |
| **Práctica por tema** | Cada tema tiene su propio **generador de ejercicios**: las moléculas, los reactivos y los valores se crean al momento, así que nunca se repiten. Cada ejercicio viene **ilustrado** (cilindros con émbolo y manómetro, vasos, buretas, termómetros, balanza, reacciones con el producto oculto), con pistas, validación en vivo de lo que escribes, XP, niveles, rachas y meta diaria. Hay 3 niveles y varios tipos de ejercicio (nombrar, dibujar, opción múltiple, numéricos y de teoría). |
| **Exámenes y simulacros** | Simulacros por unidad, examen final o examen personalizado, con temporizador, modo de calificación al final o modo guiado, calificación de 0 a 10 y revisión con la solución de cada pregunta. |
| **Mi progreso** | Aciertos por tema, historial de exámenes y recomendación del tema a reforzar. |
| **Mi cuenta** | Registro con validación, confirmación por código, recuperación de contraseña, ranking semanal, logros, avatar, moléculas guardadas y seguridad (cambiar contraseña o correo, cerrar sesiones, borrar cuenta). |
| **Guía de estudio** | Resumen de toda la teoría del curso con buscador. |
| **Tabla periódica** | Masas atómicas, números de oxidación y calculadora de masa molar y composición porcentual. |

### Convenciones de nomenclatura
El sistema sigue las reglas de los apuntes del curso (orden alfabético por nombre base sin contar iso-, sec-, ter- ni neo-; numeración desde el halógeno; «2-penteno», «2-butanol», «4-aminononano», «terbutil», «isopentil») y **también acepta** la forma IUPAC actual («pent-2-eno», «butan-2-ol», «terc-butil») y los nombres comunes (acetona, alcohol isopropílico, acetato de etilo, tolueno, cumeno, o-xileno, etc.). Cuando escribes un nombre, el validador lo convierte en estructura y la compara con la correcta. Así distingue un nombre correcto escrito con otro orden de una numeración equivocada o de otro compuesto.

### Alcance
- Compuestos de cadena abierta, cicloalcanos y derivados del benceno con un anillo. Los heterociclos y los anillos fusionados (naftaleno) quedan fuera, como en el programa.
- Los isómeros generados son estructurales; no distingue la isomería cis/trans ni la óptica (sí está explicada en la guía).

---

## 3. Cuentas, experiencia y despliegue (Supabase + Vercel + Render)

La app funciona **sin cuenta**: todo el contenido está disponible y el progreso se guarda en el navegador. Con cuenta se agrega:

- **Tu progreso en la nube.** Entras desde la compu de la escuela, tu celular o tu casa y ahí está, y no se pierde si borras el navegador.
- **Ranking semanal** de XP entre todos los alumnos. Es opcional: puedes ocultarte.
- **Avatar:** cualquier elemento que ya desbloqueaste.
- **Logros** con XP extra.
- **Moléculas guardadas** desde el laboratorio.
- **Pasar a tu cuenta** lo que hiciste sin cuenta en ese navegador (te lo ofrece al entrar por primera vez).
- **Borrar tu cuenta** cuando quieras.

Si se va el internet, la app guarda tus respuestas en una cola y las sube al reconectar.

### La experiencia sí sirve para algo

| Mecánica | Cómo funciona |
|---|---|
| **Nivel = elemento** | Cada nivel desbloquea el elemento con ese número atómico: nivel 6 es carbono y nivel 8 oxígeno. En **Mi progreso** vas llenando tu tabla periódica. |
| **Comodines** | Empiezas con 3 y ganas 1 por nivel y 1 por cada reto diario con 4 o 5 aciertos. En exámenes y retos, un comodín **quita dos opciones incorrectas** o **da una pista** sin penalización. |
| **Reto diario** | 5 preguntas de temas distintos, **las mismas para todos ese día**. Da +5 XP por acierto y +15 si son perfectas. Se juega una vez al día. |
| **Repaso inteligente** | 10 ejercicios de los tipos que menos dominas o no has practicado. Se adapta con cada repaso. |
| **Ranking semanal** | XP ganada de lunes a domingo. Se reinicia cada semana para que cualquiera pueda subir. |

XP por ejercicio = 10 × puntaje (usar la pista da 80 %; ver la solución da 0). El servidor calcula el XP de las cuentas, así que no se puede inflar.

### Servicios

| Servicio | Para qué | Costo |
|---|---|---|
| **Supabase** | Base de datos y cuentas | Gratis |
| **Brevo** | Envío de correos (confirmación, códigos, recuperar contraseña) | Gratis hasta 300 al día |
| **Vercel** | Publicar la app | Gratis |
| **Render** | Opcional: la misma app servida con `node server.js` y `/api/health` | Gratis (se duerme tras 15 min sin uso) |

### Paso 1. Base de datos en Supabase
En **SQL Editor → New query**, ejecuta en este orden:
1. **Solo si ya habías ejecutado una versión anterior:** `supabase/reset.sql`. Borra las tablas viejas, incluidas las de profesores y grupos.
2. `supabase/migrations/20261203000100_schema.sql`
3. `supabase/migrations/20261203000200_security.sql`
4. `supabase/migrations/20261203000300_import_guard.sql`
5. `supabase/seed.sql` (temas, tipos de ejercicio, tabla periódica, plan y logros)

> Si ya ejecutaste las del 3 de diciembre (`…000100` y `…000200`), solo te falta `…000300_import_guard.sql`.

El diseño completo, el diagrama entidad-relación y las reglas de seguridad están en [`docs/database.md`](docs/database.md).

### Paso 2. Correos con Brevo y ajustes de seguridad
Sigue [`docs/correos-brevo.md`](docs/correos-brevo.md). Ahí se explica:
- cómo conectar Brevo;
- qué casillas activar (confirmar correo, códigos de 6 dígitos, contraseña mínima de 8 caracteres con letras y números);
- cómo pegar las plantillas en español;
- qué URLs permitir.

Sin este paso, Supabase solo envía correos a los miembros de tu equipo.

### Paso 3. Llaves públicas
`js/cloud/config.js` ya tiene la URL del proyecto y la **publishable key**. Esa llave es pública por diseño: la seguridad la dan las reglas RLS de la base. **Nunca** pongas ahí la *secret key* ni la contraseña de la base de datos.

En Vercel y Render, las variables `SUPABASE_URL` y `SUPABASE_ANON_KEY` generan ese archivo automáticamente en cada despliegue.

### Paso 4. Publicar
- **Vercel:** importa el repositorio de GitHub, elige el preset *Other* y agrega las dos variables. Cada `git push` vuelve a publicar.
- **Render (opcional):** **New → Blueprint** con el repositorio, y pon las mismas dos variables. `https://TU-SERVICIO.onrender.com/api/health` debe responder `"cuentas":true`.

### Qué cubre el sistema de cuentas
- **Registro:**
  - revisa en vivo que el nombre de usuario esté libre y tenga formato válido;
  - valida el correo;
  - mide la fuerza de la contraseña (mínimo 8 caracteres con letras y números, y no puede contener tu nombre ni ser una contraseña común);
  - pide confirmar la contraseña;
  - avisa si tienes Bloq Mayús activado;
  - detecta si el correo ya tiene cuenta.
- **Confirmación** con código de 6 dígitos (funciona en cualquier dispositivo) o con el botón del correo. Puedes reenviar el código con cuenta regresiva.
- **¿Olvidaste tu contraseña?:** te llega un código y creas una contraseña nueva.
- **Entrar con un código:** si no recuerdas la contraseña y quieres entrar de inmediato.
- **Enlaces vencidos, usados o abiertos en otro navegador:** mensaje claro y opción de pedir otro.
- **Seguridad:**
  - cambiar la contraseña (pide la actual o un código si no la recuerdas);
  - cambiar el correo (se confirma desde los dos);
  - cerrar sesión aquí o en todos tus dispositivos;
  - borrar tu cuenta (pide tu contraseña o un código y luego escribir tu usuario).
- Las opciones delicadas están ocultas hasta que haces clic en "Cambiar" o "Borrar…", y hay un menú en tu avatar (arriba a la derecha) para ir a tu cuenta o cerrar sesión.

### Variables de entorno
| Variable | Valor |
|---|---|
| `SUPABASE_URL` | `https://jxcfqtvrrfbzjqkebwao.supabase.co` |
| `SUPABASE_ANON_KEY` | la publishable key `sb_publishable_…` |

### Pruebas de la base de datos (opcional)
Con PostgreSQL 15 o superior instalado: `bash tests/db/run.sh`.

---

## 4. Estructura del proyecto

```
quimica3-lab/
├── index.html            Página principal (carga todos los scripts)
├── css/styles.css        Estilos base (tema claro y oscuro, diseño adaptable)
├── css/calm.css          Capa de diseño limpio (un solo color de acento)
├── js/cloud/             Cuentas: config.js (llaves públicas) y cloud.js (Supabase, cola sin conexión)
├── supabase/templates/   Plantillas de correo en español
├── docs/correos-brevo.md Guía para conectar Brevo
├── js/core/              Núcleo químico (no depende del navegador; se prueba con Node)
│   ├── elements.js       Tabla periódica, masas, números de oxidación
│   ├── formula.js        Lector de fórmulas, masa molar, equivalentes
│   ├── molecule.js       Grafo molecular, valencias, anillos, clave canónica
│   ├── layout.js         Acomodo 2D (semidesarrollada y zigzag)
│   ├── smiles.js         Lector SMILES interno (plantillas y pruebas)
│   ├── namer.js          Estructura → nombre (curso, IUPAC y común)
│   ├── parser.js         Nombre → estructura y validador de nombres
│   ├── reactions.js      Motor de reacciones orgánicas
│   ├── isomers.js        Generador y clasificador de isómeros
│   ├── gases.js          Unidades y leyes de los gases con procedimiento
│   ├── solutions.js      Concentraciones de disoluciones
│   └── generators.js     Generadores de ejercicios por tema
├── js/data/              Guía de estudio, guía visual de reacciones, plan semanal y banco de teoría
├── js/ui/                Íconos vectoriales, ilustraciones, dibujo SVG, editor molecular y armazón de la app
├── js/views/             Pantallas de cada sección
├── supabase/             Migraciones SQL, semilla y config de la CLI
├── docs/database.md      Diseño de la base de datos y diagrama ER
├── scripts/              build-config.js (Vercel) y gen-seed.js (semilla)
├── tests/                Pruebas (npm test) y pruebas de la base de datos (tests/db)
├── server.js             Servidor sin dependencias (local y Render)
├── vercel.json · render.yaml   Configuración de despliegue
└── .vscode/              Extensión recomendada y configuración de depuración
```

> **Si actualizas la base de datos:** vuelve a ejecutar `supabase/seed.sql` (agrega el tipo de respuesta «match» y los nuevos tipos de ejercicio); si no, los intentos de esos ejercicios en cuentas serían rechazados.

### Personalizar
- **Preguntas de teoría:** agrégalas en `js/data/theory-bank.js` con el formato `[tema, pregunta, respuesta correcta, [distractores], explicación]`.
- **Nuevos tipos de ejercicio:** en `js/core/generators.js`, agrega un objeto `{ id, label, fn }` a la lista del tema; `fn` devuelve el enunciado, el tipo de respuesta, `check()` y la solución.
- **Guía de estudio:** en `js/data/theory-notes.js`. Las tarjetas de reacciones (reactivos, condiciones sobre la flecha, ecuación general y ejemplos dibujados) están en `js/data/reaction-guide.js`.
- **Si agregas temas o tipos de ejercicio**, regenera la semilla con `node scripts/gen-seed.js` y vuelve a ejecutar `supabase/seed.sql`. Los intentos de un tipo que no esté en la base serían rechazados.
