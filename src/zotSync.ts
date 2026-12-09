import { nativeFilesOk, readNativeFile } from './nativeFiles'
import { pickBase, type Base } from './zotMerge'
import { saveNative } from './nativeSave'

// ZSYNC-2: penyimpanan status sync Zotero. Murni data, tanpa jaringan dan tanpa UI.
// Disimpan di berkas sendiri (zenref-sync.json) supaya zenref-library.json dan zenref-meta.json tidak berubah,
// karena norm() di refStore.ts dan normMeta() di refMeta.ts membuang bidang yang tidak mereka kenal.
// Kunci API TIDAK disimpan di sini.

export interface Link { key: string; version: number }
export interface CBase { name: string; parent: string } // keadaan koleksi saat sync terakhir
export type LinkKind = 'items' | 'colls' | 'atts' | 'notes'
export interface DelMark { kind: LinkKind; key: string; at: number }
export interface SyncState {
  v: 1
  userId: string
  libVersion: number
  lastSync: number
  items: Record<string, Link>
  colls: Record<string, Link>
  atts: Record<string, Link>
  deleted: DelMark[]
  base: Record<string, Base> // keadaan item saat sync terakhir, pembanding penggabungan tiga arah
  cbase: Record<string, CBase> // keadaan koleksi saat sync terakhir
  rbase: Record<string, string[]> // kunci item terkait (Related) saat sync terakhir, per id item
  notes: Record<string, Link> // pasangan catatan ZenRef dan Zotero
  nhash: Record<string, string> // sidik jari isi catatan saat sync terakhir
  noteSync: boolean // sudah pernah menarik ulang pustaka sejak catatan didukung
}

const FILE = 'zenref-sync.json'
const LS = 'oo-web-local-zotero-sync'

const S = (v: any): string => (typeof v === 'string' ? v : v == null ? '' : String(v))
const N = (v: any): number => (Number.isFinite(Number(v)) ? Number(v) : 0)
const A = (v: any): any[] => (Array.isArray(v) ? v : [])
const O = (v: any): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})

export function emptySync(): SyncState {
  return { v: 1, userId: '', libVersion: 0, lastSync: 0, items: {}, colls: {}, atts: {}, deleted: [], base: {}, cbase: {}, rbase: {}, notes: {}, nhash: {}, noteSync: false }
}

function normBase(x: any): Record<string, Base> {
  const src = O(x)
  const out: Record<string, Base> = {}
  const sm = (v: any): Record<string, string> => {
    const o = O(v)
    const r: Record<string, string> = {}
    Object.keys(o).forEach((k) => {
      const t = S(o[k])
      if (t) r[k] = t
    })
    return r
  }
  Object.keys(src).forEach((id) => {
    const b = O(src[id])
    if (!id || !S(b.type)) return
    out[id] = pickBase(
      { type: S(b.type), title: S(b.title), author: S(b.author), year: S(b.year), container: S(b.container), publisher: S(b.publisher), volume: S(b.volume), issue: S(b.issue), pages: S(b.pages), url: S(b.url), creators: sm(b.creators), fields: sm(b.fields) },
      A(b.tags).map((t) => ({ t: S(t), auto: false })),
      A(b.colls).map(S)
    )
  })
  return out
}

function normNHash(x: any): Record<string, string> {
  const src = O(x)
  const out: Record<string, string> = {}
  Object.keys(src).forEach((id) => {
    const h = S(src[id])
    if (id && h) out[id] = h
  })
  return out
}

function normRBase(x: any): Record<string, string[]> {
  const src = O(x)
  const out: Record<string, string[]> = {}
  Object.keys(src).forEach((id) => {
    if (id && Array.isArray(src[id])) out[id] = Array.from(new Set(A(src[id]).map(S).filter(Boolean))).sort()
  })
  return out
}

function normCBase(x: any): Record<string, CBase> {
  const src = O(x)
  const out: Record<string, CBase> = {}
  Object.keys(src).forEach((id) => {
    const b = O(src[id])
    if (id && typeof b.name === 'string') out[id] = { name: S(b.name), parent: S(b.parent) }
  })
  return out
}

function normLinks(x: any): Record<string, Link> {
  const src = O(x)
  const out: Record<string, Link> = {}
  Object.keys(src).forEach((id) => {
    const key = S(O(src[id]).key)
    if (id && key) out[id] = { key, version: N(O(src[id]).version) }
  })
  return out
}

export function normSync(raw: any): SyncState {
  const d = O(raw)
  const seen: Record<string, number> = {}
  const deleted: DelMark[] = []
  A(d.deleted).forEach((e) => {
    const k = S(O(e).kind)
    const key = S(O(e).key)
    if (!key || (k !== 'items' && k !== 'colls' && k !== 'atts')) return
    const sig = k + ':' + key
    if (seen[sig]) return
    seen[sig] = 1
    deleted.push({ kind: k, key, at: N(O(e).at) })
  })
  return {
    v: 1,
    userId: S(d.userId),
    libVersion: N(d.libVersion),
    lastSync: N(d.lastSync),
    items: normLinks(d.items),
    colls: normLinks(d.colls),
    atts: normLinks(d.atts),
    deleted,
    base: normBase(d.base),
    cbase: normCBase(d.cbase),
    rbase: normRBase(d.rbase),
    notes: normLinks(d.notes),
    nhash: normNHash(d.nhash),
    noteSync: d.noteSync === true
  }
}

export async function loadSync(): Promise<SyncState> {
  if (!nativeFilesOk()) {
    const t = window.localStorage.getItem(LS)
    return t ? normSync(JSON.parse(t)) : emptySync()
  }
  let buf: ArrayBuffer
  try {
    buf = await readNativeFile(FILE)
  } catch (e: any) {
    const msg = String((e && e.message) || e)
    if (msg.indexOf('tidak ditemukan') >= 0) return emptySync()
    throw e
  }
  return normSync(JSON.parse(new TextDecoder().decode(buf)))
}

let chain: Promise<unknown> = Promise.resolve()

export function saveSync(s: SyncState): Promise<void> {
  const run = async (): Promise<void> => {
    const text = JSON.stringify(s, null, 1)
    if (!nativeFilesOk()) {
      window.localStorage.setItem(LS, text)
      return
    }
    const buf = new TextEncoder().encode(text).buffer as ArrayBuffer
    const r = await saveNative(FILE, buf, true)
    if (!r || r.name !== FILE) throw new Error('save: ' + (r ? r.name : 'null'))
  }
  const p = chain.then(run, run)
  chain = p.catch(() => undefined)
  return p
}

// Pasangan id ZenRef dengan kunci dan versi Zotero.
export function getLink(s: SyncState, kind: LinkKind, id: string): Link | null {
  return s[kind][id] || null
}

export function idByKey(s: SyncState, kind: LinkKind, key: string): string {
  const m = s[kind]
  const ids = Object.keys(m)
  for (let i = 0; i < ids.length; i++) if (m[ids[i]].key === key) return ids[i]
  return ''
}

export function setLink(s: SyncState, kind: LinkKind, id: string, key: string, version: number): SyncState {
  // satu kunci Zotero hanya boleh dipegang satu id: pasangan lama dengan kunci yang sama dibuang
  const old = idByKey(s, kind, key)
  const m: Record<string, Link> = { ...s[kind] }
  if (old && old !== id) delete m[old]
  m[id] = { key, version }
  return { ...s, [kind]: m, deleted: s.deleted.filter((e) => !(e.kind === kind && e.key === key)) }
}

export function dropLink(s: SyncState, kind: LinkKind, id: string): SyncState {
  if (!s[kind][id]) return s
  const m: Record<string, Link> = { ...s[kind] }
  delete m[id]
  if (kind === 'colls' && s.cbase[id]) {
    const cb: Record<string, CBase> = { ...s.cbase }
    delete cb[id]
    return { ...s, [kind]: m, cbase: cb }
  }
  if (kind === 'items' && s.base[id]) {
    const b: Record<string, Base> = { ...s.base }
    delete b[id]
    const rb: Record<string, string[]> = { ...s.rbase }
    delete rb[id]
    return { ...s, [kind]: m, base: b, rbase: rb }
  }
  return { ...s, [kind]: m }
}

// Sidik jari isi teks (FNV-1a 32 bit), cukup untuk mendeteksi perubahan isi catatan.
export function hashText(t: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16)
}

export function setNHash(s: SyncState, id: string, hash: string): SyncState {
  return { ...s, nhash: { ...s.nhash, [id]: hash } }
}

export function setRBase(s: SyncState, id: string, keys: string[]): SyncState {
  return { ...s, rbase: { ...s.rbase, [id]: keys } }
}

export function setCBase(s: SyncState, id: string, b: CBase): SyncState {
  return { ...s, cbase: { ...s.cbase, [id]: b } }
}

export function setBase(s: SyncState, id: string, b: Base): SyncState {
  return { ...s, base: { ...s.base, [id]: b } }
}

// Penanda hapus: sesuatu yang sudah punya kunci Zotero dihapus di ZenRef dan harus dihapus di server saat sync berikutnya.
export function markDeleted(s: SyncState, kind: LinkKind, id: string, now: number): SyncState {
  const l = s[kind][id]
  if (!l) return s
  const rest = dropLink(s, kind, id)
  return { ...rest, deleted: [...rest.deleted.filter((e) => !(e.kind === kind && e.key === l.key)), { kind, key: l.key, at: now }] }
}

export function clearDeleted(s: SyncState, kind: LinkKind, keys: string[]): SyncState {
  const gone = new Set(keys)
  return { ...s, deleted: s.deleted.filter((e) => !(e.kind === kind && gone.has(e.key))) }
}

export function setLibVersion(s: SyncState, version: number, now: number): SyncState {
  return { ...s, libVersion: version, lastSync: now }
}
