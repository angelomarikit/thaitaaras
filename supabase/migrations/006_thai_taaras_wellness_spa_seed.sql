-- =============================================================================
-- Thai Taaras Wellness Spa — seed (multi-tenant by slug)
-- Service areas: Cavite, Muntinlupa, Laguna, and Manila metro.
-- JSON keys facebookUrlBaclaran / messengerUrlBaclaran are legacy names (optional Manila metro URLs).
-- Run AFTER 001_thai_taaras_cms_schema.sql (shared cms_* schema)
-- Idempotent: safe to re-run; only touches slug thai-taaras-wellness-spa
-- =============================================================================

do $$
declare
  v_slug    text := 'thai-taaras-wellness-spa';
  v_site_id uuid;
begin
  if to_regclass('public.cms_sites') is null then
    raise exception 'cms_sites not found — run 001_thai_taaras_cms_schema.sql first (shared CMS schema).';
  end if;

  insert into public.cms_sites (slug, business_name, is_active)
  values (v_slug, 'Thai Taaras Wellness Spa', true)
  on conflict (slug) do update
  set business_name = excluded.business_name,
      is_active = true,
      updated_at = now()
  returning id into v_site_id;

  if v_site_id is null then
    select id into v_site_id from public.cms_sites where slug = v_slug;
  end if;

  insert into public.cms_settings (site_id, data)
  values (
    v_site_id,
    jsonb_build_object(
      'businessName', 'Thai Taaras Wellness Spa',
      'phone', '09773352499',
      'phoneGlobe', '09773352499',
      'phoneSmart', '09517367018',
      'secondaryPhone', '',
      'secondaryPhoneLabel', '',
      'email', 'thaitaaras@gmail.com',
      'secondaryEmail', '',
      'address', 'Bacoor, Cavite',
      'addressLabel', 'Head Office',
      'secondaryAddress', '',
      'secondaryAddressLabel', '',
      'googleMapsUrl', 'https://maps.google.com/?q=Bacoor+Cavite',
      'facebookUrl', '',
      'facebookUrlBaclaran', '',
      'instagramUrl', '',
      'messengerUrl', '',
      'messengerUrlBaclaran', '',
      'logoUrl', '/thai-taaras-logo.png',
      'faviconUrl', '/thai-taaras-logo.png',
      'primaryGold', '#E8B923',
      'backgroundColor', '#041a0c',
      'slugLocked', true,
      'branches', jsonb_build_array(
        jsonb_build_object('id', 'branch-bacoor', 'name', 'Bacoor', 'address', 'Bacoor, Cavite', 'phone', '', 'googleMapsUrl', 'https://maps.google.com/?q=Bacoor+Cavite', 'messengerUrl', '', 'imageUrl', '/images/branches/bacoor.jpg', 'tagline', 'Body massage, hot stone, ventosa, ear candling, and signature Thai care — open 24 hours in the heart of Bacoor.', 'showcaseOrder', 1),
        jsonb_build_object('id', 'branch-alabang', 'name', 'Alabang', 'address', 'Alabang, Muntinlupa', 'phone', '', 'googleMapsUrl', 'https://maps.google.com/?q=Alabang+Muntinlupa', 'messengerUrl', '', 'imageUrl', '/images/branches/alabang.jpg', 'tagline', 'A welcoming reception with stone-and-turquoise interiors — skillful body massage and spa care in Muntinlupa, open 24 hours.', 'showcaseOrder', 2),
        jsonb_build_object('id', 'branch-los-banos', 'name', 'Los Baños', 'address', 'Los Baños, Laguna', 'phone', '', 'googleMapsUrl', 'https://maps.google.com/?q=Los+Banos+Laguna', 'messengerUrl', '', 'imageUrl', '/images/branches/los-banos.jpg', 'tagline', 'Ventosa, hot stone, hilot, and bamboo stick therapy — a welcoming Los Baños entrance open 24 hours.', 'showcaseOrder', 3),
        jsonb_build_object('id', 'branch-masapang', 'name', 'Masapang', 'address', 'Masapang, Victoria, Laguna', 'phone', '', 'googleMapsUrl', 'https://maps.google.com/?q=Masapang+Victoria+Laguna', 'messengerUrl', '', 'imageUrl', '/images/branches/masapang.jpg', 'tagline', 'Signature magenta-and-gold storefront in Victoria — body scrub, bamboo stick therapy, and Thai wellness, open 24 hours.', 'showcaseOrder', 4),
        jsonb_build_object('id', 'branch-pagsanjan', 'name', 'Pagsanjan', 'address', 'Pagsanjan, Laguna', 'phone', '', 'googleMapsUrl', 'https://maps.google.com/?q=Pagsanjan+Laguna', 'messengerUrl', '', 'imageUrl', '/images/branches/pagsanjan.jpg', 'tagline', 'Brick-and-green storefront with wraparound signage — Thai massage and spa care in Pagsanjan, Laguna; open 24 hours with hotel and home service available.', 'showcaseOrder', 5),
        jsonb_build_object('id', 'branch-bay', 'name', 'Bay', 'address', '2nd Floor, JED Building, National Highway, Sto. Domingo, Bay, Laguna — in front of Lola''s Cafe', 'phone', '', 'googleMapsUrl', 'https://maps.google.com/?q=JED+Building+National+Highway+Sto.+Domingo+Bay+Laguna', 'messengerUrl', '', 'imageUrl', '/images/branches/bay.jpg', 'tagline', '2nd floor, JED Building on the National Highway — purple storefront signage in Sto. Domingo, Bay; Thai massage and spa care, open 24 hours with home and hotel service available.', 'showcaseOrder', 6)
      ),
      'businessHours', jsonb_build_array(
        jsonb_build_object('day', 'Monday', 'open', '00:00', 'close', '23:59', 'closed', false, 'open24Hours', true),
        jsonb_build_object('day', 'Tuesday', 'open', '00:00', 'close', '23:59', 'closed', false, 'open24Hours', true),
        jsonb_build_object('day', 'Wednesday', 'open', '00:00', 'close', '23:59', 'closed', false, 'open24Hours', true),
        jsonb_build_object('day', 'Thursday', 'open', '00:00', 'close', '23:59', 'closed', false, 'open24Hours', true),
        jsonb_build_object('day', 'Friday', 'open', '00:00', 'close', '23:59', 'closed', false, 'open24Hours', true),
        jsonb_build_object('day', 'Saturday', 'open', '00:00', 'close', '23:59', 'closed', false, 'open24Hours', true),
        jsonb_build_object('day', 'Sunday', 'open', '00:00', 'close', '23:59', 'closed', false, 'open24Hours', true)
      )
    )
  )
  on conflict (site_id) do update set data = excluded.data, updated_at = now();

  insert into public.cms_seo (site_id, data)
  values (
    v_site_id,
    jsonb_build_object(
      'title', 'Thai Taaras Wellness Spa | Thai Massage & Wellness',
      'metaDescription', 'Thai Taaras Wellness Spa — come in stressed, leave renewed. Six branches across Cavite, Muntinlupa, Laguna, and Manila.',
      'keywords', jsonb_build_array(
        'Thai Taaras Wellness Spa', 'Thai massage Cavite', 'Thai massage Laguna', 'Thai massage Muntinlupa',
        'Spa Manila', 'Spa Bacoor', 'Spa Alabang'
      ),
      'ogTitle', 'Thai Taaras Wellness Spa — Come In Stressed!',
      'ogDescription', 'Experience the hands of skillful therapists at six locations across Cavite, Muntinlupa, Laguna, and Manila.',
      'ogImage', '/og-image.png',
      'facebookUrl', '',
      'instagramUrl', '',
      'canonicalUrl', 'https://thai-taaras-wellness-spa.vercel.app'
    )
  )
  on conflict (site_id) do update set data = excluded.data, updated_at = now();

  insert into public.cms_page_content (site_id, data)
  values (
    v_site_id,
    jsonb_build_object(
      'hero', jsonb_build_object(
        'badge', 'THAI WELLNESS SPA',
        'title', E'Come In Stressed!\nLeave Relaxed & Renewed.\nSkillful Hands, Every Visit.',
        'description', 'Thai Taaras Wellness Spa brings authentic Thai massage and wellness care to six convenient branches.',
        'primaryButton', 'Book an Appointment',
        'secondaryButton', 'Explore Services',
        'imageUrl', '/hero.jpg',
        'videoUrl', ''
      ),
      'welcome', jsonb_build_object(
        'heading', 'Welcome to Thai Taaras Wellness Spa',
        'subheading', 'Experience the hands of skillful therapists',
        'body', 'From Bacoor to Bay, Thai Taaras offers calm Thai wellness care at every branch.',
        'imageUrl', '/spa/welcome.jpg',
        'ctaLabel', 'Discover Our Story',
        'ctaHref', '#about'
      ),
      'about', jsonb_build_object(
        'eyebrow', 'About Thai Taaras',
        'title', 'Thai Wellness Rooted in Care',
        'description', 'Skilled hands, a serene atmosphere, and treatments that help you recover from daily stress.',
        'secondaryDescription', 'Every visit is guided by care, cleanliness, and genuine hospitality.',
        'imageUrl', '/spa/about.jpg',
        'stats', jsonb_build_array(
          jsonb_build_object('id', 'stat-1', 'label', 'Branch Locations', 'value', '6'),
          jsonb_build_object('id', 'stat-2', 'label', 'Happy Guests', 'value', '5,000+'),
          jsonb_build_object('id', 'stat-3', 'label', 'Wellness Services', 'value', '12+'),
          jsonb_build_object('id', 'stat-4', 'label', 'Skillful Therapists', 'value', '20+')
        )
      ),
      'whyChoose', jsonb_build_object(
        'title', 'Why Choose Thai Taaras',
        'subtitle', 'Thoughtful care in every detail of your wellness visit.',
        'cards', jsonb_build_array()
      ),
      'experience', jsonb_build_object(
        'title', E'More Than a Treatment.\nA Complete Wellness Experience.',
        'description', 'From the moment you arrive, every detail is designed to slow your pace and renew your spirit.',
        'backgroundImageUrl', '/spa/spa-2.jpg'
      ),
      'bookingCta', jsonb_build_object(
        'title', 'Your Time to Relax Starts Here.',
        'description', 'Reserve your session and give yourself the pause you deserve.',
        'primaryButton', 'Call Us',
        'secondaryButton', 'Book Appointment',
        'tertiaryButton', 'Message Us'
      ),
      'footer', jsonb_build_object(
        'description', 'Thai Taaras Wellness Spa — Thai massage and wellness across six branches in Cavite, Muntinlupa, Laguna, and Manila.'
      )
    )
  )
  on conflict (site_id) do update set data = excluded.data, updated_at = now();

end $$;