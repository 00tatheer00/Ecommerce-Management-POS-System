-- Voltix store + POS: initial schema.
-- Prices are whole rupees (integers). The app's server talks to this database with the secret key;
-- the public (anon) role can only read active products and categories.

create table if not exists categories (
  slug text primary key,
  title text not null,
  description text not null default '',
  image text not null default '',
  tint text not null default '#f4f4f2',
  sort int not null default 0
);

create table if not exists products (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  title text not null,
  brand text not null default '',
  category text not null references categories(slug) on update cascade,
  price int not null check (price >= 0),
  compare_at_price int check (compare_at_price >= 0),
  rating numeric(2,1) not null default 0,
  review_count int not null default 0,
  stock int not null default 0 check (stock >= 0),
  sku text not null default '',
  barcode text not null default '',
  images text[] not null default '{}',
  description text not null default '',
  warranty text not null default '',
  return_policy text not null default '',
  weight numeric not null default 0,
  dimensions jsonb not null default '{"width":0,"height":0,"depth":0}',
  options jsonb,
  tags text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_category_idx on products(category);
create index if not exists products_barcode_idx on products(barcode);

create table if not exists customers (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  email text unique,
  phone text not null default '',
  city text not null default '',
  created_at timestamptz not null default now()
);

-- Starts after the sample order numbers that the seed script inserts.
create sequence if not exists order_number_seq start 5001;

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  created_at timestamptz not null default now(),
  channel text not null check (channel in ('online', 'pos')),
  status text not null check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'completed', 'cancelled')),
  payment text not null check (payment in ('cod', 'cash', 'card')),
  customer_id text references customers(id) on delete set null,
  address text,
  note text,
  subtotal int not null,
  shipping int not null default 0,
  total int not null
);
create index if not exists orders_created_idx on orders(created_at desc);

create table if not exists order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references orders(id) on delete cascade,
  product_id text references products(id) on delete set null,
  title text not null,
  image text not null default '',
  option text,
  price int not null,
  quantity int not null check (quantity > 0)
);
create index if not exists order_items_order_idx on order_items(order_id);

create table if not exists stock_movements (
  id bigint generated always as identity primary key,
  product_id text references products(id) on delete cascade,
  delta int not null,
  reason text not null,
  order_id uuid references orders(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null
);

-- Row Level Security: public can read the catalog; everything else is server-only (secret key bypasses RLS).
alter table categories enable row level security;
alter table products enable row level security;
alter table customers enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table stock_movements enable row level security;
alter table settings enable row level security;

drop policy if exists "public read categories" on categories;
create policy "public read categories" on categories for select using (true);
drop policy if exists "public read active products" on products;
create policy "public read active products" on products for select using (is_active);

-- Places an order atomically: checks and deducts stock, creates or reuses the customer,
-- writes the order and its items. Prices come from the products table, never from the client.
create or replace function place_order(payload jsonb)
returns table (order_id uuid, order_number text, order_total int)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_channel text := coalesce(payload->>'channel', 'online');
  v_customer_id text;
  v_order_id uuid := gen_random_uuid();
  v_number text;
  v_subtotal int := 0;
  v_shipping int := coalesce((payload->>'shipping')::int, 0);
  item jsonb;
  p products%rowtype;
  v_price int;
  v_qty int;
begin
  if jsonb_array_length(coalesce(payload->'items', '[]'::jsonb)) = 0 then
    raise exception 'Order has no items';
  end if;

  if payload ? 'customer' and coalesce(payload->'customer'->>'email', '') <> '' then
    insert into customers (name, email, phone, city)
    values (payload->'customer'->>'name', lower(payload->'customer'->>'email'), coalesce(payload->'customer'->>'phone', ''), coalesce(payload->'customer'->>'city', ''))
    on conflict (email) do update set name = excluded.name, phone = excluded.phone, city = excluded.city
    returning id into v_customer_id;
  end if;

  v_number := (case when v_channel = 'pos' then 'POS-' else 'VX-' end) || nextval('order_number_seq');

  insert into orders (id, number, channel, status, payment, customer_id, address, note, subtotal, shipping, total)
  values (v_order_id, v_number, v_channel,
          case when v_channel = 'pos' then 'completed' else 'pending' end,
          coalesce(payload->>'payment', case when v_channel = 'pos' then 'cash' else 'cod' end),
          v_customer_id, payload->>'address', payload->>'note', 0, v_shipping, 0);

  for item in select * from jsonb_array_elements(payload->'items') loop
    v_qty := (item->>'quantity')::int;
    if v_qty is null or v_qty < 1 then raise exception 'Invalid quantity'; end if;

    update products set stock = stock - v_qty, updated_at = now()
      where id = item->>'productId' and is_active and stock >= v_qty
      returning * into p;
    if not found then
      raise exception 'Not enough stock for product %', item->>'productId';
    end if;

    v_price := p.price + coalesce((
      select (v->>'priceDelta')::int from jsonb_array_elements(coalesce(p.options->'values', '[]'::jsonb)) v
      where v->>'label' = item->>'option' limit 1), 0);

    insert into order_items (order_id, product_id, title, image, option, price, quantity)
    values (v_order_id, p.id, p.title, coalesce(p.images[1], ''), item->>'option', v_price, v_qty);
    insert into stock_movements (product_id, delta, reason, order_id) values (p.id, -v_qty, 'sale', v_order_id);
    v_subtotal := v_subtotal + v_price * v_qty;
  end loop;

  update orders set subtotal = v_subtotal, total = v_subtotal + v_shipping where id = v_order_id;
  return query select v_order_id, v_number, v_subtotal + v_shipping;
end;
$$;

revoke all on function place_order(jsonb) from public, anon, authenticated;

-- Adds or removes stock (manual adjustments from the admin panel) and records the movement.
create or replace function adjust_stock(p_product_id text, p_delta int, p_reason text default 'adjustment')
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_stock int;
begin
  update products set stock = greatest(0, stock + p_delta), updated_at = now()
    where id = p_product_id
    returning stock into v_stock;
  if not found then raise exception 'Product % not found', p_product_id; end if;
  insert into stock_movements (product_id, delta, reason) values (p_product_id, p_delta, p_reason);
  return v_stock;
end;
$$;

revoke all on function adjust_stock(text, int, text) from public, anon, authenticated;
