import type { RefItem } from './refStore'
import type { Attachment, Tag } from './refMeta'
import { ZTYPES } from './refSchema'

// ZSYNC-1: pengubah murni Zotero JSON <-> RefItem. Tanpa jaringan, tanpa penyimpanan, tanpa UI.
// Aturan pemetaan kolom mengikuti refImport.ts (setCore) dan refExport.ts (toCsl):
// kolom Zotero yang basis-nya publicationTitle, publisher, volume, issue, pages, title, url masuk kolom inti RefItem,
// kolom lain masuk fields dengan nama kolom Zotero. Penulis memakai format "Nama, X; Nama, Y".
// Kunci Zotero, versi, dan penanda hapus TIDAK disimpan di sini (dipegang pemanggil, di berkas sync terpisah).

const FROM_Z: Record<string, string> = { journalArticle: 'article-journal', bookSection: 'chapter' }
const TO_Z: Record<string, string> = { 'article-journal': 'journalArticle', chapter: 'bookSection' }

type CoreKey = 'container' | 'publisher' | 'volume' | 'issue' | 'pages'
const CORE: Record<string, CoreKey> = {
  publicationTitle: 'container',
  publisher: 'publisher',
  volume: 'volume',
  issue: 'issue',
  pages: 'pages'
}

const S = (v: any): string => (typeof v === 'string' ? v : v == null ? '' : String(v))
const A = (v: any): any[] => (Array.isArray(v) ? v : [])
const O = (v: any): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})

function year4(s: string): string {
  const m = /(\d{4})/.exec(s)
  return m ? m[1] : ''
}

export function isoToMs(s: any): number {
  const t = Date.parse(S(s))
  return Number.isFinite(t) ? t : 0
}

export function msToIso(n: number): string {
  return new Date(n).toISOString().replace(/\.\d{3}Z$/, 'Z')
}

export type ZotKind = 'item' | 'attachment' | 'note' | 'annotation' | 'unknown'

// Jenis yang bukan item pustaka disaring dulu supaya tidak diam-diam jadi buku (norm() di refStore mengubah jenis asing jadi book).
export function zotKind(data: any): ZotKind {
  const t = S(O(data).itemType)
  if (t === 'attachment' || t === 'note' || t === 'annotation') return t
  return ZTYPES.some((z) => z.id === t) ? 'item' : 'unknown'
}

function flat(s: string): string {
  return s.replace(/[;,]/g, ' ').replace(/\s+/g, ' ').trim()
}

// Penulis Zotero -> satu nama. Titik koma dan koma dalam nama dibuang karena format ZenRef memakai keduanya sebagai pemisah.
function creatorName(c: any): string {
  const o = O(c)
  const ln = flat(S(o.lastName))
  const fn = flat(S(o.firstName))
  if (ln && fn) return ln + ', ' + fn
  return ln || fn || flat(S(o.name))
}

interface NameParts { family?: string; given?: string; literal?: string }

// Sama dengan names() di refExport.ts
function splitNames(s: string): NameParts[] {
  const out: NameParts[] = []
  for (const raw of s.split(';')) {
    const p = raw.trim()
    if (!p) continue
    const i = p.indexOf(',')
    if (i < 0) {
      out.push({ literal: p })
      continue
    }
    const fam = p.slice(0, i).trim()
    const giv = p.slice(i + 1).trim()
    if (fam && giv) out.push({ family: fam, given: giv })
    else out.push({ literal: p.replace(/,/g, ' ').replace(/\s+/g, ' ').trim() })
  }
  return out
}

function relKeyOf(url: string): string {
  const m = /\/items\/([0-9A-Za-z]{8})\s*$/.exec(url)
  return m ? m[1] : ''
}

export interface ZotIn {
  item: RefItem
  tags: Tag[]
  collKeys: string[] // kunci koleksi Zotero, dipetakan pemanggil ke id koleksi ZenRef
  relKeys: string[] // kunci item terkait, dipetakan pemanggil ke id item ZenRef
  key: string
  version: number
  added: number
  modified: number // dateModified dalam ms, tidak ditulis ke RefItem
}

// Zotero data (isi "data" dari API) -> RefItem. Mengembalikan null untuk jenis yang bukan item pustaka.
export function zotToRef(data: any, id: string): ZotIn | null {
  const d = O(data)
  const t = S(d.itemType)
  const z = ZTYPES.find((e) => e.id === t)
  if (!z) return null

  const item: RefItem = {
    id,
    type: FROM_Z[t] || t,
    title: '',
    author: '',
    year: '',
    container: '',
    publisher: '',
    volume: '',
    issue: '',
    pages: '',
    url: '',
    added: isoToMs(d.dateAdded)
  }
  const fields: Record<string, string> = {}
  const creators: Record<string, string> = {}
  let year = ''
  let orig = ''

  for (const e of z.fields) {
    const v = S(d[e.f])
    if (!v.trim()) continue
    const slot = e.base || e.f
    if (slot === 'date' && !year) year = year4(v)
    if (e.f === 'originalDate' && !orig) orig = year4(v)
    const core = CORE[slot]
    if (slot === 'title' && !item.title) item.title = v
    else if (slot === 'url' && !item.url) item.url = v
    else if (core && !item[core]) item[core] = v
    else fields[e.f] = v
  }
  item.year = year || orig

  const byType: Record<string, string[]> = {}
  A(d.creators).forEach((c) => {
    const ct = S(O(c).creatorType) || 'author'
    const n = creatorName(c)
    if (!n) return
    if (!byType[ct]) byType[ct] = []
    byType[ct].push(n)
  })
  const cts: string[] = z.creators.length ? z.creators : ['author']
  const extra: string[] = []
  Object.keys(byType).forEach((ct) => {
    const s = byType[ct].join('; ')
    const i = cts.indexOf(ct)
    if (i === 0) item.author = s
    else if (i > 0) creators[ct] = s
    else extra.push(ct + ': ' + s)
  })
  if (extra.length) fields.extra = (fields.extra ? fields.extra + '\n' : '') + extra.join('\n')

  item.creators = creators
  item.fields = fields

  const tags: Tag[] = []
  A(d.tags).forEach((g) => {
    const name = S(O(g).tag).trim()
    if (name) tags.push({ t: name, auto: Number(O(g).type) === 1 })
  })

  const rel = O(d.relations)['dc:relation']
  const relKeys: string[] = []
  ;(Array.isArray(rel) ? rel : rel ? [rel] : []).forEach((u: any) => {
    const k = relKeyOf(S(u))
    if (k) relKeys.push(k)
  })

  return {
    item,
    tags,
    collKeys: A(d.collections).map(S).filter(Boolean),
    relKeys,
    key: S(d.key),
    version: Number(d.version) || 0,
    added: item.added,
    modified: isoToMs(d.dateModified)
  }
}

// Anak item Zotero berjenis linked_url -> lampiran tautan web ZenRef. Jenis lampiran lain dilewati (null).
export function zotLinkAtt(data: any, id: string, parentId: string): Attachment | null {
  const d = O(data)
  if (S(d.itemType) !== 'attachment' || S(d.linkMode) !== 'linked_url') return null
  const url = S(d.url)
  if (!url) return null
  return { id, parent: parentId, kind: 'web', title: S(d.title) || url, path: '', url, mime: '', size: 0, added: isoToMs(d.dateAdded), deleted: 0 }
}

export interface ZotOutCtx {
  collKey: (collId: string) => string // id koleksi ZenRef -> kunci Zotero ('' kalau belum ada)
  itemKey: (itemId: string) => string // id item ZenRef -> kunci Zotero ('' kalau belum ada)
  userId: string // userID Zotero, untuk alamat relations
}

// RefItem (+ tag, koleksi, item terkait dari refMeta) -> objek "data" Zotero. Null kalau jenisnya tidak dikenal skema.
// dateModified tidak dikirim (server yang mengisi). key dan version ditambahkan pemanggil.
export function refToZot(item: RefItem, tags: Tag[], collIds: string[], relIds: string[], ctx: ZotOutCtx): Record<string, any> | null {
  const t = TO_Z[item.type] || item.type
  const z = ZTYPES.find((e) => e.id === t)
  if (!z) return null
  const fl = item.fields || {}
  const cr = item.creators || {}
  const out: Record<string, any> = { itemType: t }
  const used: Record<string, number> = {}

  for (const e of z.fields) {
    const slot = e.base || e.f
    const core = CORE[slot]
    let v = ''
    if (slot === 'title' && !used.title) {
      used.title = 1
      v = item.title
    } else if (slot === 'url' && !used.url) {
      used.url = 1
      v = item.url
    } else if (core && !used[core]) {
      used[core] = 1
      v = item[core]
    } else {
      v = fl[e.f] || ''
    }
    if (v) out[e.f] = v
  }
  if (item.year) {
    for (const e of z.fields) {
      if ((e.base || e.f) === 'date') {
        if (!out[e.f]) out[e.f] = item.year
        break
      }
    }
  }

  const cts: string[] = z.creators.length ? z.creators : ['author']
  const list: Record<string, string>[] = []
  cts.forEach((ct, i) => {
    splitNames(i === 0 ? item.author : cr[ct] || '').forEach((n) => {
      if (n.family && n.given) list.push({ creatorType: ct, firstName: n.given, lastName: n.family })
      else if (n.literal) list.push({ creatorType: ct, name: n.literal })
    })
  })
  out.creators = list

  out.tags = tags.filter((g) => g.t).map((g) => (g.auto ? { tag: g.t, type: 1 } : { tag: g.t }))
  out.collections = collIds.map(ctx.collKey).filter(Boolean)

  const rels: string[] = []
  relIds.forEach((r) => {
    const k = ctx.itemKey(r)
    if (k) rels.push('http://zotero.org/users/' + ctx.userId + '/items/' + k)
  })
  out.relations = rels.length === 0 ? {} : { 'dc:relation': rels.length === 1 ? rels[0] : rels }

  if (item.added > 0) out.dateAdded = msToIso(item.added)
  return out
}
