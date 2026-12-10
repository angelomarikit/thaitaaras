import { useEffect, useMemo, useRef, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/common/Button'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { ImageUpload } from '@/components/common/ImageUpload'
import { Modal } from '@/components/common/Modal'
import { branchTabLabel, ensureBranches } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { siteService, staffService } from '@/services'
import type { StaffMember } from '@/types'

export function StaffList() {
  const [items, setItems] = useState<StaffMember[]>([])
  const [branchTabs, setBranchTabs] = useState<string[]>(['Bacoor'])
  const [branchTab, setBranchTab] = useState('Bacoor')
  const [editing, setEditing] = useState<StaffMember | null>(null)
  const [creating, setCreating] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  async function refresh() {
    setItems(await staffService.list(true))
  }

  useEffect(() => {
    void refresh()
    void siteService.getSettings().then((settings) => {
      const names = ensureBranches(settings).map((b) => b.name)
      if (names.length) {
        setBranchTabs(names)
        setBranchTab(names[0])
      }
    })
  }, [])

  const filtered = useMemo(
    () => items.filter((item) => item.branch === branchTab),
    [items, branchTab],
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="admin-page-title">Staff</h1>
          <p className="mt-1 text-sm text-muted">
            Manage therapists by branch location.
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" />
          Add Staff
        </Button>
      </div>

      <div
        className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="Staff branches"
      >
        {branchTabs.map((branch) => {
          const selected = branch === branchTab
          const count = items.filter((item) => item.branch === branch).length
          return (
            <button
              key={branch}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setBranchTab(branch)}
              className={cn(
                'shrink-0 rounded-full border px-4 py-2 text-sm uppercase tracking-wider transition',
                selected
                  ? 'border-primary/50 bg-primary/12 text-primary'
                  : 'border-border bg-surface text-muted-light hover:border-primary/30 hover:text-primary',
              )}
            >
              {branchTabLabel(branch)}
              <span className="ml-2 text-xs opacity-70">({count})</span>
            </button>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface px-4 py-8 text-center text-sm text-muted">
          <p>
            No staff for {branchTabLabel(branchTab)} yet. Add someone and choose this branch in
            the form.
          </p>
          {items.length > 0 && (
            <p className="mt-3 text-xs text-violet">
              {items.length} staff on file under other branch names (
              {[...new Set(items.map((i) => i.branch))].join(', ')}). Pick the right branch in
              each profile and save, or run{' '}
              <code className="rounded bg-bg-elevated px-1">012_fix_staff_branch_names.sql</code>{' '}
              in Supabase to reset unknown labels to Bacoor.
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-xl border border-border bg-surface">
              <div className="aspect-[4/3] w-full bg-bg">
                {item.imageUrl && !item.imageUrl.startsWith('blob:') ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-muted">
                    No photo — re-upload
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-medium text-heading">{item.name}</h3>
                <p className="text-sm text-violet">{item.position}</p>
                <p className="mt-1 text-xs text-muted">{item.specialty}</p>
                <p className="mt-2 text-xs text-muted-light">
                  {branchTabLabel(item.branch)}
                  {' · '}
                  {item.active ? 'Active' : 'Hidden'}
                  {item.featured ? ' · Featured' : ''}
                  {item.feedbackImageUrl && !item.feedbackImageUrl.startsWith('blob:')
                    ? ' · Feedback photo'
                    : ''}
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    className="rounded-md border border-border p-2 text-muted hover:text-primary"
                    onClick={() => setEditing(item)}
                    aria-label="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    className="rounded-md border border-border p-2 text-muted hover:text-primary"
                    onClick={() => setDeleteId(item.id)}
                    aria-label="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={creating || !!editing}
        onClose={() => {
          setCreating(false)
          setEditing(null)
        }}
        title={editing ? 'Edit Staff' : 'Add Staff'}
      >
        <StaffForm
          initial={editing}
          branchOptions={branchTabs}
          defaultBranch={branchTab}
          onCancel={() => {
            setCreating(false)
            setEditing(null)
          }}
          onSaved={async (savedBranch) => {
            setCreating(false)
            setEditing(null)
            setBranchTab(savedBranch)
            toast.success('Staff saved')
            await refresh()
          }}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete staff member?"
        message="This profile will be removed from the website."
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return
          await staffService.remove(deleteId)
          setDeleteId(null)
          toast.success('Staff deleted')
          await refresh()
        }}
      />
    </div>
  )
}

function StaffForm({
  initial,
  branchOptions,
  defaultBranch,
  onSaved,
  onCancel,
}: {
  initial?: StaffMember | null
  branchOptions: string[]
  defaultBranch: string
  onSaved: (branch: string) => void
  onCancel: () => void
}) {
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    position: initial?.position ?? '',
    specialty: initial?.specialty ?? '',
    bio: initial?.bio ?? '',
    credentials: initial?.credentials ?? '',
    yearsExperience: initial?.yearsExperience ?? 1,
    imageUrl: initial?.imageUrl ?? '',
    feedbackImageUrl: initial?.feedbackImageUrl ?? '',
    socialUrl: initial?.socialUrl ?? '',
    branch: initial?.branch ?? defaultBranch,
    featured: initial?.featured ?? false,
    active: initial?.active ?? true,
    sortOrder: initial?.sortOrder ?? 99,
  })
  const imageUrlRef = useRef(form.imageUrl)
  const feedbackUrlRef = useRef(form.feedbackImageUrl)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const imageUrl = imageUrlRef.current.trim()
      if (!imageUrl || imageUrl.startsWith('blob:') || imageUrl.startsWith('data:')) {
        toast.error('Upload a photo (or paste a permanent image URL) before saving.')
        return
      }
      const feedbackImageUrl = feedbackUrlRef.current.trim()
      if (
        feedbackImageUrl &&
        (feedbackImageUrl.startsWith('blob:') || feedbackImageUrl.startsWith('data:'))
      ) {
        toast.error('Customer feedback image must be uploaded to Storage first.')
        return
      }
      const payload = { ...form, imageUrl, feedbackImageUrl }
      if (initial) await staffService.update(initial.id, payload)
      else await staffService.create(payload)
      onSaved(form.branch)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save staff')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="grid gap-4">
      <ImageUpload
        label="Photo"
        folder="staff"
        value={form.imageUrl}
        onChange={(url) => {
          imageUrlRef.current = url
          setForm((prev) => ({ ...prev, imageUrl: url }))
        }}
      />
      <ImageUpload
        label="Customer feedback image (optional)"
        folder="staff"
        value={form.feedbackImageUrl}
        onChange={(url) => {
          feedbackUrlRef.current = url
          setForm((prev) => ({ ...prev, feedbackImageUrl: url }))
        }}
      />
      <p className="-mt-2 text-xs text-muted">
        Upload a scanned guest feedback slip. It appears as a small overlapping card on the
        therapist photo on the live Team section.
      </p>
      <label className="text-sm">
        <span className="mb-1.5 block text-muted-light">Branch</span>
        <select
          className="field-input"
          required
          value={form.branch}
          onChange={(e) => setForm({ ...form, branch: e.target.value })}
        >
          {branchOptions.map((branch) => (
            <option key={branch} value={branch}>
              {branchTabLabel(branch)}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        <span className="mb-1.5 block text-muted-light">Full Name</span>
        <input
          className="field-input"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1.5 block text-muted-light">Position</span>
          <input
            className="field-input"
            value={form.position}
            onChange={(e) => setForm({ ...form, position: e.target.value })}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1.5 block text-muted-light">Specialty</span>
          <input
            className="field-input"
            value={form.specialty}
            onChange={(e) => setForm({ ...form, specialty: e.target.value })}
          />
        </label>
      </div>
      <label className="text-sm">
        <span className="mb-1.5 block text-muted-light">Introduction</span>
        <textarea
          className="field-input"
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1.5 block text-muted-light">Credentials</span>
          <input
            className="field-input"
            value={form.credentials}
            onChange={(e) => setForm({ ...form, credentials: e.target.value })}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1.5 block text-muted-light">Years of Experience</span>
          <input
            className="field-input"
            type="number"
            min={0}
            value={form.yearsExperience}
            onChange={(e) => setForm({ ...form, yearsExperience: Number(e.target.value) })}
          />
        </label>
      </div>
      <div className="flex gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.checked })}
          />
          Active
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
          />
          Featured
        </label>
      </div>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </form>
  )
}
