import type { BranchLocation, SiteSettings } from '@/types'

export const DEFAULT_BRANCHES: BranchLocation[] = [
  {
    id: 'branch-bacoor',
    name: 'Bacoor',
    address: 'Bacoor, Cavite',
    phone: '',
    googleMapsUrl: 'https://maps.google.com/?q=Bacoor+Cavite',
    messengerUrl: '',
    imageUrl: '/images/branches/bacoor.jpg',
    tagline:
      'Body massage, hot stone, ventosa, ear candling, and signature Thai care — open 24 hours in the heart of Bacoor.',
    showcaseOrder: 1,
  },
  {
    id: 'branch-alabang',
    name: 'Alabang',
    address: 'Alabang, Muntinlupa',
    phone: '',
    googleMapsUrl: 'https://maps.google.com/?q=Alabang+Muntinlupa',
    messengerUrl: '',
    imageUrl: '/images/branches/alabang.jpg',
    tagline:
      'A welcoming reception with stone-and-turquoise interiors — skillful body massage and spa care in Muntinlupa, open 24 hours.',
    showcaseOrder: 2,
  },
  {
    id: 'branch-los-banos',
    name: 'Los Baños',
    address: 'Los Baños, Laguna',
    phone: '',
    googleMapsUrl: 'https://maps.google.com/?q=Los+Banos+Laguna',
    messengerUrl: '',
    imageUrl: '/images/branches/los-banos.jpg',
    tagline:
      'Ventosa, hot stone, hilot, and bamboo stick therapy — a welcoming Los Baños entrance open 24 hours.',
    showcaseOrder: 3,
  },
  {
    id: 'branch-masapang',
    name: 'Masapang',
    address: 'Masapang, Victoria, Laguna',
    phone: '',
    googleMapsUrl: 'https://maps.google.com/?q=Masapang+Victoria+Laguna',
    messengerUrl: '',
    imageUrl: '/images/branches/masapang.jpg',
    tagline:
      'Signature magenta-and-gold storefront in Victoria — body scrub, bamboo stick therapy, and Thai wellness, open 24 hours.',
    showcaseOrder: 4,
  },
  {
    id: 'branch-pagsanjan',
    name: 'Pagsanjan',
    address: 'Pagsanjan, Laguna',
    phone: '',
    googleMapsUrl: 'https://maps.google.com/?q=Pagsanjan+Laguna',
    messengerUrl: '',
    imageUrl: '/images/branches/pagsanjan.jpg',
    tagline:
      'Brick-and-green storefront with wraparound signage — Thai massage and spa care in Pagsanjan, Laguna; open 24 hours with hotel and home service available.',
    showcaseOrder: 5,
  },
  {
    id: 'branch-bay',
    name: 'Bay',
    address:
      '2nd Floor, JED Building, National Highway, Sto. Domingo, Bay, Laguna — in front of Lola\'s Cafe',
    phone: '',
    googleMapsUrl:
      'https://maps.google.com/?q=JED+Building+National+Highway+Sto.+Domingo+Bay+Laguna',
    messengerUrl: '',
    imageUrl: '/images/branches/bay.jpg',
    tagline:
      '2nd floor, JED Building on the National Highway — purple storefront signage in Sto. Domingo, Bay; Thai massage and spa care, open 24 hours with home and hotel service available.',
    showcaseOrder: 6,
  },
]

export function ensureBranches(settings: SiteSettings): BranchLocation[] {
  if (settings.branches?.length) return settings.branches
  return DEFAULT_BRANCHES
}

/** All branches in carousel order for the landing-page slider. */
export function branchesForShowcaseSlider(branches: BranchLocation[]): BranchLocation[] {
  return [...branches].sort((a, b) => (a.showcaseOrder ?? 99) - (b.showcaseOrder ?? 99))
}

export function mergeDefaultBranchShowcase(
  branches: BranchLocation[],
): { branches: BranchLocation[]; changed: boolean } {
  const byId = new Map(DEFAULT_BRANCHES.map((b) => [b.id, b]))
  let changed = false
  const next = branches.map((branch) => {
    const def = byId.get(branch.id)
    if (!def) return branch
    const patch: Partial<BranchLocation> = {}
    if (!branch.imageUrl?.trim() && def.imageUrl?.trim()) {
      patch.imageUrl = def.imageUrl
      changed = true
    }
    if (!branch.tagline?.trim() && def.tagline?.trim()) {
      patch.tagline = def.tagline
      changed = true
    }
    if (branch.showcaseOrder == null && def.showcaseOrder != null) {
      patch.showcaseOrder = def.showcaseOrder
      changed = true
    }
    return Object.keys(patch).length ? { ...branch, ...patch } : branch
  })
  const existingIds = new Set(next.map((b) => b.id))
  for (const def of DEFAULT_BRANCHES) {
    if (!existingIds.has(def.id)) {
      next.push({ ...def })
      changed = true
    }
  }
  return { branches: next, changed }
}

export function branchTabLabel(name: string): string {
  return `${name} Branch`
}

export function messengerUrlForBranchName(
  settings: SiteSettings,
  branchName: string,
): string {
  const branches = ensureBranches(settings)
  const match = branches.find((b) => b.name === branchName)
  if (match?.messengerUrl?.trim()) return match.messengerUrl.trim()
  return settings.messengerUrl?.trim() ?? ''
}