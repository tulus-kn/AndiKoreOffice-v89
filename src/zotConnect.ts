// ZCONN-4: menerima item dari Zotero Connector (lewat plugin native ZotConnector) dan mengubahnya ke ZotIn
import { zotToRef } from './zotConv'
import type { ZotIn } from './zotConv'
import { newId, type RefItem } from './refStore'

export interface ConnIn {
  zin: ZotIn
  uri: string
  sessionID: string
  collId?: string // P7: koleksi tujuan dari dialog plugin
}

function cap(): any {
  const c = (window as any).Capacitor
  if (!c || typeof c.nativePromise !== 'function') return null
  if (typeof c.isNativePlatform === 'function' && !c.isNativePlatform()) return null
  return c
}

// Ambil semua isi saveItems yang menunggu di antrean native (teks JSON mentah).
export async function takeConnectorRaw(): Promise<string[]> {
  const c = cap()
  if (!c) return []
  try {
    const r = await c.nativePromise('ZotConnector', 'take', {})
    return Array.isArray(r && r.items) ? r.items.map((x: any) => String(x)) : []
  } catch {
    return []
  }
}

// ZCONN-6: kunci pembanding untuk mendeteksi item yang sudah ada
const nz = (s: string): string => s.toLowerCase().replace(/\s+/g, ' ').trim()

function keysOf(it: RefItem): string[] {
  const k: string[] = []
  const doi = nz(String((it.fields && it.fields.DOI) || '')).replace(/^https?:\/\/(dx\.)?doi\.org\//, '')
  if (doi) k.push('d:' + doi)
  const url = nz(it.url || '').replace(/^https?:\/\//, '').replace(/\/+$/, '')
  if (url) k.push('u:' + url)
  const ex = String((it.fields && it.fields.extra) || (it as any).extra || '') // ZSHM-DUP
  const sh = /Shamela book:\s*(\d+)/.exec(ex)
  if (sh) k.push('s:' + sh[1])
  const t = nz(it.title || '')
  if (t && it.year) k.push('t:' + t + '|' + it.year)
  return k
}

export function connDedupe(batch: ConnIn[], existing: RefItem[]): ConnIn[] {
  const seen = new Set<string>()
  existing.forEach((it) => keysOf(it).forEach((k) => seen.add(k)))
  const out: ConnIn[] = []
  batch.forEach((b) => {
    const ks = keysOf(b.zin.item)
    if (ks.some((k) => seen.has(k))) return
    ks.forEach((k) => seen.add(k))
    out.push(b)
  })
  return out
}

// Isi saveItems -> daftar item ZenRef. Jenis yang bukan item pustaka (attachment, note) dilewati.
export function parseSaveItems(raw: string): ConnIn[] {
  let j: any
  try {
    j = JSON.parse(raw)
  } catch {
    return []
  }
  const out: ConnIn[] = []
  const now = new Date().toISOString()
  const arr: any[] = j && Array.isArray(j.items) ? j.items : []
  for (const it of arr) {
    if (!it || typeof it !== 'object') continue
    const d: any = Object.assign({}, it)
    d.dateAdded = now
    d.dateModified = now
    if (d.accessDate === 'CURRENT_TIMESTAMP') d.accessDate = now
    const zin = zotToRef(d, newId())
    if (zin) out.push({ zin, uri: String(j.uri || ''), sessionID: String(j.sessionID || ''), collId: String(j.collId || '') })
  }
  return out
}

// ZCONN-8: minta notifikasi native (hasil simpan dari connector)
export async function connectorNotify(title: string, text: string): Promise<void> {
  const c = cap()
  if (!c) return
  try {
    await c.nativePromise('ZotConnector', 'notify', { title, text })
  } catch {
    /* notifikasi bersifat tambahan, abaikan galat */
  }
}

// ZCONN-13: updateSession dari popup connector dan daftar koleksi tujuan
export async function takeConnectorUpdates(): Promise<string[]> {
  const c = cap()
  if (!c) return []
  try {
    const r = await c.nativePromise('ZotConnector', 'takeUpdates', {})
    return Array.isArray(r && r.updates) ? r.updates.map((x: any) => String(x)) : []
  } catch {
    return []
  }
}

export async function pushConnectorTargets(json: string): Promise<void> {
  const c = cap()
  if (!c) return
  try {
    await c.nativePromise('ZotConnector', 'setTargets', { json })
  } catch {
    /* abaikan */
  }
}
