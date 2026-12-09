import type { RefItem } from './refStore'

// ZRTF-2: pemindai sitasi RTF {Smith, 2009}. Modul murni, tanpa UI.
export interface RtfPart { author: string; etal: boolean; year: string; pages: string; title: string; key: string }
export interface RtfCite { raw: string; start: number; end: number; parts: RtfPart[] }
export type RtfState = 'mapped' | 'unmapped' | 'ambiguous'
export interface RtfHit { part: RtfPart; state: RtfState; items: string[]; count: number }
export interface RtfScanOut { cites: RtfCite[]; hits: RtfHit[] }

const CP: Record<number, string> = { 0x80: '€', 0x85: '…', 0x91: '‘', 0x92: '’', 0x93: '“', 0x94: '”', 0x96: '–', 0x97: '—' }

export function rtfText(s: string): string {
  return s
    .replace(/\\u(-?\d+)\??/g, (_m, n) => {
      let c = parseInt(n, 10)
      if (c < 0) c += 65536
      return String.fromCharCode(c)
    })
    .replace(/\\'([0-9a-fA-F]{2})/g, (_m, h) => {
      const c = parseInt(h, 16)
      return CP[c] || String.fromCharCode(c)
    })
    .replace(/\\(?:par|line|tab)\b ?/g, ' ')
    .replace(/\\[a-zA-Z]+-?\d* ?/g, '')
    .replace(/\\([\\{}])/g, '$1')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function norm(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u02b0-\u02ff'’‘]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '')
}

function surnames(a: string): string[] {
  return a
    .split(/;|&|\band\b|\bdan\b/i)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const c = p.indexOf(',')
      const w = c >= 0 ? p.slice(0, c) : p.split(/\s+/).pop() || ''
      return norm(w)
    })
    .filter(Boolean)
}

function parsePart(t: string): RtfPart | null {
  let s = t.trim()
  if (!s) return null
  let title = ''
  s = s.replace(/["“”]([^"“”]+)["“”]/, (_m, x: string) => {
    title = x.replace(/[,\s]+$/, '').trim()
    return ''
  })
  const tk = s.split(',').map((x) => x.trim()).filter(Boolean)
  const yi = tk.findIndex((x) => /^\d{4}[a-z]?$/i.test(x) || /^n\.?d\.?$/i.test(x))
  if (yi < 0) return null
  const ym = tk[yi].match(/^(\d{4})/)
  const year = ym ? ym[1] : ''
  let author = tk.slice(0, yi).join(', ')
  const etal = /(^|,?\s)et al\.?$/i.test(author)
  author = author.replace(/,?\s*et al\.?$/i, '').trim()
  if (!author && !title) return null
  const pages = tk.slice(yi + 1).join(', ')
  const key = norm(author) + '|' + year + '|' + norm(title)
  return { author, etal, year, pages, title, key }
}

export function extractCites(rtf: string): RtfCite[] {
  const out: RtfCite[] = []
  const re = /\\\{([^{}]*?)\\\}/g
  let m: RegExpExecArray | null
  while ((m = re.exec(rtf))) {
    const body = rtfText(m[1])
    let start = m.index
    const parts: RtfPart[] = []
    if (/^\d{4}[a-z]?$/i.test(body)) {
      const back = rtf.slice(Math.max(0, start - 80), start)
      const b = back.match(/(\p{Lu}[^\s\\{}]*(?:\s+(?:and|&|dan)\s+\p{Lu}[^\s\\{}]*)?)\s*$/u)
      if (b && b.index !== undefined) {
        start -= back.length - b.index
        const p = parsePart(b[1] + ', ' + body)
        if (p) parts.push(p)
      }
    } else {
      body.split(';').forEach((x) => {
        const p = parsePart(x)
        if (p) parts.push(p)
      })
    }
    if (parts.length) out.push({ raw: rtf.slice(start, m.index + m[0].length), start, end: m.index + m[0].length, parts })
  }
  return out
}

export function matchPart(p: RtfPart, items: RefItem[]): string[] {
  const cs = surnames(p.author)
  const t = norm(p.title)
  if (!cs.length) return []
  const pass = (eq: (i: string, c: string) => boolean) =>
    items
      .filter((it) => {
        if (p.year && String(it.year || '').slice(0, 4) !== p.year) return false
        const is = surnames(String(it.author || ''))
        if (!cs.every((c) => is.some((i) => eq(i, c)))) return false
        if (t && norm(String(it.title || '')).indexOf(t) < 0) return false
        return true
      })
      .map((it) => it.id)
  const a = pass((i, c) => i === c)
  return a.length ? a : pass((i, c) => i.endsWith(c))
}

export function scanRtf(rtf: string, items: RefItem[]): RtfScanOut {
  const cites = extractCites(rtf)
  const map = new Map<string, RtfHit>()
  for (const c of cites) {
    for (const p of c.parts) {
      const h = map.get(p.key)
      if (h) {
        h.count++
        continue
      }
      const ids = matchPart(p, items)
      map.set(p.key, { part: p, state: ids.length === 0 ? 'unmapped' : ids.length === 1 ? 'mapped' : 'ambiguous', items: ids, count: 1 })
    }
  }
  return { cites, hits: Array.from(map.values()) }
}
