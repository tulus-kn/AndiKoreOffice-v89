import { newId, type RefItem } from './refStore'
import { emptyItemMeta, itemMeta, trashItem, type Collection, type Meta } from './refMeta'
import { dropLink, hashText, idByKey, setBase, setCBase, setLibVersion, setLink, setNHash, setRBase, type SyncState } from './zotSync'
import { isDirty, merge3, pickBase, tagsFrom, withBase } from './zotMerge'
import { zotLinkAtt } from './zotConv'
import type { PullPlan } from './zotPull'

// ZSYNC-5: penerap tarik. Fungsi murni: tidak ada disk, jaringan, maupun UI.
// Aturan: server menang untuk item yang berubah di server, kecuali item itu juga diedit lokal sejak
// sync terakhir (konflik: versi lokal dibiarkan dan dihitung). Item yang dihapus di server masuk Trash.

export interface ApplyReport {
  added: number
  updated: number
  conflicts: number
  trashed: number
  collections: number
  webAtts: number
  skipped: number
  versionSaved: boolean
}

export interface ApplyOut { items: RefItem[]; meta: Meta; sync: SyncState; report: ApplyReport; touched: string[] }

export function applyPull(items0: RefItem[], meta0: Meta, sync0: SyncState, plan: PullPlan, now: number): ApplyOut {
  let s = sync0
  let m = meta0
  let items = items0.slice()
  const touched: string[] = []
  const r: ApplyReport = { added: 0, updated: 0, conflicts: 0, trashed: 0, collections: 0, webAtts: 0, skipped: plan.skipped.length, versionSaved: false }

  // 1) hapusan dari server (lampiran tautan lebih dulu, lalu item)
  plan.deletedItems.concat(plan.trashed).forEach((key) => {
    const nid = idByKey(s, 'notes', key)
    if (nid) {
      m = { ...m, notes: m.notes.map((x) => (x.id === nid ? { ...x, deleted: x.deleted || now } : x)) }
      s = dropLink(s, 'notes', nid)
      r.trashed++
      return
    }
    const aid = idByKey(s, 'atts', key)
    if (aid) {
      m = { ...m, attachments: m.attachments.map((a) => (a.id === aid ? { ...a, deleted: a.deleted || now } : a)) }
      s = dropLink(s, 'atts', aid)
      r.trashed++
      return
    }
    const id = idByKey(s, 'items', key)
    if (!id) return
    const it = items.find((x) => x.id === id)
    if (it) {
      m = trashItem(m, it, now)
      items = items.filter((x) => x.id !== id)
      r.trashed++
    }
    s = dropLink(s, 'items', id)
  })

  // 2) koleksi: beri id dulu semuanya supaya induk yang datang belakangan tetap terpetakan
  const collId: Record<string, string> = {}
  plan.collections.forEach((c) => {
    const id = idByKey(s, 'colls', c.key) || newId()
    collId[c.key] = id
    s = setLink(s, 'colls', id, c.key, c.version)
  })
  const resolve = (key: string): string => collId[key] || idByKey(s, 'colls', key)
  plan.collections.forEach((c) => {
    const id = collId[c.key]
    const col: Collection = { id, name: c.name, parent: c.parentKey ? resolve(c.parentKey) : '', deleted: 0 }
    const list = m.collections.slice()
    const i = list.findIndex((x) => x.id === id)
    if (i >= 0) list[i] = col
    else list.push(col)
    m = { ...m, collections: list }
    s = setCBase(s, id, { name: col.name, parent: col.parent })
    r.collections++
  })
  plan.deletedColls.forEach((key) => {
    const id = idByKey(s, 'colls', key)
    if (!id) return
    m = { ...m, collections: m.collections.map((c) => (c.id === id ? { ...c, deleted: c.deleted || now } : c)) }
    s = dropLink(s, 'colls', id)
  })

  // 3) item
  const rel: { id: string; keys: string[] }[] = []
  plan.items.forEach((z) => {
    let id = idByKey(s, 'items', z.key)
    const colls = z.collKeys.map(resolve).filter((x) => !!x)
    const mod = Math.min(z.modified, now)
    if (id) {
      const idx = items.findIndex((x) => x.id === id)
      if (idx < 0) {
        r.skipped++
        return
      }
      const loc = items[idx]
      const lmeta = itemMeta(m, id)
      const srvB = pickBase(z.item, z.tags, colls)
      const base = s.base[id] || null
      let next: RefItem
      let nTags = z.tags
      let nColls = colls
      if (base) {
        // gabung per kolom seperti sync Zotero: sisi yang berubah sendirian dipakai, bentrok dimenangkan server
        const g = merge3(base, pickBase(loc, lmeta.tags, lmeta.colls), srvB)
        r.conflicts += g.conflicts
        next = withBase(loc, g.merged)
        nTags = tagsFrom(g.merged.tags, lmeta.tags.concat(z.tags))
        nColls = g.merged.colls
        if (!isDirty(g.merged, srvB) && mod > 0) next.modified = mod
      } else {
        // belum ada base (item berpasangan dari sebelum patch ini): versi server utuh
        const lm = Math.max(loc.modified || 0, lmeta.modified)
        if (s.lastSync > 0 && lm > s.lastSync) r.conflicts++
        next = { ...z.item, id }
        if (mod > 0) next.modified = mod
      }
      items[idx] = next
      m = { ...m, items: { ...m.items, [id]: { ...lmeta, tags: nTags, colls: nColls } } }
      s = setBase(setLink(s, 'items', id, z.key, z.version), id, srvB)
      r.updated++
      touched.push(id)
    } else {
      id = newId()
      const next: RefItem = { ...z.item, id }
      if (mod > 0) next.modified = mod
      items.push(next)
      m = { ...m, items: { ...m.items, [id]: { ...emptyItemMeta(), tags: z.tags, colls } } }
      s = setBase(setLink(s, 'items', id, z.key, z.version), id, pickBase(z.item, z.tags, colls))
      r.added++
      touched.push(id)
    }
    rel.push({ id, keys: z.relKeys })
  })
  rel.forEach((p) => {
    const cur = itemMeta(m, p.id).related
    const srvKeys = Array.from(new Set(p.keys)).sort()
    const baseKeys = s.rbase[p.id]
    let keys = srvKeys
    if (baseKeys) {
      // gabung tiga arah per himpunan: tambahan dari sisi mana pun masuk, penghapusan dari sisi mana pun berlaku
      const locKeys = cur.map((i) => (s.items[i] ? s.items[i].key : '')).filter(Boolean)
      const B = new Set(baseKeys)
      const Lk = new Set(locKeys)
      const V = new Set(srvKeys)
      keys = Array.from(new Set(locKeys.concat(srvKeys)))
        .filter((x) => !(B.has(x) && (!Lk.has(x) || !V.has(x))))
        .sort()
    }
    const ids = keys.map((k) => idByKey(s, 'items', k)).filter((x) => !!x && x !== p.id)
    // item terkait yang belum berpasangan dengan Zotero tetap dipertahankan
    const keep = cur.filter((i) => !s.items[i] && i !== p.id && items.some((x) => x.id === i))
    const related = Array.from(new Set(ids.concat(keep)))
    m = { ...m, items: { ...m.items, [p.id]: { ...itemMeta(m, p.id), related } } }
    s = setRBase(s, p.id, srvKeys)
  })

  // 4) lampiran tautan web
  plan.webAtts.forEach((w) => {
    const pid = idByKey(s, 'items', w.parentKey)
    if (!pid) {
      r.skipped++
      return
    }
    const id = idByKey(s, 'atts', w.key) || newId()
    const a = zotLinkAtt(w.data, id, pid)
    if (!a) {
      r.skipped++
      return
    }
    const list = m.attachments.slice()
    const i = list.findIndex((x) => x.id === id)
    if (i >= 0) list[i] = a
    else list.push(a)
    m = { ...m, attachments: list }
    s = setLink(s, 'atts', id, w.key, w.version)
    r.webAtts++
  })

  // 4a) catatan: server menang kalau catatan yang sama berubah di dua sisi
  plan.notes.forEach((n) => {
    const pid = n.parentKey ? idByKey(s, 'items', n.parentKey) : ''
    if (n.parentKey && !pid) {
      r.skipped++
      return
    }
    const nid = idByKey(s, 'notes', n.key)
    const list = m.notes.slice()
    const i = nid ? list.findIndex((x) => x.id === nid) : -1
    if (i >= 0) {
      const old = list[i]
      if (old.html !== n.html && hashText(old.html) !== (s.nhash[nid] || hashText(old.html))) r.conflicts++
      list[i] = { ...old, parent: pid, html: n.html, modified: n.modified || old.modified, deleted: 0 }
      s = setNHash(setLink(s, 'notes', nid, n.key, n.version), nid, hashText(n.html))
      r.updated++
    } else {
      const id = newId()
      list.push({ id, parent: pid, html: n.html, added: n.added || now, modified: n.modified || n.added || now, deleted: 0 })
      s = setNHash(setLink(s, 'notes', id, n.key, n.version), id, hashText(n.html))
      r.added++
    }
    m = { ...m, notes: list }
  })

  // 4b) item berpasangan tanpa base: base = keadaan sekarang, supaya suntingan berikutnya terdeteksi
  Object.keys(s.items).forEach((id) => {
    if (s.base[id]) return
    const it = items.find((x) => x.id === id)
    if (!it) return
    const im = itemMeta(m, id)
    s = setBase(s, id, pickBase(it, im.tags, im.colls))
  })

  // 4c) koleksi berpasangan tanpa cbase: cbase = keadaan sekarang, supaya ganti nama atau pindah berikutnya terdeteksi
  Object.keys(s.colls).forEach((id) => {
    if (s.cbase[id]) return
    const c = m.collections.find((x) => x.id === id)
    if (!c || c.deleted) return
    s = setCBase(s, id, { name: c.name, parent: c.parent })
  })

  // 4d) item berpasangan tanpa rbase: rbase kosong, supaya relasi lokal yang belum pernah terkirim ikut terkirim
  Object.keys(s.items).forEach((id) => {
    if (!s.rbase[id]) s = setRBase(s, id, [])
  })

  // 5) versi pustaka hanya maju kalau header versinya terbaca
  if (plan.libVersion !== null) {
    s = setLibVersion(s, plan.libVersion, now)
    s = { ...s, noteSync: true }
    r.versionSaved = true
  }
  return { items, meta: m, sync: s, report: r, touched }
}
