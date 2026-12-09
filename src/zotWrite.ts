import { ZotError } from './zotApi'

// ZSYNC-9: penulisan ke Zotero Web API v3. Tanpa UI dan tanpa menyentuh pustaka ZenRef. Belum dipanggil siapa pun.
// Kunci API lewat header Authorization: Bearer, sama seperti zotApi.ts.

const BASE = 'https://api.zotero.org'
const TIMEOUT = 30000
const BATCH = 50

export type WriteKind = 'items' | 'collections'
export interface Sent { i: number; key: string; version: number }
export interface Fail { i: number; code: number; message: string }
// i = indeks objek di daftar yang dikirim. libVersion null = header versi tidak terbaca, done false = berhenti sebelum semua batch terkirim.
export interface PostOut { sent: Sent[]; unchanged: number[]; failed: Fail[]; libVersion: number | null; done: boolean }
export interface DelOut { deleted: string[]; libVersion: number | null; done: boolean }

const O = (v: any): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
const S = (v: any): string => (typeof v === 'string' ? v : v == null ? '' : String(v))
const N = (v: any): number => (Number.isFinite(Number(v)) ? Number(v) : 0)

function token(): string {
  const b = new Uint8Array(16)
  window.crypto.getRandomValues(b)
  return Array.from(b).map((x) => ('0' + x.toString(16)).slice(-2)).join('')
}

function check(userId: string, key: string): void {
  if (!/^\d+$/.test(userId)) throw new ZotError('userID tidak valid', 0, 0)
  if (!/^[A-Za-z0-9]+$/.test(key)) throw new ZotError('kunci API tidak valid', 0, 0)
}

async function send(
  method: 'POST' | 'DELETE',
  path: string,
  key: string,
  headers: Record<string, string>,
  body: string | null
): Promise<{ json: any; version: number | null }> {
  const ctl = new AbortController()
  const timer = window.setTimeout(() => ctl.abort(), TIMEOUT)
  try {
    let res: Response
    try {
      res = await fetch(BASE + path, {
        method,
        headers: { Authorization: 'Bearer ' + key, ...headers },
        body: body === null ? undefined : body,
        signal: ctl.signal
      })
    } catch (e: any) {
      throw new ZotError('jaringan: ' + String((e && e.message) || e), 0, 0)
    }
    if (!res.ok) {
      let msg = ''
      try {
        msg = (await res.text()).slice(0, 120)
      } catch {
        /* abaikan */
      }
      const ra = Number(res.headers.get('Retry-After'))
      throw new ZotError('HTTP ' + res.status + (msg ? ' ' + msg : ''), res.status, Number.isFinite(ra) ? ra : 0)
    }
    const vh = res.headers.get('Last-Modified-Version')
    const vn = vh === null || vh === '' ? NaN : Number(vh)
    let json: any = null
    if (res.status !== 204) {
      try {
        json = await res.json()
      } catch {
        throw new ZotError('balasan bukan JSON', res.status, 0)
      }
    }
    return { json, version: Number.isFinite(vn) ? vn : null }
  } finally {
    window.clearTimeout(timer)
  }
}

// Kirim objek baru (tanpa key) atau yang diubah (dengan key dan version). Galat 412 = pustaka berubah sejak libVersion, tarik dulu lalu ulangi.
export async function zotPost(userId: string, key: string, kind: WriteKind, objs: any[], libVersion: number): Promise<PostOut> {
  check(userId, key)
  const out: PostOut = { sent: [], unchanged: [], failed: [], libVersion, done: true }
  let ver = Math.max(0, Math.floor(libVersion))
  for (let at = 0; at < objs.length; at += BATCH) {
    const part = objs.slice(at, at + BATCH)
    const r = await send(
      'POST',
      '/users/' + userId + '/' + kind,
      key,
      { 'Content-Type': 'application/json', 'If-Unmodified-Since-Version': String(ver), 'Zotero-Write-Token': token() },
      JSON.stringify(part)
    )
    const j = O(r.json)
    const ok = O(j.success)
    const good = O(j.successful)
    const same = O(j.unchanged)
    const bad = O(j.failed)
    Object.keys(ok).forEach((idx) => {
      const k = S(ok[idx])
      const g = O(good[idx])
      const v = N(g.version) || N(O(g.data).version) || (r.version === null ? 0 : r.version)
      if (/^[A-Za-z0-9]+$/.test(k) && v > 0) out.sent.push({ i: at + Number(idx), key: k, version: v })
      else out.failed.push({ i: at + Number(idx), code: 0, message: 'balasan tulis tidak lengkap' })
    })
    Object.keys(same).forEach((idx) => out.unchanged.push(at + Number(idx)))
    Object.keys(bad).forEach((idx) => {
      const b = O(bad[idx])
      out.failed.push({ i: at + Number(idx), code: N(b.code), message: S(b.message) })
    })
    const last = at + BATCH >= objs.length
    if (r.version === null) {
      out.libVersion = null
      out.done = last
      break
    }
    ver = r.version
    out.libVersion = ver
  }
  return out
}

// Hapus permanen menurut kunci, per 50. Galat 412 = pustaka berubah sejak libVersion.
export async function zotDelete(userId: string, key: string, kind: WriteKind, keys: string[], libVersion: number): Promise<DelOut> {
  check(userId, key)
  const out: DelOut = { deleted: [], libVersion, done: true }
  let ver = Math.max(0, Math.floor(libVersion))
  const param = kind === 'items' ? 'itemKey' : 'collectionKey'
  for (let at = 0; at < keys.length; at += BATCH) {
    const part = keys.slice(at, at + BATCH)
    if (part.some((k) => !/^[A-Za-z0-9]+$/.test(k))) throw new ZotError('kunci tidak valid', 0, 0)
    const r = await send('DELETE', '/users/' + userId + '/' + kind + '?' + param + '=' + part.join(','), key, { 'If-Unmodified-Since-Version': String(ver) }, null)
    part.forEach((k) => out.deleted.push(k))
    const last = at + BATCH >= keys.length
    if (r.version === null) {
      out.libVersion = null
      out.done = last
      break
    }
    ver = r.version
    out.libVersion = ver
  }
  return out
}
