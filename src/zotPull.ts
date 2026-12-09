import { zotCollections, zotDeleted, zotItems, zotVersions, ZotError } from './zotApi'
import { isoToMs, zotKind, zotToRef, type ZotIn } from './zotConv'

// ZSYNC-4: perencana tarik satu arah. Hanya membaca dari Zotero dan menyusun rencana.
// Tidak menulis ke pustaka, meta, maupun zenref-sync.json. Pemakainya (patch berikutnya) yang menerapkan.

export interface ZotColl { key: string; name: string; parentKey: string; version: number }
export interface ZotWebAtt { key: string; parentKey: string; version: number; data: any }
export interface ZotSkip { key: string; version: number; kind: string }
export interface ZotNote { key: string; parentKey: string; version: number; html: string; added: number; modified: number }
export interface PullPlan {
  since: number
  libVersion: number | null
  items: ZotIn[]
  webAtts: ZotWebAtt[]
  skipped: ZotSkip[]
  collections: ZotColl[]
  deletedItems: string[]
  deletedColls: string[]
  trashed: string[] // item yang ada di Trash Zotero
  notes: ZotNote[]
}

const O = (v: any): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
const S = (v: any): string => (typeof v === 'string' ? v : v == null ? '' : String(v))

export async function planPull(userId: string, apiKey: string, since: number): Promise<PullPlan> {
  const seen: (number | null)[] = []
  const iv = await zotVersions(userId, apiKey, 'items', since)
  seen.push(iv.version)
  const cv = await zotCollections(userId, apiKey, since)
  seen.push(cv.version)
  const del = since > 0 ? await zotDeleted(userId, apiKey, since) : { items: [] as string[], collections: [] as string[], version: null as number | null }
  if (since > 0) seen.push(del.version)
  const keys = Object.keys(iv.versions)
  const got = keys.length ? await zotItems(userId, apiKey, keys) : { items: [] as any[], version: null as number | null }
  if (keys.length) seen.push(got.version)

  const known = seen.filter((v): v is number => v !== null)
  if (known.some((v) => v !== known[0])) throw new ZotError('pustaka Zotero berubah saat penarikan, ulangi', 0, 0)
  const libVersion = known.length === seen.length && known.length ? known[0] : null

  const plan: PullPlan = {
    since,
    libVersion,
    items: [],
    webAtts: [],
    skipped: [],
    collections: [],
    deletedItems: del.items,
    deletedColls: del.collections,
    trashed: [],
    notes: []
  }

  got.items.forEach((x) => {
    const d = O(O(x).data)
    const key = S(d.key)
    const version = Number(d.version) || 0
    if (!key) return
    if (d.deleted) {
      plan.trashed.push(key)
      return
    }
    const kind = zotKind(d)
    if (kind === 'item') {
      const z = zotToRef(d, '')
      if (z) plan.items.push(z)
      else plan.skipped.push({ key, version, kind: 'unknown' })
    } else if (kind === 'note') {
      plan.notes.push({ key, parentKey: S(d.parentItem), version, html: S(d.note), added: isoToMs(d.dateAdded), modified: isoToMs(d.dateModified) })
    } else if (kind === 'attachment' && S(d.linkMode) === 'linked_url' && S(d.parentItem)) {
      plan.webAtts.push({ key, parentKey: S(d.parentItem), version, data: d })
    } else {
      plan.skipped.push({ key, version, kind: kind === 'attachment' ? 'attachment:' + S(d.linkMode) : kind })
    }
  })

  cv.collections.forEach((x) => {
    const d = O(O(x).data)
    const key = S(d.key)
    if (!key) return
    const p = d.parentCollection
    plan.collections.push({ key, name: S(d.name), parentKey: typeof p === 'string' ? p : '', version: Number(d.version) || 0 })
  })

  return plan
}
