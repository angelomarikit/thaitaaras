import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FileText,
  Image,
  MessageSquare,
  Sparkles,
  Users,
} from 'lucide-react'
import { siteService } from '@/services'
import type { DashboardStats } from '@/types'
import { cn } from '@/lib/utils'

const QUICK = [
  { to: '/admin/services', label: 'Add Service', icon: Sparkles },
  { to: '/admin/staff', label: 'Add Staff', icon: Users },
  { to: '/admin/gallery', label: 'Upload Gallery Image', icon: Image },
  { to: '/admin/content', label: 'Edit Homepage', icon: FileText },
]

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)

  useEffect(() => {
    void siteService.getDashboardStats().then(setStats)
  }, [])

  const cards = [
    { label: 'Total Services', value: stats?.totalServices ?? '—' },
    { label: 'Active Services', value: stats?.activeServices ?? '—' },
    { label: 'Staff Members', value: stats?.staffMembers ?? '—' },
    { label: 'Gallery Images', value: stats?.galleryImages ?? '—' },
    { label: 'Testimonials', value: stats?.testimonials ?? '—' },
    { label: 'Unread Inquiries', value: stats?.unreadInquiries ?? '—', highlight: true },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="admin-page-title">Dashboard</h1>
        <p className="mt-2 text-base text-muted">
          Overview of Thai Taaras Wellness Spa website content.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className={cn(
              'admin-stat-card',
              card.highlight && 'admin-stat-card--alert',
            )}
          >
            <p className="text-sm font-medium text-muted">{card.label}</p>
            <p className="mt-2 font-display text-3xl font-semibold text-heading">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div>
        <h2 className="admin-section-title mb-4">Quick Actions</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-4 text-sm font-medium text-heading shadow-[0_4px_20px_rgba(48,29,50,0.05)] transition hover:border-primary/40 hover:bg-primary/[0.04]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <item.icon className="h-4 w-4" />
              </span>
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="admin-panel p-5">
        <h2 className="admin-section-title mb-3 flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-primary" />
          Recent Activity
        </h2>
        <p className="text-sm leading-relaxed text-muted">
          Activity feed will appear here once Supabase is connected for this site slug.
        </p>
      </div>
    </div>
  )
}