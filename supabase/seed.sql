-- Generado por scripts/gen-seed.js — no editar a mano.
-- Catálogos de Química III Lab.

begin;

insert into public.course_units (code, name, sort_order) values
  ('repaso', 'Repaso (Química II)', 1),
  ('u1', 'Unidad 1 · Reacciones orgánicas', 2),
  ('u2', 'Unidad 2 · Estado gaseoso', 3),
  ('u3', 'Unidad 3 · Disoluciones', 4)
on conflict (code) do update set name = excluded.name, sort_order = excluded.sort_order;

insert into public.topics (code, unit_code, name, sort_order) values
  ('nomenclatura', 'repaso', 'Nomenclatura orgánica', 1),
  ('isomeria', 'repaso', 'Isomería', 2),
  ('mecanismos', 'u1', 'Tipos de reacción y mecanismos', 3),
  ('hidrocarburos', 'u1', 'Reacciones de hidrocarburos y polímeros', 4),
  ('oxigenados', 'u1', 'Reacciones de compuestos oxigenados', 5),
  ('benceno', 'u1', 'Benceno: estructura, nomenclatura y reacciones', 6),
  ('gases', 'u2', 'Estado gaseoso', 7),
  ('disoluciones', 'u3', 'Disoluciones', 8)
on conflict (code) do update set unit_code = excluded.unit_code, name = excluded.name, sort_order = excluded.sort_order;

insert into public.difficulty_levels (code, name, sort_order) values
  ('facil', 'Básico', 1),
  ('medio', 'Intermedio', 2),
  ('dificil', 'Avanzado', 3)
on conflict (code) do update set name = excluded.name;

insert into public.answer_types (code, name) values
  ('name', 'Escribir un nombre'),
  ('draw', 'Dibujar una estructura'),
  ('number', 'Resultado numérico'),
  ('choice', 'Opción múltiple'),
  ('text', 'Texto libre')
on conflict (code) do update set name = excluded.name;

insert into public.exercise_kinds (topic_code, code, name) values
  ('nomenclatura', 'nombrar', 'Nombra el compuesto'),
  ('nomenclatura', 'dibujar', 'Dibuja a partir del nombre'),
  ('nomenclatura', 'opcion', '¿Cuál es el nombre correcto?'),
  ('nomenclatura', 'familia', 'Identifica la función química'),
  ('nomenclatura', 'carbonos', 'Clasificación de carbonos'),
  ('nomenclatura', 'formula', 'Fórmula molecular'),
  ('nomenclatura', 'teoria', 'Teoría'),
  ('isomeria', 'tipo', 'Tipo de isomería'),
  ('isomeria', 'contar', '¿Cuántos isómeros?'),
  ('isomeria', 'dibuja', 'Dibuja un isómero'),
  ('isomeria', 'teoria', 'Teoría'),
  ('mecanismos', 'ruptura', 'Ruptura homolítica / heterolítica'),
  ('mecanismos', 'reactivo', 'Clasifica el reactivo'),
  ('mecanismos', 'tipo', 'Tipo de reacción (adición, eliminación, sustitución)'),
  ('mecanismos', 'inductivo', 'Efecto inductivo'),
  ('mecanismos', 'teoria', 'Preguntas de teoría'),
  ('hidrocarburos', 'producto', 'Predice el producto'),
  ('hidrocarburos', 'dibuja', 'Dibuja el producto'),
  ('hidrocarburos', 'combustion', 'Balancea la combustión'),
  ('hidrocarburos', 'monohalogenados', 'Productos de halogenación'),
  ('hidrocarburos', 'markovnikov', 'Markovnikov: elige el producto'),
  ('hidrocarburos', 'zaitsev', 'Zaitsev: alqueno principal'),
  ('hidrocarburos', 'polimero', 'Polímeros'),
  ('hidrocarburos', 'teoria', 'Teoría'),
  ('oxigenados', 'producto', 'Predice el producto'),
  ('oxigenados', 'oxidacion', 'Oxidación según tipo de alcohol'),
  ('oxigenados', 'ester', 'Nombra el éster formado'),
  ('oxigenados', 'hidrolisis', 'Productos de hidrólisis'),
  ('oxigenados', 'reduccion', 'Reducción'),
  ('oxigenados', 'teoria', 'Teoría'),
  ('benceno', 'nombrar', 'Nombra el derivado del benceno'),
  ('benceno', 'dibujar', 'Dibuja el derivado'),
  ('benceno', 'omp', 'orto, meta o para'),
  ('benceno', 'director', 'Efecto director'),
  ('benceno', 'reaccion', 'Producto de sustitución'),
  ('benceno', 'prioridad', 'Varios sustituyentes: ¿quién dirige?'),
  ('benceno', 'orden', 'Orden de síntesis'),
  ('benceno', 'teoria', 'Teoría'),
  ('gases', 'temperatura', 'Conversión de temperatura'),
  ('gases', 'unidades', 'Conversión de unidades'),
  ('gases', 'boyle', 'Ley de Boyle'),
  ('gases', 'charles', 'Ley de Charles'),
  ('gases', 'gaylussac', 'Ley de Gay-Lussac'),
  ('gases', 'combinada', 'Ley combinada'),
  ('gases', 'ideal', 'Gases ideales'),
  ('gases', 'densidad', 'Densidad de un gas'),
  ('gases', 'mol', 'Mol, masa y partículas'),
  ('gases', 'teoria', 'Teoría'),
  ('disoluciones', 'pmm', '% masa/masa'),
  ('disoluciones', 'pmv', '% masa/volumen'),
  ('disoluciones', 'pvv', '% volumen/volumen'),
  ('disoluciones', 'ppm', 'ppm'),
  ('disoluciones', 'molaridad', 'Molaridad'),
  ('disoluciones', 'molalidad', 'Molalidad'),
  ('disoluciones', 'normalidad', 'Normalidad'),
  ('disoluciones', 'peq', 'Peso equivalente'),
  ('disoluciones', 'equivalencia', 'Principio de equivalencia'),
  ('disoluciones', 'dilucion', 'Dilución'),
  ('disoluciones', 'fraccion', 'Fracción molar'),
  ('disoluciones', 'empirica', 'Disoluciones empíricas'),
  ('disoluciones', 'teoria', 'Teoría')
on conflict (topic_code, code) do update set name = excluded.name;

insert into public.study_plan_weeks (week_no, title) values
  (1, 'Semana 1'),
  (2, 'Semana 2'),
  (3, 'Semana 3'),
  (4, 'Semana 4'),
  (5, 'Semana 5'),
  (6, 'Semana 6'),
  (7, 'Semana 7'),
  (8, 'Semana 8'),
  (9, 'Semana 9'),
  (10, 'Semana 10'),
  (11, 'Semana 11'),
  (12, 'Semana 12'),
  (13, 'Semana 13'),
  (14, 'Semana 14')
on conflict (week_no) do update set title = excluded.title;

insert into public.study_plan_items (week_no, position, description) values
  (1, 1, 'Tipos de reacciones orgánicas y mecanismos (PG 1.1)'),
  (1, 2, 'Reacciones de alcanos: Dumas, halogenación, combustión, cracking (PG 1.2)'),
  (1, 3, 'Funcionamiento de una refinería'),
  (2, 1, 'Alquenos y alquinos: Zaitsev, Markovnikov, deshidratación, hidratación, etino (PG 1.3)'),
  (2, 2, 'Productos de adición y combustión de noneno y nonino (PG 1.4)'),
  (3, 1, 'Práctica 1: obtención de alcanos, alquenos y alquinos'),
  (3, 2, 'Polimerización: ecuación general, poliestireno, usos (PG 1.5)'),
  (4, 1, 'Práctica 2: polimerización'),
  (4, 2, 'Oxidación de alcoholes primarios y secundarios (PG 1.6)'),
  (4, 3, 'Reducción de ácidos, aldehídos y cetonas (PG 1.7)'),
  (5, 1, 'Esterificación, hidrólisis ácida y alcalina, saponificación (PG 1.8)'),
  (6, 1, 'Práctica 3: oxidación'),
  (6, 2, 'Características del benceno: Kekulé, resonancia, electrones π (PG 1.9)'),
  (6, 3, 'Nomenclatura del benceno (PG 1.10)'),
  (7, 1, 'Práctica 4: esterificación e hidrólisis'),
  (7, 2, 'Reacciones del benceno y directores de 1er y 2º orden (PG 1.11)'),
  (7, 3, 'Práctica virtual: benceno'),
  (8, 1, 'TCM, gas ideal y real; variables P, V, T, n (PG 2.1-2.2)'),
  (8, 2, 'Conversiones de temperatura y unidades'),
  (8, 3, 'Leyes de Boyle, Charles y Gay-Lussac (PG 2.3)'),
  (9, 1, 'Práctica 5: leyes del estado gaseoso'),
  (9, 2, 'Ecuación de los gases ideales, R, volumen, densidad y masa (PG 2.4)'),
  (10, 1, 'Ejercicios integradores de gases (Ej. 28-30)'),
  (11, 1, 'Práctica 6: gases ideales'),
  (11, 2, 'Disoluciones empíricas (PG 3.1)'),
  (11, 3, 'Disoluciones valoradas (PG 3.2)'),
  (12, 1, '% m/m, molaridad, normalidad, equivalencia (Ej. 32-37)'),
  (13, 1, 'Práctica 7: disoluciones'),
  (14, 1, 'Repaso general y simulacro de examen')
on conflict (week_no, position) do update set description = excluded.description;

insert into public.achievements (code, name, description, xp_reward) values
  ('primer_ejercicio', 'Primer paso', 'Resolviste tu primer ejercicio.', 10),
  ('cien_ejercicios', 'Constancia', 'Resolviste 100 ejercicios.', 100),
  ('primer_examen', 'A prueba', 'Terminaste tu primer examen.', 20),
  ('examen_diez', 'Diez perfecto', 'Sacaste 10 en un examen.', 100),
  ('todos_los_temas', 'Curso completo', 'Acertaste al menos un ejercicio de cada tema.', 80),
  ('racha_7', 'Semana completa', 'Estudiaste 7 días seguidos.', 50)
on conflict (code) do update set name = excluded.name, description = excluded.description, xp_reward = excluded.xp_reward;

commit;
