-- =====================================================================
-- Importar el progreso hecho sin cuenta: se permiten fechas pasadas en los
-- intentos (para que lo importado no cuente en el ranking semanal), pero
-- nunca fechas futuras.
-- =====================================================================
create or replace function public.guard_attempt_date() returns trigger language plpgsql as $$
begin
  new.created_at := least(coalesce(new.created_at, now()), now());
  return new;
end $$;

drop trigger if exists exercise_attempts_date on public.exercise_attempts;
create trigger exercise_attempts_date before insert on public.exercise_attempts
  for each row execute function public.guard_attempt_date();
