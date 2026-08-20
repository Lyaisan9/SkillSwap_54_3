-- SkillSwap — схема базы данных Supabase
-- Применяется вручную через SQL Editor в дашборде Supabase (Database → SQL Editor).

create extension if not exists pgcrypto;

-- ─── Справочники ────────────────────────────────────────────────

create table if not exists categories (
  id integer primary key,
  name text not null,
  icon text,
  subcategories text[] not null default '{}'
);

create table if not exists cities (
  id serial primary key,
  name text not null unique
);

-- ─── Профили (расширяют auth.users данными из анкеты) ──────────

create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  city text,
  gender text,
  date_of_birth date,
  photo text,
  about text,
  likes_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- Отдельная таблица на "чему хочет научиться" — раньше это был
-- просто text[] на пользователе (названия подкатегорий без связи
-- с categories), оставляем ту же форму: без FK, просто список строк.
create table if not exists profile_wants_to_learn (
  profile_id uuid not null references profiles (id) on delete cascade,
  subcategory text not null,
  primary key (profile_id, subcategory)
);

-- Автосоздание профиля при регистрации: данные анкеты передаются
-- через supabase.auth.signUp({ options: { data: {...} } }) и попадают
-- в raw_user_meta_data.
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, city, gender, date_of_birth, photo, about)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    new.raw_user_meta_data ->> 'city',
    new.raw_user_meta_data ->> 'gender',
    nullif(new.raw_user_meta_data ->> 'date_of_birth', '')::date,
    new.raw_user_meta_data ->> 'photo',
    new.raw_user_meta_data ->> 'about'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ─── Навыки ──────────────────────────────────────────────────────

create table if not exists skills (
  id text primary key default ('skill_' || replace(gen_random_uuid()::text, '-', '')),
  title text not null,
  description text,
  category_id integer references categories (id),
  subcategory text,
  tags text[] not null default '{}',
  image_url text[] not null default '{}',
  author_id uuid not null references profiles (id) on delete cascade,
  learning_type text not null default 'teach' check (learning_type in ('teach', 'learn')),
  created_at timestamptz not null default now()
);

-- ─── Лайки ───────────────────────────────────────────────────────
-- Лайк ставится на профиль другого пользователя (карточка в каталоге —
-- это UserCard). "Избранное" на фронте = список тех, кого я лайкнул.

create table if not exists likes (
  liker_id uuid not null references profiles (id) on delete cascade,
  liked_user_id uuid not null references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (liker_id, liked_user_id),
  check (liker_id <> liked_user_id)
);

create or replace function sync_likes_count()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    update profiles set likes_count = likes_count + 1 where id = new.liked_user_id;
  elsif tg_op = 'DELETE' then
    update profiles set likes_count = likes_count - 1 where id = old.liked_user_id;
  end if;
  return null;
end;
$$;

drop trigger if exists likes_count_sync on likes;
create trigger likes_count_sync
  after insert or delete on likes
  for each row execute function sync_likes_count();

-- ─── Заявки на обмен ────────────────────────────────────────────

create table if not exists requests (
  id uuid primary key default gen_random_uuid(),
  skill_id text not null references skills (id) on delete cascade,
  from_user_id uuid not null references profiles (id) on delete cascade,
  to_user_id uuid not null references profiles (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'rejected', 'inProgress', 'done')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (from_user_id <> to_user_id)
);

-- ─── Row Level Security ─────────────────────────────────────────

alter table categories enable row level security;
alter table cities enable row level security;
alter table profiles enable row level security;
alter table profile_wants_to_learn enable row level security;
alter table skills enable row level security;
alter table likes enable row level security;
alter table requests enable row level security;

-- Справочники — читает кто угодно, пишет только напрямую из дашборда.
create policy "categories: read all" on categories for select using (true);
create policy "cities: read all" on cities for select using (true);

-- Профили — публичный каталог, редактирует только владелец.
create policy "profiles: read all" on profiles for select using (true);
create policy "profiles: update own" on profiles for update using (auth.uid() = id);

create policy "wants_to_learn: read all" on profile_wants_to_learn for select using (true);
create policy "wants_to_learn: write own" on profile_wants_to_learn
  for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- Навыки — публично читаемы, управляет только автор.
create policy "skills: read all" on skills for select using (true);
create policy "skills: insert own" on skills for insert with check (auth.uid() = author_id);
create policy "skills: update own" on skills for update using (auth.uid() = author_id);
create policy "skills: delete own" on skills for delete using (auth.uid() = author_id);

-- Лайки — счётчики публичны, ставить/снимать может только сам лайкающий.
create policy "likes: read all" on likes for select using (true);
create policy "likes: insert own" on likes for insert with check (auth.uid() = liker_id);
create policy "likes: delete own" on likes for delete using (auth.uid() = liker_id);

-- Заявки — видят и меняют только участники обмена.
create policy "requests: read participants" on requests for select
  using (auth.uid() = from_user_id or auth.uid() = to_user_id);
create policy "requests: insert as sender" on requests for insert
  with check (auth.uid() = from_user_id);
create policy "requests: update by participants" on requests for update
  using (auth.uid() = from_user_id or auth.uid() = to_user_id);
