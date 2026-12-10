import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  FileText,
  HelpCircle,
  Image,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquareQuote,
  Search,
  Settings,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/content', label: 'Page Content', icon: FileText },
  { to: '/admin/services', label: 'Services', icon: Sparkles },
  { to: '/admin/staff', label: 'Staff', icon: Users },
  { to: '/admin/gallery', label: 'Gallery', icon: Image },
  { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { to: '/admin/faq', label: 'FAQ', icon: HelpCircle },
  { to: '/admin/contact', label: 'Contact & Location', icon: MapPin },
  { to: '/admin/seo', label: 'SEO', icon: Search },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

export function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  async function handleLogout() {
    await logout()
    navigate('/admin/login')
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-plum-deep text-white">
      <div className="border-b border-white/10 px-5 py-5">
        <img
          src="/thai-taaras-logo.png"
          alt="Thai Taaras"
          className="mb-4 h-14 w-auto max-w-[min(200px,100%)] bg-transparent object-contain object-left"
        />
        <p className="text-sm font-semibold text-white">Thai Taaras Admin</p>
        <p className="truncate text-xs text-white/65">{user?.email}</p>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3" aria-label="Admin">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                isActive
                  ? 'bg-primary text-white shadow-primary'
                  : 'text-white/75 hover:bg-white/10 hover:text-white',
              )
            }
          >
            <item.icon className="h-[1.125rem] w-[1.125rem] shrink-0 opacity-95" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-[1.125rem] w-[1.125rem]" />
          Logout
        </button>
      </div>
    </div>
  )

  return (
    <div className="admin-shell min-h-screen bg-bg text-heading lg:flex">
      <aside className="hidden w-[17.5rem] shrink-0 border-r border-border lg:block">
        {sidebar}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-plum/50 backdrop-blur-sm"
            aria-label="Close sidebar"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[min(100%,18rem)] shadow-card">
            <button
              type="button"
              className="absolute right-3 top-3 z-10 rounded-md p-2 text-white/80 hover:bg-white/10"
              onClick={() => setOpen(false)}
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-white px-4 py-3.5 shadow-[0_1px_0_rgba(48,29,50,0.04)] lg:px-8">
          <button
            type="button"
            className="rounded-md border border-border p-2 text-heading lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">
              CMS
            </p>
            <p className="text-sm font-medium text-heading">thai-taaras-wellness-spa</p>
          </div>
          <a
            href="/"
            className="rounded-md border border-primary/35 bg-primary/5 px-3 py-1.5 text-sm font-medium text-primary transition hover:border-primary hover:bg-primary/10"
          >
            View site
          </a>
        </header>
        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}