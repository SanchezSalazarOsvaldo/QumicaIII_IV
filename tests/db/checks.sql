-- Pruebas de comportamiento: cada bloque falla con un error si algo no se cumple.
\set ON_ERROR_STOP 1
insert into auth.users (id, email, raw_user_meta_data) values
 ('11111111-1111-1111-1111-111111111111','ana@x.mx','{"username":"ana_q","display_name":"Ana"}'),
 ('22222222-2222-2222-2222-222222222222','beto@x.mx','{}'),
 ('33333333-3333-3333-3333-333333333333','profe@x.mx','{"username":"profe"}'),
 ('44444444-4444-4444-4444-444444444444','ana@otro.mx','{"username":"ana_q"}');
update public.profiles set role = 'profesor' where id = '33333333-3333-3333-3333-333333333333';
do $$ begin
  assert (select count(*) from public.profiles) = 4, 'se crean 4 perfiles';
  assert exists (select 1 from public.profiles where username = 'ana_q1'), 'usuario repetido recibe sufijo';
  assert (select count(*) from public.user_settings) = 4, 'se crean ajustes';
end $$;

-- Alumna Ana
set role authenticated; set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
insert into public.exercise_attempts (topic_code, kind_code, level_code, answer_type, score, xp_earned) values ('gases','boyle','medio','number',1, 9999), ('nomenclatura','nombrar','facil','name',0.5,0);
insert into public.exams (id, label, mode) values ('aaaaaaaa-0000-0000-0000-000000000001', 'Unidad 2', 'simulacro');
insert into public.exam_topics values ('aaaaaaaa-0000-0000-0000-000000000001', 'gases');
insert into public.exercise_attempts (topic_code, kind_code, level_code, answer_type, score, exam_id, question_no) values
 ('gases','charles','medio','number',1,'aaaaaaaa-0000-0000-0000-000000000001',1), ('gases','boyle','medio','number',0,'aaaaaaaa-0000-0000-0000-000000000001',2);
select public.finish_exam('aaaaaaaa-0000-0000-0000-000000000001');
do $$ begin
  assert (select max(xp_earned) from public.exercise_attempts) = 10, 'el XP lo calcula el servidor';
  assert (select grade from public.exam_results) = 5, 'calificación 5';
  assert (select total_xp from public.user_stats) = 25, 'XP total 25';
end $$;
select count(*) from public.award_achievements();
do $$ begin
  assert (select total_xp from public.user_stats) = 55, 'XP con logros = 55';
  begin update public.profiles set role = 'admin' where id = auth.uid(); assert false, 'no debe cambiarse el rol';
  exception when raise_exception then null; end;
  begin update public.exercise_attempts set score = 1; assert false, 'no debe editar intentos';
  exception when insufficient_privilege then null; end;
  begin insert into public.exercise_attempts (user_id, topic_code, kind_code, level_code, answer_type, score) values ('22222222-2222-2222-2222-222222222222','gases','boyle','medio','number',1); assert false, 'no debe escribir por otro';
  exception when insufficient_privilege then null; end;
  begin insert into public.class_groups (teacher_id, name) values (auth.uid(), 'X'); assert false, 'un alumno no crea grupos';
  exception when insufficient_privilege then null; end;
end $$;
insert into public.saved_molecules (title, formula, structure) values ('etanol', 'C2H6O', '{"atoms":[],"bonds":[]}');
reset role;

-- Profesor crea grupo
set role authenticated; set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';
insert into public.class_groups (teacher_id, name) values (auth.uid(), '4IM1');
do $$ begin assert (select count(*) from public.exercise_attempts) = 0, 'el profesor aún no ve a Ana'; end $$;
reset role;
select join_code as code from public.class_groups \gset

-- Ana se une
set role authenticated; set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
select public.join_group(lower(:'code'));
do $$ begin assert (select count(*) from public.profiles) = 2, 'Ana ve su perfil y el del profesor'; end $$;
reset role;

-- Beto no ve nada de Ana
set role authenticated; set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
do $$ begin
  assert (select count(*) from public.exercise_attempts) = 0, 'Beto no ve intentos ajenos';
  assert (select count(*) from public.saved_molecules) = 0, 'Beto no ve moléculas privadas';
  assert (select count(*) from public.profiles) = 1, 'Beto solo se ve a sí mismo';
end $$;
reset role;

-- El profesor ve el avance del grupo
set role authenticated; set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';
do $$ begin
  assert (select count(*) from public.exercise_attempts) = 4, 'el profesor ve los intentos de su alumna';
  assert (select avg_exam_grade from public.group_progress) = 5, 'promedio de exámenes en el grupo';
end $$;
reset role;

-- Anónimo
set role anon;
do $$ begin
  assert (select count(*) from public.topics) = 8, 'catálogo público';
  assert (select count(*) from public.exercise_attempts) = 0, 'anónimo no ve intentos';
end $$;
reset role;
\echo 'Todas las pruebas de la base de datos pasaron'
