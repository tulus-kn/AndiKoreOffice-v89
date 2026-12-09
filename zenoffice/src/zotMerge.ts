import type { Tag } from './refMeta'

// ZSYNC-10b: penggabungan tiga arah per kolom, seperti sync Zotero 5. Murni, belum dipanggil siapa pun.
// base = keadaan item saat sync terakhir, loc = keadaan lokal sekarang, srv = versi dari server.
// Kolom yang hanya berubah di satu sisi dipakai. Kolom yang berubah di dua sisi ke nilai berbeda: server menang (dihitung konflik).
// Tag dan koleksi digabung sebagai himpunan: tambahan dari sisi mana pun masuk, penghapusan dari sisi mana pun berlaku.

export interface RefLike {
  type: string
  title: string
  author: string
  year: string
  container: string
  publisher: string
  volume: string
  issue: string
  pages: string
  url: string
  creators?: Record<string, string>
  fields?: Record<string, string>
}

const SCALARS = ['type', 'title', 'author', 'year', 'container', 'publisher', 'volume', 'issue', 'pages', 'url'] as const
export type ScalarKey = (typeof SCALARS)[number]
export type Base = Record<ScalarKey, string> & { creators: Record<string, string>; fields: Record<string, string>; tags: string[]; colls: string[] }

const uniq = (a: string[]): string[] => Array.from(new Set(a.filter(Boolean))).sort()

function cleanMap(o: Record<string, string> | undefined): Record<string, string> {
  const out: Record<string, string> = {}
  const src = o || {}
  Object.keys(src).forEach((k) => {
    if (src[k]) out[k] = src[k]
  })
  return out
}

export function pickBase(item: RefLike, tags: Tag[], colls: string[]): Base {
  const sc = {} as Record<ScalarKey, string>
  SCALARS.forEach((k) => {
    sc[k] = String(item[k] || '')
  })
  return { ...sc, creators: cleanMap(item.creators), fields: cleanMap(item.fields), tags: uniq(tags.map((g) => g.t)), colls: uniq(colls) }
}

const pairs = (o: Record<string, string>): string[][] => Object.keys(o).sort().map((k) => [k, o[k]])
const canon = (b: Base): string => JSON.stringify([SCALARS.map((k) => b[k]), pairs(b.creators), pairs(b.fields), uniq(b.tags), uniq(b.colls)])

// Item dianggap berubah lokal kalau berbeda dari base. Tanpa base: dianggap tidak berubah (tidak ada yang bisa dibandingkan).
export function isDirty(cur: Base, base: Base | null): boolean {
  return base ? canon(cur) !== canon(base) : false
}

function m3(b: string, l: string, v: string): { val: string; conf: boolean } {
  if (l === v) return { val: v, conf: false }
  if (b === l) return { val: v, conf: false }
  if (b === v) return { val: l, conf: false }
  return { val: v, conf: true }
}

function mapMerge(b: Record<string, string>, l: Record<string, string>, v: Record<string, string>): { out: Record<string, string>; conf: number } {
  const out: Record<string, string> = {}
  let conf = 0
  const keys = uniq(Object.keys(b).concat(Object.keys(l), Object.keys(v)))
  keys.forEach((k) => {
    const r = m3(b[k] || '', l[k] || '', v[k] || '')
    if (r.val) out[k] = r.val
    if (r.conf) conf++
  })
  return { out, conf }
}

function setMerge(b: string[], l: string[], v: string[]): string[] {
  const B = new Set(b)
  const L = new Set(l)
  const V = new Set(v)
  return uniq(l.concat(v)).filter((x) => !(B.has(x) && (!L.has(x) || !V.has(x))))
}

export function merge3(base: Base, loc: Base, srv: Base): { merged: Base; conflicts: number } {
  let conflicts = 0
  const sc = {} as Record<ScalarKey, string>
  SCALARS.forEach((k) => {
    const r = m3(base[k], loc[k], srv[k])
    sc[k] = r.val
    if (r.conf) conflicts++
  })
  const c = mapMerge(base.creators, loc.creators, srv.creators)
  const f = mapMerge(base.fields, loc.fields, srv.fields)
  conflicts += c.conf + f.conf
  return {
    merged: { ...sc, creators: c.out, fields: f.out, tags: setMerge(base.tags, loc.tags, srv.tags), colls: setMerge(base.colls, loc.colls, srv.colls) },
    conflicts
  }
}

// Menaruh kolom hasil gabungan ke item (id, added, modified, dan sisanya dari item tetap).
export function withBase<T extends RefLike>(item: T, b: Base): T {
  const out: any = { ...item, creators: { ...b.creators }, fields: { ...b.fields } }
  SCALARS.forEach((k) => {
    out[k] = b[k]
  })
  return out as T
}

// Nama tag hasil gabungan -> objek Tag. Bendera auto diambil dari pool (tag lokal dan server), bawaannya false.
export function tagsFrom(names: string[], pool: Tag[]): Tag[] {
  return names.map((t) => {
    const f = pool.find((g) => g.t === t)
    return { t, auto: f ? f.auto : false }
  })
}
