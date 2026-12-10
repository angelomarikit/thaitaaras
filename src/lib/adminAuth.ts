import { LEGACY_SITE_SLUGS, SITE_SLUG } from '@/lib/constants'
import { getSupabaseClient, isSupabaseConfigured, resolveCmsSiteId } from '@/lib/supabase'
import type { AdminUser } from '@/types'

const ADMIN_SLUGS = [SITE_SLUG, ...LEGACY_SITE_SLUGS]

export function isSupabaseAdminAuthEnabled(): boolean {
  return isSupabaseConfigured()
}

async function isSiteAdminViaRpc(slug: string): Promise<boolean> {
  const sb = getSupabaseClient()
  if (!sb) return false

  const { data, error } = await sb.rpc('cms_user_is_site_admin', { p_slug: slug })
  if (error) {
    console.warn('[admin] cms_user_is_site_admin RPC failed', error.message)
    return false
  }
  return data === true
}

/** True when this Auth user is listed in cms_site_admins for this project (any aligned slug). */
export async function loadAdminUserForSession(
  userId: string,
  email: string,
): Promise<AdminUser | null> {
  const sb = getSupabaseClient()
  if (!sb) return null

  for (const slug of ADMIN_SLUGS) {
    if (await isSiteAdminViaRpc(slug)) {
      if (slug !== SITE_SLUG) {
        console.warn(
          `[admin] Admin linked via slug "${slug}"; expected "${SITE_SLUG}". Run 009 or align VITE_SITE_SLUG.`,
        )
      }
      return { id: userId, email, name: 'Thai Taaras Admin' }
    }
  }

  const { data: links, error: linksError } = await sb
    .from('cms_site_admins')
    .select('role, site_id, cms_sites ( slug )')
    .eq('user_id', userId)

  if (linksError) {
    console.warn('[admin] cms_site_admins read failed', linksError.message)
    if (linksError.message.toLowerCase().includes('permission denied')) {
      console.warn('[admin] Run supabase/migrations/011_cms_api_grants_and_admin_rpc.sql in SQL Editor.')
    }
    return null
  }

  type AdminLinkRow = {
    role: string
    site_id: string
    cms_sites: { slug: string } | { slug: string }[] | null
  }

  const rows = (links ?? []) as AdminLinkRow[]
  const acceptedSlugs = new Set(ADMIN_SLUGS)
  const preferredSiteId = await resolveCmsSiteId()

  if (preferredSiteId) {
    const onPreferred = rows.find((r) => r.site_id === preferredSiteId)
    if (onPreferred) {
      return { id: userId, email, name: 'Thai Taaras Admin' }
    }
  }

  for (const row of rows) {
    const rel = row.cms_sites
    const slug = Array.isArray(rel) ? rel[0]?.slug : rel?.slug
    if (slug && acceptedSlugs.has(slug as (typeof ADMIN_SLUGS)[number])) {
      return { id: userId, email, name: 'Thai Taaras Admin' }
    }
  }

  return null
}

export class AdminAccessError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AdminAccessError'
  }
}

export async function signInAdmin(email: string, password: string): Promise<AdminUser> {
  const sb = getSupabaseClient()
  if (!sb) {
    throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  }

  const { data, error } = await sb.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) {
    throw new Error(error.message)
  }

  const authUser = data.user
  if (!authUser?.email) {
    await sb.auth.signOut()
    throw new Error('Sign-in failed. Try again.')
  }

  const admin = await loadAdminUserForSession(authUser.id, authUser.email)
  if (admin) return admin

  await sb.auth.signOut()
  const siteId = await resolveCmsSiteId()
  if (!siteId) {
    throw new AdminAccessError(
      `CMS site "${SITE_SLUG}" was not found (or API cannot read cms_sites). Run 006 or 010, then 011_cms_api_grants_and_admin_rpc.sql if you see 403 errors. Confirm .env URL matches this Supabase project.`,
    )
  }
  throw new AdminAccessError(
    `Signed in as ${authUser.email}, but this user is not in cms_site_admins for "${SITE_SLUG}". Run 008 or 010 with your email, then 011 if you saw 403 errors in the browser console.`,
  )
}

export async function signOutAdmin(): Promise<void> {
  const sb = getSupabaseClient()
  if (sb) await sb.auth.signOut()
}

export async function getAdminFromCurrentSession(): Promise<AdminUser | null> {
  const sb = getSupabaseClient()
  if (!sb) return null

  const { data, error } = await sb.auth.getSession()
  if (error || !data.session?.user?.email) return null

  return loadAdminUserForSession(data.session.user.id, data.session.user.email)
}