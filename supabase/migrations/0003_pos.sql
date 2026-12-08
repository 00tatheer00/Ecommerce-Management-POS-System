-- POS sales: discounts, cash tendered / change, cashier, and stock that returns when an order is cancelled.

alter table orders add column if not exists discount int not null default 0 check (discount >= 0);
alter table orders add column if not exists tendered int;
alter table orders add column if not exists change_due int;
alter table orders add column if not exists cashier text;
alter table orders add column if not exists customer_name text;
alter table orders add column if not exists customer_phone text;
create index if not exists customers_phone_idx on customers(phone);

-- place_order: same contract as before, plus optional discount, tendered, cashier and phone-only customers.
create or replace function place_order(payload jsonb)
returns table (order_id uuid, order_number text, order_total int)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_channel text := coalesce(payload->>'channel', 'online');
  v_customer_id text;
  v_name text := nullif(trim(coalesce(payload->'customer'->>'name', '')), '');
  v_email text := nullif(lower(trim(coalesce(payload->'customer'->>'email', ''))), '');
  v_phone text := nullif(trim(coalesce(payload->'customer'->>'phone', '')), '');
  v_order_id uuid := gen_random_uuid();
  v_number text;
  v_subtotal int := 0;
  v_shipping int := greatest(0, coalesce((payload->>'shipping')::int, 0));
  v_discount int := greatest(0, coalesce((payload->>'discount')::int, 0));
  v_tendered int := (payload->>'tendered')::int;
  v_total int;
  item jsonb;
  p products%rowtype;
  v_price int;
  v_qty int;
begin
  if jsonb_array_length(coalesce(payload->'items', '[]'::jsonb)) = 0 then
    raise exception 'Order has no items';
  end if;

  if v_email is not null then
    insert into customers (name, email, phone, city)
    values (coalesce(v_name, v_email), v_email, coalesce(v_phone, ''), coalesce(payload->'customer'->>'city', ''))
    on conflict (email) do update set name = excluded.name, phone = excluded.phone,
      city = case when excluded.city = '' then customers.city else excluded.city end
    returning id into v_customer_id;
  elsif v_phone is not null then
    select id into v_customer_id from customers where phone = v_phone limit 1;
    if v_customer_id is null then
      insert into customers (name, phone) values (coalesce(v_name, 'Customer'), v_phone) returning id into v_customer_id;
    end if;
  end if;

  v_number := (case when v_channel = 'pos' then 'POS-' else 'VX-' end) || nextval('order_number_seq');

  insert into orders (id, number, channel, status, payment, customer_id, customer_name, customer_phone, address, note, cashier, subtotal, shipping, total)
  values (v_order_id, v_number, v_channel,
          case when v_channel = 'pos' then 'completed' else 'pending' end,
          coalesce(payload->>'payment', case when v_channel = 'pos' then 'cash' else 'cod' end),
          v_customer_id, v_name, v_phone, payload->>'address', payload->>'note', payload->>'cashier', 0, v_shipping, 0);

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

  v_discount := least(v_discount, v_subtotal);
  v_total := v_subtotal - v_discount + v_shipping;
  if v_tendered is not null and v_tendered < v_total then
    raise exception 'Cash tendered is less than the total';
  end if;

  update orders set subtotal = v_subtotal, discount = v_discount, total = v_total,
    tendered = v_tendered, change_due = case when v_tendered is null then null else v_tendered - v_total end
    where id = v_order_id;
  return query select v_order_id, v_number, v_total;
end;
$$;

-- Changes an order's status. Cancelling puts the items back in stock; un-cancelling takes them out again.
create or replace function set_order_status(p_order_id uuid, p_status text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_old text;
  it record;
begin
  select status into v_old from orders where id = p_order_id for update;
  if not found then raise exception 'Order not found'; end if;
  if v_old = p_status then return p_status; end if;

  if p_status = 'cancelled' then
    for it in select product_id, quantity from order_items where order_id = p_order_id and product_id is not null loop
      update products set stock = stock + it.quantity, updated_at = now() where id = it.product_id;
      insert into stock_movements (product_id, delta, reason, order_id) values (it.product_id, it.quantity, 'cancelled', p_order_id);
    end loop;
  elsif v_old = 'cancelled' then
    for it in select product_id, quantity from order_items where order_id = p_order_id and product_id is not null loop
      update products set stock = stock - it.quantity, updated_at = now() where id = it.product_id and stock >= it.quantity;
      if not found then raise exception 'Not enough stock to restore this order'; end if;
      insert into stock_movements (product_id, delta, reason, order_id) values (it.product_id, -it.quantity, 'reopened', p_order_id);
    end loop;
  end if;

  update orders set status = p_status where id = p_order_id;
  return p_status;
end;
$$;

revoke all on function place_order(jsonb) from public, anon, authenticated;
revoke all on function set_order_status(uuid, text) from public, anon, authenticated;
grant execute on function place_order(jsonb) to service_role;
grant execute on function set_order_status(uuid, text) to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;

-- Public bucket for product photos uploaded from the admin panel (uploads go through the server only).
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;
