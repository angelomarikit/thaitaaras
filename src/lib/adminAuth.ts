import { LEGACY_SITE_SLUGS, SITE_SLUG } from '@/lib/constants'
import { getSupabaseClient, isSupabaseConfigured, resolveCmsSiteId } from '@/lib/supabase'
import type { AdminUser } from '@/types'

export function isSupabaseAdminAuthEnabled(): boolean {
  return isSupabaseConfigured()
}

type AdminLinkRow = {
  role: string
  site_id: string
  cms_sites: { slug: string } | { slug: string }[] | null
}

function slugFromRow(row: AdminLinkRow): string | null {
  const rel = row.cms_sites
  if (!rel) return null
  if (Array.isArray(rel)) return rel[0]?.slug ?? null
  return rel.slug
}

/** True when this Auth user is listed in cms_site_admins for this project (any aligned slug). */
export async function loadAdminUserForSession(
  userId: string,
  email: string,
): Promise<AdminUser | null> {
  const sb = getSupabaseClient()
  if (!sb) return null

  const { data: links, error: linksError } = await sb
    .from('cms_site_admins')
    .select('role, site_id, cms_sites ( slug )')
    .eq('user_id', userId)

  if (linksError) {
    console.warn('[admin] cms_site_admins read failed', linksError.message)
    return null
  }

  const rows = (links ?? []) as AdminLinkRow[]
  if (!rows.length) return null

  const preferredSiteId = await resolveCmsSiteId()
  const acceptedSlugs = new Set([SITE_SLUG, ...LEGACY_SITE_SLUGS])

  if (preferredSiteId) {
    const onPreferred = rows.find((r) => r.site_id === preferredSiteId)
    if (onPreferred) {
      return { id: userId, email, name: 'Thai Taaras Admin' }
    }
  }

  const onAcceptedSlug = rows.find((r) => {
    const slug = slugFromRow(r)
    return slug != null && acceptedSlugs.has(slug)
  })
  if (onAcceptedSlug) {
    const slug = slugFromRow(onAcceptedSlug)
    if (slug && slug !== SITE_SLUG) {
      console.warn(
        `[admin] Admin is linked to slug "${slug}" but VITE_SITE_SLUG is "${SITE_SLUG}". ` +
          'Run supabase/migrations/009_thai_taaras_align_slug_and_admin.sql or match env to DB.',
      )
    }
    return { id: userId, email, name: 'Thai Taaras Admin' }
  }

  const onlySlug = slugFromRow(rows[0])
  console.warn(
    `[admin] User has cms_site_admins row(s) but not for slug "${SITE_SLUG}"` +
      (onlySlug ? ` (found: ${onlySlug})` : ''),
  )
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

  const siteId = await resolveCmsSiteId()
  const admin = await loadAdminUserForSession(authUser.id, authUser.email)
  if (!admin) {
    await sb.auth.signOut()
    if (!siteId) {
      throw new AdminAccessError(
        `CMS site "${SITE_SLUG}" was not found in Supabase. Run 006_thai_taaras_wellness_spa_seed.sql in the SQL Editor, then run 008_thai_taaras_grant_admin.sql with email ${email.trim()}.`,
      )
    }
    throw new AdminAccessError(
      `Signed in as ${authUser.email}, but there is no cms_site_admins row for this user on "${SITE_SLUG}". In SQL Editor, run 008_thai_taaras_grant_admin.sql with v_email := '${email.trim()}'. (If you promoted an older slug like road-ways-thai-wellness-spa, run 009_thai_taaras_align_slug_and_admin.sql instead.)`,
    )
  }

  return admin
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