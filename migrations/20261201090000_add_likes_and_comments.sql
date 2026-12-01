-- 記事へのハートとコメント。どちらもログインした人だけが付けられる。

-- ハート。1 人 1 記事に 1 つ。
create table public.likes (
  post_id    bigint not null references public.posts(id) on delete cascade,
  user_id    text not null default auth.uid() references auth."user"(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index likes_user_id_idx on public.likes (user_id);

alter table public.likes enable row level security;

-- 自分のハートだけ見える。数は post_like_count() で返す。
create policy "likes_select_own" on public.likes for select
  to authenticated using (user_id = (select auth.uid()));

-- 公開済みの記事にだけ付けられる
create policy "likes_insert_own" on public.likes for insert
  to authenticated with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.posts p where p.id = post_id and p.published_at is not null and p.published_at <= now())
  );

create policy "likes_delete_own" on public.likes for delete
  to authenticated using (user_id = (select auth.uid()));

grant select, insert, delete on public.likes to authenticated;

-- 公開済みの記事のハートの数。誰がハートを付けたかは返さない。
create function public.post_like_count(p_post_id bigint) returns bigint
  language sql stable security definer set search_path = ''
  as $$
    select count(*) from public.likes l
    join public.posts p on p.id = l.post_id
    where l.post_id = p_post_id and p.published_at is not null and p.published_at <= now()
  $$;

revoke execute on function public.post_like_count(bigint) from public;
grant execute on function public.post_like_count(bigint) to anon, authenticated;

-- コメント。表示名は書いたときの名前を残す。
create table public.comments (
  id          bigint generated always as identity primary key,
  post_id     bigint not null references public.posts(id) on delete cascade,
  user_id     text not null default auth.uid() references auth."user"(id) on delete cascade,
  author_name text not null check (char_length(btrim(author_name)) between 1 and 50),
  body        text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at  timestamptz not null default now()
);

create index comments_post_id_idx on public.comments (post_id, created_at);
create index comments_user_id_idx on public.comments (user_id);

alter table public.comments enable row level security;

-- 公開済みの記事のコメントは誰でも読める
create policy "comments_select_published" on public.comments for select
  to anon, authenticated using (
    exists (select 1 from public.posts p where p.id = post_id and p.published_at is not null and p.published_at <= now())
  );

-- 管理者は下書きの記事のコメントも読める
create policy "comments_select_admin" on public.comments for select
  to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

create policy "comments_insert_own" on public.comments for insert
  to authenticated with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.posts p where p.id = post_id and p.published_at is not null and p.published_at <= now())
  );

-- 消せるのは書いた本人と管理者
create policy "comments_delete_own_or_admin" on public.comments for delete
  to authenticated using (
    user_id = (select auth.uid())
    or exists (select 1 from public.admins a where a.user_id = (select auth.uid()))
  );

grant select on public.comments to anon, authenticated;
grant insert (post_id, author_name, body), delete on public.comments to authenticated;
