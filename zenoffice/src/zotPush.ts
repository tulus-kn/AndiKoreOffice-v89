import type { RefItem } from './refStore'
import { itemMeta, type Collection, type Meta } from './refMeta'
import { refToZot } from './zotConv'
import { isDirty, pickBase } from './zotMerge'
import { hashText, type SyncState } from './zotSync'

// ZSYNC-11: perencana kirim. Murni: tanpa jaringan dan tanpa menulis ke disk. Hanya menyusun daftar id.
// Objek JSON Zotero dibuat saat pengiriman (patch berikutnya), karena kunci koleksi dan item baru baru ada setelah server membalas.
// Belum ditangani: ganti nama atau pindah koleksi, item terkait, penghapusan dan Trash, pemulihan dari Trash.

export interface PushColl { id: string; name: string; parent: string; depth: number }
export interface PushPlan {
  colls: PushColl[] // koleksi baru, induk lebih dulu (depth naik)
  newItems: string[] // id item yang belum berpasangan
  dirtyItems: string[] // id item berpasangan yang berbeda dari base
  webAtts: string[] // id lampiran tautan web yang belum berpasangan
  fileAtts?: string[] // ZFILE-1: id lampiran berkas PDF yang belum berpasangan
  skipped: number // item berjenis tidak dikenal skema Zotero
  trash: string[] // id item di Trash ZenRef yang punya pasangan Zotero
  dirtyColls: string[] // id koleksi berpasangan yang diganti nama atau dipindah
  delColls: string[] // id koleksi berpasangan yang dihapus di ZenRef
  relDirty: boolean // ada relasi Related yang berbeda dari rbase
  noteWork: number // jumlah catatan yang perlu dikirim
}

// Kunci Zotero item terkait per item berpasangan, dua arah (A ke B dan B ke A), terurut. Hanya item hidup yang berpasangan.
export function relKeys(items: RefItem[], meta: Meta, s: SyncState): Record<string, string[]> {
  const live = new Set(items.map((x) => x.id))
  const sym: Record<string, Set<string>> = {}
  const add = (a: string, b: string): void => {
    ;(sym[a] = sym[a] || new Set<string>()).add(b)
  }
  items.forEach((it) => {
    itemMeta(meta, it.id).related.forEach((r) => {
      if (r === it.id || !live.has(r)) return
      add(it.id, r)
      add(r, it.id)
    })
  })
  const out: Record<string, string[]> = {}
  Object.keys(s.items).forEach((id) => {
    if (!live.has(id)) return
    const ks = Array.from(sym[id] || []).filter((i) => !!s.items[i]).map((i) => s.items[i].key)
    out[id] = Array.from(new Set(ks)).sort()
  })
  return out
}

export function planPush(items: RefItem[], meta: Meta, sync: SyncState, touched: string[]): PushPlan {
  const pulled = new Set(touched)
  const ctx = { collKey: () => '', itemKey: () => '', userId: sync.userId }

  const live = meta.collections.filter((c) => !c.deleted)
  const byId: Record<string, Collection> = {}
  live.forEach((c) => {
    byId[c.id] = c
  })
  const depthOf = (c: Collection): number => {
    let d = 0
    let p = c.parent ? byId[c.parent] : undefined
    while (p && !sync.colls[p.id] && d < 50) {
      d++
      p = p.parent ? byId[p.parent] : undefined
    }
    return d
  }
  const colls: PushColl[] = live
    .filter((c) => !sync.colls[c.id])
    .map((c) => ({ id: c.id, name: c.name, parent: c.parent, depth: depthOf(c) }))
    .sort((a, b) => a.depth - b.depth)

  const newItems: string[] = []
  const dirtyItems: string[] = []
  let skipped = 0
  items.forEach((it) => {
    const im = itemMeta(meta, it.id)
    if (!refToZot(it, im.tags, im.colls, [], ctx)) {
      skipped++
      return
    }
    if (!sync.items[it.id]) {
      newItems.push(it.id)
      return
    }
    if (pulled.has(it.id)) return
    if (isDirty(pickBase(it, im.tags, im.colls), sync.base[it.id] || null)) dirtyItems.push(it.id)
  })

  const have = new Set(items.map((x) => x.id))
  const webAtts = meta.attachments
    .filter((a) => a.kind === 'web' && !a.deleted && !!a.url && !sync.atts[a.id] && have.has(a.parent))
    .map((a) => a.id)

  const fileAtts = meta.attachments
    .filter((a) => a.kind === 'file' && !a.deleted && !!a.path && /\.pdf$/i.test(a.path) && !sync.atts[a.id] && have.has(a.parent))
    .map((a) => a.id)

  const trash = meta.trash.map((e) => e.item.id).filter((id) => !!sync.items[id])

  const dirtyColls = live
    .filter((c) => {
      const b = sync.cbase[c.id]
      return !!sync.colls[c.id] && !!b && (b.name !== c.name || b.parent !== c.parent)
    })
    .map((c) => c.id)
  // koleksi yang dihapus: hanya yang induknya tidak ikut dihapus (server menghapus anaknya sekalian) dan tanpa anak hidup yang berpasangan
  const deletedIds = new Set(meta.collections.filter((c) => !!c.deleted).map((c) => c.id))
  const delColls = meta.collections
    .filter((c) => !!c.deleted && !!sync.colls[c.id] && !(c.parent && deletedIds.has(c.parent)))
    .filter((c) => !live.some((k) => k.parent === c.id && !!sync.colls[k.id]))
    .map((c) => c.id)

  const rk = relKeys(items, meta, sync)
  const relDirty = Object.keys(rk).some((id) => {
    const b = sync.rbase[id] || []
    return rk[id].length !== b.length || rk[id].some((k, n) => k !== b[n])
  })

  const noteWork = meta.notes.filter((n) => {
    const l = sync.notes[n.id]
    if (n.deleted) return !!l
    if (!l) return !n.parent || items.some((i) => i.id === n.parent)
    return hashText(n.html) !== (sync.nhash[n.id] || '')
  }).length

  return { colls, newItems, dirtyItems, webAtts, fileAtts, skipped, trash, dirtyColls, delColls, relDirty, noteWork }
}
