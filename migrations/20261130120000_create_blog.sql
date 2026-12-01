-- ブログの記事と、記事を書ける管理者

-- 管理者。行は aws amplifygen3 db query で手で入れる。
create table public.admins (
  user_id text primary key references auth."user"(id) on delete cascade
);

alter table public.admins enable row level security;

-- 自分が管理者かどうかだけ確かめられる
create policy "admins_select_self" on public.admins for select
  to authenticated using (user_id = (select auth.uid()));

grant select on public.admins to authenticated;

-- 記事。published_at が空なら下書き。
create table public.posts (
  id           bigint generated always as identity primary key,
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title        text not null check (char_length(title) between 1 and 200),
  summary      text not null default '' check (char_length(summary) <= 300),
  body         text not null default '',
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index posts_published_at_idx on public.posts (published_at desc) where published_at is not null;

alter table public.posts enable row level security;

-- 公開日を過ぎた記事は、誰でも読める
create policy "posts_select_published" on public.posts for select
  to anon, authenticated using (published_at is not null and published_at <= now());

-- 管理者は下書きも含めて読み書きできる
create policy "posts_select_admin" on public.posts for select
  to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

create policy "posts_insert_admin" on public.posts for insert
  to authenticated with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

create policy "posts_update_admin" on public.posts for update
  to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

create policy "posts_delete_admin" on public.posts for delete
  to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

grant select on public.posts to anon, authenticated;
grant insert, update, delete on public.posts to authenticated;
