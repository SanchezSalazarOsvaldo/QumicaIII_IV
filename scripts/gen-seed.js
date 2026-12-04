#!/usr/bin/env node
/* Genera supabase/seed.sql a partir de los catálogos de la propia app,
   para que temas, tipos de ejercicio y plan coincidan siempre con el código.
   Uso: node scripts/gen-seed.js */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
global.window = global;
for (const f of ['elements', 'formula', 'molecule', 'layout', 'smiles', 'namer', 'parser', 'reactions', 'isomers', 'gases', 'solutions']) require(path.join(ROOT, 'js/core', f + '.js'));
require(path.join(ROOT, 'js/data/theory-bank.js'));
require(path.join(ROOT, 'js/data/theory-notes.js'));
require(path.join(ROOT, 'js/core/generators.js'));
const SQ = global.SQ;
const q = s => "'" + String(s).replace(/'/g, "''") + "'";
const UNITS = [['repaso', 'Repaso (Química II)'], ['u1', 'Unidad 1 · Reacciones orgánicas'], ['u2', 'Unidad 2 · Estado gaseoso'], ['u3', 'Unidad 3 · Disoluciones']];
const unitOf = u => /Repaso/.test(u) ? 'repaso' : /1/.test(u) ? 'u1' : /2/.test(u) ? 'u2' : 'u3';
const ORDER = ['nomenclatura', 'isomeria', 'mecanismos', 'hidrocarburos', 'oxigenados', 'benceno', 'gases', 'disoluciones'];
let out = `-- Generado por scripts/gen-seed.js — no editar a mano.\n-- Catálogos de Química III Lab.\n\nbegin;\n\n`;
out += `insert into public.course_units (code, name, sort_order) values\n${UNITS.map((u, i) => `  (${q(u[0])}, ${q(u[1])}, ${i + 1})`).join(',\n')}\non conflict (code) do update set name = excluded.name, sort_order = excluded.sort_order;\n\n`;
out += `insert into public.topics (code, unit_code, name, sort_order) values\n${ORDER.map((t, i) => `  (${q(t)}, ${q(unitOf(SQ.Generators.TOPICS[t].unit))}, ${q(SQ.Generators.TOPICS[t].name)}, ${i + 1})`).join(',\n')}\non conflict (code) do update set unit_code = excluded.unit_code, name = excluded.name, sort_order = excluded.sort_order;\n\n`;
out += `insert into public.difficulty_levels (code, name, sort_order) values\n  ('facil', 'Básico', 1),\n  ('medio', 'Intermedio', 2),\n  ('dificil', 'Avanzado', 3)\non conflict (code) do update set name = excluded.name;\n\n`;
out += `insert into public.answer_types (code, name) values\n  ('name', 'Escribir un nombre'),\n  ('draw', 'Dibujar una estructura'),\n  ('number', 'Resultado numérico'),\n  ('choice', 'Opción múltiple'),\n  ('match', 'Relacionar columnas'),\n  ('text', 'Texto libre')\non conflict (code) do update set name = excluded.name;\n\n`;
const kinds = [];
ORDER.forEach(t => SQ.Generators.GEN[t].forEach(g => kinds.push(`  (${q(t)}, ${q(g.id)}, ${q(g.label)})`)));
out += `insert into public.exercise_kinds (topic_code, code, name) values\n${kinds.join(',\n')}\non conflict (topic_code, code) do update set name = excluded.name;\n\n`;
out += `insert into public.study_plan_weeks (week_no, title) values\n${SQ.Plan.map((w, i) => `  (${i + 1}, ${q(w.w)})`).join(',\n')}\non conflict (week_no) do update set title = excluded.title;\n\n`;
const items = [];
SQ.Plan.forEach((w, i) => w.topics.forEach((t, j) => items.push(`  (${i + 1}, ${j + 1}, ${q(t)})`)));
out += `insert into public.study_plan_items (week_no, position, description) values\n${items.join(',\n')}\non conflict (week_no, position) do update set description = excluded.description;\n\n`;
out += `insert into public.chemical_elements (z, symbol, name) values\n${SQ.Elements.list.slice().sort((a, b) => a.z - b.z).map(e => `  (${e.z}, ${q(e.symbol)}, ${q(e.name)})`).join(',\n')}\non conflict (z) do update set symbol = excluded.symbol, name = excluded.name;\n\n`;
out += `insert into public.achievements (code, name, description, xp_reward) values
  ('primer_ejercicio', 'Primer paso', 'Resolviste tu primer ejercicio.', 10),
  ('cien_ejercicios', 'Constancia', 'Resolviste 100 ejercicios.', 100),
  ('primer_examen', 'A prueba', 'Terminaste tu primer examen.', 20),
  ('examen_diez', 'Diez perfecto', 'Sacaste 10 en un examen.', 100),
  ('todos_los_temas', 'Curso completo', 'Acertaste al menos un ejercicio de cada tema.', 80),
  ('racha_7', 'Semana completa', 'Estudiaste 7 días seguidos.', 50),
  ('primer_reto', 'Retador', 'Completaste tu primer reto diario.', 15),
  ('reto_perfecto', 'Reto perfecto', 'Acertaste las 5 preguntas de un reto diario.', 40),
  ('nivel_carbono', 'Hecho de carbono', 'Llegaste al nivel 6 (carbono).', 30),
  ('nivel_neon', 'Brillas como el neón', 'Llegaste al nivel 10 (neón).', 60),
  ('coleccionista', 'Coleccionista', 'Guardaste 5 moléculas en tu cuenta.', 25)
on conflict (code) do update set name = excluded.name, description = excluded.description, xp_reward = excluded.xp_reward;\n\ncommit;\n`;
fs.writeFileSync(path.join(ROOT, 'supabase/seed.sql'), out);
console.log('supabase/seed.sql:', kinds.length, 'tipos de ejercicio,', items.length, 'actividades del plan,', SQ.Elements.list.length, 'elementos');
