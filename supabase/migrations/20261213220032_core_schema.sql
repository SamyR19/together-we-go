-- =====================================================================
-- Together We Go: core tables
-- Matches docs/03-erd.md. Security rules (RLS) live in the next file.
-- =====================================================================

-- A private schema for helper functions. The app's API can't see it,
-- so nobody can call these helpers directly from the phone.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------
-- profiles: one row per person who signs up
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Traveler'
    check (char_length(display_name) between 1 and 50),
  avatar_url text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- trips
-- ---------------------------------------------------------------------
-- Join codes use letters and numbers that are easy to read out loud
-- (no 0/O or 1/I/L mix-ups).
create or replace function private.new_join_code()
returns text
language plpgsql
volatile
security definer -- must see ALL trips to be sure the code is unique
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  code text;
begin
  loop
    code := '';
    for i in 1..6 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.trips t where t.join_code = code);
  end loop;
  return code;
end;
$$;

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 80),
  destination text check (char_length(destination) <= 120),
  start_date date,
  end_date date,
  owner_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  join_code text not null unique default private.new_join_code()
    check (join_code ~ '^[A-Z0-9]{6}$'),
  created_at timestamptz not null default now(),
  constraint trips_dates_in_order check (end_date is null or start_date is null or end_date >= start_date)
);

-- ---------------------------------------------------------------------
-- trip_members: who is in which trip. The key to all security rules.
-- ---------------------------------------------------------------------
create table public.trip_members (
  trip_id uuid not null references public.trips (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('organizer', 'member', 'guest')),
  join_status text not null default 'joined' check (join_status in ('invited', 'joined', 'left')),
  privacy_settings jsonb not null default '{}'::jsonb,
  group_fit_done boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (trip_id, user_id)
);
create index trip_members_user_id_idx on public.trip_members (user_id);

-- ---------------------------------------------------------------------
-- availability: free time windows
-- ---------------------------------------------------------------------
create table public.availability (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  window_start timestamptz not null,
  window_end timestamptz not null,
  visibility text not null default 'summary' check (visibility in ('exact', 'summary')),
  constraint availability_window_in_order check (window_end > window_start)
);
create index availability_trip_id_idx on public.availability (trip_id);
create index availability_user_id_idx on public.availability (user_id);

-- ---------------------------------------------------------------------
-- preferences: budget, interests, pace, and PRIVATE "no" lists
-- ---------------------------------------------------------------------
create table public.preferences (
  trip_id uuid not null references public.trips (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  budget_min numeric(10, 2) check (budget_min >= 0),
  budget_max numeric(10, 2) check (budget_max >= 0),
  budget_visibility text not null default 'summary' check (budget_visibility in ('exact', 'summary')),
  interests jsonb not null default '[]'::jsonb check (jsonb_typeof(interests) = 'array'),
  pace text check (pace in ('relaxed', 'balanced', 'busy')),
  hard_nos jsonb not null default '[]'::jsonb check (jsonb_typeof(hard_nos) = 'array'),
  soft_nos jsonb not null default '[]'::jsonb check (jsonb_typeof(soft_nos) = 'array'),
  access_needs text check (char_length(access_needs) <= 500),
  updated_at timestamptz not null default now(),
  primary key (trip_id, user_id),
  constraint preferences_budget_in_order check (budget_min is null or budget_max is null or budget_min <= budget_max)
);
create index preferences_user_id_idx on public.preferences (user_id);

-- ---------------------------------------------------------------------
-- saved_places: ideas the group saved (keeps the original link)
-- ---------------------------------------------------------------------
create table public.saved_places (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  submitted_by uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  address text,
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  source_url text check (source_url is null or source_url ~* '^https?://'),
  source_type text not null default 'manual'
    check (source_type in ('manual', 'link', 'tiktok', 'instagram', 'youtube', 'maps')),
  image_url text,
  est_cost_per_person numeric(10, 2) check (est_cost_per_person >= 0),
  est_duration_min int check (est_duration_min > 0),
  category text,
  tags jsonb not null default '[]'::jsonb check (jsonb_typeof(tags) = 'array'),
  notes text check (char_length(notes) <= 1000),
  confirmed_by_user boolean not null default false,
  created_at timestamptz not null default now()
);
create index saved_places_trip_id_idx on public.saved_places (trip_id);
create index saved_places_submitted_by_idx on public.saved_places (submitted_by);

-- ---------------------------------------------------------------------
-- polls, poll_options, votes: the Decision Room
-- ---------------------------------------------------------------------
create table public.polls (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  method text not null default 'simple' check (method in ('simple', 'runoff', 'ranked', 'wheel')),
  status text not null default 'open' check (status in ('open', 'tied', 'closed')),
  created_by uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  closes_at timestamptz,
  created_at timestamptz not null default now()
);
create index polls_trip_id_idx on public.polls (trip_id);
create index polls_created_by_idx on public.polls (created_by);

create table public.poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls (id) on delete cascade,
  place_id uuid references public.saved_places (id) on delete cascade,
  proposed_start timestamptz,
  proposed_end timestamptz,
  fit_score numeric(5, 2) check (fit_score between 0 and 100),
  fit_explanation text,
  constraint poll_options_window_in_order check (proposed_start is null or proposed_end is null or proposed_end > proposed_start)
);
create index poll_options_poll_id_idx on public.poll_options (poll_id);
create index poll_options_place_id_idx on public.poll_options (place_id);

create table public.votes (
  option_id uuid not null references public.poll_options (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  choice text not null check (choice in ('yes', 'maybe', 'no')),
  rank int check (rank > 0),
  conflict_flag boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (option_id, user_id)
);
create index votes_user_id_idx on public.votes (user_id);

-- ---------------------------------------------------------------------
-- itinerary_items + itinerary_participants: the Flex Itinerary
-- ---------------------------------------------------------------------
create table public.itinerary_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  place_id uuid references public.saved_places (id) on delete set null,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  day date not null,
  window_start timestamptz not null,
  window_end timestamptz not null,
  status text not null default 'flexible' check (status in ('confirmed', 'flexible', 'backup', 'completed')),
  backup_for_id uuid references public.itinerary_items (id) on delete set null,
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  constraint itinerary_window_in_order check (window_end > window_start),
  constraint itinerary_not_own_backup check (backup_for_id is null or backup_for_id <> id)
);
create index itinerary_items_trip_id_idx on public.itinerary_items (trip_id);
create index itinerary_items_place_id_idx on public.itinerary_items (place_id);
create index itinerary_items_created_by_idx on public.itinerary_items (created_by);
create index itinerary_items_backup_for_id_idx on public.itinerary_items (backup_for_id);

create table public.itinerary_participants (
  item_id uuid not null references public.itinerary_items (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  primary key (item_id, user_id)
);
create index itinerary_participants_user_id_idx on public.itinerary_participants (user_id);

-- ---------------------------------------------------------------------
-- expenses + expense_shares: the Trip Wallet
-- ---------------------------------------------------------------------
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  payer_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  amount numeric(10, 2) not null check (amount > 0),
  category text not null default 'other'
    check (category in ('lodging', 'transport', 'food', 'activities', 'shopping', 'other')),
  split_type text not null default 'equal' check (split_type in ('equal', 'selected', 'custom', 'individual')),
  status text not null default 'estimated' check (status in ('estimated', 'confirmed', 'paid', 'reimbursed')),
  linked_item_id uuid references public.itinerary_items (id) on delete set null,
  created_at timestamptz not null default now()
);
create index expenses_trip_id_idx on public.expenses (trip_id);
create index expenses_payer_id_idx on public.expenses (payer_id);
create index expenses_linked_item_id_idx on public.expenses (linked_item_id);

create table public.expense_shares (
  expense_id uuid not null references public.expenses (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount numeric(10, 2) not null check (amount >= 0),
  settled boolean not null default false,
  primary key (expense_id, user_id)
);
create index expense_shares_user_id_idx on public.expense_shares (user_id);

-- ---------------------------------------------------------------------
-- messages: Trip Chat
-- ---------------------------------------------------------------------
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  sender_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  linked_type text check (linked_type in ('item', 'poll', 'expense', 'place')),
  linked_id uuid,
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  constraint messages_link_complete check ((linked_type is null) = (linked_id is null))
);
create index messages_trip_id_created_at_idx on public.messages (trip_id, created_at desc);
create index messages_sender_id_idx on public.messages (sender_id);

-- ---------------------------------------------------------------------
-- trip_updates: automatic notices ("Kayak tour moved to backup")
-- ---------------------------------------------------------------------
create table public.trip_updates (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  kind text not null check (kind in ('decision', 'backup_swap', 'time_change', 'new_member')),
  summary text not null check (char_length(summary) between 1 and 280),
  related_id uuid,
  created_at timestamptz not null default now()
);
create index trip_updates_trip_id_created_at_idx on public.trip_updates (trip_id, created_at desc);
