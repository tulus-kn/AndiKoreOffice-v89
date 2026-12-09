import { nativeFilesOk, readNativeFile } from './nativeFiles'
import { saveNative } from './nativeSave'
import type { RefItem } from './refStore'

// ZUI-1: data tambahan UI baru (koleksi, tag, catatan, lampiran, sampah, ...).
// Disimpan di berkas terpisah (zenref-meta.json) supaya zenref-library.json, cermin localStorage
// yang dibaca plugin sitasi, impor, dan ekspor tidak berubah sama sekali.

export interface Tag { t: string; auto: boolean }
export interface ItemMeta {
  tags: Tag[]
  colls: string[]
  related: string[]
  lastRead: number
  pub: boolean
  modified: number
}
export interface Collection { id: string; name: string; parent: string; deleted: number }
export interface SearchCond { f: string; op: string; v: string }
export interface SavedSearch { id: string; name: string; match: 'all' | 'any'; top: boolean; conds: SearchCond[] }
export interface Note { id: string; parent: string; html: string; added: number; modified: number; deleted: number }
export interface Attachment {
  id: string
  parent: string
  kind: 'file' | 'link' | 'web'
  title: string
  path: string
  url: string
  mime: string
  size: number
  added: number
  deleted: number
}
export interface TrashEntry { item: RefItem; meta: ItemMeta; at: number }
export interface Meta {
  v: 1
  collections: Collection[]
  searches: SavedSearch[]
  notes: Note[]
  attachments: Attachment[]
  items: Record<string, ItemMeta>
  trash: TrashEntry[]
}

const FILE = 'zenref-meta.json'
const LS = 'oo-web-local-ref-meta'
export const TRASH_DAYS = 30

const S = (v: any): string => (typeof v === 'string' ? v : v == null ? '' : String(v))
const N = (v: any): number => (Number.isFinite(Number(v)) ? Number(v) : 0)
const A = (v: any): any[] => (Array.isArray(v) ? v : [])
const O = (v: any): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})

export function emptyMeta(): Meta {
  return { v: 1, collections: [], searches: [], notes: [], attachments: [], items: {}, trash: [] }
}

export function emptyItemMeta(): ItemMeta {
  return { tags: [], colls: [], related: [], lastRead: 0, pub: false, modified: 0 }
}

function normItemMeta(x: any): ItemMeta {
  const o = O(x)
  const seen: Record<string, number> = {}
  const tags: Tag[] = []
  A(o.tags).forEach((g) => {
    const t = S(O(g).t).trim()
    if (t && !seen[t]) { seen[t] = 1; tags.push({ t, auto: !!O(g).auto }) }
  })
  return {
    tags,
    colls: A(o.colls).map(S).filter(Boolean),
    related: A(o.related).map(S).filter(Boolean),
    lastRead: N(o.lastRead),
    pub: !!o.pub,
    modified: N(o.modified)
  }
}

function normItem(x: any): RefItem | null {
  const o = O(x)
  if (!S(o.id)) return null
  const str = (k: string): string => S(o[k])
  const rec = (k: string): Record<string, string> => {
    const r: Record<string, string> = {}
    const src = O(o[k])
    Object.keys(src).forEach((p) => { const s = S(src[p]); if (s) r[p] = s })
    return r
  }
  return {
    id: str('id'),
    type: str('type') || 'book',
    title: str('title'),
    author: str('author'),
    year: str('year'),
    container: str('container'),
    publisher: str('publisher'),
    volume: str('volume'),
    issue: str('issue'),
    pages: str('pages'),
    url: str('url'),
    creators: rec('creators'),
    fields: rec('fields'),
    added: N(o.added)
  }
}

export function normMeta(raw: any): Meta {
  const d = O(raw)
  const m = emptyMeta()
  m.collections = A(d.collections).filter((c) => S(O(c).id)).map((c) => ({
    id: S(O(c).id), name: S(O(c).name), parent: S(O(c).parent), deleted: N(O(c).deleted)
  }))
  m.searches = A(d.searches).filter((c) => S(O(c).id)).map((c) => ({
    id: S(O(c).id),
    name: S(O(c).name),
    match: O(c).match === 'any' ? 'any' : 'all',
    top: O(c).top !== false,
    conds: A(O(c).conds).map((k) => ({ f: S(O(k).f), op: S(O(k).op), v: S(O(k).v) }))
  }))
  m.notes = A(d.notes).filter((c) => S(O(c).id)).map((c) => ({
    id: S(O(c).id), parent: S(O(c).parent), html: S(O(c).html), added: N(O(c).added), modified: N(O(c).modified), deleted: N(O(c).deleted)
  }))
  m.attachments = A(d.attachments).filter((c) => S(O(c).id)).map((c) => {
    const k = S(O(c).kind)
    return {
      id: S(O(c).id),
      parent: S(O(c).parent),
      kind: (k === 'link' || k === 'web' ? k : 'file') as 'file' | 'link' | 'web',
      title: S(O(c).title),
      path: S(O(c).path),
      url: S(O(c).url),
      mime: S(O(c).mime),
      size: N(O(c).size),
      added: N(O(c).added),
      deleted: N(O(c).deleted)
    }
  })
  const im = O(d.items)
  Object.keys(im).forEach((id) => { m.items[id] = normItemMeta(im[id]) })
  m.trash = A(d.trash).map((e) => {
    const it = normItem(O(e).item)
    return it ? { item: it, meta: normItemMeta(O(e).meta), at: N(O(e).at) } : null
  }).filter((e): e is TrashEntry => !!e)
  return m
}

function zrMirror(m: Meta): void { // ZREF-MIRROR: salinan untuk plugin ZenRef di dokumen
  try { window.localStorage.setItem(LS, JSON.stringify(m)) } catch (e) { console.log('ZREF-MIRROR', e) }
}

export async function loadMeta(): Promise<Meta> {
  if (!nativeFilesOk()) {
    const t = window.localStorage.getItem(LS)
    return t ? normMeta(JSON.parse(t)) : emptyMeta()
  }
  let buf: ArrayBuffer
  try {
    buf = await readNativeFile(FILE)
  } catch (e: any) {
    const msg = String((e && e.message) || e)
    if (msg.indexOf('tidak ditemukan') >= 0) return emptyMeta()
    throw e
  }
  const zrm = normMeta(JSON.parse(new TextDecoder().decode(buf)))
  zrMirror(zrm)
  return zrm
}

let chain: Promise<unknown> = Promise.resolve()

export function saveMeta(m: Meta): Promise<void> {
  const run = async (): Promise<void> => {
    const text = JSON.stringify(m, null, 1)
    if (!nativeFilesOk()) {
      window.localStorage.setItem(LS, text)
      return
    }
    const buf = new TextEncoder().encode(text).buffer as ArrayBuffer
    const r = await saveNative(FILE, buf, true)
    if (!r || r.name !== FILE) throw new Error('save: ' + (r ? r.name : 'null'))
    zrMirror(m)
  }
  const p = chain.then(run, run)
  chain = p.catch(() => undefined)
  return p
}

export function itemMeta(m: Meta, id: string): ItemMeta {
  return m.items[id] || emptyItemMeta()
}

export function setItemMeta(m: Meta, id: string, patch: Partial<ItemMeta>): Meta {
  return { ...m, items: { ...m.items, [id]: { ...itemMeta(m, id), ...patch } } }
}

// Buang data yatim: meta item, catatan, dan lampiran yang induknya tidak ada lagi
// (item sudah dihapus lewat UI lama). Koleksi yang hilang dibuang dari keanggotaan item.
export function gcMeta(m: Meta, liveIds: Set<string>): Meta {
  const trashIds: Record<string, number> = {}
  m.trash.forEach((e) => { trashIds[e.item.id] = 1 })
  const known = (id: string): boolean => liveIds.has(id) || !!trashIds[id]
  const collIds: Record<string, number> = {}
  m.collections.forEach((c) => { collIds[c.id] = 1 })
  const items: Record<string, ItemMeta> = {}
  Object.keys(m.items).forEach((id) => {
    if (!liveIds.has(id)) return
    const x = m.items[id]
    items[id] = { ...x, colls: x.colls.filter((c) => !!collIds[c]), related: x.related.filter((r) => liveIds.has(r)) }
  })
  return {
    ...m,
    items,
    notes: m.notes.filter((n) => !n.parent || known(n.parent)),
    attachments: m.attachments.filter((a) => !a.parent || known(a.parent))
  }
}

// Pindahkan item ke sampah. Pemanggil yang membuang item dari zenref-library.json
// (supaya plugin sitasi, UI lama, dan ekspor tidak lagi melihatnya).
export function trashItem(m: Meta, item: RefItem, now: number): Meta {
  const rest = { ...m.items }
  const meta = itemMeta(m, item.id)
  delete rest[item.id]
  return { ...m, items: rest, trash: [{ item, meta, at: now }, ...m.trash.filter((e) => e.item.id !== item.id)] }
}

// Kembalikan dari sampah. Pemanggil yang menambahkan item ke zenref-library.json.
export function restoreItem(m: Meta, id: string): { meta: Meta; item: RefItem | null } {
  const e = m.trash.find((x) => x.item.id === id)
  if (!e) return { meta: m, item: null }
  const colls = new Set(m.collections.map((c) => c.id))
  const back: ItemMeta = { ...e.meta, colls: e.meta.colls.filter((c) => colls.has(c)) }
  return {
    meta: { ...m, items: { ...m.items, [id]: back }, trash: m.trash.filter((x) => x.item.id !== id) },
    item: e.item
  }
}

// Hapus permanen dari sampah (ids kosong = kosongkan seluruh sampah), beserta catatan dan lampirannya.
export function purgeTrash(m: Meta, ids?: string[]): Meta {
  const gone = new Set(ids && ids.length ? ids : m.trash.map((e) => e.item.id))
  return {
    ...m,
    trash: m.trash.filter((e) => !gone.has(e.item.id)),
    notes: m.notes.filter((n) => !gone.has(n.parent)),
    attachments: m.attachments.filter((a) => !gone.has(a.parent))
  }
}

export function autoPurge(m: Meta, now: number, days: number = TRASH_DAYS): Meta {
  const cut = now - days * 86400000
  const old = m.trash.filter((e) => e.at > 0 && e.at < cut).map((e) => e.item.id)
  return old.length ? purgeTrash(m, old) : m
}
