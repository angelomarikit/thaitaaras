-- Customer feedback slip image per therapist (overlay on Team cards)
-- Prerequisite: run 001_thai_taaras_cms_schema.sql first (creates public.cms_staff)
-- Safe to re-run.

do $$
begin
  if to_regclass('public.cms_staff') is null then
    raise exception
      'public.cms_staff does not exist. Run supabase/migrations/001_thai_taaras_cms_schema.sql first, then 002, 003, 004, and this file (005).';
  end if;

  alter table public.cms_staff
    add column if not exists feedback_image_url text not null default '';
end $$;
