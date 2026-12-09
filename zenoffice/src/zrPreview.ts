import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { readPath } from './nativeFiles'

// NT-4: gambar halaman pertama PDF lampiran ke kanvas, kembalikan jumlah halaman (0 kalau dibatalkan atau gagal).
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export async function pdfPreview(path: string, canvas: HTMLCanvasElement, width: number, gone: () => boolean): Promise<number> {
  const buf = await readPath(path)
  if (gone()) return 0
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise
  try {
    const page = await doc.getPage(1)
    const base = page.getViewport({ scale: 1 })
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const v = page.getViewport({ scale: (width / base.width) * dpr })
    const ctx = canvas.getContext('2d')
    if (!ctx || gone()) return 0
    canvas.width = Math.floor(v.width)
    canvas.height = Math.floor(v.height)
    const rp: any = { canvasContext: ctx, canvas, viewport: v }
    await page.render(rp).promise
    return doc.numPages
  } finally {
    try { void (doc as any).destroy() } catch { /* abaikan */ }
  }
}
