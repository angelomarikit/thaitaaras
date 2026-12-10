-- =============================================================================
-- Fix 403 "permission denied" on cms_sites / cms_site_admins from the app
-- =============================================================================
-- Run in Supabase SQL Editor after 001. Safe to re-run.
-- =============================================================================

grant usage on schema public to anon, authenticated;

grant select on table public.cms_sites to anon, authenticated;
grant select on table public.cms_settings to anon, authenticated;
grant select on table public.cms_seo to anon, authenticated;
grant select on table public.cms_page_content to anon, authenticated;
grant select on table public.cms_services to anon, authenticated;
grant select on table public.cms_staff to anon, authenticated;
grant select on table public.cms_gallery to anon, authenticated;
grant select on table public.cms_testimonials to anon, authenticated;
grant select on table public.cms_faqs to anon, authenticated;
grant select on table public.cms_inquiries to anon, authenticated;
grant select on table public.cms_site_admins to authenticated;

grant insert, update, delete on table public.cms_settings to anon, authenticated;
grant insert, update, delete on table public.cms_seo to anon, authenticated;
grant insert, update, delete on table public.cms_page_content to anon, authenticated;
grant insert, update, delete on table public.cms_services to anon, authenticated;
grant insert, update, delete on table public.cms_staff to anon, authenticated;
grant insert, update, delete on table public.cms_gallery to anon, authenticated;
grant insert, update, delete on table public.cms_testimonials to anon, authenticated;
grant insert, update, delete on table public.cms_faqs to anon, authenticated;
grant insert on table public.cms_inquiries to anon, authenticated;
grant insert, update, delete on table public.cms_inquiries to authenticated;

-- Explicit RLS targets (anon + authenticated)
drop policy if exists cms_sites_public_read on public.cms_sites;
create policy cms_sites_public_read on public.cms_sites
  for select to anon, authenticated
  using (is_active = true);

drop policy if exists cms_site_admins_self_read on public.cms_site_admins;
create policy cms_site_admins_self_read on public.cms_site_admins
  for select to authenticated
  using (user_id = auth.uid() or public.cms_is_site_admin(site_id));

-- Login check via RPC (bypasses table GRANT issues; uses auth.uid() inside)
create or replace function public.cms_user_is_site_admin(p_slug text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.cms_site_admins a
    inner join public.cms_sites s on s.id = a.site_id
    where s.slug = p_slug
      and s.is_active = true
      and a.user_id = auth.uid()
  );
$$;

grant execute on function public.cms_user_is_site_admin(text) to authenticated;

-- Verify (run as yourself in SQL editor — not via REST):
-- select slug from public.cms_sites;
-- select public.cms_site_id_by_slug('thai-taaras-wellness-spa');