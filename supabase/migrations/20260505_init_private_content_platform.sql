create extension if not exists "pgcrypto";

create type public.user_role as enum ('admin', 'creator', 'subscriber', 'user');
create type public.post_visibility as enum ('public', 'subscribers', 'paid', 'teaser');
create type public.content_type as enum ('image', 'video', 'text', 'mixed');
create type public.subscription_status as enum ('active', 'expired', 'cancelled', 'pending');
create type public.payment_status as enum ('pending', 'paid', 'failed', 'cancelled', 'expired', 'refunded');
create type public.payment_type as enum ('subscription', 'purchase', 'donation');

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text,
  username text unique,
  avatar_url text,
  role public.user_role not null default 'user',
  created_at timestamptz not null default now()
);

create table if not exists public.creator_profile (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  display_name text not null,
  username text not null unique,
  bio text,
  presentation text,
  cover_image_url text,
  avatar_url text,
  subscription_price integer not null default 9990,
  social_links jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  content_type public.content_type not null,
  visibility public.post_visibility not null default 'public',
  price integer,
  teaser_duration integer,
  media_path text,
  thumbnail_path text,
  likes_count integer not null default 0,
  comments_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint paid_posts_have_price check (
    (visibility <> 'paid') or (price is not null and price > 0)
  )
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status public.subscription_status not null default 'pending',
  start_date timestamptz,
  end_date timestamptz,
  flow_payment_id text,
  amount integer not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  status public.payment_status not null default 'pending',
  amount integer not null,
  flow_payment_id text,
  access_expires_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, post_id)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  payment_type public.payment_type not null,
  status public.payment_status not null default 'pending',
  amount integer not null,
  flow_payment_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid references public.posts(id) on delete set null,
  amount integer not null,
  message text,
  flow_payment_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, post_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  comment text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_posts_visibility_created_at on public.posts (visibility, created_at desc);
create index if not exists idx_subscriptions_user_status_end on public.subscriptions (user_id, status, end_date desc);
create index if not exists idx_payments_user_created on public.payments (user_id, created_at desc);
create index if not exists idx_purchases_user_post on public.purchases (user_id, post_id);
create index if not exists idx_comments_post_created on public.comments (post_id, created_at desc);
create index if not exists idx_likes_post on public.likes (post_id);

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trigger_creator_profile_updated_at
before update on public.creator_profile
for each row
execute function public.handle_updated_at();

create trigger trigger_posts_updated_at
before update on public.posts
for each row
execute function public.handle_updated_at();

create trigger trigger_subscriptions_updated_at
before update on public.subscriptions
for each row
execute function public.handle_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, full_name, username, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    lower(replace(split_part(new.email, '@', 1), ' ', '')),
    'user'
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

create or replace function public.is_creator(_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.user_id = _uid and p.role in ('admin', 'creator')
  );
$$;

create or replace function public.has_active_subscription(_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.subscriptions s
    where s.user_id = _uid
      and s.status = 'active'
      and s.end_date > now()
  );
$$;

create or replace function public.has_post_purchase(_uid uuid, _post_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.purchases pu
    where pu.user_id = _uid
      and pu.post_id = _post_id
      and pu.status = 'paid'
      and (pu.access_expires_at is null or pu.access_expires_at > now())
  );
$$;

create or replace function public.can_access_post(_uid uuid, _post_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.posts p
    where p.id = _post_id
      and (
        p.visibility in ('public', 'teaser')
        or p.creator_id = _uid
        or (p.visibility = 'subscribers' and public.has_active_subscription(_uid))
        or (p.visibility = 'paid' and public.has_post_purchase(_uid, _post_id))
      )
  );
$$;

create or replace function public.update_post_likes_count()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set likes_count = likes_count + 1 where id = new.post_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.posts set likes_count = greatest(likes_count - 1, 0) where id = old.post_id;
    return old;
  end if;
  return null;
end;
$$;

create or replace function public.update_post_comments_count()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set comments_count = comments_count + 1 where id = new.post_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.posts set comments_count = greatest(comments_count - 1, 0) where id = old.post_id;
    return old;
  end if;
  return null;
end;
$$;

create trigger trigger_update_likes_count
after insert or delete on public.likes
for each row
execute function public.update_post_likes_count();

create trigger trigger_update_comments_count
after insert or delete on public.comments
for each row
execute function public.update_post_comments_count();

alter table public.profiles enable row level security;
alter table public.creator_profile enable row level security;
alter table public.posts enable row level security;
alter table public.subscriptions enable row level security;
alter table public.purchases enable row level security;
alter table public.payments enable row level security;
alter table public.donations enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;

create policy "profiles_self_read"
on public.profiles
for select
to authenticated
using (auth.uid() = user_id or public.is_creator(auth.uid()));

create policy "profiles_self_insert"
on public.profiles
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "profiles_self_update"
on public.profiles
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "creator_profile_public_read"
on public.creator_profile
for select
to public
using (true);

create policy "creator_profile_manage"
on public.creator_profile
for all
to authenticated
using (auth.uid() = user_id or public.is_creator(auth.uid()))
with check (auth.uid() = user_id or public.is_creator(auth.uid()));

create policy "posts_public_or_authorized_read"
on public.posts
for select
to public
using (
  visibility in ('public', 'teaser')
  or (
    auth.uid() is not null
    and public.can_access_post(auth.uid(), id)
  )
);

create policy "posts_creator_manage"
on public.posts
for all
to authenticated
using (creator_id = auth.uid() or public.is_creator(auth.uid()))
with check (creator_id = auth.uid() or public.is_creator(auth.uid()));

create policy "subscriptions_self_read"
on public.subscriptions
for select
to authenticated
using (user_id = auth.uid() or public.is_creator(auth.uid()));

create policy "subscriptions_self_insert"
on public.subscriptions
for insert
to authenticated
with check (user_id = auth.uid());

create policy "subscriptions_self_update"
on public.subscriptions
for update
to authenticated
using (user_id = auth.uid() or public.is_creator(auth.uid()))
with check (user_id = auth.uid() or public.is_creator(auth.uid()));

create policy "purchases_self_read"
on public.purchases
for select
to authenticated
using (user_id = auth.uid() or public.is_creator(auth.uid()));

create policy "purchases_self_insert"
on public.purchases
for insert
to authenticated
with check (user_id = auth.uid());

create policy "purchases_self_update"
on public.purchases
for update
to authenticated
using (user_id = auth.uid() or public.is_creator(auth.uid()))
with check (user_id = auth.uid() or public.is_creator(auth.uid()));

create policy "payments_self_read"
on public.payments
for select
to authenticated
using (user_id = auth.uid() or public.is_creator(auth.uid()));

create policy "payments_self_insert"
on public.payments
for insert
to authenticated
with check (user_id = auth.uid());

create policy "payments_self_update"
on public.payments
for update
to authenticated
using (user_id = auth.uid() or public.is_creator(auth.uid()))
with check (user_id = auth.uid() or public.is_creator(auth.uid()));

create policy "donations_public_read"
on public.donations
for select
to authenticated
using (user_id = auth.uid() or public.is_creator(auth.uid()));

create policy "donations_self_insert"
on public.donations
for insert
to authenticated
with check (user_id = auth.uid());

create policy "likes_read"
on public.likes
for select
to public
using (true);

create policy "likes_self_insert"
on public.likes
for insert
to authenticated
with check (user_id = auth.uid());

create policy "likes_self_delete"
on public.likes
for delete
to authenticated
using (user_id = auth.uid());

create policy "comments_read"
on public.comments
for select
to public
using (true);

create policy "comments_self_insert"
on public.comments
for insert
to authenticated
with check (user_id = auth.uid());

create policy "comments_self_delete_or_creator"
on public.comments
for delete
to authenticated
using (
  user_id = auth.uid()
  or exists (
    select 1
    from public.posts p
    where p.id = comments.post_id and p.creator_id = auth.uid()
  )
);

insert into storage.buckets (id, name, public)
values ('private_media', 'private_media', false)
on conflict (id) do nothing;

create policy "private_media_creator_upload"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'private_media'
  and public.is_creator(auth.uid())
);

create policy "private_media_creator_manage"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'private_media'
  and public.is_creator(auth.uid())
)
with check (
  bucket_id = 'private_media'
  and public.is_creator(auth.uid())
);

create policy "private_media_creator_delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'private_media'
  and public.is_creator(auth.uid())
);
