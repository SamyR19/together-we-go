-- Speeds up "which trips do I own?" lookups (flagged by Supabase's performance checker).
create index if not exists trips_owner_id_idx on public.trips (owner_id);
