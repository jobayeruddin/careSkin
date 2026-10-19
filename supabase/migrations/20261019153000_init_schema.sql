-- careSkin V1 core schema: profiles, categories, products, product_images

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'user' check (role in ('supervisor', 'user')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sku text not null unique,
  brand text,
  category_id uuid references public.categories (id) on delete set null,
  description text,
  -- internal financial fields (hidden outside Admin Mode, never exported)
  cost_price numeric(12, 2) not null default 0 check (cost_price >= 0),
  min_price numeric(12, 2) not null default 0 check (min_price >= 0),
  max_price numeric(12, 2) not null default 0 check (max_price >= 0),
  recommended_price numeric(12, 2) not null default 0 check (recommended_price >= 0),
  promo_price numeric(12, 2) check (promo_price is null or promo_price >= 0),
  status text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_price_range check (max_price >= min_price)
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null,
  is_primary boolean not null default false,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

create unique index product_images_one_primary
  on public.product_images (product_id) where is_primary;

create index product_images_product_order
  on public.product_images (product_id, display_order);

create index products_category_idx on public.products (category_id);
create index products_status_idx on public.products (status);
create index products_name_idx on public.products
  using gin (to_tsvector('simple', name));

-- language sql → validated at creation, so must come after public.profiles;
-- referenced by the protect_profile_role trigger and RLS policies below
create or replace function public.is_supervisor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'supervisor'
  );
$$;

-- ---------------------------------------------------------------------------
-- triggers
-- ---------------------------------------------------------------------------

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- profiles are created automatically for every auth user
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- only supervisors may change roles.
-- auth.uid() is null for service-role/admin writes (invite flow) → skip the
-- check there; server actions guard those paths. authed non-supervisors still
-- hit this: RLS only exposes their own row, and their role change raises.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_supervisor() then
    raise exception 'Only a supervisor can change roles';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------------------------------------------------------------------------
-- row level security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;

-- profiles: any authed user can read; own row editable; supervisor manages all
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

create policy "profiles_insert_supervisor"
  on public.profiles for insert
  to authenticated
  with check (public.is_supervisor());

create policy "profiles_update_own_or_supervisor"
  on public.profiles for update
  to authenticated
  using (id = auth.uid() or public.is_supervisor())
  with check (id = auth.uid() or public.is_supervisor());

create policy "profiles_delete_supervisor"
  on public.profiles for delete
  to authenticated
  using (public.is_supervisor());

-- catalog tables: full CRUD for any authed user (V1)
create policy "categories_all"
  on public.categories for all
  to authenticated
  using (true)
  with check (true);

create policy "products_all"
  on public.products for all
  to authenticated
  using (true)
  with check (true);

create policy "product_images_all"
  on public.product_images for all
  to authenticated
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- grants
-- ---------------------------------------------------------------------------

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
