import { zotAttachFile, FILE_SYNC_MAX } from './zotFile' // ZFILE-1
import type { RefItem } from './refStore'
import { itemMeta, type Meta } from './refMeta'
import { msToIso, refToZot } from './zotConv'
import { pickBase } from './zotMerge'
import { dropLink, hashText, setBase, setCBase, setLibVersion, setLink, setNHash, setRBase, type SyncState } from './zotSync'
import { zotDelete, zotPost } from './zotWrite'
import { relKeys, type PushPlan } from './zotPush'

// ZSYNC-12: pengirim ke Zotero. Tidak menulis ke disk. Pemanggil harus menyimpan sync dari hasilnya
// walaupun error tidak null, supaya kunci objek yang sudah terkirim tercatat dan tidak terkirim dobel.

export interface SendReport { colls: number; added: number; updated: number; atts: number; failed: number; skipped: number; errors: string[] }
export interface SendOut { sync: SyncState; report: SendReport; error: any }

export async function sendPush(userId: string, apiKey: string, items: RefItem[], meta: Meta, sync0: SyncState, plan: PushPlan, now: number): Promise<SendOut> {
  let s = sync0
  let ver: number | null = s.libVersion
  const r: SendReport = { colls: 0, added: 0, updated: 0, atts: 0, failed: 0, skipped: 0, errors: [] }
  let error: any = null
  const itemById: Record<string, RefItem> = {}
  items.forEach((x) => {
    itemById[x.id] = x
  })
  const note = (what: string, f: { code: number; message: string }): void => {
    r.failed++
    if (r.errors.length < 3) r.errors.push(what + ' ' + f.code + ' ' + f.message.slice(0, 120))
  }
  const baseOf = (id: string) => {
    const im = itemMeta(meta, id)
    return pickBase(itemById[id], im.tags, im.colls)
  }

  try {
    // 1) koleksi, per tingkat
    const inPlan = new Set(plan.colls.map((c) => c.id))
    const maxD = plan.colls.reduce((m, c) => Math.max(m, c.depth), 0)
    for (let d = 0; d <= maxD; d++) {
      if (ver === null) break
      const level = plan.colls.filter((c) => {
        if (c.depth !== d) return false
        if (c.parent && !s.colls[c.parent] && inPlan.has(c.parent)) {
          r.skipped++ // induknya belum terkirim
          return false
        }
        return true
      })
      if (!level.length) continue
      const objs = level.map((c) => {
        const o: Record<string, any> = { name: c.name }
        const pk = c.parent && s.colls[c.parent] ? s.colls[c.parent].key : ''
        if (pk) o.parentCollection = pk
        return o
      })
      const out = await zotPost(userId, apiKey, 'collections', objs, ver)
      out.sent.forEach((x) => {
        s = setLink(s, 'colls', level[x.i].id, x.key, x.version)
        s = setCBase(s, level[x.i].id, { name: level[x.i].name, parent: level[x.i].parent })
        r.colls++
      })
      out.failed.forEach((f) => note('koleksi', f))
      ver = out.libVersion
    }

    // 1b) koleksi yang diganti nama atau dipindah
    if (ver !== null && plan.dirtyColls.length > 0) {
      const objs: any[] = []
      const idx: string[] = []
      plan.dirtyColls.forEach((id) => {
        const c = meta.collections.find((x) => x.id === id)
        const l = s.colls[id]
        if (!c || !l) return
        let pk: string | false = false
        if (c.parent) {
          const pl = s.colls[c.parent]
          if (!pl) {
            r.skipped++
            return
          }
          pk = pl.key
        }
        objs.push({ key: l.key, name: c.name, parentCollection: pk })
        idx.push(id)
      })
      if (objs.length > 0) {
        const out = await zotPost(userId, apiKey, 'collections', objs, ver)
        const noteBase = (i: number): void => {
          const c = meta.collections.find((x) => x.id === idx[i])
          if (c) s = setCBase(s, c.id, { name: c.name, parent: c.parent })
        }
        out.sent.forEach((x) => {
          const l = s.colls[idx[x.i]]
          if (l) s = setLink(s, 'colls', idx[x.i], l.key, x.version)
          noteBase(x.i)
          r.updated++
        })
        out.unchanged.forEach((i) => noteBase(i))
        out.failed.forEach((f) => note('koleksi', f))
        ver = out.libVersion
      }
    }

    // 2) item baru dan item yang berubah
    if (ver !== null && (plan.newItems.length > 0 || plan.dirtyItems.length > 0)) {
      const ids = plan.newItems.concat(plan.dirtyItems)
      const nNew = plan.newItems.length
      const ctx = {
        collKey: (c: string) => (s.colls[c] ? s.colls[c].key : ''),
        itemKey: (i: string) => (s.items[i] ? s.items[i].key : ''),
        userId
      }
      const objs: any[] = []
      const idx: string[] = []
      ids.forEach((id, n) => {
        const it = itemById[id]
        if (!it) return
        const im = itemMeta(meta, id)
        const o = refToZot(it, im.tags, im.colls, [], ctx)
        if (!o) {
          r.skipped++
          return
        }
        delete o.relations // relasi belum ditangani, jangan hapus yang ada di server
        if (typeof o.accessDate === 'string' && o.accessDate) {
          const ad = o.accessDate.trim()
          if (/^\d{4}-\d{2}-\d{2}$|^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$|^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(ad)) {
            o.accessDate = ad
          } else {
            const t = new Date(ad).getTime()
            if (Number.isFinite(t)) o.accessDate = new Date(t).toISOString().slice(0, 19) + 'Z'
            else delete o.accessDate
          }
        }
        if (n >= nNew) {
          const l = s.items[id]
          if (!l) return
          o.key = l.key
          o.version = l.version
          delete o.dateAdded
        }
        objs.push(o)
        idx.push(id)
      })
      if (objs.length > 0) {
        const out = await zotPost(userId, apiKey, 'items', objs, ver)
        out.sent.forEach((x) => {
          const id = idx[x.i]
          const wasNew = !s.items[id]
          s = setBase(setLink(s, 'items', id, x.key, x.version), id, baseOf(id))
          if (wasNew) r.added++
          else r.updated++
        })
        out.unchanged.forEach((i) => {
          s = setBase(s, idx[i], baseOf(idx[i]))
        })
        out.failed.forEach((f) => {
          const it = itemById[idx[f.i]]
          note('"' + (it ? it.title : '?').slice(0, 40) + '"', f)
        })
        ver = out.libVersion
      }
    }

    // 2b) item yang dipindah ke Trash ZenRef: masuk Trash Zotero (bukan hapus permanen), pasangan dilepas
    if (ver !== null && plan.trash.length > 0) {
      const objs: any[] = []
      const idx: string[] = []
      plan.trash.forEach((id) => {
        const l = s.items[id]
        if (!l) return
        objs.push({ key: l.key, deleted: 1 })
        idx.push(id)
      })
      if (objs.length > 0) {
        const out = await zotPost(userId, apiKey, 'items', objs, ver)
        out.sent.forEach((x) => {
          s = dropLink(s, 'items', idx[x.i])
          r.updated++
        })
        out.unchanged.forEach((i) => {
          s = dropLink(s, 'items', idx[i])
        })
        out.failed.forEach((f) => note('trash', f))
        ver = out.libVersion
      }
    }

    // 2c) koleksi yang dihapus di ZenRef: hapus di Zotero (item di dalamnya tetap ada di pustaka)
    if (ver !== null && plan.delColls.length > 0) {
      const keys: string[] = []
      const ids: string[] = []
      plan.delColls.forEach((id) => {
        const l = s.colls[id]
        if (l) {
          keys.push(l.key)
          ids.push(id)
        }
      })
      if (keys.length > 0) {
        const out = await zotDelete(userId, apiKey, 'collections', keys, ver)
        out.deleted.forEach((k) => {
          const id = ids[keys.indexOf(k)]
          if (id) s = dropLink(s, 'colls', id)
          r.updated++
        })
        ver = out.libVersion
      }
    }

    // 2d) relasi item terkait (Related) yang berbeda dari keadaan sync terakhir
    if (ver !== null) {
      const rk = relKeys(items, meta, s)
      const objs: any[] = []
      const idx: string[] = []
      Object.keys(rk).forEach((id) => {
        const b = s.rbase[id] || []
        if (rk[id].length === b.length && rk[id].every((k, n) => k === b[n])) return
        const l = s.items[id]
        if (!l) return
        const urls = rk[id].map((k) => 'http://zotero.org/users/' + userId + '/items/' + k)
        objs.push({ key: l.key, relations: urls.length === 0 ? {} : { 'dc:relation': urls.length === 1 ? urls[0] : urls } })
        idx.push(id)
      })
      if (objs.length > 0) {
        const out = await zotPost(userId, apiKey, 'items', objs, ver)
        out.sent.forEach((x) => {
          s = setRBase(s, idx[x.i], rk[idx[x.i]])
          r.updated++
        })
        out.unchanged.forEach((i) => {
          s = setRBase(s, idx[i], rk[idx[i]])
        })
        out.failed.forEach((f) => note('related', f))
        ver = out.libVersion
      }
    }

    // 2e) catatan: baru, berubah, atau dihapus (dihapus = masuk Trash Zotero)
    if (ver !== null) {
      const objs: any[] = []
      const idx: string[] = []
      const kind: ('new' | 'upd' | 'del')[] = []
      meta.notes.forEach((n) => {
        const l = s.notes[n.id]
        if (n.deleted) {
          if (l) {
            objs.push({ key: l.key, deleted: 1 })
            idx.push(n.id)
            kind.push('del')
          }
          return
        }
        if (!l) {
          let pk = ''
          if (n.parent) {
            const pl = s.items[n.parent]
            if (!itemById[n.parent] || !pl) {
              r.skipped++
              return
            }
            pk = pl.key
          }
          const o: Record<string, any> = { itemType: 'note', note: n.html, tags: [], collections: [], relations: {} }
          if (pk) o.parentItem = pk
          if (n.added > 0) o.dateAdded = msToIso(n.added)
          objs.push(o)
          idx.push(n.id)
          kind.push('new')
          return
        }
        if (hashText(n.html) !== (s.nhash[n.id] || '')) {
          objs.push({ key: l.key, note: n.html })
          idx.push(n.id)
          kind.push('upd')
        }
      })
      if (objs.length > 0) {
        const htmlOf = (id: string): string => {
          const n = meta.notes.find((x) => x.id === id)
          return n ? n.html : ''
        }
        const out = await zotPost(userId, apiKey, 'items', objs, ver)
        out.sent.forEach((x) => {
          const id = idx[x.i]
          if (kind[x.i] === 'del') s = dropLink(s, 'notes', id)
          else s = setNHash(setLink(s, 'notes', id, x.key, x.version), id, hashText(htmlOf(id)))
          if (kind[x.i] === 'new') r.added++
          else r.updated++
        })
        out.unchanged.forEach((i) => {
          if (kind[i] === 'del') s = dropLink(s, 'notes', idx[i])
          else s = setNHash(s, idx[i], hashText(htmlOf(idx[i])))
        })
        out.failed.forEach((f) => note('catatan', f))
        ver = out.libVersion
      }
    }

    // 3) lampiran tautan web
    if (ver !== null && plan.webAtts.length > 0) {
      const objs: any[] = []
      const idx: string[] = []
      plan.webAtts.forEach((aid) => {
        const a = meta.attachments.find((x) => x.id === aid)
        if (!a) return
        const p = s.items[a.parent]
        if (!p) {
          r.skipped++
          return
        }
        objs.push({ itemType: 'attachment', linkMode: 'linked_url', parentItem: p.key, title: a.title || a.url, url: a.url, contentType: '', tags: [], relations: {} })
        idx.push(aid)
      })
      if (objs.length > 0) {
        const out = await zotPost(userId, apiKey, 'items', objs, ver)
        out.sent.forEach((x) => {
          s = setLink(s, 'atts', idx[x.i], x.key, x.version)
          r.atts++
        })
        out.failed.forEach((f) => note('lampiran', f))
        ver = out.libVersion
      }
    }

    // 4) ZFILE-1: lampiran berkas PDF (unggah tiga langkah). Berkas di atas batas ukuran dilewati.
    for (const aid of plan.fileAtts || []) {
      if (ver === null) break
      const a = meta.attachments.find((x) => x.id === aid)
      if (!a) continue
      const p = s.items[a.parent]
      if (!p || a.size > FILE_SYNC_MAX) {
        r.skipped++
        continue
      }
      const up = await zotAttachFile(userId, apiKey, p.key, a, ver)
      ver = up.libVersion
      if (up.ok) {
        s = setLink(s, 'atts', aid, up.key, up.version)
        r.atts++
      } else {
        note('berkas', { code: 0, message: a.title + ': ' + up.error })
      }
    }
  } catch (e) {
    error = e
  }

  // versi pustaka maju hanya kalau semua tulisan yang berhasil memberi versi yang terbaca
  if (ver !== null && ver !== sync0.libVersion) s = setLibVersion(s, ver, now)
  return { sync: s, report: r, error }
}
