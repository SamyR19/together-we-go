-- Trip invitations you can see and answer.
--
-- trip_members already has join_status = 'invited', and organizers may add
-- invited rows. But an invited person couldn't read the trip's name (they
-- aren't a member yet) and the member guard stopped them from accepting.
-- These two functions fix that, without opening anything else.

-- Let the guard allow ONE thing: an invited person answering their own invite.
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
    -- an invited person may accept their own invitation (only through respond_to_invitation)
    if old.user_id = (select auth.uid()) and new.role = old.role
       and old.join_status = 'invited' and new.join_status = 'joined'
       and current_setting('twg.answering_invite', true) = 'on' then
      return new;
    end if;
    raise exception 'Only organizers can change roles or member status.';
  end if;
  return new;
end;
$$;

-- My open invitations, with just enough to decide: the trip's name, place,
-- dates, cover, who runs it, and how many people are in it.
create or replace function public.my_invitations()
returns table (
  trip_id uuid,
  title text,
  destination text,
  start_date date,
  end_date date,
  cover text,
  invited_by text,
  member_count int
)
language sql
stable
security definer
set search_path = ''
as $$
  select t.id, t.title, t.destination, t.start_date, t.end_date, t.cover,
         (select p.display_name from public.profiles p where p.id = t.owner_id),
         (select count(*)::int from public.trip_members x where x.trip_id = t.id and x.join_status = 'joined')
  from public.trip_members m
  join public.trips t on t.id = m.trip_id
  where m.user_id = (select auth.uid()) and m.join_status = 'invited'
  order by t.start_date nulls last, t.created_at;
$$;

-- Accept (joined) or decline (left) one of MY invitations.
create or replace function public.respond_to_invitation(p_trip_id uuid, p_accept boolean)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.trip_members
    where trip_id = p_trip_id and user_id = (select auth.uid()) and join_status = 'invited'
  ) then
    raise exception 'That invitation isn''t open anymore.';
  end if;
  perform set_config('twg.answering_invite', 'on', true);
  update public.trip_members
     set join_status = case when p_accept then 'joined' else 'left' end
   where trip_id = p_trip_id and user_id = (select auth.uid());
  perform set_config('twg.answering_invite', 'off', true);
end;
$$;

revoke all on function public.my_invitations() from public, anon;
revoke all on function public.respond_to_invitation(uuid, boolean) from public, anon;
grant execute on function public.my_invitations() to authenticated;
grant execute on function public.respond_to_invitation(uuid, boolean) to authenticated;
