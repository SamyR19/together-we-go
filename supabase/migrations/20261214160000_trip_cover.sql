-- Phase 3: save the trip's cover picture (city, beach, mountains, ...) so
-- every phone in the trip shows the same one. Before this, the cover was
-- only saved on the phone that picked it.
-- Nullable: old trips keep working and get a default cover in the app.
-- The check keeps it to a short id like "city" (no long text or links).
alter table public.trips
  add column cover text
  check (cover is null or cover ~ '^[a-z][a-z-]{0,23}$');

comment on column public.trips.cover is 'Cover picture id chosen by the organizer, e.g. city, beach, mountains.';
