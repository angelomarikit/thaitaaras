-- =============================================================================
-- Grant Thai Taaras CMS admin (run AFTER you create a Supabase Auth user)
-- =============================================================================
-- 1. Supabase Dashboard → Authentication → Users → Add user
--    • Use your admin email + password
--    • Turn ON "Auto Confirm User"
-- 2. Edit v_email below, then run this entire file in SQL Editor.
-- =============================================================================

do $$
declare
  v_email   text := 'YOUR_ADMIN_EMAIL@example.com';  -- <-- change this
  v_user_id uuid;
  v_site_id uuid;
begin
  if to_regclass('public.cms_site_admins') is null then
    raise exception 'Run 001_thai_taaras_cms_schema.sql first.';
  end if;

  select id into v_user_id from auth.users where lower(email) = lower(v_email) limit 1;
  if v_user_id is null then
    raise exception 'No Auth user for %. Create the user in Authentication → Users first.', v_email;
  end if;

  select id into v_site_id from public.cms_sites where slug = 'thai-taaras-wellness-spa' limit 1;
  if v_site_id is null then
    raise exception 'Site thai-taaras-wellness-spa not found. Run 006_thai_taaras_wellness_spa_seed.sql.';
  end if;

  insert into public.cms_site_admins (site_id, user_id, role)
  values (v_site_id, v_user_id, 'admin')
  on conflict (site_id, user_id) do update set role = excluded.role;

  raise notice 'OK: % is admin for thai-taaras-wellness-spa (user_id=%)', v_email, v_user_id;
end $$;