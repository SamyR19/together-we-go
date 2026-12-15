-- =====================================================================
-- Together We Go: security rules (Row Level Security), triggers, and
-- safe database functions (RPCs) the app calls.
--
-- Plain-English summary (see docs/03-erd.md and supabase/README.md):
--   1. You only see a trip's data if you are a JOINED member of it.
--   2. Your exact budget, "no" lists, and access needs are only
--      readable by you. The group gets totals and ranges from
--      get_group_fit_summary(), never one person's numbers.
--   3. You can edit/delete your own stuff. Organizers can remove
--      anything in their trip.
--   4. Only organizers change trip details, make a new join code, or
--      remove members.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Helper checks (security definer so they don't loop through RLS).
-- They live in the private schema, so the phone can't call them.
-- ---------------------------------------------------------------------
create or replace function private.is_trip_member(p_trip_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.trip_members m
    where m.trip_id = p_trip_id
      and m.user_id = (select auth.uid())
      and m.join_status = 'joined'
  );
$$;

create or replace function private.is_trip_organizer(p_trip_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.trip_members m
    where m.trip_id = p_trip_id
      and m.user_id = (select auth.uid())
      and m.join_status = 'joined'
      and m.role = 'organizer'
  );
$$;

-- Is this other person a joined member of the same trip?
create or replace function private.is_member_of(p_trip_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.trip_members m
    where m.trip_id = p_trip_id
      and m.user_id = p_user_id
      and m.join_status = 'joined'
  );
$$;

-- Do I share at least one trip with this person? (for seeing names)
create or replace function private.shares_trip_with(p_other uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.trip_members me
    join public.trip_members them on them.trip_id = me.trip_id
    where me.user_id = (select auth.uid())
      and me.join_status = 'joined'
      and them.user_id = p_other
      and them.join_status in ('joined', 'invited')
  );
$$;

-- Look up a trip id from child rows (used by policies)
create or replace function private.trip_of_poll(p_poll_id uuid)
returns uuid language sql stable security definer set search_path = ''
as $$ select trip_id from public.polls where id = p_poll_id $$;

create or replace function private.trip_of_option(p_option_id uuid)
returns uuid language sql stable security definer set search_path = ''
as $$
  select p.trip_id from public.poll_options o
  join public.polls p on p.id = o.poll_id
  where o.id = p_option_id
$$;

create or replace function private.trip_of_item(p_item_id uuid)
returns uuid language sql stable security definer set search_path = ''
as $$ select trip_id from public.itinerary_items where id = p_item_id $$;

create or replace function private.trip_of_expense(p_expense_id uuid)
returns uuid language sql stable security definer set search_path = ''
as $$ select trip_id from public.expenses where id = p_expense_id $$;

grant execute on all functions in schema private to authenticated;

-- ---------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------

-- New sign-up -> make a profile automatically
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(nullif(left(new.raw_user_meta_data ->> 'display_name', 50), ''), 'Traveler'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- New trip -> the creator becomes its organizer
create or replace function private.add_owner_as_organizer()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.trip_members (trip_id, user_id, role, join_status, group_fit_done)
  values (new.id, new.owner_id, 'organizer', 'joined', false);
  return new;
end;
$$;

create trigger trips_add_owner
  after insert on public.trips
  for each row execute function private.add_owner_as_organizer();

-- Trips: nobody can change the owner or set their own join code by
-- hand. Use regenerate_join_code() instead.
create or replace function private.guard_trip_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.owner_id <> old.owner_id then
    raise exception 'The trip owner can''t be changed.';
  end if;
  if new.join_code <> old.join_code and current_setting('twg.allow_code_change', true) is distinct from 'on' then
    raise exception 'Use regenerate_join_code() to change the join code.';
  end if;
  return new;
end;
$$;

create trigger trips_guard_update
  before update on public.trips
  for each row execute function private.guard_trip_update();

-- Trip members: a regular member may only change their own privacy
-- settings and Group Fit flag, or leave. Only organizers change roles.
create or replace function private.guard_member_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.trip_id <> old.trip_id or new.user_id <> old.user_id then
    raise exception 'Can''t move a membership to another trip or person.';
  end if;
  if (new.role <> old.role or new.join_status <> old.join_status)
     and not private.is_trip_organizer(old.trip_id) then
    -- the one exception: anyone may mark THEMSELVES as left
    if not (old.user_id = (select auth.uid())
            and new.role = old.role
            and new.join_status = 'left') then
      raise exception 'Only organizers can change roles or member status.';
    end if;
  end if;
  return new;
end;
$$;

create trigger trip_members_guard_update
  before update on public.trip_members
  for each row execute function private.guard_member_update();

-- Leaving a trip (or being removed) deletes your private answers.
create or replace function private.forget_private_answers()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' or new.join_status = 'left' then
    delete from public.preferences p where p.trip_id = old.trip_id and p.user_id = old.user_id;
    delete from public.availability a where a.trip_id = old.trip_id and a.user_id = old.user_id;
  end if;
  return null;
end;
$$;

create trigger trip_members_forget_on_leave
  after update of join_status or delete on public.trip_members
  for each row execute function private.forget_private_answers();

-- Keep preferences.updated_at and votes.updated_at fresh
create or replace function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger preferences_touch before update on public.preferences
  for each row execute function private.touch_updated_at();
create trigger votes_touch before update on public.votes
  for each row execute function private.touch_updated_at();

-- Expense shares must add up to the expense amount. This check waits
-- until the end of the transaction ("deferred"), so save_expense() can
-- write the expense and its shares together.
create or replace function private.check_expense_total()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_expense_id uuid;
  v_amount numeric;
  v_sum numeric;
begin
  if tg_table_name = 'expenses' then
    v_expense_id := coalesce(new.id, old.id);
  else
    v_expense_id := coalesce(new.expense_id, old.expense_id);
  end if;

  select e.amount into v_amount from public.expenses e where e.id = v_expense_id;
  if v_amount is null then
    return null; -- the expense was deleted; nothing to check
  end if;

  select coalesce(sum(s.amount), 0) into v_sum
  from public.expense_shares s where s.expense_id = v_expense_id;

  if v_sum <> v_amount then
    raise exception 'Expense shares add up to % but the expense is %.', v_sum, v_amount
      using hint = 'Save expenses with save_expense() so the shares and total match.';
  end if;
  return null;
end;
$$;

create constraint trigger expenses_total_matches
  after insert or update of amount on public.expenses
  deferrable initially deferred
  for each row execute function private.check_expense_total();

create constraint trigger expense_shares_total_matches
  after insert or update or delete on public.expense_shares
  deferrable initially deferred
  for each row execute function private.check_expense_total();

-- ---------------------------------------------------------------------
-- Turn on RLS for every table
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.availability enable row level security;
alter table public.preferences enable row level security;
alter table public.saved_places enable row level security;
alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.votes enable row level security;
alter table public.itinerary_items enable row level security;
alter table public.itinerary_participants enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_shares enable row level security;
alter table public.messages enable row level security;
alter table public.trip_updates enable row level security;

-- Logged-out visitors get nothing.
revoke all on all tables in schema public from anon;

-- ---------------------------------------------------------------------
-- Policies
-- ---------------------------------------------------------------------

-- profiles
create policy "See yourself and your trip-mates" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or private.shares_trip_with(id));
create policy "Edit your own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- trips
create policy "Members see their trips" on public.trips
  for select to authenticated
  using (owner_id = (select auth.uid()) or private.is_trip_member(id));
create policy "Anyone signed in can start a trip" on public.trips
  for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy "Organizers edit trip details" on public.trips
  for update to authenticated
  using (private.is_trip_organizer(id)) with check (private.is_trip_organizer(id));
create policy "Only the owner deletes a trip" on public.trips
  for delete to authenticated
  using (owner_id = (select auth.uid()));

-- trip_members (joining happens through join_trip_by_code())
create policy "Members see the member list" on public.trip_members
  for select to authenticated
  using (user_id = (select auth.uid()) or private.is_trip_member(trip_id));
create policy "Organizers invite people" on public.trip_members
  for insert to authenticated
  with check (private.is_trip_organizer(trip_id) and join_status = 'invited' and role <> 'organizer');
create policy "Edit your own membership, or any if organizer" on public.trip_members
  for update to authenticated
  using (user_id = (select auth.uid()) or private.is_trip_organizer(trip_id))
  with check (user_id = (select auth.uid()) or private.is_trip_organizer(trip_id));
create policy "Leave, or organizers remove members" on public.trip_members
  for delete to authenticated
  using (user_id = (select auth.uid()) or private.is_trip_organizer(trip_id));

-- availability: yours always; others' only if they chose "exact"
create policy "See your windows and shared exact windows" on public.availability
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (visibility = 'exact' and private.is_trip_member(trip_id))
  );
create policy "Add your own windows" on public.availability
  for insert to authenticated
  with check (user_id = (select auth.uid()) and private.is_trip_member(trip_id));
create policy "Edit your own windows" on public.availability
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and private.is_trip_member(trip_id));
create policy "Delete your own windows" on public.availability
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- preferences: ONLY YOU can read your row. Nobody else, not even organizers.
create policy "Only you read your preferences" on public.preferences
  for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Add your own preferences" on public.preferences
  for insert to authenticated
  with check (user_id = (select auth.uid()) and private.is_trip_member(trip_id));
create policy "Edit your own preferences" on public.preferences
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and private.is_trip_member(trip_id));
create policy "Delete your own preferences" on public.preferences
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- saved_places
create policy "Members see saved places" on public.saved_places
  for select to authenticated using (private.is_trip_member(trip_id));
create policy "Members save places" on public.saved_places
  for insert to authenticated
  with check (submitted_by = (select auth.uid()) and private.is_trip_member(trip_id));
create policy "Edit your own places" on public.saved_places
  for update to authenticated
  using (submitted_by = (select auth.uid()) or private.is_trip_organizer(trip_id))
  with check (private.is_trip_member(trip_id));
create policy "Delete your own places, or any if organizer" on public.saved_places
  for delete to authenticated
  using (submitted_by = (select auth.uid()) or private.is_trip_organizer(trip_id));

-- polls
create policy "Members see polls" on public.polls
  for select to authenticated using (private.is_trip_member(trip_id));
create policy "Members start polls" on public.polls
  for insert to authenticated
  with check (created_by = (select auth.uid()) and private.is_trip_member(trip_id));
create policy "Poll creator or organizer edits polls" on public.polls
  for update to authenticated
  using (created_by = (select auth.uid()) or private.is_trip_organizer(trip_id))
  with check (private.is_trip_member(trip_id));
create policy "Poll creator or organizer deletes polls" on public.polls
  for delete to authenticated
  using (created_by = (select auth.uid()) or private.is_trip_organizer(trip_id));

-- poll_options (managed by whoever runs the poll)
create policy "Members see poll options" on public.poll_options
  for select to authenticated using (private.is_trip_member(private.trip_of_poll(poll_id)));
create policy "Members add poll options" on public.poll_options
  for insert to authenticated
  with check (private.is_trip_member(private.trip_of_poll(poll_id)));
create policy "Members update poll options" on public.poll_options
  for update to authenticated
  using (private.is_trip_member(private.trip_of_poll(poll_id)))
  with check (private.is_trip_member(private.trip_of_poll(poll_id)));
create policy "Organizers remove poll options" on public.poll_options
  for delete to authenticated
  using (private.is_trip_organizer(private.trip_of_poll(poll_id)));

-- votes
create policy "Members see votes" on public.votes
  for select to authenticated using (private.is_trip_member(private.trip_of_option(option_id)));
create policy "Vote as yourself" on public.votes
  for insert to authenticated
  with check (user_id = (select auth.uid()) and private.is_trip_member(private.trip_of_option(option_id)));
create policy "Change your own vote" on public.votes
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and private.is_trip_member(private.trip_of_option(option_id)));
create policy "Remove your own vote" on public.votes
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- itinerary_items
create policy "Members see the plan" on public.itinerary_items
  for select to authenticated using (private.is_trip_member(trip_id));
create policy "Members add to the plan" on public.itinerary_items
  for insert to authenticated
  with check (private.is_trip_member(trip_id));
create policy "Members edit the plan" on public.itinerary_items
  for update to authenticated
  using (private.is_trip_member(trip_id)) with check (private.is_trip_member(trip_id));
create policy "Creator or organizer removes plan items" on public.itinerary_items
  for delete to authenticated
  using (created_by = (select auth.uid()) or private.is_trip_organizer(trip_id));

-- itinerary_participants
create policy "Members see who is going" on public.itinerary_participants
  for select to authenticated using (private.is_trip_member(private.trip_of_item(item_id)));
create policy "Add yourself, or anyone if organizer" on public.itinerary_participants
  for insert to authenticated
  with check (
    private.is_member_of(private.trip_of_item(item_id), user_id)
    and (user_id = (select auth.uid()) or private.is_trip_organizer(private.trip_of_item(item_id)))
  );
create policy "Remove yourself, or anyone if organizer" on public.itinerary_participants
  for delete to authenticated
  using (user_id = (select auth.uid()) or private.is_trip_organizer(private.trip_of_item(item_id)));

-- expenses (create them with save_expense() so shares match)
create policy "Members see expenses" on public.expenses
  for select to authenticated using (private.is_trip_member(trip_id));
create policy "Members add expenses" on public.expenses
  for insert to authenticated
  with check (private.is_trip_member(trip_id) and private.is_member_of(trip_id, payer_id));
create policy "Payer or organizer edits expenses" on public.expenses
  for update to authenticated
  using (payer_id = (select auth.uid()) or private.is_trip_organizer(trip_id))
  with check (private.is_member_of(trip_id, payer_id));
create policy "Payer or organizer deletes expenses" on public.expenses
  for delete to authenticated
  using (payer_id = (select auth.uid()) or private.is_trip_organizer(trip_id));

-- expense_shares
create policy "Members see shares" on public.expense_shares
  for select to authenticated using (private.is_trip_member(private.trip_of_expense(expense_id)));
create policy "Payer or organizer sets shares" on public.expense_shares
  for insert to authenticated
  with check (
    private.is_member_of(private.trip_of_expense(expense_id), user_id)
    and exists (
      select 1 from public.expenses e
      where e.id = expense_id
        and (e.payer_id = (select auth.uid()) or private.is_trip_organizer(e.trip_id))
    )
  );
create policy "Payer, organizer, or the person who owes updates a share" on public.expense_shares
  for update to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.expenses e
      where e.id = expense_id
        and (e.payer_id = (select auth.uid()) or private.is_trip_organizer(e.trip_id))
    )
  )
  with check (private.is_member_of(private.trip_of_expense(expense_id), user_id));
create policy "Payer or organizer removes shares" on public.expense_shares
  for delete to authenticated
  using (
    exists (
      select 1 from public.expenses e
      where e.id = expense_id
        and (e.payer_id = (select auth.uid()) or private.is_trip_organizer(e.trip_id))
    )
  );

-- messages
create policy "Members read chat" on public.messages
  for select to authenticated using (private.is_trip_member(trip_id));
create policy "Members send as themselves" on public.messages
  for insert to authenticated
  with check (sender_id = (select auth.uid()) and private.is_trip_member(trip_id));
create policy "Edit your own messages, organizers can pin" on public.messages
  for update to authenticated
  using (sender_id = (select auth.uid()) or private.is_trip_organizer(trip_id))
  with check (private.is_trip_member(trip_id));
create policy "Delete your own messages, or any if organizer" on public.messages
  for delete to authenticated
  using (sender_id = (select auth.uid()) or private.is_trip_organizer(trip_id));

-- trip_updates (posted by the app's services)
create policy "Members see trip updates" on public.trip_updates
  for select to authenticated using (private.is_trip_member(trip_id));
create policy "Members post trip updates" on public.trip_updates
  for insert to authenticated with check (private.is_trip_member(trip_id));
create policy "Organizers remove trip updates" on public.trip_updates
  for delete to authenticated using (private.is_trip_organizer(trip_id));

-- ---------------------------------------------------------------------
-- RPCs: functions the app calls by name
-- ---------------------------------------------------------------------

-- Join a trip with its 6-character code.
create or replace function public.join_trip_by_code(p_code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_trip_id uuid;
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'You need to be signed in to join a trip.';
  end if;

  select t.id into v_trip_id from public.trips t where t.join_code = upper(btrim(p_code));
  if v_trip_id is null then
    raise exception 'That join code didn''t match any trip.';
  end if;

  insert into public.trip_members (trip_id, user_id, role, join_status)
  values (v_trip_id, v_uid, 'member', 'joined')
  on conflict (trip_id, user_id) do update set join_status = 'joined';

  insert into public.trip_updates (trip_id, kind, summary, related_id)
  select v_trip_id, 'new_member', p.display_name || ' joined the trip', v_uid
  from public.profiles p where p.id = v_uid;

  return v_trip_id;
end;
$$;

-- Organizers: make a new join code (the old one stops working).
create or replace function public.regenerate_join_code(p_trip_id uuid)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_code text;
begin
  if not private.is_trip_organizer(p_trip_id) then
    raise exception 'Only organizers can make a new join code.';
  end if;
  perform set_config('twg.allow_code_change', 'on', true);
  update public.trips set join_code = private.new_join_code()
  where id = p_trip_id
  returning join_code into v_code;
  perform set_config('twg.allow_code_change', 'off', true);
  return v_code;
end;
$$;

-- The group's Group Fit summary. Returns totals and ranges only.
-- Budget numbers are hidden until at least 3 people answer, so nobody
-- can work out one person's budget by subtraction.
create or replace function public.get_group_fit_summary(p_trip_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_member_count int;
  v_responses int;
  v_result jsonb;
  min_group constant int := 3;
begin
  if not private.is_trip_member(p_trip_id) then
    raise exception 'You are not a member of this trip.';
  end if;

  select count(*) into v_member_count
  from public.trip_members m where m.trip_id = p_trip_id and m.join_status = 'joined';

  select count(*) into v_responses
  from public.preferences p
  join public.trip_members m on m.trip_id = p.trip_id and m.user_id = p.user_id and m.join_status = 'joined'
  where p.trip_id = p_trip_id;

  select jsonb_build_object(
    'member_count', v_member_count,
    'responses', v_responses,
    'budget_hidden', v_responses < min_group,
    -- The range that works for everyone: highest minimum to lowest maximum.
    'budget_overlap_min', case when v_responses >= min_group then max(p.budget_min) end,
    'budget_overlap_max', case when v_responses >= min_group then min(p.budget_max) end,
    'budget_has_overlap', case when v_responses >= min_group
                               then coalesce(max(p.budget_min) <= min(p.budget_max), true) end,
    'pace_counts', jsonb_build_object(
      'relaxed', count(*) filter (where p.pace = 'relaxed'),
      'balanced', count(*) filter (where p.pace = 'balanced'),
      'busy', count(*) filter (where p.pace = 'busy')
    ),
    'has_access_needs', bool_or(coalesce(p.access_needs, '') <> '')
  )
  into v_result
  from public.preferences p
  join public.trip_members m on m.trip_id = p.trip_id and m.user_id = p.user_id and m.join_status = 'joined'
  where p.trip_id = p_trip_id;

  -- Interest tags with how many people picked each one (no names).
  v_result := v_result || jsonb_build_object('interest_counts', coalesce((
    select jsonb_object_agg(tag, n) from (
      select i.tag, count(*) as n
      from public.preferences p
      join public.trip_members m on m.trip_id = p.trip_id and m.user_id = p.user_id and m.join_status = 'joined'
      cross join lateral jsonb_array_elements_text(p.interests) as i(tag)
      where p.trip_id = p_trip_id
      group by i.tag
    ) x), '{}'::jsonb));

  -- Hard "no" tags as one combined list (no names, no counts), so the
  -- Decision Room can filter options without revealing who said no.
  v_result := v_result || jsonb_build_object('group_hard_nos', coalesce((
    select jsonb_agg(distinct h.tag order by h.tag)
    from public.preferences p
    join public.trip_members m on m.trip_id = p.trip_id and m.user_id = p.user_id and m.join_status = 'joined'
    cross join lateral jsonb_array_elements_text(p.hard_nos) as h(tag)
    where p.trip_id = p_trip_id
  ), '[]'::jsonb));

  return v_result;
end;
$$;

-- Save an expense and its shares together, so the totals always match.
-- p_shares looks like: [{"user_id": "...", "amount": 12.50}, ...]
-- Pass p_expense_id = null to create, or an id to replace an expense.
create or replace function public.save_expense(
  p_trip_id uuid,
  p_title text,
  p_amount numeric,
  p_shares jsonb,
  p_payer_id uuid default null,
  p_category text default 'other',
  p_split_type text default 'equal',
  p_status text default 'estimated',
  p_linked_item_id uuid default null,
  p_expense_id uuid default null
)
returns uuid
language plpgsql
security invoker -- runs with YOUR permissions, so all the rules above apply
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if jsonb_typeof(p_shares) <> 'array' or jsonb_array_length(p_shares) = 0 then
    raise exception 'An expense needs at least one share.';
  end if;

  if p_expense_id is null then
    insert into public.expenses (trip_id, payer_id, title, amount, category, split_type, status, linked_item_id)
    values (p_trip_id, coalesce(p_payer_id, (select auth.uid())), p_title, p_amount,
            p_category, p_split_type, p_status, p_linked_item_id)
    returning id into v_id;
  else
    update public.expenses
    set title = p_title,
        amount = p_amount,
        payer_id = coalesce(p_payer_id, payer_id),
        category = p_category,
        split_type = p_split_type,
        status = p_status,
        linked_item_id = p_linked_item_id
    where id = p_expense_id and trip_id = p_trip_id
    returning id into v_id;
    if v_id is null then
      raise exception 'Expense not found, or you can''t edit it.';
    end if;
    delete from public.expense_shares where expense_id = v_id;
  end if;

  insert into public.expense_shares (expense_id, user_id, amount)
  select v_id, (s ->> 'user_id')::uuid, (s ->> 'amount')::numeric
  from jsonb_array_elements(p_shares) s;

  return v_id;
end;
$$;

revoke execute on function public.join_trip_by_code(text) from public, anon;
revoke execute on function public.regenerate_join_code(uuid) from public, anon;
revoke execute on function public.get_group_fit_summary(uuid) from public, anon;
revoke execute on function public.save_expense(uuid, text, numeric, jsonb, uuid, text, text, text, uuid, uuid) from public, anon;
grant execute on function public.join_trip_by_code(text) to authenticated;
grant execute on function public.regenerate_join_code(uuid) to authenticated;
grant execute on function public.get_group_fit_summary(uuid) to authenticated;
grant execute on function public.save_expense(uuid, text, numeric, jsonb, uuid, text, text, text, uuid, uuid) to authenticated;

-- ---------------------------------------------------------------------
-- Live updates (Supabase Realtime) for the tables the app watches.
-- Realtime still follows the RLS rules above.
-- ---------------------------------------------------------------------
alter publication supabase_realtime add table
  public.messages,
  public.votes,
  public.polls,
  public.poll_options,
  public.itinerary_items,
  public.saved_places,
  public.trip_updates,
  public.expenses;
