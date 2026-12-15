-- CUSTOM TRIP COVER PHOTOS
-- The organizer can pick a photo for a trip. It's saved in a PRIVATE
-- storage bucket, in a folder named after the trip id, so only people in
-- that trip can see it (the app asks for a short-lived link to show it).
-- trips.cover_photo_path remembers which file is the cover.

alter table public.trips add column cover_photo_path text
  check (cover_photo_path is null or char_length(cover_photo_path) <= 300);
comment on column public.trips.cover_photo_path is 'Path of the custom cover in the trip-covers bucket, like <trip id>/cover-1712.jpg. Null = use the destination photo.';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('trip-covers', 'trip-covers', false, 5242880, array['image/jpeg', 'image/png', 'image/heic', 'image/webp'])
on conflict (id) do nothing;

-- Trip members can see their trip's cover photos.
create policy "Trip members see cover photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'trip-covers' and private.is_trip_member(((storage.foldername(name))[1])::uuid));

-- Only organizers add, replace, or remove them.
create policy "Organizers add cover photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'trip-covers' and private.is_trip_organizer(((storage.foldername(name))[1])::uuid));
create policy "Organizers replace cover photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'trip-covers' and private.is_trip_organizer(((storage.foldername(name))[1])::uuid));
create policy "Organizers remove cover photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'trip-covers' and private.is_trip_organizer(((storage.foldername(name))[1])::uuid));
