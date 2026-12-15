-- Lets each person pick their avatar color on "Set up your profile".
-- Optional: people without one get a color picked from their id.
-- Only #RRGGBB colors are allowed.
alter table public.profiles
  add column avatar_color text
  check (avatar_color is null or avatar_color ~ '^#[0-9A-Fa-f]{6}$');

comment on column public.profiles.avatar_color is 'Avatar circle color the person picked, like #1D64D8. Null means pick one from the id.';
