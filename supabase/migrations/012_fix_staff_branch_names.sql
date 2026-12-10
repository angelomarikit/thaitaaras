-- Thai Taaras: cms_staff.branch must match settings.branches[].name
-- (Bacoor, Alabang, Los Baños, Masapang, Pagsanjan, Bay)
-- Safe to re-run. Only adjusts rows for slug thai-taaras-wellness-spa.

do $$
declare
  v_site_id uuid;
  v_allowed text[] := array[
    'Bacoor', 'Alabang', 'Los Baños', 'Masapang', 'Pagsanjan', 'Bay'
  ];
begin
  select id into v_site_id
  from public.cms_sites
  where slug = 'thai-taaras-wellness-spa';

  if v_site_id is null then
    raise notice 'No site thai-taaras-wellness-spa — skip staff branch normalize';
    return;
  end if;

  update public.cms_staff
  set branch = 'Bacoor', updated_at = now()
  where site_id = v_site_id
    and (trim(coalesce(branch, '')) = '' or not (branch = any (v_allowed)));
end $$;