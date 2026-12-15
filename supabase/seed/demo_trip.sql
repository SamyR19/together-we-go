-- REAL DEMO TRIP: "Chicago Spring Break"
-- Puts a full trip into a real account, for the FBLA demo (see docs/12).
-- It matches the demo script: 9 ideas from social media and maps, 4 friends
-- with Group Fit done, votes, a 3-day plan with a rain backup, expenses, and chat.
--
-- The 4 friends are demo accounts with @example.com emails and a random
-- password nobody knows, so nobody can sign in as them. They only exist so
-- the trip looks and works like a real group.
--
-- HOW TO RUN: replace OWNER_ID below with the organizer's user id
-- (Supabase → Authentication → Users), then run it in the SQL editor.
-- Running it twice does nothing the second time.

do $$
declare
  v_owner uuid := 'OWNER_ID';
  v_trip uuid := gen_random_uuid();
  v_poll uuid := gen_random_uuid();
  maya uuid; jordan uuid; priya uuid; leo uuid;
  p_art uuid := gen_random_uuid(); p_cruise uuid := gen_random_uuid(); p_pizza uuid := gen_random_uuid();
  p_sky uuid := gen_random_uuid(); p_kayak uuid := gen_random_uuid(); p_bean uuid := gen_random_uuid();
  p_comedy uuid := gen_random_uuid(); p_coffee uuid := gen_random_uuid(); p_tasting uuid := gen_random_uuid();
  i_kayak uuid := gen_random_uuid();
  e_airbnb uuid := gen_random_uuid(); e_cruise uuid := gen_random_uuid(); e_pizza uuid := gen_random_uuid();
  f record;
  opt uuid;
  v record;
begin
  if exists (select 1 from public.trips where owner_id = v_owner and title = 'Chicago Spring Break') then
    raise notice 'Demo trip already there. Nothing to do.';
    return;
  end if;

  -- 1. Demo friends (made once, reused if they already exist).
  for f in select * from (values
    ('maya.demo@example.com', 'Maya', '#E0567A'),
    ('jordan.demo@example.com', 'Jordan', '#2E8B57'),
    ('priya.demo@example.com', 'Priya', '#D9822B'),
    ('leo.demo@example.com', 'Leo', '#2F7FD8')) as t(email, name, color)
  loop
    if not exists (select 1 from auth.users where email = f.email) then
      insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, recovery_token, email_change_token_new, email_change)
      values ('00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', f.email,
        extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), now(),
        '{"provider":"email","providers":["email"],"demo":true}', jsonb_build_object('display_name', f.name), now(), now(),
        '', '', '', '');
    end if;
    update public.profiles set display_name = f.name, avatar_color = f.color
      where id = (select id from auth.users where email = f.email);
  end loop;
  select id into maya from auth.users where email = 'maya.demo@example.com';
  select id into jordan from auth.users where email = 'jordan.demo@example.com';
  select id into priya from auth.users where email = 'priya.demo@example.com';
  select id into leo from auth.users where email = 'leo.demo@example.com';

  -- 2. The trip. A trigger adds the owner as organizer.
  insert into public.trips (id, title, destination, start_date, end_date, owner_id, currency, join_code, cover, created_at)
  values (v_trip, 'Chicago Spring Break', 'Chicago, IL', '2027-03-12', '2027-03-14', v_owner, 'USD',
    'CHIG' || upper(substr(md5(random()::text), 1, 2)), 'city', now() - interval '6 days');
  update public.trip_members set group_fit_done = false where trip_id = v_trip and user_id = v_owner;

  insert into public.trip_members (trip_id, user_id, role, join_status, group_fit_done, joined_at, invited_by) values
    (v_trip, maya, 'member', 'joined', true, now() - interval '6 days', v_owner),
    (v_trip, jordan, 'member', 'joined', true, now() - interval '6 days', v_owner),
    (v_trip, priya, 'member', 'joined', true, now() - interval '5 days', v_owner),
    (v_trip, leo, 'member', 'joined', true, now() - interval '5 days', v_owner);

  -- 3. Private Group Fit answers (only the combined result is ever shown).
  insert into public.preferences (trip_id, user_id, budget_min, budget_max, interests, pace, hard_nos) values
    (v_trip, maya, 60, 150, '["food","attraction","nightlife"]', 'busy', '[]'),
    (v_trip, jordan, 40, 120, '["food","outdoors","attraction"]', 'balanced', '[]'),
    (v_trip, priya, 80, 200, '["museum","cafe","food"]', 'relaxed', '[]'),
    (v_trip, leo, 50, 110, '["outdoors","nightlife","food"]', 'balanced', '["heights"]');

  insert into public.availability (trip_id, user_id, window_start, window_end) values
    (v_trip, maya, '2027-03-12T17:00Z', '2027-03-12T23:00Z'), (v_trip, maya, '2027-03-13T09:00Z', '2027-03-13T20:00Z'), (v_trip, maya, '2027-03-14T09:00Z', '2027-03-14T14:00Z'),
    (v_trip, jordan, '2027-03-12T18:00Z', '2027-03-12T23:30Z'), (v_trip, jordan, '2027-03-13T11:00Z', '2027-03-13T22:00Z'), (v_trip, jordan, '2027-03-14T10:00Z', '2027-03-14T15:00Z'),
    (v_trip, priya, '2027-03-12T17:30Z', '2027-03-12T22:00Z'), (v_trip, priya, '2027-03-13T10:00Z', '2027-03-13T18:00Z'), (v_trip, priya, '2027-03-14T09:00Z', '2027-03-14T13:00Z'),
    (v_trip, leo, '2027-03-12T19:00Z', '2027-03-12T23:59Z'), (v_trip, leo, '2027-03-13T11:00Z', '2027-03-13T23:00Z'), (v_trip, leo, '2027-03-14T11:00Z', '2027-03-14T16:00Z');

  -- 4. Ideas, saved from TikTok, Instagram, YouTube, maps, and by hand.
  insert into public.saved_places (id, trip_id, submitted_by, name, address, lat, lng, source_url, source_type, est_cost_per_person, est_duration_min, category, tags, confirmed_by_user, created_at) values
    (p_art, v_trip, priya, 'Art Institute of Chicago', '111 S Michigan Ave', 41.8796, -87.6237, 'https://maps.google.com/?q=Art+Institute+of+Chicago', 'maps', 32, 180, 'museum', '["indoors"]', true, now() - interval '5 days'),
    (p_cruise, v_trip, maya, 'Architecture River Cruise', '112 E Wacker Dr', 41.8885, -87.6247, 'https://www.tiktok.com/@chitravels/video/7311223344', 'tiktok', 55, 90, 'attraction', '["boat","outdoors"]', true, now() - interval '5 days'),
    (p_pizza, v_trip, jordan, 'Lou Malnati''s Pizzeria', '439 N Wells St', 41.8904, -87.6337, 'https://www.instagram.com/p/C9deepdish/', 'instagram', 22, 75, 'food', '["pizza"]', true, now() - interval '5 days'),
    (p_sky, v_trip, jordan, 'Skydeck at Willis Tower', '233 S Wacker Dr', 41.8789, -87.6359, 'https://www.youtube.com/watch?v=skydeck101', 'youtube', 35, 90, 'attraction', '["heights"]', true, now() - interval '4 days'),
    (p_kayak, v_trip, leo, 'Kayak tour on the Chicago River', '1501 N Magnolia Ave', 41.8868, -87.6386, 'https://www.tiktok.com/@paddlechi/video/7299887766', 'tiktok', 48, 120, 'outdoors', '["water","outdoors"]', true, now() - interval '4 days'),
    (p_bean, v_trip, v_owner, 'Millennium Park and The Bean', '201 E Randolph St', 41.8826, -87.6226, null, 'manual', 0, 60, 'outdoors', '["outdoors","free"]', true, now() - interval '4 days'),
    (p_comedy, v_trip, maya, 'Second City comedy show', '1616 N Wells St', 41.9113, -87.6351, 'https://www.secondcity.com/shows/chicago', 'link', 45, 120, 'nightlife', '["late night"]', true, now() - interval '3 days'),
    (p_coffee, v_trip, priya, 'Intelligentsia Coffee', '53 E Randolph St', 41.8840, -87.6264, 'https://www.instagram.com/p/C8latteart/', 'instagram', 7, 30, 'cafe', '["coffee"]', true, now() - interval '3 days'),
    (p_tasting, v_trip, leo, 'Fancy tasting menu dinner', '1723 N Halsted St', 41.9134, -87.6482, 'https://www.tiktok.com/@luxeats/video/7300011122', 'tiktok', 290, 180, 'food', '["fine dining"]', true, now() - interval '3 days');

  -- 5. Votes. The app keeps one "Ideas" poll per trip, with one option per idea.
  insert into public.polls (id, trip_id, title, created_by, created_at) values (v_poll, v_trip, 'Ideas', v_owner, now() - interval '5 days');
  for v in select * from (values
    (p_cruise, maya, 'yes'), (p_cruise, jordan, 'yes'), (p_cruise, priya, 'maybe'), (p_cruise, leo, 'yes'),
    (p_pizza, maya, 'yes'), (p_pizza, jordan, 'yes'), (p_pizza, leo, 'yes'), (p_pizza, priya, 'yes'),
    (p_art, priya, 'yes'), (p_art, maya, 'maybe'), (p_art, leo, 'no'),
    (p_comedy, maya, 'yes'), (p_comedy, leo, 'yes'), (p_comedy, priya, 'no'),
    (p_kayak, leo, 'yes'), (p_kayak, jordan, 'yes'), (p_kayak, priya, 'maybe'),
    (p_sky, jordan, 'yes'), (p_tasting, leo, 'yes')) as t(place_id, user_id, choice)
  loop
    select id into opt from public.poll_options where poll_id = v_poll and place_id = v.place_id;
    if opt is null then
      insert into public.poll_options (poll_id, place_id) values (v_poll, v.place_id) returning id into opt;
    end if;
    insert into public.votes (option_id, user_id, choice) values (opt, v.user_id, v.choice);
    opt := null;
  end loop;

  -- 6. The plan: 3 days, with an indoor backup for the kayak tour.
  insert into public.itinerary_items (trip_id, place_id, created_by, day, window_start, window_end, status, notes) values
    (v_trip, p_pizza, v_owner, '2027-03-12', '2027-03-12T19:00Z', '2027-03-12T20:30Z', 'confirmed', null),
    (v_trip, p_coffee, v_owner, '2027-03-13', '2027-03-13T10:30Z', '2027-03-13T11:00Z', 'flexible', null),
    (v_trip, p_bean, v_owner, '2027-03-13', '2027-03-13T15:30Z', '2027-03-13T16:30Z', 'flexible', null),
    (v_trip, p_comedy, v_owner, '2027-03-13', '2027-03-13T20:00Z', '2027-03-13T22:00Z', 'flexible', 'Leo and Maya want this one. Check tickets.'),
    (v_trip, p_cruise, v_owner, '2027-03-14', '2027-03-14T11:00Z', '2027-03-14T12:30Z', 'confirmed', null);
  insert into public.itinerary_items (id, trip_id, place_id, created_by, day, window_start, window_end, status, notes) values
    (i_kayak, v_trip, p_kayak, v_owner, '2027-03-13', '2027-03-13T12:00Z', '2027-03-13T14:00Z', 'confirmed', 'Cancelled if it rains or storms.');
  insert into public.itinerary_items (trip_id, place_id, created_by, day, window_start, window_end, status, backup_for_id, notes) values
    (v_trip, p_art, v_owner, '2027-03-13', '2027-03-13T12:00Z', '2027-03-13T15:00Z', 'backup', i_kayak, 'Indoor plan B for the kayak tour.');

  -- 7. Expenses (shares must add up to the total).
  insert into public.expenses (id, trip_id, payer_id, title, amount, category, split_type, status, created_at) values
    (e_airbnb, v_trip, maya, 'Airbnb (2 nights)', 600, 'lodging', 'equal', 'paid', now() - interval '5 days'),
    (e_cruise, v_trip, v_owner, 'Cruise tickets', 275, 'activities', 'equal', 'paid', now() - interval '4 days'),
    (e_pizza, v_trip, jordan, 'Pizza deposit', 50, 'food', 'selected', 'paid', now() - interval '2 days');
  insert into public.expense_shares (expense_id, user_id, amount, settled)
    select e_airbnb, u, 120, false from unnest(array[v_owner, maya, jordan, priya, leo]) u;
  insert into public.expense_shares (expense_id, user_id, amount, settled)
    select e_cruise, u, 55, u = priya from unnest(array[v_owner, maya, jordan, priya, leo]) u;
  insert into public.expense_shares (expense_id, user_id, amount, settled)
    select e_pizza, u, 25, false from unnest(array[jordan, leo]) u;

  -- 8. Chat and the trip's updates feed.
  insert into public.messages (trip_id, sender_id, body, linked_type, linked_id, pinned, created_at) values
    (v_trip, maya, 'Booked the Airbnb! Added it to the wallet.', null, null, true, now() - interval '5 days'),
    (v_trip, leo, 'Kayak tour looks so fun. If it rains we can do the Art Institute instead.', 'place', p_kayak, false, now() - interval '4 days'),
    (v_trip, priya, 'Yes please, I really want to see the museum either way.', null, null, false, now() - interval '4 days' + interval '5 minutes'),
    (v_trip, jordan, 'Put down the pizza deposit for Friday. Leo and I split it.', 'expense', e_pizza, false, now() - interval '2 days'),
    (v_trip, maya, 'Who''s in for Second City Saturday night?', 'place', p_comedy, false, now() - interval '1 day');
  insert into public.trip_updates (trip_id, kind, summary, related_id, created_at) values
    (v_trip, 'new_member', 'Leo joined the trip.', null, now() - interval '5 days'),
    (v_trip, 'decision', 'Lou Malnati''s won Friday dinner (4 yes votes).', p_pizza, now() - interval '3 days');

  raise notice 'Demo trip made: %', v_trip;
end $$;
