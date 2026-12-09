import type { RefItem } from './refStore'
import { BIB_STYLES, BIB_DEFAULT, BIB_LOCALES } from './zbStyles'
import { buildMany } from './refBib'

// ZQC-6: Quick Copy. Membaca pengaturan panel Export (kunci oo-web-local-zr-qc-), membuat teks, menyalin atau menyiapkan data seret.
const K = 'oo-web-local-zr-qc-'
import { readCiteUrl } from './zsCite' // ZCITE1
export type QcKind = 'bib' | 'cite'
export interface QcOut { html: string; text: string }
export interface QcSet { style: string; lang: string; html: boolean; lim: number }

function rd(k: string, d: string): string {
  try {
    return window.localStorage.getItem(K + k) || d
  } catch {
    return d
  }
}

export function qcSettings(): QcSet {
  const st = rd('style', BIB_DEFAULT)
  const lg = rd('lang', 'en-US')
  const n = Number(rd('lim', '50'))
  return {
    style: BIB_STYLES.some((s) => s.id === st) ? st : BIB_DEFAULT,
    lang: BIB_LOCALES.indexOf(lg) >= 0 ? lg : 'en-US',
    html: rd('html', '0') === '1',
    lim: n >= 1 ? n : 50
  }
}

const cache: Record<string, QcOut> = {}
const busy: Record<string, Promise<QcOut>> = {}

function keyOf(items: RefItem[], kind: QcKind, s: QcSet): string {
  return kind + '|' + s.style + '|' + s.lang + '|' + (readCiteUrl() ? 'u' : 'n') + '|' + items.map((x) => [x.id, x.title, x.author, x.year].join(':')).join(',')
}

export function qcPrep(items: RefItem[], kind: QcKind): Promise<QcOut> {
  const s = qcSettings()
  const k = keyOf(items, kind, s)
  if (cache[k]) return Promise.resolve(cache[k])
  if (!busy[k]) {
    busy[k] = buildMany(items, s.style, s.lang, kind)
      .then((o) => {
        const ks = Object.keys(cache)
        if (ks.length > 30) ks.forEach((x) => delete cache[x])
        cache[k] = o
        delete busy[k]
        return o
      })
      .catch((e) => {
        delete busy[k]
        throw e
      })
  }
  return busy[k]
}

export function qcPeek(items: RefItem[], kind: QcKind): QcOut | null {
  return cache[keyOf(items, kind, qcSettings())] || null
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function qcFallback(items: RefItem[]): QcOut {
  const rows = items.map((x) => (x.author ? x.author + '. ' : '') + (x.year ? '(' + x.year + '). ' : '') + x.title + '.')
  return { html: rows.map((r) => '<div class="csl-entry">' + esc(r) + '</div>').join('\n'), text: rows.join('\n\n') }
}

function legacyCopy(t: string): boolean {
  try {
    const a = document.createElement('textarea')
    a.value = t
    a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
    document.body.appendChild(a)
    a.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(a)
    return ok
  } catch {
    return false
  }
}

export async function qcWrite(o: QcOut, asHtml: boolean): Promise<void> {
  const nav: any = navigator
  const CI = (window as any).ClipboardItem
  if (!asHtml && nav.clipboard && nav.clipboard.write && CI) {
    try {
      await nav.clipboard.write([new CI({ 'text/html': new Blob([o.html], { type: 'text/html' }), 'text/plain': new Blob([o.text], { type: 'text/plain' }) })])
      return
    } catch {
      /* jatuh ke teks biasa */
    }
  }
  const t = asHtml ? o.html : o.text
  try {
    await navigator.clipboard.writeText(t)
  } catch {
    if (!legacyCopy(t)) throw new Error('clipboard')
  }
}

export async function qcCopy(items: RefItem[], kind: QcKind): Promise<void> {
  const s = qcSettings()
  const o = await qcPrep(items, kind)
  await qcWrite(o, s.html)
}

export function qcDragSet(dt: DataTransfer, o: QcOut, asHtml: boolean): void {
  dt.effectAllowed = 'copy'
  dt.setData('text/plain', asHtml ? o.html : o.text)
  if (!asHtml) dt.setData('text/html', o.html)
}
