# Supabase (our database)

This folder holds everything about our database: the tables, the security rules, and a test for those rules.

| | |
|---|---|
| Project name | `together-we-go` |
| Project ID (ref) | `mmgbczslhayxaxmgcfan` |
| Region | US East (`us-east-1`) |
| Plan | Free |
| Dashboard | https://supabase.com/dashboard/project/mmgbczslhayxaxmgcfan |

## What's in here

| File | What it does |
|---|---|
| `migrations/20261213220032_core_schema.sql` | Makes all 15 tables from the [ERD](../docs/03-erd.md), with rules like "end date can't be before start date." |
| `migrations/20261213220159_security_rls.sql` | Turns on **Row Level Security** and adds every privacy rule, plus 4 safe functions the app calls. |
| `migrations/20261213220232_trips_owner_index.sql` | A small speed-up the Supabase checker asked for. |
| `tests/rls_smoke_test.sql` | Pretends to be 4 different people and checks the rules. |

A **migration** is a saved SQL file that changes the database. We keep them in order (the long number is the date and time). Never edit an old migration. If you need a change, add a new file.

All three migrations are **already applied** to the live project (done December 13, 2026).

## The privacy rules, in plain English

1. **Members only.** You can only see a trip's stuff if you've joined it.
2. **Your budget is yours.** Nobody else can read your exact budget, your "no" list, or your access needs. Not even the organizer.
3. **The group sees a summary.** `get_group_fit_summary()` gives totals and ranges only, like "the budget that works for everyone is $150 to $250."
   - It **hides the budget until at least 3 people answer.** With only 2 people, you could figure out the other person's number by subtraction.
   - "Hard no" items are combined into one list with no names attached, so the Decision Room can skip options without showing who said no.
   - Honest limit: in a very small group, people might still guess who said no to "heights." We say that out loud to judges.
4. **Edit your own stuff.** You can change your own votes, messages, and saved places. Organizers can delete anything in their trip.
5. **Only organizers** change trip details, make a new join code, or change someone's role.
6. **Leaving a trip deletes your private answers** (preferences and free times), automatically.

## Functions the app calls

These run inside the database. The app calls them with `supabase.rpc('name', { ... })`.

| Function | What it does |
|---|---|
| `join_trip_by_code(p_code)` | Joins a trip using the 6-letter code. Posts a "Sam joined" update. |
| `regenerate_join_code(p_trip_id)` | Organizers only. Makes a new code; the old one stops working. |
| `get_group_fit_summary(p_trip_id)` | The privacy-safe group summary (see rule 3). |
| `save_expense(...)` | Saves an expense AND its shares together. The database refuses it if the shares don't add up to the total. |

Supabase's security checker shows a warning for `join_trip_by_code` and `get_group_fit_summary` because they run with extra power ("security definer"). That's on purpose: they need to look past the normal rules (for example, to find a trip you're not in yet), and each one checks who you are first.

## Things that happen automatically (triggers)

- Someone signs up → a `profiles` row is made for them.
- Someone makes a trip → they're added as its organizer.
- Someone leaves a trip → their preferences and free times are deleted.
- Join codes use letters that are easy to read out loud (no 0/O or 1/I/L).

## How to test the rules

1. Open the [SQL Editor](https://supabase.com/dashboard/project/mmgbczslhayxaxmgcfan/sql/new).
2. Paste in `tests/rls_smoke_test.sql` and click **Run**.
3. You should see `ERROR: ALL TESTS PASSED (rolled back)`. (The "error" is on purpose. It throws away the fake users so nothing is saved.)

Run it again any time you change a security rule.

## Making a database change later

1. Write a new file in `migrations/` named `YYYYMMDDHHMMSS_what_it_does.sql`.
2. Apply it (ask Claude to apply it through the Supabase connection, or use the Supabase CLI: `npx supabase db push`).
3. Re-make the TypeScript types so the app knows about the change:
   `npx supabase gen types typescript --project-id mmgbczslhayxaxmgcfan > src/types/database.ts`
4. Run the smoke test.

## Keys and secrets

- The **URL** and **publishable key** are in `.env.example`. They're safe in the app, because RLS decides what they can do.
- The **service role / secret key** can skip every rule. It must **never** go in the app, in `.env`, or on GitHub.
