import { nativeFilesOk, readNativeFile } from './nativeFiles'
import { saveNative } from './nativeSave'
import { ZTYPES } from './refSchema' // REF11-1

// REF11-1: 5 jenis lama tetap sah; semua jenis Zotero (id skema) ikut diterima. Pemetaan lama ke Zotero dirapikan di REF11-3.
export type LegacyType = 'book' | 'article-journal' | 'chapter' | 'thesis' | 'webpage'
export type RefType = LegacyType | (string & {})

export interface RefItem {
  id: string
  type: RefType
  title: string
  author: string
  year: string
  container: string
  publisher: string
  volume: string
  issue: string
  pages: string
  url: string
  creators?: Record<string, string> // REF11-1: tipe kreator Zotero selain penulis utama -> "Nama, X; Nama, Y"
  fields?: Record<string, string> // REF11-1: kolom Zotero tambahan (ISBN, ISSN, dst), kunci = nama kolom Zotero
  added: number
  modified?: number // ZUI-6e: waktu edit terakhir lewat UI baru, hanya ada kalau pernah diedit
}

const FILE = 'zenref-library.json'
const LS = 'oo-web-local-ref-library'
const TYPES: string[] = ['book', 'article-journal', 'chapter', 'thesis', 'webpage'].concat(ZTYPES.map((z) => z.id))

const S = (v: any): string => (typeof v === 'string' ? v : v == null ? '' : String(v))

function SM(v: any): Record<string, string> { // REF11-1
  const o: Record<string, string> = {}
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    Object.keys(v).forEach((k) => {
      const s = S(v[k])
      if (s) o[k] = s
    })
  }
  return o
}

function norm(x: any): RefItem {
  const out: RefItem = {
    id: S(x.id),
    type: (TYPES.indexOf(x.type) >= 0 ? x.type : 'book') as RefType,
    title: S(x.title),
    author: S(x.author),
    year: S(x.year),
    container: S(x.container),
    publisher: S(x.publisher),
    volume: S(x.volume),
    issue: S(x.issue),
    pages: S(x.pages),
    url: S(x.url),
    creators: SM(x.creators),
    fields: SM(x.fields),
    added: Number(x.added) || 0
  }
  const mt = Number(x.modified)
  if (mt > 0) out.modified = mt
  return out
}

function parse(text: string): RefItem[] {
  const d = JSON.parse(text)
  if (!d || !Array.isArray(d.items)) throw new Error('format')
  return d.items.filter((x: any) => x && typeof x.id === 'string' && x.id).map(norm)
}

function mirror(text: string): void {
  try {
    window.localStorage.setItem(LS, text)
  } catch (e) {
    console.warn('REF4c mirror', e)
  }
}

export function newId(): string {
  return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

export async function loadRefs(): Promise<RefItem[]> {
  if (!nativeFilesOk()) {
    const t = window.localStorage.getItem(LS)
    return t ? parse(t) : []
  }
  let buf: ArrayBuffer
  try {
    buf = await readNativeFile(FILE)
  } catch (e: any) {
    const m = String((e && e.message) || e)
    if (m.indexOf('tidak ditemukan') >= 0) {
      mirror(JSON.stringify({ v: 1, items: [] }))
      return []
    }
    throw e
  }
  const text = new TextDecoder().decode(buf)
  const items = parse(text)
  mirror(text)
  return items
}

let chain: Promise<unknown> = Promise.resolve()

export function saveRefs(items: RefItem[]): Promise<void> {
  const run = async (): Promise<void> => {
    const text = JSON.stringify({ v: 1, items }, null, 1)
    if (!nativeFilesOk()) {
      window.localStorage.setItem(LS, text)
      return
    }
    const buf = new TextEncoder().encode(text).buffer as ArrayBuffer
    const r = await saveNative(FILE, buf, true)
    if (!r || r.name !== FILE) throw new Error('save: ' + (r ? r.name : 'null'))
    mirror(text)
  }
  const p = chain.then(run, run)
  chain = p.catch(() => undefined)
  return p
}
