-- Module 6. Run once in the Supabase SQL editor.
alter table public.share_links add column allow_download boolean not null default true;

-- "Last updated" should change only when the owner edits, not on downloads or shares.
drop trigger resumes_updated_at on public.resumes;
create trigger resumes_updated_at before update of name, description, tag, pinned on public.resumes
  for each row execute function public.set_updated_at();

create function public.count_share_view(p_token text) returns void
language sql security definer set search_path = '' as $$
  update public.share_links set views = views + 1 where token = p_token;
$$;
revoke execute on function public.count_share_view(text) from public, anon, authenticated;
grant execute on function public.count_share_view(text) to service_role;
