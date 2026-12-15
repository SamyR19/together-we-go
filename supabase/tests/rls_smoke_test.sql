-- =====================================================================
-- Privacy and security smoke test
--
-- What it does: makes 4 fake users (Ana, Ben, Cy, and an Outsider),
-- acts as each one, and checks that the security rules say yes or no
-- correctly. At the very end it raises an error ON PURPOSE so that
-- everything it made is thrown away (rolled back). Nothing is saved.
--
-- How to run: paste it into the Supabase SQL Editor and click Run.
--   Good result: "ERROR: ALL TESTS PASSED (rolled back)"
--   Bad result:  an error that starts with "FAIL", telling you which rule broke.
--
-- Last run: 2026-12-13, passed.
-- =====================================================================
do $$
declare
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid();
  c uuid := gen_random_uuid(); x uuid := gen_random_uuid();
  t uuid; code text; n int; j jsonb; e uuid;
begin
  insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data)
  values (a,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','a@test.dev','{"display_name":"Ana"}'),
         (b,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','b@test.dev','{"display_name":"Ben"}'),
         (c,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','c@test.dev','{"display_name":"Cy"}'),
         (x,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','x@test.dev','{"display_name":"Outsider"}');

  -- 1. Signing up makes a profile automatically
  select count(*) into n from public.profiles where id in (a,b,c,x);
  if n <> 4 then raise exception 'FAIL profiles trigger %', n; end if;

  set local role authenticated;

  -- 2. Ana makes a trip and becomes its organizer
  perform set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true);
  insert into public.trips (title, destination) values ('Chicago', 'Chicago, IL') returning id, join_code into t, code;
  if not exists (select 1 from public.trip_members where trip_id=t and user_id=a and role='organizer') then
    raise exception 'FAIL owner not organizer';
  end if;
  insert into public.preferences (trip_id, budget_min, budget_max, hard_nos, interests, pace)
  values (t, 100, 300, '["heights"]', '["food","art"]', 'relaxed');

  -- 3. An outsider can't see the trip, post in it, or get its summary
  perform set_config('request.jwt.claims', json_build_object('sub',x,'role','authenticated')::text, true);
  select count(*) into n from public.trips where id=t;
  if n <> 0 then raise exception 'FAIL outsider sees trip'; end if;
  begin
    insert into public.messages (trip_id, body) values (t, 'hi');
    raise exception 'FAIL outsider sent message';
  exception when insufficient_privilege then null; end;
  begin
    perform public.get_group_fit_summary(t);
    raise exception 'FAIL outsider got summary';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;

  -- 4. Ben joins with the code (lowercase works too)
  perform set_config('request.jwt.claims', json_build_object('sub',b,'role','authenticated')::text, true);
  perform public.join_trip_by_code(lower(code));
  insert into public.preferences (trip_id, budget_min, budget_max, hard_nos, interests, pace)
  values (t, 150, 250, '["seafood"]', '["food"]', 'busy');

  -- 5. PRIVATE BUDGETS: Ben only sees his own preferences row
  select count(*) into n from public.preferences where trip_id=t;
  if n <> 1 then raise exception 'FAIL Ben sees % preference rows', n; end if;

  -- 6. Ben can't make himself organizer or edit the trip
  begin
    update public.trip_members set role='organizer' where trip_id=t and user_id=b;
    raise exception 'FAIL self-promote';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;
  update public.trips set title='Hacked' where id=t;
  if exists (select 1 from public.trips where id=t and title='Hacked') then raise exception 'FAIL member edited trip'; end if;

  -- 7. With only 2 answers, the budget summary stays hidden
  j := public.get_group_fit_summary(t);
  if (j->>'budget_hidden')::boolean is not true or j->>'budget_overlap_min' is not null then
    raise exception 'FAIL budget not hidden: %', j;
  end if;

  -- 8. Cy joins; with 3 answers the group range appears (no names)
  perform set_config('request.jwt.claims', json_build_object('sub',c,'role','authenticated')::text, true);
  perform public.join_trip_by_code(code);
  insert into public.preferences (trip_id, budget_min, budget_max, interests) values (t, 120, 280, '["art"]');
  j := public.get_group_fit_summary(t);
  if (j->>'budget_overlap_min')::numeric <> 150 or (j->>'budget_overlap_max')::numeric <> 250 then
    raise exception 'FAIL overlap %', j;
  end if;
  if j->'group_hard_nos' <> '["heights","seafood"]'::jsonb then raise exception 'FAIL hard nos %', j; end if;

  -- 9. Expenses: a correct split saves; a wrong split is refused
  e := public.save_expense(t, 'Pizza', 90, jsonb_build_array(
        jsonb_build_object('user_id',a,'amount',30),
        jsonb_build_object('user_id',b,'amount',30),
        jsonb_build_object('user_id',c,'amount',30)), null, 'food');
  begin
    perform public.save_expense(t, 'Bad', 100, jsonb_build_array(jsonb_build_object('user_id',c,'amount',10)));
    set constraints all immediate;
    raise exception 'FAIL bad split accepted';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
    if sqlerrm not like 'Expense shares add up%' then raise exception 'FAIL wrong error: %', sqlerrm; end if;
  end;
  set constraints all deferred;

  -- 10. Chat: Ben can't delete Cy's message or post as Cy; organizer can delete
  insert into public.messages (trip_id, body) values (t, 'Pizza at 7?');
  perform set_config('request.jwt.claims', json_build_object('sub',b,'role','authenticated')::text, true);
  delete from public.messages where trip_id=t;
  select count(*) into n from public.messages where trip_id=t;
  if n <> 1 then raise exception 'FAIL Ben deleted Cy message'; end if;
  begin
    insert into public.messages (trip_id, sender_id, body) values (t, c, 'fake');
    raise exception 'FAIL impersonation';
  exception when insufficient_privilege then null; end;

  -- 11. Leaving a trip deletes your private answers
  update public.trip_members set join_status='left' where trip_id=t and user_id=b;
  perform set_config('request.jwt.claims', json_build_object('sub',a,'role','authenticated')::text, true);
  delete from public.messages where trip_id=t;
  select count(*) into n from public.messages where trip_id=t;
  if n <> 0 then raise exception 'FAIL organizer could not delete'; end if;
  reset role;
  select count(*) into n from public.preferences where trip_id=t and user_id=b;
  if n <> 0 then raise exception 'FAIL leave did not delete preferences'; end if;

  -- 12. Organizer can make a new join code
  set local role authenticated;
  if public.regenerate_join_code(t) = code then raise exception 'FAIL code same'; end if;
  reset role;

  raise exception 'ALL TESTS PASSED (rolled back)';
end $$;
