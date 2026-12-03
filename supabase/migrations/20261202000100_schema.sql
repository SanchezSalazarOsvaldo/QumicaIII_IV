-- =====================================================================
-- Química III Lab · esquema principal (Supabase / PostgreSQL 15+)
-- Diseño en 3FN: catálogos separados, llaves naturales donde son estables,
-- nada derivable se guarda (XP total, calificación, racha → vistas).
-- =====================================================================

create extension if not exists citext;
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tipos enumerados
-- ---------------------------------------------------------------------
create type public.user_role    as enum ('alumno', 'profesor', 'admin');
create type public.exam_mode    as enum ('simulacro', 'guiado');
create type public.formula_mode as enum ('condensed', 'full', 'skeletal');
create type public.ui_theme     as enum ('light', 'dark');

-- ---------------------------------------------------------------------
-- Catálogos (contenido del curso; lectura pública)
-- ---------------------------------------------------------------------
create table public.course_units (
  code        text primary key,                       -- 'repaso', 'u1', 'u2', 'u3'
  name        text not null,
  sort_order  smallint not null unique
);

create table public.topics (
  code        text primary key,                       -- 'nomenclatura', 'gases', …
  unit_code   text not null references public.course_units (code) on update cascade,
  name        text not null,
  sort_order  smallint not null unique
);

create table public.difficulty_levels (
  code        text primary key,                       -- 'facil', 'medio', 'dificil'
  name        text not null,
  sort_order  smallint not null unique
);

create table public.answer_types (
  code        text primary key,                       -- 'name', 'draw', 'number', 'choice', 'text'
  name        text not null
);

create table public.exercise_kinds (
  topic_code  text not null references public.topics (code) on update cascade,
  code        text not null,                          -- 'boyle', 'nombra', …
  name        text not null,
  primary key (topic_code, code)
);

create table public.study_plan_weeks (
  week_no     smallint primary key check (week_no between 1 and 30),
  title       text not null
);

create table public.study_plan_items (
  week_no     smallint not null references public.study_plan_weeks (week_no) on delete cascade,
  position    smallint not null,
  description text not null,
  primary key (week_no, position)
);

create table public.achievements (
  code        text primary key,
  name        text not null,
  description text not null,
  xp_reward   integer not null default 0 check (xp_reward >= 0)
);

-- ---------------------------------------------------------------------
-- Escuelas, perfiles y grupos
-- ---------------------------------------------------------------------
create table public.schools (
  id          uuid primary key default gen_random_uuid(),
  cct         text unique,                            -- clave del centro de trabajo (opcional)
  name        text not null,
  created_at  timestamptz not null default now()
);

create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  username      citext not null unique check (username ~ '^[a-zA-Z0-9_.]{3,30}$'),
  display_name  text not null check (char_length(display_name) between 1 and 80),
  role          public.user_role not null default 'alumno',
  school_id     uuid references public.schools (id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.user_settings (
  user_id       uuid primary key references public.profiles (id) on delete cascade,
  formula_mode  public.formula_mode not null default 'condensed',
  theme         public.ui_theme not null default 'light',
  exact_temp    boolean not null default false,
  default_level text not null default 'medio' references public.difficulty_levels (code),
  daily_goal    smallint not null default 10 check (daily_goal between 1 and 200),
  updated_at    timestamptz not null default now()
);

create table public.class_groups (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null references public.profiles (id) on delete cascade,
  school_id   uuid references public.schools (id) on delete set null,
  name        text not null check (char_length(name) between 1 and 80),
  school_year text,                                   -- '2026-2027/1'
  join_code   text not null unique default upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 8)),
  created_at  timestamptz not null default now()
);

create table public.group_members (
  group_id    uuid not null references public.class_groups (id) on delete cascade,
  student_id  uuid not null references public.profiles (id) on delete cascade,
  joined_at   timestamptz not null default now(),
  primary key (group_id, student_id)
);

-- ---------------------------------------------------------------------
-- Actividad del alumno
-- ---------------------------------------------------------------------
create table public.exams (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  preset_code     text,                               -- 'u1', 'final', … o null si es personalizado
  label           text not null,
  mode            public.exam_mode not null,
  level_code      text references public.difficulty_levels (code),   -- null = mixto
  time_limit_min  smallint check (time_limit_min is null or time_limit_min > 0),
  started_at      timestamptz not null default now(),
  finished_at     timestamptz,
  check (finished_at is null or finished_at >= started_at)
);

create table public.exam_topics (
  exam_id     uuid not null references public.exams (id) on delete cascade,
  topic_code  text not null references public.topics (code),
  primary key (exam_id, topic_code)
);

-- Cada intento de ejercicio (práctica libre o pregunta de examen).
create table public.exercise_attempts (
  id              bigint generated always as identity primary key,
  user_id         uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  topic_code      text not null,
  kind_code       text not null,
  level_code      text not null references public.difficulty_levels (code),
  answer_type     text not null references public.answer_types (code),
  exam_id         uuid references public.exams (id) on delete cascade,
  question_no     smallint,
  prompt_text     text,                               -- enunciado sin HTML (para revisión)
  user_answer     text,
  correct_answer  text,
  score           numeric(3, 2) not null check (score between 0 and 1),
  used_hint       boolean not null default false,
  revealed        boolean not null default false,
  xp_earned       integer not null default 0 check (xp_earned >= 0),
  created_at      timestamptz not null default now(),
  foreign key (topic_code, kind_code) references public.exercise_kinds (topic_code, code) on update cascade,
  check ((exam_id is null) = (question_no is null)),
  unique (exam_id, question_no)
);
create index exercise_attempts_user_time on public.exercise_attempts (user_id, created_at desc);
create index exercise_attempts_user_topic on public.exercise_attempts (user_id, topic_code);
create index exercise_attempts_exam on public.exercise_attempts (exam_id) where exam_id is not null;

create table public.study_plan_progress (
  user_id       uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  week_no       smallint not null references public.study_plan_weeks (week_no) on delete cascade,
  completed_at  timestamptz not null default now(),
  primary key (user_id, week_no)
);

create table public.user_achievements (
  user_id           uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  achievement_code  text not null references public.achievements (code) on delete cascade,
  earned_at         timestamptz not null default now(),
  primary key (user_id, achievement_code)
);

-- Moléculas guardadas desde el laboratorio.
create table public.saved_molecules (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 120),
  formula     text not null,                          -- fórmula molecular (C2H6O)
  structure   jsonb not null,                         -- grafo {atoms, bonds} con coordenadas
  is_public   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, title)
);
create index saved_molecules_user on public.saved_molecules (user_id, updated_at desc);

-- ---------------------------------------------------------------------
-- Disparadores
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger profiles_touch        before update on public.profiles        for each row execute function public.touch_updated_at();
create trigger user_settings_touch   before update on public.user_settings   for each row execute function public.touch_updated_at();
create trigger saved_molecules_touch before update on public.saved_molecules for each row execute function public.touch_updated_at();

-- Al registrarse en Supabase Auth se crean el perfil y los ajustes.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  base  text := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1), 'usuario'), '[^a-zA-Z0-9_.]', '', 'g'));
  uname text;
  n     int := 0;
begin
  if char_length(base) < 3 then base := base || 'usr'; end if;
  base := left(base, 24);
  uname := base;
  while exists (select 1 from public.profiles where username = uname) loop
    n := n + 1;
    uname := base || n::text;
  end loop;
  insert into public.profiles (id, username, display_name)
  values (new.id, uname, coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), uname));
  insert into public.user_settings (user_id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- El alumno no puede cambiarse el rol a sí mismo.
create or replace function public.protect_role() returns trigger
language plpgsql as $$
begin
  -- Desde el panel de Supabase (rol postgres) o con service_role sí se puede.
  if new.role is distinct from old.role and current_user in ('authenticated', 'anon')
     and not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin') then
    raise exception 'Solo un administrador puede cambiar el rol';
  end if;
  return new;
end $$;
create trigger profiles_protect_role before update of role on public.profiles for each row execute function public.protect_role();

-- La XP se calcula en el servidor para que no se pueda inflar desde el cliente:
-- 10 × puntaje, sin XP si se reveló la solución.
create or replace function public.compute_attempt_xp() returns trigger
language plpgsql as $$
begin
  new.xp_earned := case when new.revealed then 0 else round(new.score * 10)::int end;
  return new;
end $$;
create trigger exercise_attempts_xp before insert or update on public.exercise_attempts for each row execute function public.compute_attempt_xp();
