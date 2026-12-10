-- =============================================================================
-- QUICK FIX — site row + admin (when login says cms site not found)
-- =============================================================================
-- Prerequisites:
--   • 001_thai_taaras_cms_schema.sql already ran (cms_sites table exists)
--   • Auth user admin@thaitaaras.com exists (Authentication → Users)
--
-- This creates the site slug row + admin link. For full default content, also run 006.
-- =============================================================================

do $$
declare
  v_slug    text := 'thai-taaras-wellness-spa';
  v_email   text := 'admin@thaitaaras.com';
  v_site_id uuid;
  v_user_id uuid;
begin
  if to_regclass('public.cms_sites') is null then
    raise exception
      'cms_sites table missing. Run ALL of 001_thai_taaras_cms_schema.sql in SQL Editor first, then run this file again.';
  end if;

  insert into public.cms_sites (slug, business_name, is_active)
  values (v_slug, 'Thai Taaras Wellness Spa', true)
  on conflict (slug) do update
  set business_name = excluded.business_name,
      is_active = true,
      updated_at = now()
  returning id into v_site_id;

  if v_site_id is null then
    select id into v_site_id from public.cms_sites where slug = v_slug limit 1;
  end if;

  select id into v_user_id from auth.users where lower(email) = lower(v_email) limit 1;
  if v_user_id is null then
    raise exception 'No Auth user for %. Add user in Authentication → Users (auto-confirm ON).', v_email;
  end if;

  insert into public.cms_site_admins (site_id, user_id, role)
  values (v_site_id, v_user_id, 'admin')
  on conflict (site_id, user_id) do update set role = 'admin';

  raise notice 'OK: site % created/updated (id=%), % is admin.', v_slug, v_site_id, v_email;
end $$;

-- Check from the app’s perspective (anon read — same as the website):
-- select slug, business_name, is_active from public.cms_sites where slug = 'thai-taaras-wellness-spa';