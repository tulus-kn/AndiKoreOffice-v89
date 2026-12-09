import type { RefItem } from './refStore'
import { toCsl } from './refExport'
import { citeFilter } from './zsCite' // ZCITE1
import { customStyleXml } from './zsStyles' // ZSTY1
function citeCsl(it: any): any { return citeFilter(toCsl(it)) }

// ZBIB-1: daftar pustaka satu item memakai citeproc dan berkas gaya CSL milik plugin ref-manager (hanya dibaca).
const BASE = ((import.meta as any).env && (import.meta as any).env.BASE_URL ? String((import.meta as any).env.BASE_URL) : '/') + 'vendor/sdkjs-plugins/ref-manager/'

const cache: Record<string, Promise<string>> = {}

function getText(rel: string): Promise<string> {
  const cm = /^csl\/styles\/(.+)\.csl$/.exec(rel) // ZSTY1
  const cx = cm ? customStyleXml(cm[1]) : null
  if (cx !== null) return Promise.resolve(cx)
  if (!cache[rel]) {
    cache[rel] = fetch(BASE + rel)
      .then((r) => {
        if (!r.ok) throw new Error(rel + ' ' + r.status)
        return r.text()
      })
      .catch((e) => {
        delete cache[rel]
        throw e
      })
  }
  return cache[rel]
}

let engineReady: Promise<void> | null = null

function loadEngine(): Promise<void> {
  const w = window as any
  if (w.CSL && w.CSL.Engine) return Promise.resolve()
  if (!engineReady) {
    engineReady = new Promise<void>((ok, no) => {
      const s = document.createElement('script')
      s.src = BASE + 'citeproc.browser.js'
      s.onload = () => (w.CSL && w.CSL.Engine ? ok() : no(new Error('CSL tidak ditemukan')))
      s.onerror = () => no(new Error('citeproc gagal dimuat'))
      document.head.appendChild(s)
    }).catch((e) => {
      engineReady = null
      throw e
    })
  }
  return engineReady
}

export function styleIsNote(id: string): Promise<boolean> {
  return getText('csl/styles/' + id + '.csl').then((x) => /citation-format="note"/.test(x))
}

export type BibMode = 'bib' | 'notes'
export interface BibOut { html: string; text: string; rtf: string }
export interface BibReq { item: RefItem; style: string; lang: string; mode: BibMode; endnotes: boolean; heading: string; title: string }

function escHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function plainOf(html: string): string {
  try {
    const d = new DOMParser().parseFromString(html, 'text/html')
    return (d.body && d.body.textContent ? d.body.textContent : '').replace(/\s+/g, ' ').trim()
  } catch {
    return html.replace(/<[^>]*>/g, '')
  }
}

// RTF: semua karakter di atas ASCII ditulis sebagai \uN (satuan UTF-16), jadi huruf Arab dan Mandarin aman.
function rtfEsc(s: string): string {
  let o = ''
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    if (c === 92 || c === 123 || c === 125) o += '\\' + s.charAt(i)
    else if (c === 10) o += '\\line '
    else if (c < 32) continue
    else if (c < 128) o += s.charAt(i)
    else o += '\\u' + (c > 32767 ? c - 65536 : c) + '?'
  }
  return o
}

function rtfKids(e: Node): string {
  let s = ''
  for (let i = 0; i < e.childNodes.length; i++) s += rtfWalk(e.childNodes[i])
  return s
}

function rtfWalk(n: Node): string {
  if (n.nodeType === 3) return rtfEsc(n.nodeValue || '')
  if (n.nodeType !== 1) return ''
  const e = n as HTMLElement
  const t = e.tagName.toLowerCase()
  if (t === 'br') return '\\line '
  if (t === 'i' || t === 'em') return '{\\i ' + rtfKids(e) + '}'
  if (t === 'b' || t === 'strong') return '{\\b ' + rtfKids(e) + '}'
  if (t === 'sup') return '{\\super ' + rtfKids(e) + '}'
  if (t === 'sub') return '{\\sub ' + rtfKids(e) + '}'
  if (/small-caps/.test((e.getAttribute('style') || '').toLowerCase())) return '{\\scaps ' + rtfKids(e) + '}'
  return rtfKids(e)
}

function rtfBody(html: string): string {
  const d = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html')
  return d.body ? rtfKids(d.body) : rtfEsc(plainOf(html))
}

export async function buildBib(q: BibReq): Promise<BibOut> {
  await loadEngine()
  const [xml, en, lc] = await Promise.all([
    getText('csl/styles/' + q.style + '.csl'),
    getText('csl/locales/locales-en-US.xml'),
    q.lang === 'en-US' ? Promise.resolve('') : getText('csl/locales/locales-' + q.lang + '.xml').catch(() => '')
  ])
  const locs: Record<string, string> = { 'en-US': en }
  if (lc) locs[q.lang] = lc
  const c = citeCsl(q.item)
  const items: Record<string, any> = {}
  items[c.id] = c
  const sys = { retrieveLocale: (l: string) => locs[l] || locs['en-US'], retrieveItem: (id: string) => items[id] }
  const eng = new (window as any).CSL.Engine(sys, xml, locs[q.lang] ? q.lang : 'en-US', true)
  eng.setOutputFormat('html')
  let rows: string[] = []
  if (q.mode === 'notes') {
    const r = eng.processCitationCluster({ citationID: 'zb1', citationItems: [{ id: c.id }], properties: { noteIndex: 1 } }, [], [])
    const cl = r && r[1] && r[1][0] ? String(r[1][0][1]) : ''
    rows = cl ? [cl] : []
  } else {
    eng.updateItems([c.id])
    const b = eng.makeBibliography()
    rows = b && b[1] ? b[1].map((x: any) => String(x)) : []
  }
  if (rows.length === 0) throw new Error('hasil kosong')
  const wrap = (r: string): string => (/^\s*<div/i.test(r) ? r : '<div class="csl-entry">' + r + '</div>')
  const parts = rows.map((r, i) => {
    const h = q.mode === 'notes' ? '<div class="csl-entry">' + (i + 1) + '. ' + r + '</div>' : wrap(r)
    return { html: h, rtf: rtfBody(h), text: plainOf(h) }
  })
  if (q.endnotes && q.mode === 'notes') {
    parts.unshift({ html: '<h2>' + escHtml(q.heading) + '</h2>', rtf: '{\\b ' + rtfEsc(q.heading) + '}', text: q.heading })
  }
  const rtl = /^(ar|he|fa)(-|$)/.test(q.lang)
  const pp = '\\pard' + (rtl ? '\\rtlpar\\qr' : '') + '\\sa240 '
  const rtf = '{\\rtf1\\ansi\\ansicpg1252\\deff0{\\fonttbl{\\f0\\froman Times New Roman;}}\\f0\\fs24 ' + parts.map((p) => pp + p.rtf + '\\par').join('\n') + '}'
  const html =
    '<!DOCTYPE html>\n<html lang="' + q.lang + '"' + (rtl ? ' dir="rtl"' : '') + '><head><meta charset="utf-8"><title>' + escHtml(q.title) +
    '</title><style>body{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.5;margin:2em}.csl-entry{margin-bottom:.8em}</style></head><body>' +
    parts.map((p) => p.html).join('\n') + '</body></html>'
  return { html, rtf, text: parts.map((p) => p.text).join('\n\n') }
}

export function utf8b64(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000) as unknown as number[])
  }
  return btoa(s)
}

export async function copyOut(o: BibOut): Promise<void> {
  const nav: any = navigator
  const CI = (window as any).ClipboardItem
  if (nav.clipboard && nav.clipboard.write && CI) {
    try {
      await nav.clipboard.write([new CI({ 'text/html': new Blob([o.html], { type: 'text/html' }), 'text/plain': new Blob([o.text], { type: 'text/plain' }) })])
      return
    } catch {
      /* jatuh ke teks biasa */
    }
  }
  await navigator.clipboard.writeText(o.text)
}

export function printOut(o: BibOut): void {
  const f = document.createElement('iframe')
  f.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden'
  f.onload = () => {
    try {
      const cw = f.contentWindow
      if (cw) {
        cw.focus()
        cw.print()
      }
    } catch (e) {
      console.warn('ZBIB print', e)
    }
    window.setTimeout(() => {
      if (f.parentNode) f.parentNode.removeChild(f)
    }, 60000)
  }
  f.srcdoc = o.html
  document.body.appendChild(f)
}

// ZQC-6: banyak item sekaligus untuk Quick Copy (Ctrl+Shift+C, Ctrl+Shift+A, seret).
export async function buildMany(items: RefItem[], style: string, lang: string, kind: 'bib' | 'cite'): Promise<{ html: string; text: string }> {
  await loadEngine()
  const [xml, en, lc] = await Promise.all([
    getText('csl/styles/' + style + '.csl'),
    getText('csl/locales/locales-en-US.xml'),
    lang === 'en-US' ? Promise.resolve('') : getText('csl/locales/locales-' + lang + '.xml').catch(() => '')
  ])
  const locs: Record<string, string> = { 'en-US': en }
  if (lc) locs[lang] = lc
  const csl = items.map((it) => citeCsl(it))
  const byId: Record<string, any> = {}
  csl.forEach((c) => {
    byId[c.id] = c
  })
  const sys = { retrieveLocale: (l: string) => locs[l] || locs['en-US'], retrieveItem: (id: string) => byId[id] }
  const eng = new (window as any).CSL.Engine(sys, xml, locs[lang] ? lang : 'en-US', true)
  eng.setOutputFormat('html')
  let rows: string[] = []
  if (kind === 'cite') {
    const r = eng.processCitationCluster({ citationID: 'zq1', citationItems: csl.map((c) => ({ id: c.id })), properties: { noteIndex: 1 } }, [], [])
    const cl = r && r[1] && r[1][0] ? String(r[1][0][1]) : ''
    rows = cl ? [cl] : []
  } else {
    eng.updateItems(csl.map((c) => c.id))
    const b = eng.makeBibliography()
    rows = b && b[1] ? b[1].map((x: any) => String(x)) : []
  }
  if (rows.length === 0) throw new Error('hasil kosong')
  const html = rows.map((r) => (/^\s*<div/i.test(r) ? r : '<div class="csl-entry">' + r + '</div>')).join('\n')
  const text = rows.map((r) => plainOf(r)).join('\n\n')
  return { html, text }
}

// ZRTF-5: mesin CSL untuk RTF Scan
export async function rtfEngine(items: RefItem[], style: string, lang: string): Promise<{ eng: any; cslId: Record<string, string> }> {
  await loadEngine()
  const [xml, en, lc] = await Promise.all([
    getText('csl/styles/' + style + '.csl'),
    getText('csl/locales/locales-en-US.xml'),
    lang === 'en-US' ? Promise.resolve('') : getText('csl/locales/locales-' + lang + '.xml').catch(() => '')
  ])
  const locs: Record<string, string> = { 'en-US': en }
  if (lc) locs[lang] = lc
  const byId: Record<string, any> = {}
  const cslId: Record<string, string> = {}
  items.forEach((it) => {
    const c: any = citeCsl(it)
    byId[c.id] = c
    cslId[it.id] = c.id
  })
  const sys = { retrieveLocale: (l: string) => locs[l] || locs['en-US'], retrieveItem: (id: string) => byId[id] }
  const eng = new (window as any).CSL.Engine(sys, xml, locs[lang] ? lang : 'en-US', true)
  return { eng, cslId }
}
