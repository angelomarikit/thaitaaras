-- =============================================================================
-- Fix admin login: align site slug + grant admin (common after rebranding)
-- =============================================================================
-- Use when Auth works but login says "not an admin for thai-taaras-wellness-spa"
-- because the DB still has slug road-ways-thai-wellness-spa from an earlier seed.
--
-- 1. Edit v_email below (must match Authentication user).
-- 2. Run in Supabase SQL Editor.
-- =============================================================================

do $$
declare
  v_email      text := 'admin@thaitaaras.com';  -- <-- your admin email
  v_user_id    uuid;
  v_old_id     uuid;
  v_new_id     uuid;
  v_target_slug text := 'thai-taaras-wellness-spa';
  v_legacy_slug text := 'road-ways-thai-wellness-spa';
begin
  select id into v_user_id from auth.users where lower(email) = lower(v_email) limit 1;
  if v_user_id is null then
    raise exception 'No Auth user for %. Create user in Authentication first.', v_email;
  end if;

  select id into v_new_id from public.cms_sites where slug = v_target_slug limit 1;
  select id into v_old_id from public.cms_sites where slug = v_legacy_slug limit 1;

  if v_new_id is null and v_old_id is not null then
    update public.cms_sites
    set slug = v_target_slug,
        business_name = 'Thai Taaras Wellness Spa',
        updated_at = now()
    where id = v_old_id;
    v_new_id := v_old_id;
    raise notice 'Renamed site slug % → %', v_legacy_slug, v_target_slug;
  end if;

  if v_new_id is null then
    raise exception 'No cms_sites row. Run 001 and 006 migrations first.';
  end if;

  insert into public.cms_site_admins (site_id, user_id, role)
  values (v_new_id, v_user_id, 'admin')
  on conflict (site_id, user_id) do update set role = 'admin';

  raise notice 'OK: % is admin for % (site_id=%)', v_email, v_target_slug, v_new_id;
end $$;

-- Verify:
-- select s.slug, a.user_id, u.email
-- from public.cms_site_admins a
-- join public.cms_sites s on s.id = a.site_id
-- join auth.users u on u.id = a.user_id
-- where lower(u.email) = lower('admin@thaitaaras.com');