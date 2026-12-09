import { parseDoi, fetchDoi } from './refDoi'
import { parseIsbn, fetchIsbn } from './refIsbn'
import type { Imported } from './refImport'
import { newId, type RefItem } from './refStore'

// ZID-1: logika Add by identifier (salinan doDoi di RefPage, tanpa state). DOI, ISBN, dan tautan doi.org, satu per baris.
export interface IdentRun { fresh: RefItem[]; dup: number; miss: number; badIsbn: number; net: boolean; none: boolean }

export async function runIdents(text: string, items: RefItem[]): Promise<IdentRun> {
  const seen: Record<string, number> = {}
  const ids: { isbn: boolean; v: string }[] = []
  let badIsbn = 0
  text.split(/\n+/).forEach((ln) => {
    let hit = false
    ln.split(/\s+/).forEach((tk) => {
      const d = parseDoi(tk)
      if (!d) return
      hit = true
      const k = 'd' + d.toLowerCase()
      if (!seen[k]) { seen[k] = 1; ids.push({ isbn: false, v: d }) }
    })
    if (hit) return
    const b = parseIsbn(ln)
    if (b) {
      const k = 'i' + b
      if (!seen[k]) { seen[k] = 1; ids.push({ isbn: true, v: b }) }
      return
    }
    const m = /^\s*(?:isbn(?:-?1[03])?\s*[:=]?\s*)?([0-9][0-9\- ]*[0-9Xx])\s*$/i.exec(ln)
    const n = m ? m[1].replace(/[\- ]/g, '').length : 0
    if (n === 10 || n === 13) badIsbn++
  })
  if (!ids.length) return { fresh: [], dup: 0, miss: 0, badIsbn, net: false, none: true }
  const key = (a: { title: string; author: string; year: string }): string =>
    [a.title, a.author, a.year].join('|').toLowerCase().replace(/\s+/g, ' ').trim()
  const have: Record<string, number> = {}
  const urls: Record<string, number> = {}
  items.forEach((x) => {
    have[key(x)] = 1
    if (x.url) urls[x.url.toLowerCase()] = 1
  })
  const fresh: RefItem[] = []
  let dup = 0
  let miss = 0
  let net = false
  const now = Date.now()
  for (const id of ids) {
    let x: Imported
    try {
      x = await (id.isbn ? fetchIsbn(id.v) : fetchDoi(id.v))
    } catch (e: any) {
      const m = String((e && e.message) || e)
      if (m === 'notfound' || m === 'format') { miss++; continue }
      console.warn('ZID fetch', e)
      net = true
      break
    }
    if (!x.title && !x.author) { miss++; continue }
    const k = key(x)
    const u = x.url.toLowerCase()
    if (have[k] || (u && urls[u])) { dup++; continue }
    have[k] = 1
    if (u) urls[u] = 1
    fresh.push({ id: newId(), ...x, added: now })
  }
  return { fresh, dup, miss, badIsbn, net, none: false }
}
