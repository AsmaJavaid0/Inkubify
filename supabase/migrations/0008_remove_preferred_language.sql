-- 0008_remove_preferred_language.sql
-- Phase 1 update: Remove the preferred_language column and unused language_t enum cleanly.

alter table public.profiles
  drop column if exists preferred_language;

drop type if exists public.language_t;
