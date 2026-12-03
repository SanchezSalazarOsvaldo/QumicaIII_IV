-- =====================================================================
-- Seguridad (RLS), vistas de estadísticas y funciones RPC
-- =====================================================================

-- ---------------------------------------------------------------------
-- RLS en todas las tablas
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['course_units','topics','difficulty_levels','answer_types','exercise_kinds','study_plan_weeks',
    'study_plan_items','achievements','chemical_elements','profiles','user_settings','exams','exam_topics','exercise_attempts',
    'daily_challenge_results','wildcard_uses','study_plan_progress','user_achievements','saved_molecules'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
  -- Catálogos: lectura para todos (se editan desde el panel de Supabase).
  foreach t in array array['course_units','topics','difficulty_levels','answer_types','exercise_kinds','study_plan_weeks',
    'study_plan_items','achievements','chemical_elements'] loop
    execute format('create policy "%1$s_lectura" on public.%1$I for select to anon, authenticated using (true)', t);
  end loop;
end $$;

create or replace function public.owns_exam(e uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.exams where id = e and user_id = auth.uid());
$$;

-- Cada quien ve y modifica solo lo suyo. Los demás perfiles solo se ven por el ranking (función weekly_ranking).
create policy profiles_own_select on public.profiles for select to authenticated using (id = auth.uid());
create policy profiles_own_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy settings_own on public.user_settings for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy exams_own on public.exams for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy exam_topics_own on public.exam_topics for all to authenticated using (public.owns_exam(exam_id)) with check (public.owns_exam(exam_id));
create policy attempts_select on public.exercise_attempts for select to authenticated using (user_id = auth.uid());
create policy attempts_insert on public.exercise_attempts for insert to authenticated
  with check (user_id = auth.uid() and (exam_id is null or public.owns_exam(exam_id)));
create policy challenge_select on public.daily_challenge_results for select to authenticated using (user_id = auth.uid());
create policy challenge_insert on public.daily_challenge_results for insert to authenticated with check (user_id = auth.uid());
create policy wildcards_select on public.wildcard_uses for select to authenticated using (user_id = auth.uid());
create policy wildcards_insert on public.wildcard_uses for insert to authenticated with check (user_id = auth.uid());
create policy plan_own on public.study_plan_progress for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy achievements_own on public.user_achievements for select to authenticated using (user_id = auth.uid());
create policy molecules_own on public.saved_molecules for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- Vistas (security_invoker: aplican las políticas de quien consulta)
-- ---------------------------------------------------------------------
create view public.daily_activity with (security_invoker = on) as
  select user_id, (created_at at time zone 'America/Mexico_City')::date as day,
         count(*)::int as attempts, sum(xp_earned)::int as xp
  from public.exercise_attempts group by 1, 2;

create view public.topic_progress with (security_invoker = on) as
  select user_id, topic_code, count(*)::int as attempts, count(*) filter (where score = 1)::int as correct,
         round(avg(score) * 100, 1) as avg_pct, max(created_at) as last_at
  from public.exercise_attempts group by 1, 2;

create view public.kind_progress with (security_invoker = on) as
  select user_id, topic_code, kind_code, count(*)::int as attempts, round(avg(score) * 100, 1) as avg_pct, max(created_at) as last_at
  from public.exercise_attempts group by 1, 2, 3;

create view public.exam_results with (security_invoker = on) as
  select e.id as exam_id, e.user_id, e.label, e.mode, e.started_at, e.finished_at,
         extract(epoch from (e.finished_at - e.started_at))::int as duration_s,
         count(a.id)::int as questions, coalesce(sum(a.score), 0) as points,
         case when count(a.id) = 0 then 0 else round(sum(a.score) / count(a.id) * 10, 2) end as grade
  from public.exams e left join public.exercise_attempts a on a.exam_id = e.id
  group by e.id;

create view public.user_stats with (security_invoker = on) as
  with days as (
    select user_id, day from public.daily_activity
    union select user_id, challenge_date from public.daily_challenge_results),
  grp as (select user_id, day, day - (row_number() over (partition by user_id order by day))::int as g from days),
  runs as (select user_id, g, max(day) as last_day, count(*)::int as len from grp group by user_id, g)
  select p.id as user_id, p.username, p.display_name, p.avatar_symbol, p.show_in_ranking,
         public.user_total_xp(p.id) as total_xp,
         public.level_for_xp(public.user_total_xp(p.id)) as level,
         public.wildcards_available(p.id) as wildcards,
         (select count(*) from public.exercise_attempts a where a.user_id = p.id)::int as attempts,
         (select count(*) from public.exercise_attempts a where a.user_id = p.id and a.score = 1)::int as correct,
         (select count(*) from public.daily_challenge_results c where c.user_id = p.id)::int as challenges,
         coalesce((select r.len from runs r where r.user_id = p.id
                   and r.last_day >= (now() at time zone 'America/Mexico_City')::date - 1
                   order by r.last_day desc limit 1), 0) as current_streak
  from public.profiles p;

-- ---------------------------------------------------------------------
-- Funciones RPC
-- ---------------------------------------------------------------------
-- ¿Está libre ese nombre de usuario? (se usa al registrarse, sin sesión)
create or replace function public.username_available(p_username text) returns boolean
language sql stable security definer set search_path = public as $$
  select p_username ~ '^[a-zA-Z0-9_.]{3,30}$' and not exists (select 1 from public.profiles where username = p_username::citext);
$$;

-- Ranking semanal (lunes a domingo, hora del centro de México). Devuelve el top N y siempre la fila propia.
create or replace function public.weekly_ranking(p_limit integer default 20)
returns table (pos integer, username text, display_name text, avatar_symbol text, level integer, week_xp integer, is_me boolean)
language sql stable security definer set search_path = public as $$
  with wk as (select (date_trunc('week', now() at time zone 'America/Mexico_City') at time zone 'America/Mexico_City') as start_at),
  xp as (
    select user_id, sum(x)::int as week_xp from (
      select a.user_id, a.xp_earned as x from exercise_attempts a, wk where a.created_at >= wk.start_at
      union all
      select c.user_id, public.challenge_xp(c.correct, c.total) from daily_challenge_results c, wk where c.completed_at >= wk.start_at
    ) s group by user_id),
  ranked as (
    select p.id, p.username::text, p.display_name, p.avatar_symbol, public.level_for_xp(public.user_total_xp(p.id)) as level, x.week_xp,
           (rank() over (order by x.week_xp desc))::int as pos
    from xp x join profiles p on p.id = x.user_id
    where x.week_xp > 0 and (p.show_in_ranking or p.id = auth.uid()))
  select pos, username, display_name, avatar_symbol, level, week_xp, id = auth.uid() as is_me
  from ranked where pos <= least(greatest(p_limit, 1), 100) or id = auth.uid()
  order by pos, username;
$$;

-- Usar un comodín: registra el uso y devuelve cuántos quedan.
create or replace function public.use_wildcard(p_context public.wildcard_context) returns integer
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Debes iniciar sesión'; end if;
  insert into public.wildcard_uses (user_id, context) values (auth.uid(), p_context);
  return public.wildcards_available(auth.uid());
end $$;

-- Otorga los logros cumplidos y devuelve los nuevos.
create or replace function public.award_achievements() returns setof text
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); lvl int;
begin
  if uid is null then return; end if;
  lvl := public.level_for_xp(public.user_total_xp(uid));
  return query
  insert into public.user_achievements (user_id, achievement_code)
  select uid, a.code from public.achievements a
  where not exists (select 1 from public.user_achievements ua where ua.user_id = uid and ua.achievement_code = a.code)
    and case a.code
      when 'primer_ejercicio' then exists (select 1 from exercise_attempts where user_id = uid)
      when 'cien_ejercicios'  then (select count(*) from exercise_attempts where user_id = uid) >= 100
      when 'primer_examen'    then exists (select 1 from exams where user_id = uid and finished_at is not null)
      when 'examen_diez'      then exists (select 1 from exam_results where user_id = uid and finished_at is not null and grade >= 10)
      when 'todos_los_temas'  then (select count(distinct topic_code) from exercise_attempts where user_id = uid and score = 1) = (select count(*) from topics)
      when 'racha_7'          then (select current_streak from user_stats where user_id = uid) >= 7
      when 'primer_reto'      then exists (select 1 from daily_challenge_results where user_id = uid)
      when 'reto_perfecto'    then exists (select 1 from daily_challenge_results where user_id = uid and correct = total)
      when 'nivel_carbono'    then lvl >= 6
      when 'nivel_neon'       then lvl >= 10
      when 'coleccionista'    then (select count(*) from saved_molecules where user_id = uid) >= 5
      else false end
  returning achievement_code;
end $$;

-- Borrar la propia cuenta y todos sus datos (no se puede deshacer).
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'Debes iniciar sesión'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- ---------------------------------------------------------------------
-- Permisos
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant update on public.profiles, public.user_settings to authenticated;
grant insert, update, delete on public.exams, public.exam_topics, public.study_plan_progress, public.saved_molecules to authenticated;
grant insert on public.exercise_attempts, public.daily_challenge_results, public.wildcard_uses to authenticated;
revoke update, delete on public.exercise_attempts, public.daily_challenge_results, public.wildcard_uses, public.user_achievements from authenticated;
revoke insert on public.user_achievements, public.profiles, public.user_settings from authenticated;
-- Solo se pueden cambiar estas columnas del perfil:
revoke update on public.profiles from authenticated;
grant update (display_name, avatar_symbol, show_in_ranking) on public.profiles to authenticated;

revoke execute on function public.delete_my_account(), public.use_wildcard(public.wildcard_context), public.award_achievements(),
  public.weekly_ranking(integer), public.user_total_xp(uuid), public.wildcards_available(uuid) from public, anon;
grant execute on function public.username_available(text) to anon, authenticated;
grant execute on function public.delete_my_account(), public.use_wildcard(public.wildcard_context), public.award_achievements(),
  public.weekly_ranking(integer), public.level_for_xp(integer), public.challenge_xp(smallint, smallint),
  public.user_total_xp(uuid), public.wildcards_available(uuid) to authenticated;
