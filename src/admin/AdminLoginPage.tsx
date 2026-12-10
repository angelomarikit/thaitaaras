import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/common/Button'
import { isSupabaseAdminAuthEnabled } from '@/lib/adminAuth'
import { useAuth } from '@/hooks/useAuth'

export function AdminLoginPage() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const supabaseAuth = isSupabaseAdminAuthEnabled()

  const from =
    (location.state as { from?: string } | null)?.from &&
    (location.state as { from?: string }).from !== '/admin/login'
      ? (location.state as { from: string }).from
      : '/admin'

  if (user) {
    return <Navigate to={from} replace />
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await login(email, password)
      toast.success('Welcome back')
      navigate(from, { replace: true })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 ambient-glow">
      <div className="w-full max-w-md">
        <form
          onSubmit={(e) => void onSubmit(e)}
          className="rounded-2xl border border-border bg-white p-8 shadow-card"
        >
          <img
            src="/thai-taaras-logo.png"
            alt="Thai Taaras Wellness Spa"
            className="mx-auto mb-6 h-20 w-auto max-w-[280px] bg-transparent object-contain"
          />
          <h1 className="text-center font-display text-2xl text-heading">Admin Login</h1>
          <p className="mt-2 text-center text-sm text-muted">
            Sign in to manage Thai Taaras Wellness Spa content.
          </p>

          <label className="mt-8 block text-sm">
            <span className="mb-1.5 block font-medium text-heading">Email</span>
            <input
              className="field-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              placeholder="you@example.com"
              required
            />
          </label>
          <label className="mt-4 block text-sm">
            <span className="mb-1.5 block font-medium text-heading">Password</span>
            <input
              className="field-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          <Button type="submit" className="mt-6 w-full" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </Button>

          <p className="mt-6 text-center text-sm text-muted">
            <Link to="/" className="text-primary hover:underline">
              ← Back to website
            </Link>
          </p>
        </form>

        <div className="mt-6 rounded-xl border border-border bg-white/80 p-4 text-xs leading-relaxed text-muted">
          {supabaseAuth ? (
            <>
              <p className="font-semibold text-heading">First time setup (Supabase)</p>
              <ol className="mt-2 list-decimal space-y-1.5 pl-4">
                <li>
                  Run{' '}
                  <code className="rounded bg-bg-elevated px-1 py-0.5 text-[11px]">
                    001_thai_taaras_cms_schema.sql
                  </code>{' '}
                  (full file, once).
                </li>
                <li>
                  Run{' '}
                  <code className="rounded bg-bg-elevated px-1 py-0.5 text-[11px]">
                    006_thai_taaras_wellness_spa_seed.sql
                  </code>{' '}
                  or quick{' '}
                  <code className="rounded bg-bg-elevated px-1 py-0.5 text-[11px]">
                    010_quick_site_row_and_admin.sql
                  </code>
                  .
                </li>
                <li>Create your user in Authentication → Users (auto-confirm ON).</li>
                <li>
                  If needed, run{' '}
                  <code className="rounded bg-bg-elevated px-1 py-0.5 text-[11px]">
                    008
                  </code>{' '}
                  or{' '}
                  <code className="rounded bg-bg-elevated px-1 py-0.5 text-[11px]">
                    010
                  </code>{' '}
                  to link admin@thaitaaras.com.
                </li>
                <li>Sign in here. Use the same Supabase project as in your <code>.env</code>.</li>
                <li>
                  If the browser console shows <strong>403 permission denied</strong>, run{' '}
                  <code className="rounded bg-bg-elevated px-1 py-0.5 text-[11px]">
                    011_cms_api_grants_and_admin_rpc.sql
                  </code>
                  .
                </li>
              </ol>
            </>
          ) : (
            <p>
              Supabase is not configured in <code className="text-[11px]">.env</code>. For local
              testing only, any email and password will open the admin. Add{' '}
              <code className="text-[11px]">VITE_SUPABASE_URL</code> and{' '}
              <code className="text-[11px]">VITE_SUPABASE_ANON_KEY</code> for real sign-in.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}