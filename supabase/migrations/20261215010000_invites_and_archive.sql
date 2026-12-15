-- INVITATIONS AND ARCHIVE (My Trips redesign, Dec 15)
--
-- 1. Invitations. trip_members already had join_status 'invited' and an
--    "Organizers invite people" rule, but nothing used them. This adds:
--    - invited_by: who sent the invite (so the invitee sees "from Maya").
--    - invite_trip_mate(): an organizer invites someone they've already
--      been on a trip with (we never let you invite strangers by searching).
--    - my_invitations(): your pending invites, with the trip's name and dates.
--      Needed because you can't see a trip's details until you join it.
--    - respond_to_invitation(): accept (you join) or decline (you're marked left).
-- 2. Archive. archived_at on YOUR membership row, so archiving a trip only
--    hides it for you. Friends still see it. Members could already edit
--    their own row, and the guard trigger only blocks role/status changes.

alter table public.trip_members
  add column invited_by uuid references public.profiles (id) on delete set null,
  add column archived_at timestamptz;

comment on column public.trip_members.invited_by is 'Who invited this person (null if they joined with a code).';
comment on column public.trip_members.archived_at is 'When this person archived the trip for themselves. Null = not archived.';

-- Let respond_to_invitation() change your own status from invited to joined.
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
    -- anyone may mark THEMSELVES as left
    if old.user_id = (select auth.uid()) and new.role = old.role and new.join_status = 'left' then
      return new;
    end if;
    -- respond_to_invitation() may move YOUR invite to joined
    if old.user_id = (select auth.uid()) and new.role = old.role
       and old.join_status = 'invited' and new.join_status = 'joined'
       and current_setting('twg.accepting_invite', true) = 'on' then
      return new;
    end if;
    raise exception 'Only organizers can change roles or member status.';
  end if;
  return new;
end;
$$;

-- An organizer invites someone they already share a trip with.
create or replace function public.invite_trip_mate(p_trip_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_status text;
begin
  if v_uid is null then
    raise exception 'You need to be signed in.';
  end if;
  if not private.is_trip_organizer(p_trip_id) then
    raise exception 'Only the organizer can invite people.';
  end if;
  if p_user_id = v_uid then
    raise exception 'You''re already in this trip.';
  end if;
  if not private.shares_trip_with(p_user_id) then
    raise exception 'You can only invite people you''ve been on a trip with. Share the join code instead.';
  end if;

  select join_status into v_status from public.trip_members
  where trip_id = p_trip_id and user_id = p_user_id;

  if v_status = 'joined' then
    raise exception 'They''re already in this trip.';
  elsif v_status = 'invited' then
    return; -- already invited, nothing to do
  elsif v_status = 'left' then
    update public.trip_members
      set join_status = 'invited', role = 'member', invited_by = v_uid, archived_at = null
      where trip_id = p_trip_id and user_id = p_user_id;
  else
    insert into public.trip_members (trip_id, user_id, role, join_status, invited_by)
    values (p_trip_id, p_user_id, 'member', 'invited', v_uid);
  end if;
end;
$$;

-- Your pending invitations, with enough trip info to decide.
create or replace function public.my_invitations()
returns table (
  trip_id uuid,
  title text,
  destination text,
  start_date date,
  end_date date,
  invited_by_name text,
  member_count bigint,
  invited_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select t.id, t.title, t.destination, t.start_date, t.end_date,
         p.display_name,
         (select count(*) from public.trip_members x where x.trip_id = t.id and x.join_status = 'joined'),
         m.joined_at
  from public.trip_members m
  join public.trips t on t.id = m.trip_id
  left join public.profiles p on p.id = m.invited_by
  where m.user_id = (select auth.uid()) and m.join_status = 'invited'
  order by m.joined_at desc
$$;

-- Accept (join the trip) or decline (marked left, so the invite goes away).
create or replace function public.respond_to_invitation(p_trip_id uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_name text;
begin
  if v_uid is null then
    raise exception 'You need to be signed in.';
  end if;
  if not exists (select 1 from public.trip_members where trip_id = p_trip_id and user_id = v_uid and join_status = 'invited') then
    raise exception 'That invite isn''t open anymore.';
  end if;

  if p_accept then
    perform set_config('twg.accepting_invite', 'on', true);
    update public.trip_members set join_status = 'joined', joined_at = now()
      where trip_id = p_trip_id and user_id = v_uid;
    perform set_config('twg.accepting_invite', 'off', true);
    select display_name into v_name from public.profiles where id = v_uid;
    insert into public.trip_updates (trip_id, kind, summary, related_id)
    values (p_trip_id, 'new_member', coalesce(v_name, 'Someone') || ' joined the trip', v_uid);
  else
    update public.trip_members set join_status = 'left'
      where trip_id = p_trip_id and user_id = v_uid;
  end if;
end;
$$;

revoke all on function public.invite_trip_mate(uuid, uuid) from public, anon;
revoke all on function public.my_invitations() from public, anon;
revoke all on function public.respond_to_invitation(uuid, boolean) from public, anon;
grant execute on function public.invite_trip_mate(uuid, uuid) to authenticated;
grant execute on function public.my_invitations() to authenticated;
grant execute on function public.respond_to_invitation(uuid, boolean) to authenticated;
