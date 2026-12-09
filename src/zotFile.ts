import { readPath } from './nativeFiles'
import { ZotError, zotVersions } from './zotApi'
import { zotPost, zotDelete } from './zotWrite'
import { md5Hex } from './zotMd5'

// ZFILE-1: unggah lampiran berkas ke Zotero Web API v3 (item imported_file, lalu tiga langkah unggah).
// Kalau langkah unggah gagal, item lampiran yang baru dibuat dihapus lagi supaya tidak ada lampiran kosong di server.

const BASE = 'https://api.zotero.org'
export const FILE_SYNC_MAX = 25 * 1024 * 1024
const TIMEOUT = 120000

export interface FileUp { ok: boolean; key: string; version: number; libVersion: number | null; error: string }

async function http(url: string, init: RequestInit): Promise<Response> {
  const ctl = new AbortController()
  const timer = window.setTimeout(() => ctl.abort(), TIMEOUT)
  try {
    return await fetch(url, { ...init, signal: ctl.signal })
  } catch (e: any) {
    throw new ZotError('jaringan: ' + String((e && e.message) || e), 0, 0)
  } finally {
    window.clearTimeout(timer)
  }
}

function verOf(res: Response): number | null {
  const h = res.headers.get('Last-Modified-Version')
  const n = h === null || h === '' ? NaN : Number(h)
  return Number.isFinite(n) ? n : null
}

export async function zotAttachFile(
  userId: string,
  apiKey: string,
  parentKey: string,
  a: { title: string; path: string; added: number },
  libVersion: number
): Promise<FileUp> {
  const bad = (error: string, lv: number | null): FileUp => ({ ok: false, key: '', version: 0, libVersion: lv, error })
  if (!/^\d+$/.test(userId) || !/^[A-Za-z0-9]+$/.test(apiKey)) return bad('kredensial tidak valid', libVersion)
  const slash = a.path.lastIndexOf('/')
  const filename = slash >= 0 ? a.path.slice(slash + 1) : a.path
  let bytes: Uint8Array
  try {
    bytes = new Uint8Array(await readPath(a.path))
  } catch {
    return bad('berkas tidak terbaca', libVersion)
  }
  if (bytes.length > FILE_SYNC_MAX) return bad('terlalu besar', libVersion)
  const md5 = md5Hex(bytes)

  // 1) item lampiran (galat jaringan atau 412 dibiarkan naik supaya ditangani seperti tulisan lain)
  const made = await zotPost(
    userId,
    apiKey,
    'items',
    [{ itemType: 'attachment', parentItem: parentKey, linkMode: 'imported_file', title: a.title || filename, contentType: 'application/pdf', filename, tags: [], relations: {} }],
    libVersion
  )
  if (!made.sent.length) {
    const f = made.failed[0]
    return bad('buat item ' + (f ? f.code + ' ' + f.message.slice(0, 80) : 'gagal'), made.libVersion)
  }
  const key = made.sent[0].key
  const version = made.sent[0].version
  let lv = made.libVersion
  const base = BASE + '/users/' + userId + '/items/' + key + '/file'
  try {
    // 2) izin unggah
    const r2 = await http(base, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/x-www-form-urlencoded', 'If-None-Match': '*' },
      body: 'md5=' + md5 + '&filename=' + encodeURIComponent(filename) + '&filesize=' + bytes.length + '&mtime=' + Math.floor(a.added)
    })
    if (!r2.ok) throw new ZotError('izin unggah HTTP ' + r2.status, r2.status, 0)
    const j: any = await r2.json()
    if (j && j.exists) return { ok: true, key, version, libVersion: lv, error: '' }
    if (!j || !j.url || !j.uploadKey) throw new ZotError('izin unggah tidak lengkap', 0, 0)
    // 3) kirim berkas ke penyimpanan
    const r3 = await http(String(j.url), {
      method: 'POST',
      headers: { 'Content-Type': String(j.contentType || '') },
      body: new Blob([String(j.prefix || ''), bytes as any, String(j.suffix || '')])
    })
    if (!r3.ok) throw new ZotError('kirim berkas HTTP ' + r3.status, r3.status, 0)
    // 4) konfirmasi
    const r4 = await http(base, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/x-www-form-urlencoded', 'If-None-Match': '*' },
      body: 'upload=' + encodeURIComponent(String(j.uploadKey))
    })
    if (!r4.ok) throw new ZotError('konfirmasi HTTP ' + r4.status, r4.status, 0)
    lv = verOf(r4)
    // ZFILE-3: versi dari balasan konfirmasi bisa usang; ambil versi pustaka terbaru dari server supaya berkas berikutnya tidak kena 412
    try {
      const v = await zotVersions(userId, apiKey, 'collections', 2000000000)
      if (v.version !== null) lv = v.version
    } catch {
      /* pakai versi dari header */
    }
    return { ok: true, key, version, libVersion: lv, error: '' }
  } catch (e: any) {
    let after: number | null = null
    if (lv !== null) {
      try {
        after = (await zotDelete(userId, apiKey, 'items', [key], lv)).libVersion
      } catch {
        after = null
      }
    }
    return bad(String((e && e.message) || e).slice(0, 120), after)
  }
}
