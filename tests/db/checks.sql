-- Pruebas de comportamiento: cada bloque falla con un error si algo no se cumple.
\set ON_ERROR_STOP 1
insert into auth.users (id, email, raw_user_meta_data) values
 ('11111111-1111-1111-1111-111111111111','ana@x.mx','{"username":"ana_q","display_name":"Ana"}'),
 ('22222222-2222-2222-2222-222222222222','beto@x.mx','{}'),
 ('44444444-4444-4444-4444-444444444444','ana@otro.mx','{"username":"ana_q"}');
do $$ begin
  assert (select count(*) from public.profiles) = 3, 'se crean los perfiles';
  assert exists (select 1 from public.profiles where username = 'ana_q1'), 'usuario repetido recibe sufijo';
  assert (select count(*) from public.user_settings) = 3, 'se crean ajustes';
  assert public.level_for_xp(0) = 1 and public.level_for_xp(99) = 1 and public.level_for_xp(100) = 2 and public.level_for_xp(250) = 3, 'fórmula de nivel';
end $$;

-- Anónimo: catálogos y disponibilidad de usuario
set role anon;
do $$ begin
  assert (select count(*) from public.topics) = 8, 'catálogo público';
  assert (select count(*) from public.chemical_elements) = 118, 'tabla periódica';
  assert not public.username_available('ana_q'), 'usuario ocupado';
  assert not public.username_available('ANA_Q'), 'sin distinguir mayúsculas';
  assert public.username_available('nuevo_99'), 'usuario libre';
  assert not public.username_available('a b'), 'formato inválido';
  assert (select count(*) from public.exercise_attempts) = 0, 'anónimo no ve intentos';
end $$;
reset role;

-- Ana practica
set role authenticated; set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
insert into public.exercise_attempts (topic_code, kind_code, level_code, answer_type, score, xp_earned) values ('gases','boyle','medio','number',1, 9999), ('nomenclatura','nombrar','facil','name',0.5,0);
insert into public.exams (id, label, mode) values ('aaaaaaaa-0000-0000-0000-000000000001', 'Unidad 2', 'simulacro');
insert into public.exam_topics values ('aaaaaaaa-0000-0000-0000-000000000001', 'gases');
insert into public.exercise_attempts (topic_code, kind_code, level_code, answer_type, score, exam_id, question_no) values
 ('gases','charles','medio','number',1,'aaaaaaaa-0000-0000-0000-000000000001',1), ('gases','boyle','medio','number',0,'aaaaaaaa-0000-0000-0000-000000000001',2);
update public.exams set finished_at = now() where id = 'aaaaaaaa-0000-0000-0000-000000000001';
insert into public.daily_challenge_results (challenge_date, correct, total, seconds) values ((now() at time zone 'America/Mexico_City')::date, 5, 5, 90);
do $$ begin
  assert (select max(xp_earned) from public.exercise_attempts) = 10, 'el XP lo calcula el servidor';
  assert (select grade from public.exam_results) = 5, 'calificación 5';
  assert (select total_xp from public.user_stats) = 65, 'XP = 25 de ejercicios + 40 del reto perfecto';
  assert (select wildcards from public.user_stats) = 4, 'comodines: 3 + 0 niveles + 1 reto';
  assert (select current_streak from public.user_stats) = 1, 'racha 1';
end $$;
select count(*) from public.award_achievements();
do $$ begin
  assert (select count(*) from public.user_achievements) = 4, 'logros: primer ejercicio, examen, reto y reto perfecto';
  assert (select total_xp from public.user_stats) = 150, 'XP con logros';
  assert (select level from public.user_stats) = 2, 'nivel 2 (helio)';
  assert (select wildcards from public.user_stats) = 5, 'un comodín más por subir de nivel';
end $$;
select public.use_wildcard('examen');
do $$ begin assert (select wildcards from public.user_stats) = 4, 'comodín usado'; end $$;
update public.profiles set avatar_symbol = 'He' where id = auth.uid();
do $$ begin
  begin update public.profiles set avatar_symbol = 'C' where id = auth.uid(); assert false, 'carbono aún bloqueado';
  exception when raise_exception then null; end;
  begin update public.profiles set username = 'otro' where id = auth.uid(); assert false, 'no cambia su usuario directo';
  exception when insufficient_privilege then null; end;
  begin update public.exercise_attempts set score = 1; assert false, 'no edita intentos';
  exception when insufficient_privilege then null; end;
  begin insert into public.exercise_attempts (user_id, topic_code, kind_code, level_code, answer_type, score) values ('22222222-2222-2222-2222-222222222222','gases','boyle','medio','number',1); assert false, 'no escribe por otro';
  exception when insufficient_privilege then null; end;
  begin insert into public.daily_challenge_results (challenge_date, correct, total, seconds) values ((now() at time zone 'America/Mexico_City')::date, 5, 5, 10); assert false, 'un reto por día';
  exception when unique_violation then null; end;
  begin insert into public.daily_challenge_results (challenge_date, correct, total, seconds) values ('2020-01-01', 5, 5, 10); assert false, 'no se registran retos viejos';
  exception when raise_exception then null; end;
end $$;
insert into public.saved_molecules (title, formula, structure) values ('etanol', 'C2H6O', '{"atoms":[],"bonds":[]}');
reset role;

-- Beto
set role authenticated; set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
do $$ begin
  assert (select count(*) from public.exercise_attempts) = 0, 'Beto no ve intentos ajenos';
  assert (select count(*) from public.saved_molecules) = 0, 'Beto no ve moléculas ajenas';
  assert (select count(*) from public.profiles) = 1, 'Beto solo ve su perfil';
  assert (select count(*) from public.weekly_ranking(20)) = 1, 'el ranking muestra a Ana';
  assert (select username from public.weekly_ranking(20) limit 1) = 'ana_q', 'Ana primera';
  begin perform public.use_wildcard('reto'); perform public.use_wildcard('reto'); perform public.use_wildcard('reto'); perform public.use_wildcard('reto');
    assert false, 'solo 3 comodines al inicio';
  exception when raise_exception then null; end;
end $$;
reset role;

-- Ana se oculta del ranking
set role authenticated; set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
update public.profiles set show_in_ranking = false where id = auth.uid();
do $$ begin assert (select count(*) from public.weekly_ranking(20) where is_me) = 1, 'Ana aún se ve a sí misma'; end $$;
reset role;
set role authenticated; set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
do $$ begin assert (select count(*) from public.weekly_ranking(20)) = 0, 'Ana oculta para los demás'; end $$;
reset role;

-- Ana borra su cuenta
set role authenticated; set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
select public.delete_my_account();
reset role;
do $$ begin
  assert not exists (select 1 from auth.users where id = '11111111-1111-1111-1111-111111111111'), 'cuenta borrada';
  assert not exists (select 1 from public.exercise_attempts where user_id = '11111111-1111-1111-1111-111111111111'), 'datos borrados en cascada';
end $$;
\echo 'Todas las pruebas de la base de datos pasaron'
