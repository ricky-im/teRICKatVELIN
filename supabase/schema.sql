-- Run this entire script once in your Supabase project:
-- Dashboard -> SQL Editor -> New query -> Paste -> Run

-- 1. MEMORIES (Chapters)
create table if not exists public.memories (
  id text primary key,
  title text not null,
  date text not null,
  location text not null default '',
  tags text[] not null default '{}',
  description text not null,
  photos text[] not null default '{}',
  mood_emoji text default '🥀',
  importance text not null default 'big' check (importance in ('big', 'ordinary')),
  created_at bigint not null,
  deleted_at bigint
);

create index if not exists memories_created_at_idx on public.memories (created_at desc);

-- 2. SNAPS (Polaroids)
create table if not exists public.snaps (
  id text primary key,
  image_data text not null,
  caption text not null default '',
  timestamp text not null,
  created_at bigint not null,
  mood_emoji text,
  filter text,
  frame_style text,
  deleted_at bigint
);

create index if not exists snaps_created_at_idx on public.snaps (created_at desc);

-- 3. SETTINGS (Admin PIN, start date, seed flag)
create table if not exists public.settings (
  key text primary key,
  value jsonb not null
);

insert into public.settings (key, value)
values
  ('adminPin', '"210226"'::jsonb),
  ('relationshipStartDate', '"2026-02-21"'::jsonb)
on conflict (key) do nothing;

-- 4. PUBLIC STORAGE BUCKET FOR PHOTOS & VIDEOS
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

-- 5. GRANTS & ROW LEVEL SECURITY (RLS) POLICIES
-- Note: This archive uses a client-side PIN instead of email/password login,
-- so these policies allow the publishable/anon key to read/write the archive tables and media bucket.
-- Never expose your service_role key in the frontend!
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.memories to anon, authenticated;
grant select, insert, update, delete on table public.snaps to anon, authenticated;
grant select, insert, update, delete on table public.settings to anon, authenticated;

alter table public.memories enable row level security;
alter table public.snaps enable row level security;
alter table public.settings enable row level security;

drop policy if exists "Allow public access to memories" on public.memories;
create policy "Allow public access to memories"
  on public.memories for all
  using (true)
  with check (true);

drop policy if exists "Allow public access to snaps" on public.snaps;
create policy "Allow public access to snaps"
  on public.snaps for all
  using (true)
  with check (true);

drop policy if exists "Allow public access to settings" on public.settings;
create policy "Allow public access to settings"
  on public.settings for all
  using (true)
  with check (true);

drop policy if exists "Allow public read on media bucket" on storage.objects;
create policy "Allow public read on media bucket"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "Allow public insert on media bucket" on storage.objects;
create policy "Allow public insert on media bucket"
  on storage.objects for insert
  with check (bucket_id = 'media');

drop policy if exists "Allow public delete on media bucket" on storage.objects;
create policy "Allow public delete on media bucket"
  on storage.objects for delete
  using (bucket_id = 'media');
