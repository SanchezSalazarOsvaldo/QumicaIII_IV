-- =====================================================================
-- Borra TODO lo que crearon versiones anteriores de Química III Lab
-- (incluida la versión con profesores y grupos). Úsalo solo si ya habías
-- ejecutado migraciones viejas. Borra los datos de la app, NO las cuentas
-- de Supabase Auth (esas se borran en Authentication → Users si quieres).
-- =====================================================================
drop trigger if exists on_auth_user_created on auth.users;

drop view if exists public.group_progress, public.user_stats, public.exam_results, public.topic_progress,
  public.kind_progress, public.daily_activity cascade;

drop table if exists public.group_members, public.class_groups, public.schools,
  public.wildcard_uses, public.daily_challenge_results, public.saved_molecules, public.user_achievements,
  public.study_plan_progress, public.exercise_attempts, public.exam_topics, public.exams,
  public.user_settings, public.profiles, public.achievements, public.study_plan_items, public.study_plan_weeks,
  public.exercise_kinds, public.answer_types, public.difficulty_levels, public.topics, public.course_units,
  public.chemical_elements cascade;

drop function if exists public.handle_new_user(), public.touch_updated_at(), public.protect_role(), public.compute_attempt_xp(),
  public.is_admin(), public.is_group_teacher(uuid), public.is_group_member(uuid), public.teaches_student(uuid), public.owns_exam(uuid),
  public.join_group(text), public.finish_exam(uuid), public.award_achievements(), public.level_for_xp(integer),
  public.challenge_xp(smallint, smallint), public.user_total_xp(uuid), public.wildcards_available(uuid), public.username_available(text),
  public.delete_my_account(), public.weekly_ranking(integer), public.use_wildcard(text), public.check_avatar(),
  public.check_challenge_date(), public.check_wildcard(), public.guard_attempt_date() cascade;

drop type if exists public.user_role, public.exam_mode, public.formula_mode, public.ui_theme, public.wildcard_context cascade;
