import type { RefItem } from './refStore'
import { toCsl, type CslItem, type CslName } from './refExport'

// ZEXP-1: ekspor satu item ke RIS dan BibTeX, diturunkan dari CSL (toCsl). UTF-8, tanpa kehilangan huruf Arab.
export interface ExtraInfo { notes: string[]; tags: string[] }

function plain(html: string): string {
  let s = (html || '').replace(/<\s*br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h[1-6])\s*>/gi, '\n')
  try {
    const d = new DOMParser().parseFromString(s, 'text/html')
    s = d.body ? d.body.textContent || '' : s
  } catch {
    s = s.replace(/<[^>]*>/g, '')
  }
  return s.replace(/\r/g, '').split('\n').map((x) => x.trim()).filter(Boolean).join('\n')
}

function nameList(o: CslItem, k: string): CslName[] {
  const v = o[k]
  return Array.isArray(v) ? (v as CslName[]) : []
}

function dparts(o: CslItem): number[] {
  const d = o.issued
  const p = d && Array.isArray(d['date-parts']) && Array.isArray(d['date-parts'][0]) ? (d['date-parts'][0] as any[]) : []
  return p.filter((n) => typeof n === 'number') as number[]
}

function str(o: CslItem, k: string): string {
  const v = o[k]
  return typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : ''
}

const pad = (n: number): string => (n < 10 ? '0' + n : String(n))

const RIS_TY: Record<string, string> = {
  book: 'BOOK', chapter: 'CHAP', 'article-journal': 'JOUR', 'article-magazine': 'MGZN', 'article-newspaper': 'NEWS',
  thesis: 'THES', webpage: 'ELEC', post: 'ELEC', 'post-weblog': 'BLOG', 'paper-conference': 'CONF', report: 'RPRT',
  manuscript: 'UNPB', patent: 'PAT', legal_case: 'CASE', bill: 'BILL', legislation: 'STAT', map: 'MAP',
  motion_picture: 'MPCT', song: 'SOUND', broadcast: 'ADVS', software: 'COMP', dataset: 'DATA',
  'entry-encyclopedia': 'ENCYC', 'entry-dictionary': 'DICT', personal_communication: 'PCOMM', graphic: 'ART'
}

function risName(n: CslName): string {
  if (n.family && n.given) return n.family + ', ' + n.given
  return n.literal || n.family || n.given || ''
}

export function toRis(x: RefItem, info: ExtraInfo): string {
  const o = toCsl(x)
  const out: string[] = []
  const add = (tag: string, v: string): void => {
    const t = (v || '').replace(/[\r\n]+/g, ' ').trim()
    if (t) out.push(tag + '  - ' + t)
  }
  out.push('TY  - ' + (RIS_TY[o.type] || 'GEN'))
  nameList(o, 'author').forEach((n) => add('AU', risName(n)))
  nameList(o, 'editor').forEach((n) => add('ED', risName(n)))
  nameList(o, 'translator').forEach((n) => add('A4', risName(n)))
  add('TI', o.title)
  add('T2', str(o, 'container-title'))
  add('T3', str(o, 'collection-title'))
  const p = dparts(o)
  if (p.length) add('PY', String(p[0]))
  if (p.length > 1) add('DA', p[0] + '/' + pad(p[1]) + '/' + (p[2] ? pad(p[2]) : '') + '/')
  add('VL', str(o, 'volume'))
  add('IS', str(o, 'issue'))
  const pg = str(o, 'page')
  if (pg) {
    const m = /^([^-]+)-(.+)$/.exec(pg)
    if (m) {
      add('SP', m[1].trim())
      add('EP', m[2].trim())
    } else add('SP', pg)
  }
  add('PB', str(o, 'publisher'))
  add('CY', str(o, 'publisher-place'))
  add('ET', str(o, 'edition'))
  add('UR', str(o, 'URL'))
  add('DO', str(o, 'DOI'))
  add('SN', str(o, 'ISSN'))
  add('SN', str(o, 'ISBN'))
  add('LA', str(o, 'language'))
  add('AB', str(o, 'abstract'))
  info.tags.forEach((t) => add('KW', t))
  add('N1', str(o, 'note'))
  info.notes.forEach((h) => add('N1', plain(h)))
  out.push('ER  - ')
  return out.join('\n') + '\n'
}

const BIB_TY: Record<string, string> = {
  book: 'book', chapter: 'incollection', 'article-journal': 'article', 'article-magazine': 'article',
  'article-newspaper': 'article', thesis: 'phdthesis', 'paper-conference': 'inproceedings', report: 'techreport',
  manuscript: 'unpublished'
}
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

function esc(s: string): string {
  return s.replace(/[\\&%$#_{}]/g, (c) => (c === '\\' ? '\\textbackslash{}' : '\\' + c))
}

function asc(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, '')
}

function bibNames(l: CslName[]): string {
  return l
    .map((n) => (n.family && n.given ? esc(n.family) + ', ' + esc(n.given) : '{' + esc(n.literal || n.family || n.given || '') + '}'))
    .filter((s) => s !== '{}')
    .join(' and ')
}

export function toBibTeX(x: RefItem, info: ExtraInfo): string {
  const o = toCsl(x)
  const ty = BIB_TY[o.type] || 'misc'
  const f: string[] = []
  const add = (k: string, v: string, raw?: boolean): void => {
    const t = (v || '').replace(/\s*[\r\n]+\s*/g, ' ').trim()
    if (t) f.push('  ' + k + ' = {' + (raw ? t.replace(/[{}]/g, '') : esc(t)) + '}')
  }
  const au = bibNames(nameList(o, 'author'))
  if (au) f.push('  author = {' + au + '}')
  const ed = bibNames(nameList(o, 'editor'))
  if (ed) f.push('  editor = {' + ed + '}')
  if (o.title) f.push('  title = {{' + esc(o.title.replace(/\s*[\r\n]+\s*/g, ' ')) + '}}')
  const ct = str(o, 'container-title')
  if (ty === 'incollection' || ty === 'inproceedings') add('booktitle', ct)
  else if (ty !== 'book') add('journal', ct)
  add('series', str(o, 'collection-title'))
  add(ty === 'phdthesis' ? 'school' : ty === 'techreport' ? 'institution' : 'publisher', str(o, 'publisher'))
  add('address', str(o, 'publisher-place'))
  const p = dparts(o)
  if (p.length) f.push('  year = {' + p[0] + '}')
  if (p.length > 1 && p[1] >= 1 && p[1] <= 12) f.push('  month = ' + MON[p[1] - 1])
  add('volume', str(o, 'volume'))
  add('number', str(o, 'issue'))
  add('pages', str(o, 'page').replace(/\s*[-\u2013\u2014]+\s*/g, '--'))
  add('edition', str(o, 'edition'))
  add('isbn', str(o, 'ISBN'))
  add('issn', str(o, 'ISSN'))
  add('doi', str(o, 'DOI'), true)
  add('url', str(o, 'URL'), true)
  add('language', str(o, 'language'))
  add('abstract', str(o, 'abstract'))
  add('keywords', info.tags.join(', '))
  add('note', str(o, 'note'))
  const nt = info.notes.map(plain).filter(Boolean).join('\n\n')
  if (nt) f.push('  annote = {' + esc(nt) + '}')
  const a0 = nameList(o, 'author')[0] || nameList(o, 'editor')[0]
  const fam = asc((a0 && (a0.family || a0.literal)) || '').toLowerCase()
  const w = asc((o.title || '').split(/\s+/)[0] || '').toLowerCase()
  const key = (fam + (p.length ? String(p[0]) : '') + w) || 'item' + asc(x.id)
  return '@' + ty + '{' + key + ',\n' + f.join(',\n') + '\n}\n'
}
