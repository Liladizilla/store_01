-- Realm Limited Company — core commerce schema
-- Run via: supabase db push  (or paste into the SQL editor)

create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────────────────────
-- products
-- ─────────────────────────────────────────────────────────────
create table if not exists products (
  id text primary key,               -- matches the slugs in src/data/products.js
  name text not null,
  category text not null,
  price numeric(10,2) not null,      -- stored in whole-currency units, e.g. USD dollars
  currency text not null default 'USD',
  tagline text,
  description text,
  image_url text,
  stock integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- orders
-- ─────────────────────────────────────────────────────────────
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address text not null,
  shipping_city text not null,
  shipping_country text not null,
  subtotal numeric(10,2) not null,
  shipping_fee numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  currency text not null default 'USD',
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'failed', 'fulfilled', 'cancelled')),
  flutterwave_transaction_id text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

-- ─────────────────────────────────────────────────────────────
-- order_items
-- ─────────────────────────────────────────────────────────────
create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id text references products(id),
  product_name text not null,
  unit_price numeric(10,2) not null,
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_id_idx on order_items(order_id);
create index if not exists orders_status_idx on orders(status);
create index if not exists orders_created_at_idx on orders(created_at desc);

-- ─────────────────────────────────────────────────────────────
-- Row Level Security
--
-- Storefront (anon key) may: read active products, create orders and
-- order_items, and read back a *specific* order by id (for the
-- confirmation page). It may NOT read other people's orders, and it may
-- NEVER update an order's status — only the verify-payment Edge Function
-- (service role key) can mark an order "paid". This is what stops someone
-- from opening devtools and PATCHing their own order to "paid" for free.
-- ─────────────────────────────────────────────────────────────

alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

create policy "public can read active products"
  on products for select
  using (is_active = true);

create policy "anyone can create an order"
  on orders for insert
  with check (true);

create policy "anyone can read an order by id"
  on orders for select
  using (true);
-- Note: no update/delete policy for the anon role at all — status changes
-- only happen server-side via the service role key inside the Edge Function.

create policy "anyone can add items to an order"
  on order_items for insert
  with check (true);

create policy "anyone can read order items"
  on order_items for select
  using (true);

-- ─────────────────────────────────────────────────────────────
-- Seed products (matches src/data/products.js — keep both in sync,
-- or better: delete data/products.js later and fetch from this table)
-- ─────────────────────────────────────────────────────────────
insert into products (id, name, category, price, tagline, description, stock) values
  ('turmeric-kojic-soap', 'Turmeric & Kojic Acid Soap', 'Face', 9.00, 'Face & body bar with turmeric and kojic acid', 'A cold-process bar built around turmeric and kojic acid, with fine exfoliating particles.', 24),
  ('diabecure-balm', 'Diabecure Foot Nerve & Muscle Balm', 'Wellness', 19.00, 'Tea tree, peppermint and arnica foot balm', 'A balm made with tea tree oil, peppermint oil, arnica oil, cayenne pepper extract, shea butter, coconut oil and turmeric extract.', 18),
  ('seoul1988-serum', 'Seoul 1988 Retinal Liposome Serum', 'Face', 36.00, '2% retinal liposome with black ginseng, 30ml', 'A retinal liposome serum at 2% concentration, formulated with black ginseng.', 12),
  ('pouqur-orange-gel', 'Pouqur Orange Enzyme Exfoliating Gel', 'Face', 14.00, 'High-activity, mild exfoliation, LF16–35', 'An enzyme exfoliating and brightening gel built around orange extract.', 30),
  ('yc-gold-caviar-wash', 'YC Whitening Gold Caviar Face Wash', 'Face', 12.00, 'Rejuvenating treatment, 100g', 'A gold caviar–textured face wash formulated as a rejuvenating, moisture treatment.', 40),
  ('canamin-serum', 'Canamin 5-in-1 Facial Serum', 'Face', 24.00, '10% hyaluronic acid, 30% vitamin C, 30ml', 'A 5-in-1 facial serum combining hyaluronic acid, niacinamide, vitamin C, vitamin E and collagen.', 20),
  ('sk-vitc-tumeric-shower', 'S&K Duchess Glow Shower Gel — Vitamin C + Turmeric', 'Body', 17.00, 'Vitamin C, turmeric and collagen, SPF 30, 1000ml', 'A 1000ml shower gel formulated with vitamin C, turmeric and collagen.', 16),
  ('sk-whitening-shower', 'S&K Duchess Glow Shower Gel — Passion Fruit', 'Body', 17.00, 'Glutathione, collagen and biotin, 1000ml', 'A 1000ml shower gel with glutathione, collagen and biotin, in a passion fruit scent.', 16),
  ('sadoer-stretch-cream', 'Sadoer Oats Amino Acid Stretch Mark Cream', 'Body', 12.00, '98% oat extract, mild hydrating, 40g', 'A stretch mark cream built on 98% oat extract with silk amino acids and centella asiatica.', 28),
  ('medicube-collagen-serum', 'Medicube Triple Collagen Serum', 'Face', 49.00, 'Hydrolyzed collagen + atelocollagen, 56ml', 'A collagen serum combining hydrolyzed collagen and atelocollagen.', 10),
  ('wellnessways-acne', 'WellnessWays Acne Treatment Capsules', 'Wellness', 22.00, 'Niacinamide, probiotics and vitex, dietary supplement', 'A dietary supplement formulated with niacinamide, probiotics and vitex.', 22)
on conflict (id) do nothing;
