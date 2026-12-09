// ZSYNC-3: klien baca-saja untuk Zotero Web API v3. Tanpa UI dan tanpa menulis ke pustaka ZenRef.
// Kunci API dikirim lewat header Authorization: Bearer (bentuk ini dipakai fetch dari browser, CORS web API terbuka).
// Header Last-Modified-Version hanya terbaca kalau server mengeksposnya lewat CORS. Kalau tidak,
// `version` bernilai null dan pemanggil harus menanganinya (jangan menyimpan libVersion dari null).

const BASE = 'https://api.zotero.org'
const KEY_LS = 'oo-web-local-zotero-key'
const TIMEOUT = 25000
const BATCH = 50
const PAGE = 100

export class ZotError extends Error {
  status: number
  retryAfter: number
  constructor(msg: string, status: number, retryAfter: number) {
    super(msg)
    this.name = 'ZotError'
    this.status = status
    this.retryAfter = retryAfter
  }
}

const O = (v: any): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
const A = (v: any): any[] => (Array.isArray(v) ? v : [])
const S = (v: any): string => (typeof v === 'string' ? v : v == null ? '' : String(v))

// Penyimpanan kunci: localStorage aplikasi saja. Kunci tidak pernah masuk ke zenref-sync.json.
export function getApiKey(): string {
  try {
    return window.localStorage.getItem(KEY_LS) || ''
  } catch {
    return ''
  }
}

export function setApiKey(key: string): void {
  try {
    if (key) window.localStorage.setItem(KEY_LS, key)
    else window.localStorage.removeItem(KEY_LS)
  } catch {
    /* abaikan */
  }
}

function checkId(userId: string, key: string): void {
  if (!/^\d+$/.test(userId)) throw new ZotError('userID tidak valid', 0, 0)
  if (!/^[A-Za-z0-9]+$/.test(key)) throw new ZotError('kunci API tidak valid', 0, 0)
}

async function req(path: string, key: string): Promise<{ json: any; version: number | null }> {
  const ctl = new AbortController()
  const timer = window.setTimeout(() => ctl.abort(), TIMEOUT)
  try {
    let res: Response
    try {
      res = await fetch(BASE + path, { headers: { Authorization: 'Bearer ' + key }, signal: ctl.signal })
    } catch (e: any) {
      throw new ZotError('jaringan: ' + String((e && e.message) || e), 0, 0)
    }
    if (!res.ok) {
      let body = ''
      try {
        body = (await res.text()).slice(0, 120)
      } catch {
        /* abaikan */
      }
      const ra = Number(res.headers.get('Retry-After'))
      throw new ZotError('HTTP ' + res.status + (body ? ' ' + body : ''), res.status, Number.isFinite(ra) ? ra : 0)
    }
    const vh = res.headers.get('Last-Modified-Version')
    const vn = vh === null || vh === '' ? NaN : Number(vh)
    let json: any
    try {
      json = await res.json()
    } catch {
      throw new ZotError('balasan bukan JSON', res.status, 0)
    }
    return { json, version: Number.isFinite(vn) ? vn : null }
  } finally {
    window.clearTimeout(timer)
  }
}

export interface KeyInfo { userId: string; username: string; canWrite: boolean }

// GET /keys/current. Bentuk balasan kuambil dari ingatan, jadi dibaca longgar.
export async function zotKeyInfo(key: string): Promise<KeyInfo> {
  if (!/^[A-Za-z0-9]+$/.test(key)) throw new ZotError('kunci API tidak valid', 0, 0)
  const r = await req('/keys/current', key)
  const j = O(r.json)
  const u = O(O(j.access).user)
  return { userId: S(j.userID), username: S(j.username), canWrite: !!u.write }
}

export interface VersionMap { versions: Record<string, number>; version: number | null }

// Daftar kunci dan versi yang berubah sejak versi pustaka tertentu (0 = semuanya).
export async function zotVersions(userId: string, key: string, kind: 'items' | 'collections', since: number): Promise<VersionMap> {
  checkId(userId, key)
  const r = await req('/users/' + userId + '/' + kind + '?format=versions' + (kind === 'items' ? '&includeTrashed=1' : '') + '&since=' + Math.max(0, Math.floor(since)), key)
  const src = O(r.json)
  const versions: Record<string, number> = {}
  Object.keys(src).forEach((k) => {
    const n = Number(src[k])
    if (Number.isFinite(n)) versions[k] = n
  })
  return { versions, version: r.version }
}

// Ambil item lengkap menurut kunci, per 50 (batas API untuk itemKey).
export async function zotItems(userId: string, key: string, itemKeys: string[]): Promise<{ items: any[]; version: number | null }> {
  checkId(userId, key)
  const out: any[] = []
  let version: number | null = null
  for (let i = 0; i < itemKeys.length; i += BATCH) {
    const part = itemKeys.slice(i, i + BATCH)
    if (part.some((k) => !/^[A-Za-z0-9]+$/.test(k))) throw new ZotError('kunci item tidak valid', 0, 0)
    const r = await req('/users/' + userId + '/items?format=json&limit=' + BATCH + '&includeTrashed=1&itemKey=' + part.join(','), key)
    A(r.json).forEach((x) => out.push(x))
    if (r.version !== null) version = r.version
  }
  return { items: out, version }
}

// Koleksi yang berubah sejak versi tertentu, dibaca halaman demi halaman (100 per halaman).
export async function zotCollections(userId: string, key: string, since: number): Promise<{ collections: any[]; version: number | null }> {
  checkId(userId, key)
  const out: any[] = []
  let version: number | null = null
  for (let start = 0; start < 10000; start += PAGE) {
    const r = await req('/users/' + userId + '/collections?format=json&limit=' + PAGE + '&start=' + start + '&since=' + Math.max(0, Math.floor(since)), key)
    const page = A(r.json)
    page.forEach((x) => out.push(x))
    if (r.version !== null) version = r.version
    if (page.length < PAGE) break
  }
  return { collections: out, version }
}

export interface Deleted { items: string[]; collections: string[]; version: number | null }

// Kunci yang dihapus di server sejak versi tertentu.
export async function zotDeleted(userId: string, key: string, since: number): Promise<Deleted> {
  checkId(userId, key)
  const r = await req('/users/' + userId + '/deleted?since=' + Math.max(0, Math.floor(since)), key)
  const j = O(r.json)
  return { items: A(j.items).map(S).filter(Boolean), collections: A(j.collections).map(S).filter(Boolean), version: r.version }
}
