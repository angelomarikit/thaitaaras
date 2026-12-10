import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/common/Button'
import { inquiryService, siteService } from '@/services'
import { DEFAULT_BRANCHES } from '@/lib/branches'
import { createId } from '@/lib/store'
import type { BranchLocation, Inquiry, SiteSettings } from '@/types'

export function ContactLocationManager() {
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    void Promise.all([siteService.getSettings(), inquiryService.list()]).then(([s, i]) => {
      setSettings(s)
      setInquiries(i)
    })
  }, [])

  async function save() {
    if (!settings) return
    setSaving(true)
    try {
      const next = await siteService.updateSettings(settings)
      setSettings(next)
      toast.success('Contact & location saved to cloud')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  if (!settings) return <p className="text-muted">Loading…</p>

  const branches = settings.branches?.length ? settings.branches : DEFAULT_BRANCHES

  function updateBranch(index: number, patch: Partial<BranchLocation>) {
    const next = branches.map((b, i) => (i === index ? { ...b, ...patch } : b))
    setSettings({ ...settings!, branches: next })
  }

  function addBranch() {
    setSettings({
      ...settings!,
      branches: [
        ...branches,
        {
          id: createId('branch'),
          name: 'New Branch',
          address: '',
          phone: '',
          googleMapsUrl: '',
          messengerUrl: '',
        },
      ],
    })
  }

  function removeBranch(index: number) {
    setSettings({
      ...settings!,
      branches: branches.filter((_, i) => i !== index),
    })
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="admin-page-title">Contact & Location</h1>
          <p className="mt-1 text-sm text-muted">Business contact details, hours, and inquiries.</p>
        </div>
        <Button onClick={() => void save()} disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </Button>
      </div>

      <section className="space-y-4 rounded-xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="admin-section-title">Branch locations</h2>
        {branches.map((branch, index) => (
          <div
            key={branch.id}
            className="grid gap-3 rounded-lg border border-border/80 p-4 sm:grid-cols-2"
          >
            <label className="text-sm">
              <span className="mb-1.5 block text-muted-light">Branch name</span>
              <input
                className="field-input"
                value={branch.name}
                onChange={(e) => updateBranch(index, { name: e.target.value })}
              />
            </label>
            <label className="text-sm">
              <span className="mb-1.5 block text-muted-light">Phone</span>
              <input
                className="field-input"
                value={branch.phone}
                onChange={(e) => updateBranch(index, { phone: e.target.value })}
              />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className="mb-1.5 block text-muted-light">Address</span>
              <input
                className="field-input"
                value={branch.address}
                onChange={(e) => updateBranch(index, { address: e.target.value })}
              />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className="mb-1.5 block text-muted-light">Showcase tagline (landing page)</span>
              <input
                className="field-input"
                value={branch.tagline ?? ''}
                onChange={(e) => updateBranch(index, { tagline: e.target.value })}
                placeholder="Short description beside the branch photo"
              />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className="mb-1.5 block text-muted-light">Showcase image URL</span>
              <input
                className="field-input"
                value={branch.imageUrl ?? ''}
                onChange={(e) => updateBranch(index, { imageUrl: e.target.value })}
                placeholder="/images/branches/your-branch.jpg"
              />
            </label>
            <label className="text-sm">
              <span className="mb-1.5 block text-muted-light">Google Maps URL</span>
              <input
                className="field-input"
                value={branch.googleMapsUrl}
                onChange={(e) => updateBranch(index, { googleMapsUrl: e.target.value })}
              />
            </label>
            <label className="text-sm">
              <span className="mb-1.5 block text-muted-light">Messenger URL</span>
              <input
                className="field-input"
                value={branch.messengerUrl}
                onChange={(e) => updateBranch(index, { messengerUrl: e.target.value })}
              />
            </label>
            {branches.length > 1 && (
              <div className="sm:col-span-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => removeBranch(index)}>
                  Remove branch
                </Button>
              </div>
            )}
          </div>
        ))}
        <Button type="button" variant="secondary" size="sm" onClick={addBranch}>
          Add branch
        </Button>
      </section>

      <section className="grid gap-4 rounded-xl border border-border bg-surface p-5 sm:grid-cols-2 sm:p-6">
        <label className="text-sm sm:col-span-2">
          <span className="mb-1.5 block text-muted-light">Google Maps Link (main)</span>
          <input
            className="field-input"
            value={settings.googleMapsUrl}
            onChange={(e) => setSettings({ ...settings, googleMapsUrl: e.target.value })}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1.5 block text-muted-light">Facebook URL</span>
          <input
            className="field-input"
            value={settings.facebookUrl}
            onChange={(e) => setSettings({ ...settings, facebookUrl: e.target.value })}
            placeholder="https://facebook.com/YourPage"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1.5 block text-muted-light">Instagram URL</span>
          <input
            className="field-input"
            value={settings.instagramUrl}
            onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
          />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1.5 block text-muted-light">Default Messenger URL (fallback)</span>
          <input
            className="field-input"
            value={settings.messengerUrl}
            onChange={(e) => setSettings({ ...settings, messengerUrl: e.target.value })}
            placeholder="https://www.facebook.com/messages/t/..."
          />
        </label>
        <p className="text-xs text-muted sm:col-span-2">
          Set per-branch Messenger links above. Guests still need to tap{' '}
          <strong className="text-heading">Send</strong> in Messenger for inquiries to reach your Page
          inbox.
        </p>
      </section>

      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="mb-4 admin-section-title">
          Business Hours
        </h2>
        <div className="space-y-3">
          {settings.businessHours.map((hour, idx) => (
            <div key={hour.day} className="grid gap-2 sm:grid-cols-4 sm:items-center">
              <p className="text-sm text-heading">{hour.day}</p>
              <input
                className="field-input"
                value={hour.open}
                disabled={hour.closed}
                onChange={(e) => {
                  const businessHours = [...settings.businessHours]
                  businessHours[idx] = { ...hour, open: e.target.value }
                  setSettings({ ...settings, businessHours })
                }}
              />
              <input
                className="field-input"
                value={hour.close}
                disabled={hour.closed}
                onChange={(e) => {
                  const businessHours = [...settings.businessHours]
                  businessHours[idx] = { ...hour, close: e.target.value }
                  setSettings({ ...settings, businessHours })
                }}
              />
              <label className="flex items-center gap-2 text-sm text-muted">
                <input
                  type="checkbox"
                  checked={hour.closed}
                  onChange={(e) => {
                    const businessHours = [...settings.businessHours]
                    businessHours[idx] = { ...hour, closed: e.target.checked }
                    setSettings({ ...settings, businessHours })
                  }}
                />
                Closed
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="mb-4 admin-section-title">
          Recent Inquiries
        </h2>
        {inquiries.length === 0 ? (
          <p className="text-sm text-muted">No inquiries yet.</p>
        ) : (
          <div className="space-y-3">
            {inquiries.map((inq) => (
              <div key={inq.id} className="rounded-lg border border-border p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-heading">{inq.name}</p>
                    <p className="text-xs text-muted">
                      {inq.email} · {inq.phone}
                    </p>
                  </div>
                  <select
                    className="field-input w-auto text-xs"
                    value={inq.status}
                    onChange={(e) => {
                      void inquiryService
                        .updateStatus(inq.id, e.target.value as Inquiry['status'])
                        .then(async () => {
                          setInquiries(await inquiryService.list())
                          toast.success('Status updated')
                        })
                    }}
                  >
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <p className="mt-2 text-sm text-muted-light">
                  {inq.branch ? `${inq.branch} · ` : ''}
                  {inq.service} · Preferred: {inq.preferredDate}
                </p>
                <p className="mt-1 text-sm text-muted">{inq.message}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
