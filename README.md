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
Con Node.js instalado: `npm test`. Verifica la nomenclatura (estructura → nombre → estructura), las reacciones, los isómeros, los cálculos de gases y disoluciones, y que los generadores produzcan ejercicios con respuestas correctas.

---

## 2. Secciones

| Sección | Qué puedes hacer |
|---|---|
| **Laboratorio molecular** | Armar compuestos estilo Canva: arrastra átomos, grupos funcionales, radicales y anillos; dibuja cadenas arrastrando; clic en un enlace para hacerlo doble o triple. **La valencia se respeta siempre**: un carbono solo acepta 4 enlaces, el oxígeno 2, el nitrógeno 3, los halógenos 1…; si intentas pasarte, el átomo se sacude y aparece un aviso. Al pasar el cursor sobre un átomo ves sus enlaces usados y libres, sus H, su hibridación y si es carbono 1°, 2°, 3° o 4°. Obtienes al instante el **nombre** (estilo del curso, IUPAC actual y nombre común), la explicación de por qué se llama así, la fórmula molecular y semidesarrollada, la masa molar, el tipo de carbonos (1°, 2°, 3°, 4°), la hibridación y la numeración. Puedes **validar el nombre que tú escribas**, dibujar a partir de un nombre, exportar PNG/SVG y guardar o abrir archivos. |
| **Nomenclatura** | Nombre ↔ estructura en ambos sentidos, reglas, tabla de grupos funcionales, radicales y raíces numéricas, y práctica. |
| **Isomería** | Genera **todos** los isómeros estructurales de una fórmula (C₅H₁₂, C₄H₁₀O, C₄H₈O₂…) y clasifica el tipo de isomería entre dos compuestos. |
| **Tipos y mecanismos** | Rupturas homolítica y heterolítica animadas, reactivos nucleófilos, electrófilos y radicales, y efecto inductivo visual. |
| **Simulador de reacciones** | 22 reacciones que trabajan sobre la estructura real: Dumas, halogenación, combustión balanceada, cracking, deshidratación (Saytzeff), hidrogenación, hidrohalogenación e hidratación (Markovnikov), polimerización, oxidación y reducción, esterificación, hidrólisis ácida y alcalina, saponificación y reacciones del benceno con efecto director. Incluye un **modo reto** que oculta los productos. |
| **Benceno** | Arma derivados en el anillo, obtén sus nombres (derivado del benceno o del nombre común, o-/m-/p-), visualiza los efectos directores, la resonancia y las reacciones. |
| **Estado gaseoso** | Conversiones (°C, K, °F, R; presión, volumen, masa), mol y masa molar, leyes de Boyle, Charles, Gay-Lussac, combinada, gases ideales y densidad **con procedimiento completo** (datos, conversión, despeje, sustitución y resultado), gráficas y un simulador de partículas. |
| **Disoluciones** | % m/m, % m/v, % v/v, ppm, molaridad, molalidad, normalidad, fracción molar, dilución y principio de equivalencia con procedimiento; peso equivalente automático y un vaso interactivo para las disoluciones empíricas. |
| **Práctica por tema** | Cada tema tiene su propio **generador de ejercicios**: las moléculas, los reactivos y los valores se crean al momento, así que nunca se repiten. Cada ejercicio viene **ilustrado** (cilindros con émbolo y manómetro, vasos, buretas, termómetros, balanza, reacciones con el producto oculto), con pistas, validación en vivo de lo que escribes, XP, niveles, rachas y meta diaria. Hay 3 niveles y varios tipos de ejercicio (nombrar, dibujar, opción múltiple, numéricos y de teoría). |
| **Exámenes y simulacros** | Simulacros por unidad, examen final o examen personalizado, con temporizador, modo de calificación al final o modo guiado, calificación de 0 a 10 y revisión con la solución de cada pregunta. |
| **Mi progreso** | Aciertos por tema, historial de exámenes y recomendación del tema a reforzar. |
| **Guía de estudio** | Resumen de toda la teoría del curso con buscador. |
| **Tabla periódica** | Masas atómicas, números de oxidación y calculadora de masa molar y composición porcentual. |

### Convenciones de nomenclatura
El sistema sigue las reglas de los apuntes del curso (orden alfabético por nombre base sin contar iso-, sec-, ter- ni neo-; numeración desde el halógeno; «2-penteno», «2-butanol», «4-aminononano», «terbutil», «isopentil») y **también acepta** la forma IUPAC actual («pent-2-eno», «butan-2-ol», «terc-butil») y los nombres comunes (acetona, alcohol isopropílico, acetato de etilo, tolueno, cumeno, o-xileno, etc.). Cuando escribes un nombre, el validador lo convierte en estructura y la compara con la correcta. Así distingue un nombre correcto escrito con otro orden de una numeración equivocada o de otro compuesto.

### Alcance
- Compuestos de cadena abierta, cicloalcanos y derivados del benceno con un anillo. Los heterociclos y los anillos fusionados (naftaleno) quedan fuera, como en el programa.
- Los isómeros generados son estructurales; no distingue la isomería cis/trans ni la óptica (sí está explicada en la guía).

---

## 3. Publicarlo en internet (gratis)

Como no tiene paso de compilación, basta con subir la carpeta tal cual:

- **Netlify Drop:** entra a <https://app.netlify.com/drop> y arrastra la carpeta `quimica3-lab`. Te da una URL al momento.
- **GitHub Pages:** crea un repositorio, sube el contenido de la carpeta y ve a **Settings → Pages → Deploy from a branch → `main` / `(root)`**. Queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.
- **Vercel:** `npx vercel` dentro de la carpeta (o importa el repositorio desde vercel.com). No configures ningún comando de build.

---

## 4. Estructura del proyecto

```
quimica3-lab/
├── index.html            Página principal (carga todos los scripts)
├── css/styles.css        Estilos (tema claro y oscuro, diseño adaptable)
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
├── js/data/              Guía de estudio, plan semanal y banco de teoría
├── js/ui/                Íconos vectoriales, ilustraciones, dibujo SVG, editor molecular y armazón de la app
├── js/views/             Pantallas de cada sección
├── tests/                Pruebas (npm test)
├── server.js             Servidor local sin dependencias
└── .vscode/              Extensión recomendada y configuración de depuración
```

### Personalizar
- **Preguntas de teoría:** agrégalas en `js/data/theory-bank.js` con el formato `[tema, pregunta, respuesta correcta, [distractores], explicación]`.
- **Nuevos tipos de ejercicio:** en `js/core/generators.js`, agrega un objeto `{ id, label, fn }` a la lista del tema; `fn` devuelve el enunciado, el tipo de respuesta, `check()` y la solución.
- **Guía de estudio:** en `js/data/theory-notes.js`.
#   Q u m i c a I I I _ I V  
 