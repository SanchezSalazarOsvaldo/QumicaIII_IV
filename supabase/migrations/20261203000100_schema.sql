-- =====================================================================
-- Química III Lab · esquema (Supabase / PostgreSQL 15+)
-- Un sistema de estudio entre alumnos: cuentas, progreso, exámenes, reto diario,
-- niveles (cada nivel es un elemento de la tabla periódica), comodines y ranking.
-- Diseño en 3FN: catálogos aparte y nada calculable guardado (XP, nivel, racha,
-- calificaciones y comodines disponibles salen de funciones y vistas).
-- =====================================================================
create extension if not exists citext;
create extension if not exists pgcrypto;

create type public.exam_mode        as enum ('simulacro', 'guiado');
create type public.formula_mode     as enum ('condensed', 'full', 'skeletal');
create type public.ui_theme         as enum ('light', 'dark');
create type public.wildcard_context as enum ('examen', 'practica', 'reto');

-- ---------------------------------------------------------------------
-- Catálogos (lectura pública)
-- ---------------------------------------------------------------------
create table public.course_units (
  code text primary key, name text not null, sort_order smallint not null unique);

create table public.topics (
  code text primary key,
  unit_code text not null references public.course_units (code) on update cascade,
  name text not null, sort_order smallint not null unique);

create table public.difficulty_levels (code text primary key, name text not null, sort_order smallint not null unique);
create table public.answer_types (code text primary key, name text not null);

create table public.exercise_kinds (
  topic_code text not null references public.topics (code) on update cascade,
  code text not null, name text not null,
  primary key (topic_code, code));

create table public.study_plan_weeks (week_no smallint primary key check (week_no between 1 and 30), title text not null);
create table public.study_plan_items (
  week_no smallint not null references public.study_plan_weeks (week_no) on delete cascade,
  position smallint not null, description text not null,
  primary key (week_no, position));

create table public.achievements (
  code text primary key, name text not null, description text not null,
  xp_reward integer not null default 0 check (xp_reward >= 0));

-- Tabla periódica: el nivel N del usuario corresponde al elemento con Z = N.
create table public.chemical_elements (
  z smallint primary key check (z between 1 and 118),
  symbol text not null unique check (symbol ~ '^[A-Z][a-z]{0,2}$'),
  name text not null);

-- ---------------------------------------------------------------------
-- Usuarios
-- ---------------------------------------------------------------------
create table public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  username        citext not null unique check (username ~ '^[a-zA-Z0-9_.]{3,30}$'),
  display_name    text not null check (char_length(btrim(display_name)) between 1 and 60),
  avatar_symbol   text not null default 'H' references public.chemical_elements (symbol) on update cascade,
  show_in_ranking boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now());

create table public.user_settings (
  user_id       uuid primary key references public.profiles (id) on delete cascade,
  formula_mode  public.formula_mode not null default 'condensed',
  theme         public.ui_theme not null default 'light',
  exact_temp    boolean not null default false,
  default_level text not null default 'medio' references public.difficulty_levels (code),
  daily_goal    smallint not null default 10 check (daily_goal between 1 and 200),
  updated_at    timestamptz not null default now());

-- ---------------------------------------------------------------------
-- Actividad
-- ---------------------------------------------------------------------
create table public.exams (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  preset_code    text,
  label          text not null check (char_length(label) <= 120),
  mode           public.exam_mode not null,
  level_code     text references public.difficulty_levels (code),          -- null = mixto
  time_limit_min smallint check (time_limit_min is null or time_limit_min > 0),
  started_at     timestamptz not null default now(),
  finished_at    timestamptz,
  check (finished_at is null or finished_at >= started_at));

create table public.exam_topics (
  exam_id    uuid not null references public.exams (id) on delete cascade,
  topic_code text not null references public.topics (code),
  primary key (exam_id, topic_code));

create table public.exercise_attempts (
  id             bigint generated always as identity primary key,
  user_id        uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  topic_code     text not null,
  kind_code      text not null,
  level_code     text not null references public.difficulty_levels (code),
  answer_type    text not null references public.answer_types (code),
  exam_id        uuid references public.exams (id) on delete cascade,
  question_no    smallint,
  prompt_text    text check (char_length(prompt_text) <= 800),
  user_answer    text check (char_length(user_answer) <= 400),
  correct_answer text check (char_length(correct_answer) <= 400),
  score          numeric(3, 2) not null check (score between 0 and 1),
  used_hint      boolean not null default false,
  revealed       boolean not null default false,
  xp_earned      integer not null default 0 check (xp_earned >= 0),
  created_at     timestamptz not null default now(),
  foreign key (topic_code, kind_code) references public.exercise_kinds (topic_code, code) on update cascade,
  check ((exam_id is null) = (question_no is null)),
  unique (exam_id, question_no));
create index exercise_attempts_user_time on public.exercise_attempts (user_id, created_at desc);
create index exercise_attempts_user_kind on public.exercise_attempts (user_id, topic_code, kind_code);
create index exercise_attempts_week on public.exercise_attempts (created_at);

-- Reto diario: las mismas 5 preguntas para todos ese día; un resultado por día.
create table public.daily_challenge_results (
  user_id        uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  challenge_date date not null,
  correct        smallint not null,
  total          smallint not null check (total between 1 and 20),
  seconds        integer not null check (seconds >= 0),
  completed_at   timestamptz not null default now(),
  primary key (user_id, challenge_date),
  check (correct between 0 and total));

-- Cada uso de un comodín. Los disponibles = ganados − usados (función wildcards_available).
create table public.wildcard_uses (
  id      bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  context public.wildcard_context not null,
  used_at timestamptz not null default now());
create index wildcard_uses_user on public.wildcard_uses (user_id);

create table public.study_plan_progress (
  user_id      uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  week_no      smallint not null references public.study_plan_weeks (week_no) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, week_no));

create table public.user_achievements (
  user_id          uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  achievement_code text not null references public.achievements (code) on delete cascade,
  earned_at        timestamptz not null default now(),
  primary key (user_id, achievement_code));

create table public.saved_molecules (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title      text not null check (char_length(btrim(title)) between 1 and 120),
  formula    text not null check (char_length(formula) <= 60),
  structure  jsonb not null check (jsonb_typeof(structure) = 'object' and pg_column_size(structure) < 200000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, title));
create index saved_molecules_user on public.saved_molecules (user_id, updated_at desc);

-- ---------------------------------------------------------------------
-- Funciones de cálculo (la misma fórmula que usa la app)
-- ---------------------------------------------------------------------
-- Nivel 1 necesita 100 XP para subir; cada nivel pide 50 XP más que el anterior.
create or replace function public.level_for_xp(xp integer) returns integer
language plpgsql immutable as $$
declare lvl int := 1; need int := 100; base int := 0;
begin
  while xp >= base + need and lvl < 118 loop
    base := base + need; lvl := lvl + 1; need := 100 + (lvl - 1) * 50;
  end loop;
  return lvl;
end $$;

-- XP del reto diario: 5 por acierto y 15 extra si fue perfecto.
create or replace function public.challenge_xp(correct smallint, total smallint) returns integer
language sql immutable as $$ select 5 * correct + case when correct = total then 15 else 0 end $$;

create or replace function public.user_total_xp(uid uuid) returns integer
language sql stable security definer set search_path = public as $$
  select (coalesce((select sum(xp_earned) from exercise_attempts where user_id = uid), 0)
        + coalesce((select sum(public.challenge_xp(correct, total)) from daily_challenge_results where user_id = uid), 0)
        + coalesce((select sum(a.xp_reward) from user_achievements ua join achievements a on a.code = ua.achievement_code where ua.user_id = uid), 0))::int;
$$;

-- Comodines ganados: 3 al empezar + 1 por cada nivel + 1 por cada reto diario con 80 % o más.
create or replace function public.wildcards_available(uid uuid) returns integer
language sql stable security definer set search_path = public as $$
  select greatest(0,
      3 + public.level_for_xp(public.user_total_xp(uid)) - 1
    + (select count(*) from daily_challenge_results where user_id = uid and correct::numeric / total >= 0.8)::int
    - (select count(*) from wildcard_uses where user_id = uid)::int);
$$;

-- ---------------------------------------------------------------------
-- Disparadores
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
create trigger profiles_touch        before update on public.profiles        for each row execute function public.touch_updated_at();
create trigger user_settings_touch   before update on public.user_settings   for each row execute function public.touch_updated_at();
create trigger saved_molecules_touch before update on public.saved_molecules for each row execute function public.touch_updated_at();

-- Perfil y ajustes al registrarse. El nombre de usuario se limpia y, si ya existe, recibe un número.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  base  text := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1), 'alumno'), '[^a-zA-Z0-9_.]', '', 'g'));
  uname text; n int := 0;
  dname text := left(btrim(coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), '')), 60);
begin
  if char_length(base) < 3 then base := base || 'alumno'; end if;
  base := left(base, 26); uname := base;
  while exists (select 1 from public.profiles where username = uname) loop
    n := n + 1; uname := base || n::text;
  end loop;
  insert into public.profiles (id, username, display_name) values (new.id, uname, coalesce(nullif(dname, ''), uname));
  insert into public.user_settings (user_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- El XP de cada intento lo decide el servidor: 10 × puntaje (0 si se reveló la solución).
create or replace function public.compute_attempt_xp() returns trigger language plpgsql as $$
begin new.xp_earned := case when new.revealed then 0 else round(new.score * 10)::int end; return new; end $$;
create trigger exercise_attempts_xp before insert or update on public.exercise_attempts for each row execute function public.compute_attempt_xp();

-- Solo se puede usar de avatar un elemento ya desbloqueado (Z ≤ nivel).
create or replace function public.check_avatar() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.avatar_symbol is distinct from old.avatar_symbol and current_user in ('authenticated', 'anon')
     and (select z from chemical_elements where symbol = new.avatar_symbol) > public.level_for_xp(public.user_total_xp(new.id)) then
    raise exception 'Ese elemento todavía no está desbloqueado' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger profiles_avatar before update of avatar_symbol on public.profiles for each row execute function public.check_avatar();

-- El reto solo se registra el mismo día (hora del centro de México, con 1 día de tolerancia).
create or replace function public.check_challenge_date() returns trigger language plpgsql as $$
declare today date := (now() at time zone 'America/Mexico_City')::date;
begin
  if new.challenge_date not between today - 1 and today + 1 then
    raise exception 'El reto de ese día ya no se puede registrar' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger daily_challenge_date before insert on public.daily_challenge_results for each row execute function public.check_challenge_date();

-- No se puede usar un comodín si no hay disponibles.
create or replace function public.check_wildcard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.wildcards_available(new.user_id) <= 0 then
    raise exception 'No tienes comodines disponibles' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger wildcard_uses_check before insert on public.wildcard_uses for each row execute function public.check_wildcard();
