import { PDFDocument } from 'pdf-lib'
import type { OfficeEditor, SaveResult } from 'oo-offline'

export type PdfAnnot = { k: 'hl' | 'ul' | 'st'; p: number; q: { l: number; t: number; w: number; h: number }[] }

export type PdfEditorOptions = {
  buffer: ArrayBuffer
  title: string
  annots?: () => PdfAnnot[]
}

const SUB = { hl: 'Highlight', ul: 'Underline', st: 'StrikeOut' }
const COL: Record<PdfAnnot['k'], number[]> = { hl: [1, 0.9, 0], ul: [0.1, 0.45, 0.9], st: [0.83, 0.18, 0.18] }

function addAnnots(doc: PDFDocument, list: PdfAnnot[]) {
  const pages = doc.getPages()
  for (const a of list) {
    const pg = pages[a.p - 1]
    if (!pg || !a.q.length) continue
    const box = pg.getCropBox()
    const rot = ((pg.getRotation().angle % 360) + 360) % 360
    const swap = rot === 90 || rot === 270
    const vw = swap ? box.height : box.width
    const vh = swap ? box.width : box.height
    const pt = (fx: number, fy: number): [number, number] => {
      const vx = fx * vw
      const vy = fy * vh
      if (rot === 90) return [box.x + vy, box.y + vx]
      if (rot === 180) return [box.x + box.width - vx, box.y + vy]
      if (rot === 270) return [box.x + box.width - vy, box.y + box.height - vx]
      return [box.x + vx, box.y + box.height - vy]
    }
    const quads: number[] = []
    const xs: number[] = []
    const ys: number[] = []
    for (const q of a.q) {
      const corners: [number, number][] = [[q.l, q.t], [q.l + q.w, q.t], [q.l, q.t + q.h], [q.l + q.w, q.t + q.h]]
      for (const [fx, fy] of corners) {
        const [x, y] = pt(fx, fy)
        quads.push(x, y)
        xs.push(x)
        ys.push(y)
      }
    }
    const ctx = doc.context
    const ref = ctx.register(ctx.obj({
      Type: 'Annot',
      Subtype: SUB[a.k],
      F: 4,
      Rect: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      QuadPoints: quads,
      C: COL[a.k]
    }))
    pg.node.addAnnot(ref)
  }
}

export async function createPdfEditor(opts: PdfEditorOptions): Promise<OfficeEditor> {
  const base = opts.buffer.slice(0)
  const first = await PDFDocument.load(base)
  const pages = first.getPageCount()
  if (pages === 0) throw new Error('PDF tanpa halaman')
  let destroyed = false

  return {
    async save(): Promise<SaveResult> {
      if (destroyed) throw new Error('Editor PDF sudah ditutup')
      const doc = await PDFDocument.load(base)
      const list = opts.annots ? opts.annots() : []
      if (list.length) addAnnots(doc, list)
      const bytes = await doc.save()
      const check = await PDFDocument.load(bytes)
      if (check.getPageCount() !== pages) {
        throw new Error(`Jumlah halaman berubah: ${pages} jadi ${check.getPageCount()}`)
      }
      const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
      return { buffer, fileName: opts.title, fileType: 'pdf' }
    },
    destroy() {
      destroyed = true
    },
    getDocEditor() {
      return null
    }
  }
}
