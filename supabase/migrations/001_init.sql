-- AllMyResume, Module 3: tables, privacy rules (Row Level Security) and private file storage.
-- Run once in the Supabase SQL editor (or with the Supabase CLI). Safe to read top to bottom.

-- ---------- helper: keep updated_at fresh ----------
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- resumes ----------
create table public.resumes (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name         text not null check (char_length(btrim(name)) between 1 and 60),
  description  text not null default '' check (char_length(description) <= 160),
  tag          text not null default 'General' check (tag in ('Tech','Management','Banking','AI','General')),
  format       text not null check (format in ('PDF','DOCX')),
  file_name    text not null check (char_length(file_name) between 1 and 255),
  file_size    integer not null check (file_size > 0 and file_size <= 10485760),
  storage_path text not null unique,
  pinned       boolean not null default false,
  downloads    integer not null default 0,
  shares       integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  -- a file must live inside its owner's own folder
  constraint resumes_path_in_owner_folder check (storage_path like user_id::text || '/%')
);
create index resumes_user_created_idx on public.resumes (user_id, created_at desc);
create trigger resumes_updated_at before update on public.resumes
  for each row execute function public.set_updated_at();

-- limit: at most 50 resumes per user, enforced by the database itself
create or replace function public.enforce_resume_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.resumes where user_id = new.user_id) >= 50 then
    raise exception 'Resume limit reached (50)' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger resumes_limit before insert on public.resumes
  for each row execute function public.enforce_resume_limit();

-- ---------- share links ----------
create table public.share_links (
  id         uuid primary key default gen_random_uuid(),
  resume_id  uuid not null references public.resumes (id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  token      text not null unique check (char_length(token) >= 32),
  expires_at timestamptz,
  revoked_at timestamptz,
  views      integer not null default 0,
  created_at timestamptz not null default now()
);
create index share_links_resume_idx on public.share_links (resume_id);

-- ---------- Row Level Security: owners only ----------
alter table public.resumes     enable row level security;
alter table public.share_links enable row level security;

create policy resumes_select on public.resumes for select to authenticated using (user_id = (select auth.uid()));
create policy resumes_insert on public.resumes for insert to authenticated with check (user_id = (select auth.uid()));
create policy resumes_update on public.resumes for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy resumes_delete on public.resumes for delete to authenticated using (user_id = (select auth.uid()));

create policy links_select on public.share_links for select to authenticated using (user_id = (select auth.uid()));
create policy links_insert on public.share_links for insert to authenticated
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.resumes r where r.id = resume_id and r.user_id = (select auth.uid())));
create policy links_update on public.share_links for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy links_delete on public.share_links for delete to authenticated using (user_id = (select auth.uid()));

-- ---------- column-level limits: users cannot fake counters or move ownership ----------
revoke all on public.resumes, public.share_links from anon, authenticated;
grant select, delete on public.resumes to authenticated;
grant insert (name, description, tag, format, file_name, file_size, storage_path) on public.resumes to authenticated;
grant update (name, description, tag, pinned) on public.resumes to authenticated;
grant select, delete on public.share_links to authenticated;
grant insert (resume_id, token, expires_at) on public.share_links to authenticated;
grant update (expires_at, revoked_at) on public.share_links to authenticated;
-- downloads, shares and views are changed only by our server code (service role), never by the browser.

-- ---------- private file storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 10485760,
        array['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public = false,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Owners may read and delete files in their own folder (<user id>/...).
-- There is deliberately NO upload policy: uploads go through our server, which checks type, size and quota first.
create policy resumes_files_select on storage.objects for select to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy resumes_files_delete on storage.objects for delete to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
