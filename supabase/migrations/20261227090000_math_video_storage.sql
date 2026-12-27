-- Public read-only bucket for pre-rendered mathematical lesson videos.
-- Uploads are performed by trusted CI using the Supabase service-role key.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('math-videos', 'math-videos', true, 52428800, array['video/mp4'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read math lesson videos" on storage.objects;
create policy "Public can read math lesson videos"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'math-videos');
