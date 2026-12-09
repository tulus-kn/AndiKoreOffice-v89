// PDF-1: PDF kosong satu halaman A4 untuk dokumen PDF baru, supaya dibuka di PDF buatan sendiri.
export async function blankPdf(): Promise<ArrayBuffer> {
  const { PDFDocument } = await import('pdf-lib')
  const d = await PDFDocument.create()
  d.addPage([595.28, 841.89])
  const u8 = await d.save()
  return u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength) as ArrayBuffer
}
