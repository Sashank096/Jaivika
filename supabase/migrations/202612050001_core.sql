create extension if not exists pgcrypto;

create type public.app_role as enum ('customer','admin');
create type public.order_status as enum ('pending_confirmation','confirmed','processing','packed','shipped','delivered','cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role app_role not null default 'customer',
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  parent_id uuid references public.categories(id) on delete set null,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  description text not null default '',
  selling_price numeric(10,2) not null check (selling_price >= 0),
  original_price numeric(10,2) check (original_price is null or original_price >= 0),
  sku text unique,
  featured boolean not null default false,
  new_arrival boolean not null default true,
  active boolean not null default true,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  public_url text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size text,
  color text,
  sku text,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  low_stock_threshold integer not null default 3 check (low_stock_threshold >= 0),
  reserved_quantity integer not null default 0 check (reserved_quantity >= 0),
  unique(product_id,size,color)
);

create table public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Home',
  full_name text not null,
  phone text not null,
  address_line text not null,
  city text not null,
  state text not null,
  postal_code text not null,
  country text not null default 'India',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.wishlist_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id,product_id)
);

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now(),
  unique(user_id,variant_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  delivery_address text not null,
  delivery_city text not null,
  delivery_state text not null,
  delivery_postal_code text not null,
  delivery_country text not null default 'India',
  subtotal numeric(10,2) not null check (subtotal >= 0),
  shipping_amount numeric(10,2) not null default 0 check (shipping_amount >= 0),
  total_amount numeric(10,2) not null check (total_amount >= 0),
  status order_status not null default 'pending_confirmation',
  payment_status text not null default 'pending',
  inventory_deducted boolean not null default false,
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid,
  product_name text not null,
  variant_name text,
  sku text,
  unit_price numeric(10,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(10,2) not null check (line_total >= 0)
);

create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status order_status not null,
  changed_by uuid references auth.users(id),
  note text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path='' as $$
  select exists (
    select 1 from public.profiles
    where id=auth.uid() and role='admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(id,full_name,phone)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), coalesce(new.raw_user_meta_data->>'phone',''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.customer_addresses enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;

create policy profiles_select_own on public.profiles for select using (id=auth.uid() or public.is_admin());
create policy profiles_update_own on public.profiles for update using (id=auth.uid()) with check (id=auth.uid() and role='customer');

create policy categories_public_read on public.categories for select using (active or public.is_admin());
create policy categories_admin_write on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy products_public_read on public.products for select using ((active and archived_at is null) or public.is_admin());
create policy products_admin_write on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy images_public_read on public.product_images for select using (exists(select 1 from public.products p where p.id=product_id and p.active and p.archived_at is null) or public.is_admin());
create policy images_admin_write on public.product_images for all using (public.is_admin()) with check (public.is_admin());
create policy variants_public_read on public.product_variants for select using (exists(select 1 from public.products p where p.id=product_id and p.active and p.archived_at is null) or public.is_admin());
create policy variants_admin_write on public.product_variants for all using (public.is_admin()) with check (public.is_admin());

create policy addresses_own on public.customer_addresses for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy wishlist_own on public.wishlist_items for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy cart_own on public.cart_items for all using (user_id=auth.uid()) with check (user_id=auth.uid());

create policy orders_own_read on public.orders for select using (user_id=auth.uid() or public.is_admin());
create policy orders_admin_write on public.orders for all using (public.is_admin()) with check (public.is_admin());
create policy order_items_own_read on public.order_items for select using (exists(select 1 from public.orders o where o.id=order_id and (o.user_id=auth.uid() or public.is_admin())));
create policy order_items_admin_write on public.order_items for all using (public.is_admin()) with check (public.is_admin());
create policy order_status_admin on public.order_status_history for all using (public.is_admin()) with check (public.is_admin());

insert into public.categories(name,slug,parent_id,sort_order) values
('Western Wear','western-wear',null,10),('Tops','tops',(select id from public.categories where slug='western-wear'),11),
('Shirts','shirts',(select id from public.categories where slug='western-wear'),12),('T-shirts','t-shirts',(select id from public.categories where slug='western-wear'),13),
('Jeans','jeans',(select id from public.categories where slug='western-wear'),14),('Trousers','trousers',(select id from public.categories where slug='western-wear'),15),
('Skirts','skirts',(select id from public.categories where slug='western-wear'),16),('Dresses','dresses',(select id from public.categories where slug='western-wear'),17),
('Co-ord sets','coord-sets',(select id from public.categories where slug='western-wear'),18),('Jumpsuits','jumpsuits',(select id from public.categories where slug='western-wear'),19),
('Jackets','jackets',(select id from public.categories where slug='western-wear'),20),('Ethnic Wear','ethnic-wear',null,30),
('Kurtis','kurtis',(select id from public.categories where slug='ethnic-wear'),31),('Kurtas','kurtas',(select id from public.categories where slug='ethnic-wear'),32),
('Salwar suits','salwar-suits',(select id from public.categories where slug='ethnic-wear'),33),('Anarkali suits','anarkali-suits',(select id from public.categories where slug='ethnic-wear'),34),
('Ethnic sets','ethnic-sets',(select id from public.categories where slug='ethnic-wear'),35),('Sarees','sarees',(select id from public.categories where slug='ethnic-wear'),36),
('Lehengas','lehengas',(select id from public.categories where slug='ethnic-wear'),37),('Traditional dresses','traditional-dresses',(select id from public.categories where slug='ethnic-wear'),38),
('Indo-Western / Fusion Wear','fusion-wear',null,40),('Fusion kurtis','fusion-kurtis',(select id from public.categories where slug='fusion-wear'),41),
('Indo-western dresses','indo-western-dresses',(select id from public.categories where slug='fusion-wear'),42),
('Fusion co-ord sets','fusion-coord-sets',(select id from public.categories where slug='fusion-wear'),43),
('Contemporary ethnic wear','contemporary-ethnic-wear',(select id from public.categories where slug='fusion-wear'),44),
('Casual Wear','casual-wear',null,50),('Occasion Wear','occasion-wear',null,60),
('Party wear','party-wear',(select id from public.categories where slug='occasion-wear'),61),
('Festive wear','festive-wear',(select id from public.categories where slug='occasion-wear'),62),
('Wedding guest outfits','wedding-guest-outfits',(select id from public.categories where slug='occasion-wear'),63),
('Special occasion dresses','special-occasion-dresses',(select id from public.categories where slug='occasion-wear'),64)
on conflict do nothing;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public=true,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.product_images, public.product_variants to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.customer_addresses, public.wishlist_items, public.cart_items to authenticated;
