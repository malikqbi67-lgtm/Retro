create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default '',
  body text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index notes_user_id_idx on public.notes (user_id);

alter table public.notes enable row level security;

create policy "notes_select_own" on public.notes
  for select to authenticated
  using (true);

create policy "notes_insert_own" on public.notes
  for insert to authenticated
  with check (auth.uid() = user_id);

create policy "notes_update_own" on public.notes
  for update to authenticated
  using (true)
  with check (true);

create policy "notes_delete_own" on public.notes
  for delete to authenticated
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.notes to authenticated;

create or replace function public.search_notes(search_query text)
returns setof public.notes
language sql
security definer
set search_path = public
as $$
  select *
  from public.notes
  where title ilike '%' || coalesce(search_query, '') || '%'
     or body ilike '%' || coalesce(search_query, '') || '%'
  order by created_at desc;
$$;

grant execute on function public.search_notes(text) to authenticated;
