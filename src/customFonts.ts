const DB = 'oo-custom-fonts'
const ST = 'fonts'

type Rec = { id: string; family: string; bold: boolean; italic: boolean; data: ArrayBuffer }

function openDb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: 'id' })
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}

async function allRecs(): Promise<Rec[]> {
  const db = await openDb()
  return new Promise((res, rej) => {
    const q = db.transaction(ST).objectStore(ST).getAll()
    q.onsuccess = () => res(q.result as Rec[])
    q.onerror = () => rej(q.error)
  })
}

async function putRec(rec: Rec): Promise<void> {
  const db = await openDb()
  return new Promise((res, rej) => {
    const tx = db.transaction(ST, 'readwrite')
    tx.objectStore(ST).put(rec)
    tx.oncomplete = () => res()
    tx.onerror = () => rej(tx.error)
  })
}

export function readFontMeta(buf: ArrayBuffer): { family: string; bold: boolean; italic: boolean } | null {
  try {
    const v = new DataView(buf)
    const sig = v.getUint32(0)
    if (sig !== 0x00010000 && sig !== 0x4f54544f && sig !== 0x74727565) return null
    const n = v.getUint16(4)
    let nameOff = 0, os2Off = 0, headOff = 0
    for (let i = 0; i < n; i++) {
      const o = 12 + i * 16
      const tag = String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3))
      const off = v.getUint32(o + 8)
      if (tag === 'name') nameOff = off
      else if (tag === 'OS/2') os2Off = off
      else if (tag === 'head') headOff = off
    }
    if (!nameOff) return null
    const count = v.getUint16(nameOff + 2)
    const strOff = nameOff + v.getUint16(nameOff + 4)
    const found: Record<number, string> = {}
    for (let i = 0; i < count; i++) {
      const rec = nameOff + 6 + i * 12
      const platform = v.getUint16(rec)
      const enc = v.getUint16(rec + 2)
      const lang = v.getUint16(rec + 4)
      const id = v.getUint16(rec + 6)
      const len = v.getUint16(rec + 8)
      const off = strOff + v.getUint16(rec + 10)
      let s = ''
      if (platform === 3 && (enc === 1 || enc === 10)) {
        for (let j = 0; j < len; j += 2) s += String.fromCharCode(v.getUint16(off + j))
        if (!(id in found) || lang === 0x409) found[id] = s
      } else if (platform === 1 && enc === 0 && !(id in found)) {
        for (let j = 0; j < len; j++) s += String.fromCharCode(v.getUint8(off + j))
        found[id] = s
      }
    }
    const family = found[1] || found[16]
    if (!family) return null
    let bold = false, italic = false
    if (os2Off) {
      const sel = v.getUint16(os2Off + 62)
      italic = (sel & 1) !== 0
      bold = (sel & 32) !== 0
    } else if (headOff) {
      const mac = v.getUint16(headOff + 44)
      bold = (mac & 1) !== 0
      italic = (mac & 2) !== 0
    }
    return { family: family.trim(), bold, italic }
  } catch {
    return null
  }
}

export async function addFonts(files: File[]): Promise<{ added: string[]; skipped: string[] }> {
  const added: string[] = []
  const skipped: string[] = []
  for (const f of files) {
    const data = await f.arrayBuffer()
    const meta = readFontMeta(data)
    if (!meta) {
      skipped.push(f.name)
      continue
    }
    const id = `${meta.family}|${meta.bold ? 'b' : ''}${meta.italic ? 'i' : ''}`
    await putRec({ id, family: meta.family, bold: meta.bold, italic: meta.italic, data })
    if (!added.includes(meta.family)) added.push(meta.family)
  }
  return { added, skipped }
}

const urlCache = new Map<string, string>()

export async function prepareCustomFonts(): Promise<void> {
  const recs = await allRecs()
  const groups = new Map<string, Record<string, string>>()
  for (const r of recs) {
    let url = urlCache.get(r.id)
    if (!url) {
      url = URL.createObjectURL(new Blob([r.data], { type: 'application/octet-stream' }))
      urlCache.set(r.id, url)
    }
    const g = groups.get(r.family) || { name: r.family }
    g[r.bold && r.italic ? 'boldItalic' : r.bold ? 'bold' : r.italic ? 'italic' : 'regular'] = url
    groups.set(r.family, g)
  }
  ;(window as unknown as { __ooCustomFonts?: unknown }).__ooCustomFonts = [...groups.values()]
}
