-- Run this once in Supabase: Dashboard > SQL Editor > New query
create table if not exists public.flags (
  id         uuid primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name       text not null default 'Untitled flag',
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create index if not exists flags_user_updated on public.flags (user_id, updated_at desc);
alter table public.flags enable row level security;
create policy "flags_select_own" on public.flags for select using (auth.uid() = user_id);
create policy "flags_insert_own" on public.flags for insert with check (auth.uid() = user_id);
create policy "flags_update_own" on public.flags for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "flags_delete_own" on public.flags for delete using (auth.uid() = user_id);
