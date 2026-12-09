import type { Imported } from './refImport'
import { ZTYPES } from './refSchema' // REF11-4e

// REF10e-1: impor lewat ISBN (Open Library). Pemetaan murni + satu fungsi fetch.
function ck10(d: string): boolean {
  let s = 0
  for (let i = 0; i < 10; i++) {
    const c = d.charAt(i)
    s += (c === 'X' ? 10 : c.charCodeAt(0) - 48) * (10 - i)
  }
  return s % 11 === 0
}

function ck13(d: string): boolean {
  let s = 0
  for (let i = 0; i < 13; i++) s += (d.charCodeAt(i) - 48) * (i % 2 ? 3 : 1)
  return s % 10 === 0
}

// Mengembalikan ISBN-10 atau ISBN-13 polos (tanpa tanda hubung) kalau valid, kalau tidak string kosong.
export function parseIsbn(input: string): string {
  const t = String(input || '').replace(/^\s*isbn(?:-?1[03])?\s*[:=]?\s*/i, '').trim()
  if (!/^[0-9][0-9\- ]*[0-9Xx]$/.test(t)) return ''
  const d = t.replace(/[\- ]/g, '').toUpperCase()
  if (/^(978|979)\d{10}$/.test(d)) return ck13(d) ? d : ''
  if (/^\d{9}[\dX]$/.test(d)) return ck10(d) ? d : ''
  return ''
}

function str(v: any): string {
  return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : ''
}

function flip(n: string): string {
  if (!n || n.indexOf(',') >= 0) return n
  const w = n.split(' ')
  if (w.length < 2) return n
  return w[w.length - 1] + ', ' + w.slice(0, -1).join(' ')
}

const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

// REF11-4e: tanggal lengkap hanya kalau terbaca utuh; kalau hanya tahun, dikembalikan string kosong
function olDate(s: string): string {
  const p = (n: string | number): string => ('0' + n).slice(-2)
  let m = /^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/.exec(s)
  if (m) return m[1] + '-' + p(m[2]) + (m[3] ? '-' + p(m[3]) : '')
  m = /^([A-Za-z]{3})[A-Za-z]*\.?\s+(?:(\d{1,2}),?\s+)?(\d{4})$/.exec(s)
  if (m) {
    const i = MON.indexOf(m[1].toLowerCase())
    if (i >= 0) return m[3] + '-' + p(i + 1) + (m[2] ? '-' + p(m[2]) : '')
  }
  return ''
}

function bookHas(f: string): boolean {
  const z = ZTYPES.find((e) => e.id === 'book')
  return !!z && z.fields.some((e) => e.f === f)
}

export function mapOpenLibrary(m: any, isbn?: string): Imported {
  const title = str(m && m.title)
  const sub = str(m && m.subtitle)
  const au: string[] = []
  const list: any[] = m && Array.isArray(m.authors) ? m.authors : []
  for (const a of list) {
    const n = flip(str(a && a.name))
    if (n) au.push(n)
  }
  const pubs: any[] = m && Array.isArray(m.publishers) ? m.publishers : []
  const places: any[] = m && Array.isArray(m.publish_places) ? m.publish_places : []
  const pd = str(m && m.publish_date)
  const ym = /(\d{4})/.exec(pd)
  const fields: Record<string, string> = {}
  const put = (k: string, v: string): void => { if (v && bookHas(k)) fields[k] = v }
  put('ISBN', isbn || '')
  put('place', str(places[0] && places[0].name))
  put('numPages', m && m.number_of_pages ? String(m.number_of_pages).replace(/\D/g, '') : '')
  put('date', olDate(pd))
  return {
    type: 'book',
    title: title && sub ? title + ': ' + sub : title,
    author: au.join('; '),
    year: ym ? ym[1] : '',
    container: '',
    publisher: str(pubs[0] && pubs[0].name),
    volume: '',
    issue: '',
    pages: '',
    url: '',
    creators: {},
    fields
  }
}

export async function fetchIsbn(isbn: string): Promise<Imported> {
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null
  const tm = setTimeout(() => { if (ctl) ctl.abort() }, 15000)
  try {
    const key = 'ISBN:' + isbn
    const r = await fetch('https://openlibrary.org/api/books?bibkeys=' + key + '&format=json&jscmd=data', ctl ? { signal: ctl.signal } : undefined)
    if (!r.ok) throw new Error('http' + r.status)
    const j = await r.json()
    const rec = j && j[key]
    if (!rec) throw new Error('notfound')
    return mapOpenLibrary(rec, isbn)
  } finally {
    clearTimeout(tm)
  }
}
