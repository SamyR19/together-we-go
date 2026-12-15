-- =====================================================================
-- Invitations and archive smoke test (same style as rls_smoke_test.sql)
--
-- Makes 3 fake users. Ana and Ben share trip 1. Ana makes trip 2 and
-- invites Ben (allowed, they've traveled together) and Cy (not allowed,
-- a stranger). Ben sees the invite, accepts, then archives the trip just
-- for himself. Ends with an error ON PURPOSE so nothing is saved.
--   Good result: "ERROR: ALL INVITE TESTS PASSED (rolled back)"
-- =====================================================================
do $$
declare
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid();
  t1 uuid; t2 uuid; code text; n int;
begin
  insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data)
  values (a,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','ia@test.dev','{"display_name":"Ana"}'),
         (b,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','ib@test.dev','{"display_name":"Ben"}'),
         (c,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','ic@test.dev','{"display_name":"Cy"}');
  set local role authenticated;

  -- Ana makes trip 1, Ben joins with the code
  perform set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true);
  insert into public.trips (title, destination) values ('Trip one', 'Chicago, IL') returning id, join_code into t1, code;
  perform set_config('request.jwt.claims', json_build_object('sub',b,'role','authenticated')::text, true);
  perform public.join_trip_by_code(code);

  -- Ana makes trip 2 and invites Ben
  perform set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true);
  insert into public.trips (title, destination) values ('Trip two', 'Seattle, WA') returning id into t2;
  perform public.invite_trip_mate(t2, b);

  -- Ana can't invite a stranger
  begin
    perform public.invite_trip_mate(t2, c);
    raise exception 'FAIL invited a stranger';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;

  -- Ben sees the invite with the trip name, but can't see the trip itself yet
  perform set_config('request.jwt.claims', json_build_object('sub',b,'role','authenticated')::text, true);
  select count(*) into n from public.my_invitations() where trip_id = t2 and title = 'Trip two' and invited_by_name = 'Ana';
  if n <> 1 then raise exception 'FAIL Ben does not see invite'; end if;
  select count(*) into n from public.trips where id = t2;
  if n <> 0 then raise exception 'FAIL invited Ben sees trip before accepting'; end if;

  -- Ben can't make himself an organizer while accepting
  begin
    update public.trip_members set role = 'organizer' where trip_id = t2 and user_id = b;
    raise exception 'FAIL Ben became organizer';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;

  -- Ben can't just flip himself to joined without the function
  begin
    update public.trip_members set join_status = 'joined' where trip_id = t2 and user_id = b;
    raise exception 'FAIL Ben joined without accepting';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;

  -- Ben accepts: now he sees the trip, and an update was posted
  perform public.respond_to_invitation(t2, true);
  select count(*) into n from public.trips where id = t2;
  if n <> 1 then raise exception 'FAIL Ben cannot see trip after accepting'; end if;
  select count(*) into n from public.my_invitations();
  if n <> 0 then raise exception 'FAIL invite still open'; end if;
  select count(*) into n from public.trip_updates where trip_id = t2 and kind = 'new_member';
  if n <> 1 then raise exception 'FAIL no new_member update'; end if;

  -- Ben archives trip 2 just for himself
  update public.trip_members set archived_at = now() where trip_id = t2 and user_id = b;
  perform set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true);
  select count(*) into n from public.trip_members where trip_id = t2 and user_id = a and archived_at is null;
  if n <> 1 then raise exception 'FAIL archive leaked to Ana'; end if;

  raise exception 'ALL INVITE TESTS PASSED (rolled back)';
end $$;
