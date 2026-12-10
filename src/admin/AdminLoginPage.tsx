import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/common/Button'
import { useAuth } from '@/hooks/useAuth'

export function AdminLoginPage() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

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
      </div>
    </div>
  )
}