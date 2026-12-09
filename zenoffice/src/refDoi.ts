import type { Imported } from './refImport'
import type { RefType } from './refStore'
import { ZTYPES } from './refSchema' // REF11-4a

// REF10b-1: impor lewat DOI (Crossref). Pemetaan murni + satu fungsi fetch.
const CR_TYPE: Record<string, string> = {
  'journal-article': 'article-journal',
  'posted-content': 'preprint',
  'proceedings-article': 'conferencePaper',
  'book-chapter': 'chapter',
  'book-section': 'chapter',
  'book-part': 'chapter',
  'reference-entry': 'encyclopediaArticle',
  book: 'book',
  monograph: 'book',
  'edited-book': 'book',
  'reference-book': 'book',
  proceedings: 'book',
  report: 'report',
  'report-component': 'report',
  dissertation: 'thesis',
  dataset: 'dataset',
  standard: 'standard'
}

// REF11-4a: id lama (article-journal, chapter) -> id skema Zotero, untuk memeriksa kolom yang sah per jenis
const TO_Z: Record<string, string> = { 'article-journal': 'journalArticle', chapter: 'bookSection' }
const WITH_CONTAINER = ['article-journal', 'chapter', 'conferencePaper', 'encyclopediaArticle']
const WITH_VOLUME = ['article-journal', 'chapter', 'conferencePaper']

function zdef(t: string) {
  const z = TO_Z[t] || t
  return ZTYPES.find((x) => x.id === z)
}

function hasField(t: string, f: string): boolean {
  const z = zdef(t)
  return !!z && z.fields.some((e) => e.f === f)
}

function hasCre(t: string, c: string): boolean {
  const z = zdef(t)
  return !!z && z.creators.indexOf(c) >= 0
}

export function parseDoi(input: string): string {
  const m = /10\.\d{4,9}\/[^\s"]+/.exec(String(input || ''))
  if (!m) return ''
  return m[0].replace(/[.,;:)\]}'"<>]+$/, '')
}

function str(v: any): string {
  return typeof v === 'string' ? v : v == null ? '' : String(v)
}

function plain(s: string): string {
  return s
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

function first(v: any): string {
  return Array.isArray(v) ? plain(str(v[0])) : plain(str(v))
}

function yearOf(m: any): string {
  const keys = ['issued', 'published-print', 'published-online', 'published', 'created']
  for (const k of keys) {
    const p = m && m[k] && m[k]['date-parts']
    const y = p && p[0] && p[0][0]
    if (y) return str(y)
  }
  return ''
}

function crNames(v: any): string[] {
  const out: string[] = []
  const list: any[] = Array.isArray(v) ? v : []
  for (const a of list) {
    if (!a) continue
    const fam = plain(str(a.family))
    const giv = plain(str(a.given))
    if (fam && giv) out.push(fam + ', ' + giv)
    else if (fam) out.push(fam)
    else if (a.name) out.push(plain(str(a.name)))
  }
  return out
}

function crList(v: any): string {
  const seen: Record<string, number> = {}
  const out: string[] = []
  const list: any[] = Array.isArray(v) ? v : v ? [v] : []
  for (const x of list) {
    const s = plain(str(x))
    if (s && !seen[s]) { seen[s] = 1; out.push(s) }
  }
  return out.join(', ')
}

function crDate(m: any): string {
  const keys = ['issued', 'published-print', 'published-online', 'published']
  for (const k of keys) {
    const p = m && m[k] && m[k]['date-parts']
    const q: any[] = p && p[0] ? p[0] : []
    if (q.length > 1 && q[0]) {
      const mm = ('0' + q[1]).slice(-2)
      return q.length > 2 ? q[0] + '-' + mm + '-' + ('0' + q[2]).slice(-2) : q[0] + '-' + mm
    }
  }
  return ''
}

export function mapCrossref(m: any): Imported {
  const type: RefType = CR_TYPE[str(m && m.type)] || 'document'
  let author = crNames(m && m.author).join('; ')
  const creators: Record<string, string> = {}
  const eds = crNames(m && m.editor)
  const trs = crNames(m && m.translator)
  if (!author && eds.length) author = eds.join('; ')
  else if (eds.length && hasCre(type, 'editor')) creators.editor = eds.join('; ')
  if (trs.length && hasCre(type, 'translator')) creators.translator = trs.join('; ')
  const doi = str(m && m.DOI)
  const fields: Record<string, string> = {}
  const put = (k: string, v: string): void => { if (v && hasField(type, k)) fields[k] = v }
  put('DOI', plain(doi))
  put('ISSN', crList(m && m.ISSN))
  put('ISBN', crList(m && m.ISBN))
  put('language', plain(str(m && m.language)))
  put('abstractNote', plain(str(m && m.abstract)))
  put('journalAbbreviation', first(m && m['short-container-title']))
  put('date', crDate(m))
  const hasContainer = WITH_CONTAINER.indexOf(type) >= 0
  return {
    type,
    title: first(m && m.title),
    author,
    year: yearOf(m),
    container: hasContainer ? first(m && m['container-title']) : '',
    publisher: type === 'article-journal' ? '' : plain(str(m && m.publisher)),
    volume: WITH_VOLUME.indexOf(type) >= 0 ? plain(str(m && m.volume)) : '',
    issue: type === 'article-journal' ? plain(str(m && m.issue)) : '',
    pages: hasContainer ? plain(str(m && m.page)).replace(/\s*-{1,3}\s*/g, '\u2013') : '',
    url: doi ? 'https://doi.org/' + doi : plain(str(m && m.URL)),
    creators,
    fields
  }
}

export async function fetchDoi(doi: string): Promise<Imported> {
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null
  const tm = setTimeout(() => { if (ctl) ctl.abort() }, 15000)
  try {
    const u = 'https://api.crossref.org/works/' + encodeURI(doi).replace(/#/g, '%23').replace(/\?/g, '%3F')
    const r = await fetch(u, ctl ? { signal: ctl.signal } : undefined)
    if (r.status === 404) throw new Error('notfound')
    if (!r.ok) throw new Error('http' + r.status)
    const j = await r.json()
    if (!j || !j.message) throw new Error('format')
    return mapCrossref(j.message)
  } finally {
    clearTimeout(tm)
  }
}
