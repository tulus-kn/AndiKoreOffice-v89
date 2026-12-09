import { deletePath, listDir, makeDir, renamePath, nativeFilesOk, NATIVE_DIR, savePath, type DirEntry } from './nativeFiles'
import { newId } from './refStore'
import type { Attachment } from './refMeta'

// NT-3: simpan lampiran berkas. Tiap lampiran punya folder sendiri: Documents/ZenOffice/ZenRef/<id>/<nama asli>.
// Subfolder dipakai supaya berkas lampiran tidak muncul di daftar berkas beranda dan namanya tidak bentrok.
export const ATT_DIR = NATIVE_DIR + '/ZenRef'
export const ATT_MAX = 80 * 1024 * 1024

export function attSafeName(n: string): string {
  const s = n.replace(/[\u0000-\u001f\\/:*?"<>|]/g, '_').trim().replace(/^\.+/, '').trim()
  if (!s) return 'file'
  if (s.length <= 120) return s
  const i = s.lastIndexOf('.')
  const ext = i > 0 && s.length - i <= 12 ? s.slice(i) : ''
  return s.slice(0, 120 - ext.length) + ext
}

function b64(buf: ArrayBuffer): string {
  const u8 = new Uint8Array(buf)
  let s = ''
  const CH = 0x8000
  for (let i = 0; i < u8.length; i += CH) {
    s += String.fromCharCode.apply(null, Array.from(u8.subarray(i, i + CH)))
  }
  return btoa(s)
}

async function ensureDir(base: string, name: string): Promise<void> {
  let es: DirEntry[] = []
  try {
    es = await listDir(base)
  } catch {
    es = []
  }
  if (es.some((e) => e.dir && e.name === name)) return
  await makeDir(base, name)
}

// Salin berkas pilihan ke penyimpanan lampiran, cek ukurannya, lalu kembalikan catatan lampiran.
export async function attStore(parent: string, f: File): Promise<Attachment> {
  if (!nativeFilesOk()) throw new Error('native')
  if (f.size > ATT_MAX) throw new Error('size')
  const id = newId()
  const name = attSafeName(f.name)
  const dir = ATT_DIR + '/' + id
  await ensureDir(NATIVE_DIR, 'ZenRef')
  await makeDir(ATT_DIR, id)
  await savePath(dir + '/' + name, b64(await f.arrayBuffer()))
  const got = (await listDir(dir)).find((e) => !e.dir && e.name === name)
  if (!got || got.size !== f.size) throw new Error('copy')
  return { id, parent, kind: 'file', title: f.name, path: dir + '/' + name, url: '', mime: f.type, size: f.size, added: Date.now(), deleted: 0 }
}

// NT-5: hapus berkas lampiran. Hanya folder langsung di bawah ATT_DIR yang boleh disentuh.
async function rmAttDir(dir: string): Promise<void> {
  let es: DirEntry[] = []
  try {
    es = await listDir(dir)
  } catch {
    return
  }
  for (const e of es) {
    if (!e.dir) await deletePath(dir + '/' + e.name)
  }
  try {
    await deletePath(dir)
  } catch {
    /* folder kosong boleh tersisa; dibersihkan pembersihan berikutnya */
  }
}

export async function attRemove(path: string): Promise<void> {
  if (!nativeFilesOk()) throw new Error('native')
  const i = path.lastIndexOf('/')
  const dir = i > 0 ? path.slice(0, i) : ''
  const rest = dir.startsWith(ATT_DIR + '/') ? dir.slice(ATT_DIR.length + 1) : ''
  if (!rest || rest.indexOf('/') >= 0 || rest.indexOf('..') >= 0) throw new Error('path')
  await rmAttDir(dir)
}

// Hapus folder lampiran yang tidak dipakai (tidak ada di keep). Folder yang baru diubah (< 10 menit) dilewati.
export async function attSweep(keep: Set<string>): Promise<number> {
  if (!nativeFilesOk()) return 0
  let es: DirEntry[] = []
  try {
    es = await listDir(ATT_DIR)
  } catch {
    return 0
  }
  const now = Date.now()
  let n = 0
  for (const e of es) {
    if (!e.dir || keep.has(e.name) || e.name.indexOf('..') >= 0) continue
    if (e.modified > 0 && now - e.modified < 600000) continue
    try {
      await rmAttDir(ATT_DIR + '/' + e.name)
      n++
    } catch (err) {
      console.warn('NT-5 sweep', e.name, err)
    }
  }
  return n
}

// ZREN1: nama berkas lampiran baru = Penulis - Tahun - Judul.ext (dari item induk). Gagal = nama asli dipertahankan.
function famName(a: string): string {
  const first = a.split(';')[0].trim()
  const c = first.indexOf(',')
  return (c > 0 ? first.slice(0, c) : first).trim()
}

export async function attAutoRename(a: Attachment, it: { author: string; year: string; title: string }): Promise<Attachment> {
  try {
    if (!nativeFilesOk() || a.kind !== 'file' || !a.path) return a
    const i = a.path.lastIndexOf('/')
    if (i <= 0) return a
    const dir = a.path.slice(0, i)
    const old = a.path.slice(i + 1)
    const d = old.lastIndexOf('.')
    const ext = d > 0 && old.length - d <= 12 ? old.slice(d) : ''
    const parts = [famName(it.author || ''), (it.year || '').trim(), (it.title || '').trim().slice(0, 60)].filter((x) => x)
    if (!parts.length) return a
    const name = attSafeName(parts.join(' - ').slice(0, 100) + ext)
    if (name === old) return a
    await renamePath(a.path, name)
    const got = (await listDir(dir)).find((e) => !e.dir && e.name === name)
    if (!got) return a
    return { ...a, path: dir + '/' + name }
  } catch (e) {
    console.warn('ZREN1', e)
    return a
  }
}

