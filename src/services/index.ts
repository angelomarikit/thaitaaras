import {
  mockFaqs,
  mockGallery,
  mockInquiries,
  mockPageContent,
  mockSEO,
  mockServices,
  mockSettings,
  mockStaff,
  mockTestimonials,
} from '@/data/mockData'
import { hoursUseLegacySchedule, OPEN_24_7_HOURS } from '@/lib/businessHours'
import { DEFAULT_BRANCHES, mergeDefaultBranchShowcase } from '@/lib/branches'
import { SITE_EMAIL, SITE_SLUG } from '@/lib/constants'
import { SERVICE_IMAGE_LAYOUT, serviceImageUrl } from '@/lib/serviceImages'
import { isDurableImageUrl } from '@/lib/storage'
import { createId, delay, hasStore, loadStore, saveStore } from '@/lib/store'
import { canUseSupabaseCms, supabaseCms } from '@/services/supabaseCms'
import type {
  DashboardStats,
  FAQItem,
  GalleryItem,
  Inquiry,
  PageContent,
  SEOSettings,
  Service,
  SiteSettings,
  StaffMember,
  Testimonial,
} from '@/types'

function assertSiteScope(siteIdOrSlug: string) {
  const ok =
    siteIdOrSlug === SITE_SLUG ||
    siteIdOrSlug.includes('thai-taaras') ||
    siteIdOrSlug.includes('road-ways')
  if (!ok) {
    throw new Error(`Site scope mismatch: operations must target ${SITE_SLUG}`)
  }
}

function isUuid(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
}

function ts(value?: string): number {
  const n = Date.parse(value ?? '')
  return Number.isFinite(n) ? n : 0
}

/** Only push this browser’s CMS when remote is empty or clearly older. Never overwrite newer cloud edits. */
function shouldPushLocalToRemote(opts: {
  storeKey: string
  localUpdatedAt?: string
  remoteUpdatedAt?: string
  localLooksCustom: boolean
}): boolean {
  if (!hasStore(opts.storeKey)) return false
  if (!opts.remoteUpdatedAt) return opts.localLooksCustom
  return ts(opts.localUpdatedAt) > ts(opts.remoteUpdatedAt)
}

function isUploadedServiceImage(url: string | undefined): boolean {
  if (!url) return false
  return (
    url.includes('supabase') ||
    url.includes('thai-taaras-media') ||
    url.includes('road-ways-media') ||
    url.startsWith('blob:') ||
    (url.startsWith('http') && !url.includes('/spa/'))
  )
}

function applyBundledServiceImages(items: Service[]): { items: Service[]; changed: boolean } {
  let changed = false
  const next = items.map((s) => {
    if (isUploadedServiceImage(s.imageUrl)) return s
    const layout = SERVICE_IMAGE_LAYOUT[s.slug]
    if (!layout) return s
    const imageUrl = serviceImageUrl(layout.file)
    const galleryImageUrl = serviceImageUrl(layout.galleryFile ?? layout.file)
    const legacy =
      !s.imageUrl?.includes('/images/services/') ||
      s.imageUrl.includes('/spa/') ||
      s.imageUrl === '/hero.jpg'
    if (!legacy && s.imageUrl === imageUrl && s.galleryImageUrl === galleryImageUrl) return s
    changed = true
    return { ...s, imageUrl, galleryImageUrl }
  })
  return { items: next, changed }
}

function normalizeRoadWaysSettings(settings: SiteSettings): boolean {
  let changed = false
  if (!settings.branches?.length) {
    settings.branches = DEFAULT_BRANCHES
    changed = true
  }
  if (
    settings.businessName?.includes('Kocoon') ||
    settings.businessName?.includes('Road Ways') ||
    settings.businessName?.includes('Body Massage Spa')
  ) {
    settings.businessName = mockSettings.businessName
    changed = true
  }
  if (settings.slug === 'road-ways-thai-wellness-spa' || settings.siteId?.includes('road-ways')) {
    settings.slug = SITE_SLUG
    settings.siteId = mockSettings.siteId
    changed = true
  }
  if (
    !settings.logoUrl ||
    settings.logoUrl === '/logo.png' ||
    settings.logoUrl === '/thai-taaras-logo.svg' ||
    settings.logoUrl.includes('logo-mark') ||
    settings.logoUrl.includes('logo.webp')
  ) {
    settings.logoUrl = mockSettings.logoUrl
    settings.faviconUrl = mockSettings.faviconUrl
    changed = true
  }
  if (settings.backgroundColor === '#041a0c' || settings.primaryGold === '#E8B923') {
    settings.backgroundColor = mockSettings.backgroundColor
    settings.primaryGold = mockSettings.primaryGold
    changed = true
  }
  const digits = (n: string) => n.replace(/\D/g, '')
  const placeholder = '09000000000'
  if (
    digits(settings.phone) === placeholder ||
    digits(settings.phoneGlobe || settings.phone) === placeholder
  ) {
    settings.phone = mockSettings.phone
    settings.phoneGlobe = mockSettings.phoneGlobe
    settings.phoneSmart = mockSettings.phoneSmart
    changed = true
  } else if (
    !settings.phoneSmart?.trim() &&
    digits(settings.phoneGlobe || settings.phone) === digits(mockSettings.phoneGlobe)
  ) {
    settings.phoneSmart = mockSettings.phoneSmart
    changed = true
  }
  if (hoursUseLegacySchedule(settings.businessHours)) {
    settings.businessHours = structuredClone(OPEN_24_7_HOURS)
    changed = true
  }
  const emailLower = settings.email?.trim().toLowerCase() ?? ''
  if (
    !emailLower ||
    emailLower === 'info@roadwaysthaiwellness.com' ||
    emailLower === 'kocoonwellnessspa@gmail.com'
  ) {
    settings.email = SITE_EMAIL
    changed = true
  }
  if (settings.branches?.length) {
    const merged = mergeDefaultBranchShowcase(settings.branches)
    if (merged.changed) {
      settings.branches = merged.branches
      changed = true
    }
  }
  return changed
}

export const siteService = {
  async getSettings(): Promise<SiteSettings> {
    const localRaw = hasStore('settings') ? loadStore('settings', mockSettings) : null

    if (canUseSupabaseCms()) {
      try {
        const remote = await supabaseCms.getSettings()
        if (
          localRaw &&
          shouldPushLocalToRemote({
            storeKey: 'settings',
            localUpdatedAt: localRaw.updatedAt,
            remoteUpdatedAt: remote?.updatedAt,
            localLooksCustom:
              localRaw.businessName !== mockSettings.businessName ||
              localRaw.logoUrl !== mockSettings.logoUrl ||
              localRaw.phone !== mockSettings.phone,
          })
        ) {
          try {
            normalizeRoadWaysSettings(localRaw)
            const saved = await supabaseCms.saveSettings({
              ...localRaw,
              updatedAt: new Date().toISOString(),
            })
            saveStore('settings', saved)
            return saved
          } catch (err) {
            console.warn('[cms] settings local→remote sync failed', err)
            normalizeRoadWaysSettings(localRaw)
            return localRaw
          }
        }
        if (remote) {
          if (normalizeRoadWaysSettings(remote)) {
            saveStore('settings', remote)
            try {
              const saved = await supabaseCms.saveSettings({
                ...remote,
                updatedAt: new Date().toISOString(),
              })
              saveStore('settings', saved)
              return saved
            } catch (err) {
              console.warn('[cms] messenger URL migrate failed', err)
            }
          } else {
            saveStore('settings', remote)
          }
          return remote
        }
      } catch (err) {
        console.warn('[cms] settings remote read failed', err)
      }
    }
    await delay(40)
    const settings = loadStore('settings', mockSettings)
    let changed = false
    // Prefer the HD logo asset if older CMS data still points at legacy files
    if (
      !settings.logoUrl ||
      settings.logoUrl.includes('logo.webp') ||
      settings.logoUrl.includes('logo.jpg') ||
      settings.logoUrl.includes('logo-mark')
    ) {
      settings.logoUrl = mockSettings.logoUrl
      changed = true
    }
    if (
      !settings.faviconUrl ||
      settings.faviconUrl.includes('logo.webp') ||
      settings.faviconUrl.includes('logo.jpg') ||
      settings.faviconUrl.includes('logo-mark') ||
      settings.faviconUrl === '/thai-taaras-logo.svg' ||
      settings.faviconUrl === '/logo.png'
    ) {
      settings.faviconUrl = mockSettings.faviconUrl
      changed = true
    }
    if (
      settings.businessName?.includes('Kocoon') ||
      settings.businessName?.includes('Road Ways') ||
      settings.businessName?.includes('Body Massage Spa')
    ) {
      Object.assign(settings, {
        businessName: mockSettings.businessName,
        address: mockSettings.address,
        addressLabel: mockSettings.addressLabel,
        email: mockSettings.email,
        branches: mockSettings.branches,
        backgroundColor: mockSettings.backgroundColor,
        primaryGold: mockSettings.primaryGold,
        logoUrl: mockSettings.logoUrl,
        faviconUrl: mockSettings.faviconUrl,
      })
      changed = true
    }
    if (normalizeRoadWaysSettings(settings)) changed = true
    if (changed) saveStore('settings', settings)
    return settings
  },

  async updateSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
    await delay(40)
    const current = await this.getSettings()
    assertSiteScope(current.slug)
    if (current.slugLocked && patch.slug && patch.slug !== current.slug) {
      throw new Error('Business slug is locked. Unlock intentionally in Settings to change it.')
    }
    const next = { ...current, ...patch, updatedAt: new Date().toISOString() }
    if (canUseSupabaseCms()) {
      const saved = await supabaseCms.saveSettings(next)
      saveStore('settings', saved)
      return saved
    }
    saveStore('settings', next)
    return next
  },

  async getSEO(): Promise<SEOSettings> {
    const localRaw = hasStore('seo') ? loadStore('seo', mockSEO) : null

    if (canUseSupabaseCms()) {
      try {
        const remote = await supabaseCms.getSEO()
        if (
          localRaw &&
          shouldPushLocalToRemote({
            storeKey: 'seo',
            localUpdatedAt: localRaw.updatedAt,
            remoteUpdatedAt: remote?.updatedAt,
            localLooksCustom:
              localRaw.title !== mockSEO.title || localRaw.ogImage !== mockSEO.ogImage,
          })
        ) {
          try {
            const saved = await supabaseCms.saveSEO({
              ...localRaw,
              updatedAt: new Date().toISOString(),
            })
            saveStore('seo', saved)
            return saved
          } catch (err) {
            console.warn('[cms] seo local→remote sync failed', err)
            return localRaw
          }
        }
        if (remote) {
          saveStore('seo', remote)
          return remote
        }
      } catch (err) {
        console.warn('[cms] seo remote read failed', err)
      }
    }
    await delay(40)
    const seo = loadStore('seo', mockSEO)
    if (
      !seo.ogImage ||
      seo.ogImage.includes('logo.webp') ||
      seo.ogImage.includes('logo.jpg') ||
      seo.ogImage.includes('logo-mark') ||
      seo.ogImage === '/logo.png' ||
      seo.ogImage.endsWith('/logo.png') ||
      seo.ogImage.endsWith('/og-image.jpg')
    ) {
      seo.ogImage = '/og-image.png'
      saveStore('seo', seo)
    }
    return seo
  },

  async updateSEO(patch: Partial<SEOSettings>): Promise<SEOSettings> {
    await delay(40)
    const current = await this.getSEO()
    const next = { ...current, ...patch, updatedAt: new Date().toISOString() }
    if (canUseSupabaseCms()) {
      const saved = await supabaseCms.saveSEO(next)
      saveStore('seo', saved)
      return saved
    }
    saveStore('seo', next)
    return next
  },

  async getPageContent(): Promise<PageContent> {
    const localRaw = hasStore('pageContent') ? loadStore('pageContent', mockPageContent) : null

    if (canUseSupabaseCms()) {
      try {
        const remote = await supabaseCms.getPageContent()
        // Cloud is source of truth for the live site. Only upload local when
        // remote is missing or this browser has a strictly newer Save timestamp.
        if (
          localRaw &&
          shouldPushLocalToRemote({
            storeKey: 'pageContent',
            localUpdatedAt: localRaw.updatedAt,
            remoteUpdatedAt: remote?.updatedAt,
            localLooksCustom:
              localRaw.hero?.title !== mockPageContent.hero.title ||
              localRaw.about?.title !== mockPageContent.about.title ||
              localRaw.about?.description !== mockPageContent.about.description ||
              localRaw.welcome?.heading !== mockPageContent.welcome.heading,
          })
        ) {
          try {
            const saved = await supabaseCms.savePageContent({
              ...localRaw,
              updatedAt: new Date().toISOString(),
            })
            saveStore('pageContent', saved)
            return saved
          } catch (err) {
            console.warn('[cms] page content local→remote sync failed', err)
            // Prefer remote if present so live visitors are not stuck on stale local
            if (remote?.hero) {
              saveStore('pageContent', remote)
              return remote
            }
            return localRaw
          }
        }
        if (remote?.hero) {
          saveStore('pageContent', remote)
          return remote
        }
      } catch (err) {
        console.warn('[cms] page content remote read failed', err)
      }
    }
    await delay(40)
    const content = loadStore('pageContent', mockPageContent)
    let changed = false
    // Only replace true placeholders — never overwrite uploaded Storage URLs
    const heroImg = content.hero.imageUrl ?? ''
    const welcomeImg = content.welcome.imageUrl ?? ''
    const aboutImg = content.about.imageUrl ?? ''
    const experienceImg = content.experience.backgroundImageUrl ?? ''

    if (
      !heroImg ||
      heroImg === '/hero-poster.jpg' ||
      heroImg.includes('unsplash.com') ||
      heroImg.endsWith('.mp4')
    ) {
      if (!heroImg.includes('supabase') && !heroImg.includes('thai-taaras-media') && !heroImg.includes('road-ways-media')) {
        content.hero.imageUrl = '/hero.jpg'
        changed = true
      }
    }
    if (content.hero.videoUrl) {
      content.hero.videoUrl = ''
      changed = true
    }
    if (
      !welcomeImg ||
      welcomeImg === '/spa/spa-3.jpg' ||
      !isDurableImageUrl(welcomeImg) ||
      welcomeImg.includes('unsplash.com')
    ) {
      if (!welcomeImg.includes('supabase') && !welcomeImg.includes('thai-taaras-media') && !welcomeImg.includes('road-ways-media')) {
        content.welcome.imageUrl = '/spa/welcome.jpg'
        changed = true
      }
    }
    if (
      !aboutImg ||
      aboutImg === '/spa/spa-1.jpg' ||
      !isDurableImageUrl(aboutImg) ||
      aboutImg.includes('unsplash.com')
    ) {
      if (!aboutImg.includes('supabase') && !aboutImg.includes('thai-taaras-media') && !aboutImg.includes('road-ways-media')) {
        content.about.imageUrl = '/spa/about.jpg'
        changed = true
      }
    }
    if (!isDurableImageUrl(experienceImg) || experienceImg.includes('unsplash.com')) {
      if (!experienceImg.includes('supabase') && !experienceImg.includes('thai-taaras-media') &&
        !experienceImg.includes('kocoon-media')) {
        content.experience.backgroundImageUrl = '/spa/spa-2.jpg'
        changed = true
      }
    }
    if (
      content.welcome.heading.includes('Road Ways') ||
      content.footer.description.includes('Road Ways') ||
      content.welcome.heading.includes('Body Massage Spa')
    ) {
      const fresh = structuredClone(mockPageContent)
      const preserve = {
        heroImage: content.hero.imageUrl,
        welcomeImage: content.welcome.imageUrl,
        aboutImage: content.about.imageUrl,
        experienceImage: content.experience.backgroundImageUrl,
      }
      Object.assign(content, fresh)
      content.hero.imageUrl = preserve.heroImage
      content.welcome.imageUrl = preserve.welcomeImage
      content.about.imageUrl = preserve.aboutImage
      content.experience.backgroundImageUrl = preserve.experienceImage
      changed = true
    }
    if (changed) saveStore('pageContent', content)
    return content
  },

  async updatePageContent(patch: Partial<PageContent>): Promise<PageContent> {
    // Save what the admin submitted — do not re-fetch first (that was slow and
    // could race with stale localStorage overwriting About / other sections).
    const base = hasStore('pageContent')
      ? loadStore('pageContent', mockPageContent)
      : structuredClone(mockPageContent)
    const next: PageContent = {
      ...base,
      ...patch,
      hero: patch.hero ?? base.hero,
      welcome: patch.welcome ?? base.welcome,
      about: patch.about ?? base.about,
      whyChoose: patch.whyChoose ?? base.whyChoose,
      experience: patch.experience ?? base.experience,
      bookingCta: patch.bookingCta ?? base.bookingCta,
      footer: patch.footer ?? base.footer,
      updatedAt: new Date().toISOString(),
    }

    if (!canUseSupabaseCms()) {
      saveStore('pageContent', next)
      throw new Error(
        'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY so About and other sections update on the live site.',
      )
    }

    const saved = await supabaseCms.savePageContent(next)
    saveStore('pageContent', saved)
    return saved
  },

  async getDashboardStats(): Promise<DashboardStats> {
    await delay()
    const services = loadStore('services', mockServices)
    const staff = loadStore('staff', mockStaff)
    const gallery = loadStore('gallery', mockGallery)
    const testimonials = loadStore('testimonials', mockTestimonials)
    const inquiries = loadStore('inquiries', mockInquiries)
    return {
      totalServices: services.length,
      activeServices: services.filter((s) => s.active).length,
      staffMembers: staff.filter((s) => s.active).length,
      galleryImages: gallery.filter((g) => g.active).length,
      testimonials: testimonials.filter((t) => t.published).length,
      unreadInquiries: inquiries.filter((i) => i.status === 'unread').length,
    }
  },
}

export const serviceService = {
  async list(includeInactive = false): Promise<Service[]> {
    if (canUseSupabaseCms()) {
      try {
        const remote = await supabaseCms.listServices(includeInactive)
        if (remote && remote.length > 0) return remote
      } catch (err) {
        console.warn('[cms] services remote read failed', err)
      }
    }
    await delay()
    let items = loadStore('services', mockServices)
    // Never wipe rows that already have uploaded Storage images
    const hasUploads = items.some(
      (s) =>
        s.imageUrl.includes('kocoon-media') ||
        s.imageUrl.includes('road-ways-media') ||
        s.imageUrl.includes('supabase'),
    )
    const needsMenuRefresh =
      !hasUploads &&
      (items.some((s) => s.imageUrl.includes('unsplash.com')) ||
        items.some((s) => s.slug === 'swedish-massage' || s.category === 'Massage') ||
        items.some((s) => s.durationLabel === undefined) ||
        !items.some((s) => s.slug === 'kws-signature-massage'))
    if (needsMenuRefresh) {
      items = structuredClone(mockServices)
      saveStore('services', items)
    }
    const bundled = applyBundledServiceImages(items)
    if (bundled.changed) {
      items = bundled.items
      saveStore('services', items)
    }
    return items
      .filter((s) => includeInactive || s.active)
      .sort((a, b) => a.sortOrder - b.sortOrder)
  },

  async getBySlug(slug: string): Promise<Service | undefined> {
    await delay()
    return loadStore('services', mockServices).find((s) => s.slug === slug)
  },

  async getById(id: string): Promise<Service | undefined> {
    await delay()
    return loadStore('services', mockServices).find((s) => s.id === id)
  },

  async create(input: Omit<Service, 'id' | 'siteId' | 'createdAt' | 'updatedAt'>): Promise<Service> {
    if (canUseSupabaseCms()) {
      const saved = await supabaseCms.upsertService(input)
      return saved
    }
    await delay()
    const items = loadStore('services', mockServices)
    const item: Service = {
      ...input,
      id: createId('svc'),
      siteId: mockSettings.siteId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    items.push(item)
    saveStore('services', items)
    return item
  },

  async update(id: string, patch: Partial<Service>): Promise<Service> {
    if (canUseSupabaseCms()) {
      const current = (await supabaseCms.listServices(true))?.find((s) => s.id === id)
      const base = current ?? loadStore('services', mockServices).find((s) => s.id === id)
      if (!base) throw new Error('Service not found')
      const merged = { ...base, ...patch }
      const { id: _i, siteId: _s, createdAt: _c, updatedAt: _u, ...rest } = merged
      return supabaseCms.upsertService({ ...rest, id: isUuid(id) ? id : undefined })
    }
    await delay()
    const items = loadStore('services', mockServices)
    const idx = items.findIndex((s) => s.id === id)
    if (idx < 0) throw new Error('Service not found')
    items[idx] = { ...items[idx], ...patch, id, updatedAt: new Date().toISOString() }
    saveStore('services', items)
    return items[idx]
  },

  async remove(id: string): Promise<void> {
    await delay()
    saveStore(
      'services',
      loadStore('services', mockServices).filter((s) => s.id !== id),
    )
  },

  async duplicate(id: string): Promise<Service> {
    const original = await this.getById(id)
    if (!original) throw new Error('Service not found')
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = original
    return this.create({
      ...rest,
      name: `${original.name} (Copy)`,
      slug: `${original.slug}-copy`,
      featured: false,
    })
  },

  async reorder(orderedIds: string[]): Promise<Service[]> {
    await delay()
    const items = loadStore('services', mockServices)
    orderedIds.forEach((id, index) => {
      const item = items.find((s) => s.id === id)
      if (item) item.sortOrder = index + 1
    })
    saveStore('services', items)
    return items.sort((a, b) => a.sortOrder - b.sortOrder)
  },
}

export const staffService = {
  async list(includeInactive = false): Promise<StaffMember[]> {
    if (canUseSupabaseCms()) {
      try {
        const remote = await supabaseCms.listStaff(includeInactive)
        if (remote && remote.length > 0) {
          const normalized = remote.map((s) => ({
            ...s,
            branch: s.branch || 'Bacoor',
            feedbackImageUrl: s.feedbackImageUrl ?? '',
          }))
          saveStore('staff', normalized)
          return normalized
            .filter((s) => includeInactive || s.active)
            .sort((a, b) => a.sortOrder - b.sortOrder)
        }
      } catch (err) {
        console.warn('[cms] staff remote read failed', err)
      }
    }
    await delay(40)
    let items = loadStore('staff', mockStaff)
    // Drop broken blob/data previews — placeholders remain until a Storage upload
    let changed = false
    items = items.map((s) => {
      let next: StaffMember = {
        ...s,
        feedbackImageUrl: typeof s.feedbackImageUrl === 'string' ? s.feedbackImageUrl : '',
      }
      if (s.feedbackImageUrl !== next.feedbackImageUrl) changed = true
      if (next.imageUrl?.startsWith('blob:') || next.imageUrl?.startsWith('data:')) {
        changed = true
        next = { ...next, imageUrl: '' }
      }
      if (next.feedbackImageUrl.startsWith('blob:') || next.feedbackImageUrl.startsWith('data:')) {
        changed = true
        next = { ...next, feedbackImageUrl: '' }
      }
      if (!next.branch) {
        changed = true
        next = { ...next, branch: 'Bacoor' }
      }
      return next
    })
    if (changed) saveStore('staff', items)
    return items
      .filter((s) => includeInactive || s.active)
      .sort((a, b) => a.sortOrder - b.sortOrder)
  },

  async getById(id: string): Promise<StaffMember | undefined> {
    const all = await this.list(true)
    return all.find((s) => s.id === id)
  },

  async create(
    input: Omit<StaffMember, 'id' | 'siteId' | 'createdAt' | 'updatedAt'>,
  ): Promise<StaffMember> {
    if (canUseSupabaseCms()) {
      const saved = await supabaseCms.upsertStaff(input)
      const items = loadStore('staff', mockStaff)
      const without = items.filter((s) => s.id !== saved.id)
      without.push(saved)
      saveStore('staff', without)
      return saved
    }
    await delay()
    const items = loadStore('staff', mockStaff)
    const item: StaffMember = {
      ...input,
      id: createId('staff'),
      siteId: mockSettings.siteId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    items.push(item)
    saveStore('staff', items)
    return item
  },

  async update(id: string, patch: Partial<StaffMember>): Promise<StaffMember> {
    if (canUseSupabaseCms()) {
      const current = (await this.list(true)).find((s) => s.id === id)
      if (!current) throw new Error('Staff member not found')
      const merged = { ...current, ...patch }
      const { id: _i, siteId: _s, createdAt: _c, updatedAt: _u, ...rest } = merged
      const saved = await supabaseCms.upsertStaff({
        ...rest,
        id: isUuid(id) ? id : undefined,
      })
      const items = loadStore('staff', mockStaff)
      const idx = items.findIndex((s) => s.id === id || s.id === saved.id)
      if (idx >= 0) items[idx] = saved
      else items.push(saved)
      saveStore('staff', items)
      return saved
    }
    await delay()
    const items = loadStore('staff', mockStaff)
    const idx = items.findIndex((s) => s.id === id)
    if (idx < 0) throw new Error('Staff member not found')
    items[idx] = { ...items[idx], ...patch, id, updatedAt: new Date().toISOString() }
    saveStore('staff', items)
    return items[idx]
  },

  async remove(id: string): Promise<void> {
    if (canUseSupabaseCms() && isUuid(id)) {
      await supabaseCms.deleteStaff(id)
      return
    }
    await delay()
    saveStore(
      'staff',
      loadStore('staff', mockStaff).filter((s) => s.id !== id),
    )
  },

  async reorder(orderedIds: string[]): Promise<StaffMember[]> {
    await delay()
    const items = loadStore('staff', mockStaff)
    orderedIds.forEach((id, index) => {
      const item = items.find((s) => s.id === id)
      if (item) item.sortOrder = index + 1
    })
    saveStore('staff', items)
    if (canUseSupabaseCms()) {
      for (const id of orderedIds) {
        const item = items.find((s) => s.id === id)
        if (!item || !isUuid(id)) continue
        const { id: _i, siteId: _s, createdAt: _c, updatedAt: _u, ...rest } = item
        await supabaseCms.upsertStaff({ ...rest, id })
      }
    }
    return items.sort((a, b) => a.sortOrder - b.sortOrder)
  },
}

export const galleryService = {
  async list(includeInactive = false): Promise<GalleryItem[]> {
    if (canUseSupabaseCms()) {
      try {
        const remote = await supabaseCms.listGallery(includeInactive)
        if (remote && remote.length > 0) return remote
      } catch (err) {
        console.warn('[cms] gallery remote read failed', err)
      }
    }
    await delay()
    let items = loadStore('gallery', mockGallery)
    // Clear broken preview URLs only — do NOT wipe the whole gallery on refresh
    if (items.some((g) => g.imageUrl?.startsWith('blob:') || g.imageUrl?.startsWith('data:'))) {
      items = items.map((g) =>
        g.imageUrl?.startsWith('blob:') || g.imageUrl?.startsWith('data:')
          ? { ...g, imageUrl: '' }
          : g,
      )
      saveStore('gallery', items)
    }
    // One-time placeholder upgrade only when still on Unsplash and no Storage uploads yet
    const hasUploads = items.some(
      (g) => g.imageUrl.includes('kocoon-media') || g.imageUrl.includes('supabase'),
    )
    const needsGalleryRefresh =
      !hasUploads &&
      (items.some((g) => g.imageUrl.includes('unsplash.com')) ||
        items.some((g) => g.imageUrl.includes('/spa/')) ||
        items.some((g) => g.caption?.toLowerCase().includes('kocoon')) ||
        items.length < mockGallery.length)
    if (needsGalleryRefresh) {
      items = structuredClone(mockGallery)
      saveStore('gallery', items)
    }
    return items
      .filter((g) => includeInactive || g.active)
      .sort((a, b) => a.sortOrder - b.sortOrder)
  },

  async create(
    input: Omit<GalleryItem, 'id' | 'siteId' | 'createdAt'>,
  ): Promise<GalleryItem> {
    if (canUseSupabaseCms()) {
      return supabaseCms.upsertGallery(input)
    }
    await delay()
    const items = loadStore('gallery', mockGallery)
    const item: GalleryItem = {
      ...input,
      id: createId('gal'),
      siteId: mockSettings.siteId,
      createdAt: new Date().toISOString(),
    }
    items.push(item)
    saveStore('gallery', items)
    return item
  },

  async update(id: string, patch: Partial<GalleryItem>): Promise<GalleryItem> {
    if (canUseSupabaseCms()) {
      const current = (await this.list(true)).find((g) => g.id === id)
      if (!current) throw new Error('Gallery item not found')
      const merged = { ...current, ...patch }
      const { id: _i, siteId: _s, createdAt: _c, ...rest } = merged
      return supabaseCms.upsertGallery({
        ...rest,
        id: isUuid(id) ? id : undefined,
      })
    }
    await delay()
    const items = loadStore('gallery', mockGallery)
    const idx = items.findIndex((g) => g.id === id)
    if (idx < 0) throw new Error('Gallery item not found')
    items[idx] = { ...items[idx], ...patch, id }
    saveStore('gallery', items)
    return items[idx]
  },

  async remove(id: string): Promise<void> {
    if (canUseSupabaseCms() && isUuid(id)) {
      await supabaseCms.deleteGallery(id)
      return
    }
    await delay()
    saveStore(
      'gallery',
      loadStore('gallery', mockGallery).filter((g) => g.id !== id),
    )
  },
}

export const testimonialService = {
  async list(includeUnpublished = false): Promise<Testimonial[]> {
    await delay()
    return loadStore('testimonials', mockTestimonials).filter(
      (t) => includeUnpublished || t.published,
    )
  },

  async create(
    input: Omit<Testimonial, 'id' | 'siteId' | 'createdAt'>,
  ): Promise<Testimonial> {
    await delay()
    const items = loadStore('testimonials', mockTestimonials)
    const item: Testimonial = {
      ...input,
      id: createId('tes'),
      siteId: mockSettings.siteId,
      createdAt: new Date().toISOString(),
    }
    items.push(item)
    saveStore('testimonials', items)
    return item
  },

  async update(id: string, patch: Partial<Testimonial>): Promise<Testimonial> {
    await delay()
    const items = loadStore('testimonials', mockTestimonials)
    const idx = items.findIndex((t) => t.id === id)
    if (idx < 0) throw new Error('Testimonial not found')
    items[idx] = { ...items[idx], ...patch, id }
    saveStore('testimonials', items)
    return items[idx]
  },

  async remove(id: string): Promise<void> {
    await delay()
    saveStore(
      'testimonials',
      loadStore('testimonials', mockTestimonials).filter((t) => t.id !== id),
    )
  },
}

export const faqService = {
  async list(includeInactive = false): Promise<FAQItem[]> {
    await delay()
    return loadStore('faqs', mockFaqs)
      .filter((f) => includeInactive || f.active)
      .sort((a, b) => a.sortOrder - b.sortOrder)
  },

  async create(input: Omit<FAQItem, 'id' | 'siteId'>): Promise<FAQItem> {
    await delay()
    const items = loadStore('faqs', mockFaqs)
    const item: FAQItem = {
      ...input,
      id: createId('faq'),
      siteId: mockSettings.siteId,
    }
    items.push(item)
    saveStore('faqs', items)
    return item
  },

  async update(id: string, patch: Partial<FAQItem>): Promise<FAQItem> {
    await delay()
    const items = loadStore('faqs', mockFaqs)
    const idx = items.findIndex((f) => f.id === id)
    if (idx < 0) throw new Error('FAQ not found')
    items[idx] = { ...items[idx], ...patch, id }
    saveStore('faqs', items)
    return items[idx]
  },

  async remove(id: string): Promise<void> {
    await delay()
    saveStore(
      'faqs',
      loadStore('faqs', mockFaqs).filter((f) => f.id !== id),
    )
  },
}

export const inquiryService = {
  async list(): Promise<Inquiry[]> {
    await delay()
    return loadStore('inquiries', mockInquiries).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
  },

  async create(
    input: Omit<Inquiry, 'id' | 'siteId' | 'status' | 'createdAt'>,
  ): Promise<Inquiry> {
    await delay()
    const items = loadStore('inquiries', mockInquiries)
    const item: Inquiry = {
      ...input,
      id: createId('inq'),
      siteId: mockSettings.siteId,
      status: 'unread',
      createdAt: new Date().toISOString(),
    }
    items.unshift(item)
    saveStore('inquiries', items)
    return item
  },

  async updateStatus(id: string, status: Inquiry['status']): Promise<Inquiry> {
    await delay()
    const items = loadStore('inquiries', mockInquiries)
    const idx = items.findIndex((i) => i.id === id)
    if (idx < 0) throw new Error('Inquiry not found')
    items[idx] = { ...items[idx], status }
    saveStore('inquiries', items)
    return items[idx]
  },
}
