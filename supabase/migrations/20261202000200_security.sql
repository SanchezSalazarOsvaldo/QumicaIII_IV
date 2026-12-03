-- =====================================================================
-- Seguridad a nivel de fila (RLS), funciones RPC y vistas de estadísticas
-- =====================================================================

-- ---------------------------------------------------------------------
-- Funciones auxiliares (security definer para evitar recursión en RLS)
-- ---------------------------------------------------------------------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_group_teacher(g uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.class_groups where id = g and teacher_id = auth.uid());
$$;

create or replace function public.is_group_member(g uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.group_members where group_id = g and student_id = auth.uid());
$$;

-- ¿El usuario actual es profesor de algún grupo donde está el alumno?
create or replace function public.teaches_student(student uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.group_members m join public.class_groups g on g.id = m.group_id
    where m.student_id = student and g.teacher_id = auth.uid());
$$;

create or replace function public.owns_exam(e uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.exams where id = e and user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- Habilitar RLS en todas las tablas
-- ---------------------------------------------------------------------
alter table public.course_units        enable row level security;
alter table public.topics              enable row level security;
alter table public.difficulty_levels   enable row level security;
alter table public.answer_types        enable row level security;
alter table public.exercise_kinds      enable row level security;
alter table public.study_plan_weeks    enable row level security;
alter table public.study_plan_items    enable row level security;
alter table public.achievements        enable row level security;
alter table public.schools             enable row level security;
alter table public.profiles            enable row level security;
alter table public.user_settings       enable row level security;
alter table public.class_groups        enable row level security;
alter table public.group_members       enable row level security;
alter table public.exams               enable row level security;
alter table public.exam_topics         enable row level security;
alter table public.exercise_attempts   enable row level security;
alter table public.study_plan_progress enable row level security;
alter table public.user_achievements   enable row level security;
alter table public.saved_molecules     enable row level security;

-- Catálogos: lectura para todos, escritura solo admin.
do $$
declare t text;
begin
  foreach t in array array['course_units','topics','difficulty_levels','answer_types','exercise_kinds','study_plan_weeks','study_plan_items','achievements','schools'] loop
    execute format('create policy "%1$s_lectura" on public.%1$I for select to anon, authenticated using (true)', t);
    execute format('create policy "%1$s_admin" on public.%1$I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Perfiles: cada quien ve el suyo; el profesor ve a sus alumnos; los alumnos ven al profesor de su grupo.
create policy profiles_select on public.profiles for select to authenticated using (
  id = auth.uid() or public.teaches_student(id) or public.is_admin()
  or exists (select 1 from public.class_groups g where g.teacher_id = profiles.id and public.is_group_member(g.id)));
create policy profiles_update on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

create policy settings_own on public.user_settings for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Grupos
create policy groups_select on public.class_groups for select to authenticated using (teacher_id = auth.uid() or public.is_group_member(id) or public.is_admin());
create policy groups_insert on public.class_groups for insert to authenticated with check (
  teacher_id = auth.uid() and exists (select 1 from public.profiles where id = auth.uid() and role in ('profesor', 'admin')));
create policy groups_update on public.class_groups for update to authenticated using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());
create policy groups_delete on public.class_groups for delete to authenticated using (teacher_id = auth.uid());

create policy members_select on public.group_members for select to authenticated using (student_id = auth.uid() or public.is_group_teacher(group_id));
create policy members_leave on public.group_members for delete to authenticated using (student_id = auth.uid() or public.is_group_teacher(group_id));
-- (para unirse se usa la función join_group: el alumno no conoce el id del grupo, solo el código)

-- Exámenes y temas del examen
create policy exams_own on public.exams for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy exams_teacher on public.exams for select to authenticated using (public.teaches_student(user_id));
create policy exam_topics_own on public.exam_topics for all to authenticated using (public.owns_exam(exam_id)) with check (public.owns_exam(exam_id));
create policy exam_topics_teacher on public.exam_topics for select to authenticated using (exists (select 1 from public.exams e where e.id = exam_id and public.teaches_student(e.user_id)));

-- Intentos: insertar y leer los propios; el profesor lee los de sus alumnos. No se editan ni se borran.
create policy attempts_select on public.exercise_attempts for select to authenticated using (user_id = auth.uid() or public.teaches_student(user_id));
create policy attempts_insert on public.exercise_attempts for insert to authenticated with check (
  user_id = auth.uid() and (exam_id is null or public.owns_exam(exam_id)));

create policy plan_own on public.study_plan_progress for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy achievements_own on public.user_achievements for select to authenticated using (user_id = auth.uid() or public.teaches_student(user_id));

create policy molecules_select on public.saved_molecules for select to anon, authenticated using (is_public or user_id = auth.uid());
create policy molecules_write on public.saved_molecules for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- Funciones RPC
-- ---------------------------------------------------------------------
-- Unirse a un grupo con el código que comparte el profesor.
create or replace function public.join_group(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare g uuid;
begin
  if auth.uid() is null then raise exception 'Debes iniciar sesión'; end if;
  select id into g from public.class_groups where join_code = upper(trim(p_code));
  if g is null then raise exception 'Código de grupo no válido'; end if;
  insert into public.group_members (group_id, student_id) values (g, auth.uid()) on conflict do nothing;
  return g;
end $$;

-- Cerrar un examen: marca la hora de término (la calificación sale de la vista exam_results).
create or replace function public.finish_exam(p_exam uuid) returns void
language sql security invoker as $$
  update public.exams set finished_at = now() where id = p_exam and user_id = auth.uid() and finished_at is null;
$$;

-- Otorga los logros que ya se cumplieron (se llama después de practicar).
create or replace function public.award_achievements() returns setof text
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return; end if;
  return query
  insert into public.user_achievements (user_id, achievement_code)
  select uid, a.code from public.achievements a
  where not exists (select 1 from public.user_achievements ua where ua.user_id = uid and ua.achievement_code = a.code)
    and case a.code
      when 'primer_ejercicio' then exists (select 1 from public.exercise_attempts where user_id = uid)
      when 'cien_ejercicios'  then (select count(*) from public.exercise_attempts where user_id = uid) >= 100
      when 'primer_examen'    then exists (select 1 from public.exams where user_id = uid and finished_at is not null)
      when 'examen_diez'      then exists (select 1 from public.exam_results where user_id = uid and grade >= 10)
      when 'todos_los_temas'  then (select count(distinct topic_code) from public.exercise_attempts where user_id = uid and score = 1) = (select count(*) from public.topics)
      when 'racha_7'          then (select current_streak from public.user_stats where user_id = uid) >= 7
      else false end
  returning achievement_code;
end $$;

-- ---------------------------------------------------------------------
-- Vistas (security_invoker: respetan las políticas RLS de quien consulta)
-- ---------------------------------------------------------------------
create view public.daily_activity with (security_invoker = on) as
  select user_id, (created_at at time zone 'America/Mexico_City')::date as day,
         count(*)::int as attempts, sum(xp_earned)::int as xp
  from public.exercise_attempts group by 1, 2;

create view public.topic_progress with (security_invoker = on) as
  select user_id, topic_code, count(*)::int as attempts,
         count(*) filter (where score = 1)::int as correct,
         round(avg(score) * 100, 1) as avg_pct,
         max(created_at) as last_at
  from public.exercise_attempts group by 1, 2;

create view public.exam_results with (security_invoker = on) as
  select e.id as exam_id, e.user_id, e.label, e.mode, e.started_at, e.finished_at,
         extract(epoch from (e.finished_at - e.started_at))::int as duration_s,
         count(a.id)::int as questions,
         coalesce(sum(a.score), 0) as points,
         case when count(a.id) = 0 then 0 else round(sum(a.score) / count(a.id) * 10, 2) end as grade
  from public.exams e left join public.exercise_attempts a on a.exam_id = e.id
  group by e.id;

create view public.user_stats with (security_invoker = on) as
  with days as (
    select user_id, day, day - (row_number() over (partition by user_id order by day))::int as grp
    from public.daily_activity),
  runs as (
    select user_id, grp, max(day) as last_day, count(*)::int as len from days group by user_id, grp)
  select p.id as user_id, p.username, p.display_name,
         coalesce((select sum(xp_earned) from public.exercise_attempts a where a.user_id = p.id), 0)
           + coalesce((select sum(ac.xp_reward) from public.user_achievements ua join public.achievements ac on ac.code = ua.achievement_code where ua.user_id = p.id), 0) as total_xp,
         (select count(*) from public.exercise_attempts a where a.user_id = p.id)::int as attempts,
         (select count(*) from public.exercise_attempts a where a.user_id = p.id and a.score = 1)::int as correct,
         coalesce((select r.len from runs r where r.user_id = p.id
                    and r.last_day >= (now() at time zone 'America/Mexico_City')::date - 1
                  order by r.last_day desc limit 1), 0) as current_streak
  from public.profiles p;

-- Resumen por alumno para el profesor (solo devuelve filas de sus grupos gracias a RLS).
create view public.group_progress with (security_invoker = on) as
  select m.group_id, s.user_id as student_id, s.username, s.display_name, s.total_xp, s.attempts, s.correct, s.current_streak,
         (select round(avg(r.grade), 2) from public.exam_results r where r.user_id = s.user_id and r.finished_at is not null) as avg_exam_grade
  from public.group_members m join public.user_stats s on s.user_id = m.student_id;

-- ---------------------------------------------------------------------
-- Permisos de API
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on public.profiles, public.user_settings, public.class_groups, public.group_members,
  public.exams, public.exam_topics, public.study_plan_progress, public.saved_molecules to authenticated;
grant insert on public.exercise_attempts to authenticated;
revoke update, delete on public.exercise_attempts from authenticated;
grant execute on function public.join_group(text), public.finish_exam(uuid), public.award_achievements() to authenticated;
