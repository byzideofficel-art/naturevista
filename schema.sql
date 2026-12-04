-- Run this entire script in Supabase SQL Editor.
-- Create a private role table and content table. Storage bucket is public so approved media URLs can be displayed
-- on a static public site. Do not upload confidential/private files to this bucket.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, role) values (new.id, 'user')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text not null check (char_length(description) between 1 and 10000),
  category text not null default 'Other',
  media_type text not null check (media_type in ('image','video','article')),
  media_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  constraint article_has_no_file check (media_type <> 'article' or media_url is null),
  constraint media_requires_file check (media_type = 'article' or media_url is not null)
);

alter table public.profiles enable row level security;
alter table public.submissions enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles
for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "Public can read approved submissions" on public.submissions;
create policy "Public can read approved submissions" on public.submissions
for select to anon, authenticated using (status = 'approved');

drop policy if exists "Users can read own submissions" on public.submissions;
create policy "Users can read own submissions" on public.submissions
for select to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Authenticated users can submit" on public.submissions;
create policy "Authenticated users can submit" on public.submissions
for insert to authenticated with check (user_id = auth.uid() and status = 'pending');

drop policy if exists "Admins can update submissions" on public.submissions;
create policy "Admins can update submissions" on public.submissions
for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can delete submissions" on public.submissions;
create policy "Admins can delete submissions" on public.submissions
for delete to authenticated using (public.is_admin());

-- Create a PUBLIC bucket named nature-media in Storage settings, then add these policies.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('nature-media', 'nature-media', true, 52428800,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public = true, file_size_limit = 52428800,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Authenticated users upload to own folder" on storage.objects;
create policy "Authenticated users upload to own folder" on storage.objects
for insert to authenticated with check (
  bucket_id = 'nature-media' and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can delete own media" on storage.objects;
create policy "Users can delete own media" on storage.objects
for delete to authenticated using (
  bucket_id = 'nature-media' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
);

-- Public bucket media can be fetched by anyone who has its URL. This is intentional for public gallery display.
-- Assign the first admin manually after signing up:
-- update public.profiles set role = 'admin' where id = 'YOUR_AUTH_USER_UUID';
