import { ZTYPES } from './refSchema'
import type { RefItem } from './refStore'

// ZUI-5: salinan logika pemetaan RefPage.tsx (REF11-3). Kalau RefPage berubah, berkas ini harus ikut diperiksa.
export type CoreKey = 'title' | 'year' | 'container' | 'publisher' | 'volume' | 'issue' | 'pages' | 'url'
export interface FDef { f: string; col: CoreKey | '' }

const TO_Z: Record<string, string> = { 'article-journal': 'journalArticle', chapter: 'bookSection' }
const CORE: Record<string, CoreKey> = { title: 'title', date: 'year', publicationTitle: 'container', publisher: 'publisher', volume: 'volume', issue: 'issue', pages: 'pages', url: 'url' }
export const MULTI = ['abstractNote', 'extra']

export function zid(t: string): string {
  return TO_Z[t] || t
}

function yr4(s: string): string {
  const m = /(\d{4})/.exec(s)
  return m ? m[1] : ''
}

export function defsOf(t: string): FDef[] {
  const z = ZTYPES.find((x) => x.id === zid(t))
  const used: Record<string, number> = {}
  const out: FDef[] = (z ? z.fields : []).map((e) => {
    const k = CORE[e.base || e.f]
    let col: CoreKey | '' = ''
    if (k && !used[k]) { used[k] = 1; col = k }
    return { f: e.f, col }
  })
  if (!out.some((d) => d.f === 'title')) out.unshift({ f: 'title', col: 'title' })
  return out
}

export function credsOf(t: string): string[] {
  const z = ZTYPES.find((x) => x.id === zid(t))
  return z && z.creators.length ? z.creators : ['author']
}

export function valueOf(x: RefItem, d: FDef): string {
  const fl = x.fields || {}
  return d.col === 'year' ? (fl[d.f] || x.year) : d.col ? x[d.col] : (fl[d.f] || '')
}

// Satu kolom diubah; aturan simpan sama dengan submit() di RefPage.tsx.
export function withValue(x: RefItem, d: FDef, raw: string): RefItem {
  const v = raw.trim()
  const next: RefItem = { ...x, fields: { ...(x.fields || {}) } }
  const fl = next.fields as Record<string, string>
  if (d.col) next[d.col] = d.col === 'year' ? yr4(v) : v
  if (!d.col || d.col === 'year') {
    if (v) fl[d.f] = v
    else delete fl[d.f]
  }
  return next
}

// ZUI-8: kebalikan zid(): id skema Zotero ke id lama yang dipakai RefPage (journalArticle -> article-journal, bookSection -> chapter).
const FROM_Z: Record<string, string> = { journalArticle: 'article-journal', bookSection: 'chapter' }
export function fromZ(id: string): string {
  return FROM_Z[id] || id
}
