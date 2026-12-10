-- Staff branch label (matches settings.branches[].name, e.g. Bacoor, Alabang)
-- Safe to re-run.

alter table public.cms_staff
  add column if not exists branch text not null default 'Bacoor';

update public.cms_staff
set branch = 'Bacoor'
where branch is null or trim(branch) = '';

create index if not exists idx_cms_staff_site_branch
  on public.cms_staff (site_id, branch, sort_order);
