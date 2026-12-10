/**
 * Supabase client — always scope to SITE_SLUG (thai-taaras-wellness-spa by default).
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { LEGACY_SITE_SLUGS, SITE_SLUG } from '@/lib/constants'

let client: SupabaseClient | null = null

export function isSupabaseConfigured(): boolean {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
  return Boolean(url?.trim() && key?.trim())
}

export function getSupabaseUrl(): string | null {
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim()
  return url || null
}

export function getSupabaseAnonKey(): string | null {
  const key = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim()
  return key || null
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null
  if (!client) {
    const url = getSupabaseUrl()!
    const key = getSupabaseAnonKey()!
    client = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: `sb-${SITE_SLUG}-auth`,
      },
    })
  }
  return client
}

export function getSiteScope() {
  return { slug: SITE_SLUG }
}

export async function withTimeout<T>(promise: Promise<T>, ms = 4000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`Timed out after ${ms}ms`)), ms)
      }),
    ])
  } finally {
    if (timer) clearTimeout(timer)
  }
}

/** Resolve this site's cms_sites.id by slug. */
export async function resolveCmsSiteId(): Promise<string | null> {
  const sb = getSupabaseClient()
  if (!sb) return null

  try {
    return await withTimeout(
      (async () => {
        for (const slug of [SITE_SLUG, ...LEGACY_SITE_SLUGS]) {
          const { data: rpcId, error: rpcError } = await sb.rpc('cms_site_id_by_slug', {
            p_slug: slug,
          })
          if (!rpcError && rpcId) {
            if (slug !== SITE_SLUG) {
              console.warn(
                `[supabase] cms_sites resolved via legacy slug "${slug}"; run 009 migration or set VITE_SITE_SLUG.`,
              )
            }
            return rpcId as string
          }

          const { data, error } = await sb
            .from('cms_sites')
            .select('id')
            .eq('slug', slug)
            .maybeSingle()
          if (error) {
            if (error.message.toLowerCase().includes('permission denied')) {
              console.warn(
                '[supabase] cms_sites SELECT denied — run 011_cms_api_grants_and_admin_rpc.sql',
              )
            }
            continue
          }
          if (data?.id) {
            if (slug !== SITE_SLUG) {
              console.warn(
                `[supabase] cms_sites resolved via legacy slug "${slug}"; run 009 migration or set VITE_SITE_SLUG.`,
              )
            }
            return data.id as string
          }
        }
        return null
      })(),
      3000,
    )
  } catch (err) {
    console.warn('[supabase] resolveCmsSiteId failed', err)
    return null
  }
}

/** @deprecated use resolveCmsSiteId */
export async function resolveKocoonSiteId(): Promise<string | null> {
  return resolveCmsSiteId()
}
