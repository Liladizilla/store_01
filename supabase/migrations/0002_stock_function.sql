-- Atomic, race-safe stock decrement. Called only from the verify-payment
-- Edge Function (service role), never from the storefront directly.
create or replace function decrement_stock(p_product_id text, p_qty integer)
returns void
language sql
security definer
as $$
  update products
  set stock = greatest(stock - p_qty, 0)
  where id = p_product_id;
$$;

revoke execute on function decrement_stock(text, integer) from anon, authenticated;
