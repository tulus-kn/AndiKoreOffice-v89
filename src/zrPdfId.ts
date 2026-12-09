import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { parseDoi, fetchDoi } from './refDoi'
import { parseIsbn, fetchIsbn } from './refIsbn'
import { newId, type RefItem } from './refStore'
import type { Imported } from './refImport'

// ZID-3: kenali PDF yang ditambahkan lewat Add File... (DOI dulu, lalu ISBN), ambil metadatanya, kembalikan item sitasi.
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export type PdfId = { kind: 'new'; item: RefItem } | { kind: 'dup'; id: string } | { kind: 'none' } | { kind: 'fail' }

interface PdfText { meta: string; p1: string; p2: string; rest: string }

async function readText(f: File): Promise<PdfText> {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise
  try {
    let meta = ''
    try {
      const m: any = await doc.getMetadata()
      meta = JSON.stringify((m && m.info) || {})
      const raw = m && m.metadata && typeof m.metadata.getRaw === 'function' ? m.metadata.getRaw() : ''
      meta += ' ' + String(raw || '')
    } catch {
      /* metadata boleh kosong */
    }
    const pages: string[] = []
    const n = Math.min(6, doc.numPages)
    for (let i = 1; i <= n; i++) {
      const pg = await doc.getPage(i)
      const tc: any = await pg.getTextContent()
      let s = ''
      for (const it of tc.items as any[]) s += (it.str || '') + (it.hasEOL ? '\n' : ' ')
      pages.push(s)
    }
    return { meta, p1: pages[0] || '', p2: pages[1] || '', rest: pages.slice(2).join('\n') }
  } finally {
    try { void (doc as any).destroy() } catch { /* abaikan */ }
  }
}

function norm(s: string): string {
  return s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

// Pengaman: minimal separuh kata judul (>= 4 huruf) harus ada di teks halaman 1. Teks kosong (PDF scan) dilewati.
function titleOk(title: string, p1: string): boolean {
  const page = ' ' + norm(p1) + ' '
  if (page.length < 60) return true
  const words = norm(title).split(' ').filter((w) => w.length >= 4)
  if (!words.length) return true
  let hit = 0
  words.forEach((w) => {
    if (page.indexOf(w) >= 0) hit++
  })
  return hit / words.length >= 0.5
}

function doiOf(s: string): string {
  return parseDoi(s.replace(/<[^>]*>/g, ' ').replace(/\\/g, ' '))
}

const key = (a: { title: string; author: string; year: string }): string =>
  [a.title, a.author, a.year].join('|').toLowerCase().replace(/\s+/g, ' ').trim()

export async function pdfIdent(f: File, items: RefItem[]): Promise<PdfId> {
  let t: PdfText
  try {
    t = await readText(f)
  } catch (e) {
    console.warn('ZID-3 read', e)
    return { kind: 'none' }
  }
  const doi = doiOf(t.meta) || doiOf(t.p1) || doiOf(t.p2)
  let isbn = ''
  if (!doi) {
    const lines = (t.p1 + '\n' + t.p2 + '\n' + t.rest).split('\n').filter((l) => /isbn/i.test(l))
    for (const l of lines) {
      const b = String(parseIsbn(l) || '')
      if (b) {
        isbn = b
        break
      }
    }
  }
  if (!doi && !isbn) return { kind: 'none' }
  let x: Imported
  try {
    x = await (isbn ? fetchIsbn(isbn) : fetchDoi(doi))
  } catch (e) {
    console.warn('ZID-3 fetch', e)
    return { kind: 'fail' }
  }
  if (!x.title && !x.author) return { kind: 'fail' }
  if (!titleOk(x.title, t.p1)) return { kind: 'fail' }
  const k = key(x)
  const u = (x.url || '').toLowerCase()
  const old = items.find((y) => key(y) === k || (!!u && !!y.url && y.url.toLowerCase() === u))
  if (old) return { kind: 'dup', id: old.id }
  return { kind: 'new', item: { id: newId(), ...x, added: Date.now() } }
}
