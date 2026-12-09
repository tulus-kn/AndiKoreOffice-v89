import type { RefItem } from './refStore'
import { ZTYPES, ZCSL, type ZType } from './refSchema' // REF11-4d

// REF10c-1, REF11-4d: ekspor pustaka ke CSL JSON memakai pemetaan resmi ZCSL (bisa diimpor Zotero lewat File > Import).
export interface CslName { family?: string; given?: string; literal?: string }
export interface CslItem {
  id: string
  type: string
  title: string
  [k: string]: any
}

function names(s: string): CslName[] {
  const out: CslName[] = []
  for (const raw of s.split(';')) {
    const p = raw.trim()
    if (!p) continue
    const i = p.indexOf(',')
    if (i < 0) { out.push({ literal: p }); continue }
    const fam = p.slice(0, i).trim()
    const giv = p.slice(i + 1).trim()
    if (fam && giv) out.push({ family: fam, given: giv })
    else out.push({ literal: p.replace(/,/g, ' ').replace(/\s+/g, ' ').trim() })
  }
  return out
}

const TO_Z: Record<string, string> = { 'article-journal': 'journalArticle', chapter: 'bookSection' }

function zdef(t: string): ZType | undefined {
  const z = TO_Z[t] || t
  return ZTYPES.find((e) => e.id === z)
}

// id jenis Zotero -> jenis CSL (kebalikan ZCSL.types)
const REV: Record<string, string> = (() => {
  const o: Record<string, string> = {}
  const t = ZCSL.types as Record<string, string[]>
  Object.keys(t).forEach((c) => {
    (Array.isArray(t[c]) ? t[c] : []).forEach((z) => { if (!o[z]) o[z] = c })
  })
  return o
})()

function fieldVal(x: RefItem, z: ZType | undefined, id: string): string {
  if (!z) return ''
  const fl = x.fields || {}
  for (const e of z.fields) {
    if (e.f === id || e.base === id) {
      const v = (fl[e.f] || '').trim()
      if (v) return v
    }
  }
  return ''
}

function dparts(s: string): number[] {
  const m = /^(\d{4})(?:[\/-](\d{1,2}))?(?:[\/-](\d{1,2}))?/.exec((s || '').trim())
  if (!m) return []
  const out = [parseInt(m[1], 10)]
  if (m[2]) {
    out.push(parseInt(m[2], 10))
    if (m[3]) out.push(parseInt(m[3], 10))
  }
  return out
}

const CORE_V: Record<string, number> = { title: 1, 'container-title': 1, publisher: 1, volume: 1, issue: 1, page: 1, URL: 1 }

export function toCsl(x: RefItem): CslItem {
  const z = zdef(x.type)
  const o: CslItem = { id: x.id, type: REV[z ? z.id : ''] || 'document', title: x.title }

  const nm = ZCSL.names as Record<string, string>
  const cts = z && z.creators.length ? z.creators : ['author']
  const acc: Record<string, CslName[]> = {}
  cts.forEach((c, i) => {
    const l = names(i === 0 ? x.author : (x.creators && x.creators[c]) || '')
    if (!l.length) return
    const key = nm[c] || 'contributor'
    acc[key] = (acc[key] || []).concat(l)
  })
  Object.keys(acc).forEach((k) => { o[k] = acc[k] })

  const dt = ((ZCSL.fields as any).date || {}) as Record<string, any>
  Object.keys(dt).forEach((v) => {
    const ids: string[] = Array.isArray(dt[v]) ? dt[v] : [dt[v]]
    for (const id of ids) {
      let s = fieldVal(x, z, id)
      if (!s && id === 'date') s = x.year
      const p = dparts(s)
      if (p.length) { o[v] = { 'date-parts': [p] }; break }
    }
  })
  if (!o.issued) {
    const y = dparts(x.year)
    if (y.length) o.issued = { 'date-parts': [y] }
  }

  if (x.container) o['container-title'] = x.container
  if (x.publisher) o.publisher = x.publisher
  if (x.volume) o.volume = x.volume
  if (x.issue) o.issue = x.issue
  if (x.pages) o.page = x.pages.replace(/\s*[\u2013\u2014]\s*/g, '-')
  if (x.url) o.URL = x.url

  const text = ((ZCSL.fields as any).text || {}) as Record<string, string[]>
  Object.keys(text).forEach((v) => {
    if (CORE_V[v] || o[v]) return
    const cands = Array.isArray(text[v]) ? text[v] : []
    for (const id of cands) {
      const s = fieldVal(x, z, id)
      if (s) { o[v] = s; break }
    }
  })
  if (!o.DOI && x.url) {
    const m = /^https?:\/\/(?:dx\.)?doi\.org\/(10\.\d{4,9}\/\S+)$/i.exec(x.url.trim())
    if (m) o.DOI = m[1]
  }
  return o
}

export function toCslJson(items: RefItem[]): string {
  return JSON.stringify(items.map(toCsl), null, 2)
}
