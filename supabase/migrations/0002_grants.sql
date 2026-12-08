-- Newer Supabase projects don't grant table access to the API roles automatically.
-- The server (secret key = service_role) gets full access; the public only reads the catalog (RLS still applies).
grant usage on schema public to service_role, anon, authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function place_order(jsonb) to service_role;
grant execute on function adjust_stock(text, int, text) to service_role;
grant select on categories, products to anon, authenticated;

-- Tables added later get the same server access.
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to service_role;
