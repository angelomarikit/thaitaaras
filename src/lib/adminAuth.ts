import { SITE_SLUG } from '@/lib/constants'
import { getSupabaseClient, isSupabaseConfigured, resolveCmsSiteId } from '@/lib/supabase'
import type { AdminUser } from '@/types'

export function isSupabaseAdminAuthEnabled(): boolean {
  return isSupabaseConfigured()
}

/** True when this Auth user is listed in cms_site_admins for Thai Taaras. */
export async function loadAdminUserForSession(
  userId: string,
  email: string,
): Promise<AdminUser | null> {
  const sb = getSupabaseClient()
  if (!sb) return null

  const siteId = await resolveCmsSiteId()
  if (!siteId) return null

  const { data, error } = await sb
    .from('cms_site_admins')
    .select('role')
    .eq('site_id', siteId)
    .eq('user_id', userId)
    .maybeSingle()

  if (error || !data) return null

  return {
    id: userId,
    email,
    name: 'Thai Taaras Admin',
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
  if (!admin) {
    await sb.auth.signOut()
    throw new Error(
      `This account is not an admin for ${SITE_SLUG}. Run the grant-admin SQL in Supabase after creating your user.`,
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