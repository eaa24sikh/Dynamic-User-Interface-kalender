-- Gør det muligt at uploade billeder (minder) direkte på en dag.
-- Kør hele filen i SQL Editor i Supabase. Den kan køres flere gange uden fejl.


-- 1. BILLEDER PÅ EN DAG
-- I jeres database hører et billede altid til en begivenhed (event_id).
-- Et billede, man uploader på dagssiden, får i stedet en dato, og event_id bliver valgfri.
alter table public.event_images
  alter column event_id drop not null,
  add column if not exists date date;


-- 2. STORAGE-MAPPEN "event-images"
-- Laves, hvis den ikke findes. Den er privat, så billederne vises med signerede links.
insert into storage.buckets (id, name, public)
values ('event-images', 'event-images', false)
on conflict (id) do nothing;

-- Appen må lægge nye billeder i mappen
drop policy if exists "Appen må uploade billeder" on storage.objects;
create policy "Appen må uploade billeder" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'event-images');
