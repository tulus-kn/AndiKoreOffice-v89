import { getApiKey, setApiKey, ZotError } from './zotApi'

// ZLOGIN-1: login lewat sesi Zotero (POST keys/sessions, lalu cek GET keys/sessions/<token>), seperti klien Zotero.
// Murni logika, tanpa UI. Kunci hanya disimpan di localStorage aplikasi.

const BASE = 'https://api.zotero.org'
const USER_LS = 'oo-web-local-zotero-user'
const POLL_MS = 2000
const MAX_MS = 10 * 60 * 1000
const MAX_FAILS = 5

export interface Account { userId: string; username: string }
export interface LoginSession { token: string; url: string }
type Poll = { state: 'pending' } | { state: 'expired' } | { state: 'done'; account: Account; key: string }

const O = (v: any): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
const S = (v: any): string => (typeof v === 'string' ? v : v == null ? '' : String(v))
const sleep = (ms: number): Promise<void> => new Promise((r) => window.setTimeout(r, ms))

async function call(path: string, init: RequestInit): Promise<Response> {
  const ctl = new AbortController()
  const timer = window.setTimeout(() => ctl.abort(), 20000)
  try {
    return await fetch(BASE + path, { ...init, signal: ctl.signal })
  } catch (e: any) {
    throw new ZotError('jaringan: ' + String((e && e.message) || e), 0, 0)
  } finally {
    window.clearTimeout(timer)
  }
}

async function json(r: Response): Promise<Record<string, any>> {
  try {
    return O(await r.json())
  } catch {
    throw new ZotError('balasan bukan JSON', r.status, 0)
  }
}

export function getAccount(): Account | null {
  if (!getApiKey()) return null
  try {
    const t = window.localStorage.getItem(USER_LS)
    if (!t) return null
    const o = O(JSON.parse(t))
    const userId = S(o.userId)
    return /^\d+$/.test(userId) ? { userId, username: S(o.username) } : null
  } catch {
    return null
  }
}

function saveAccount(a: Account, key: string): void {
  setApiKey(key)
  try {
    window.localStorage.setItem(USER_LS, JSON.stringify(a))
  } catch {
    /* abaikan */
  }
}

async function revoke(key: string): Promise<void> {
  if (!/^[A-Za-z0-9]+$/.test(key)) return
  try {
    await call('/keys/current', { method: 'DELETE', headers: { Authorization: 'Bearer ' + key } })
  } catch {
    /* upaya terbaik */
  }
}

export async function startLogin(): Promise<LoginSession> {
  const r = await call('/keys/sessions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
  if (!r.ok) throw new ZotError('HTTP ' + r.status, r.status, 0)
  const j = await json(r)
  const token = S(j.sessionToken)
  const url = S(j.loginURL)
  if (!/^[A-Za-z0-9_-]+$/.test(token)) throw new ZotError('token sesi tidak valid', 0, 0)
  if (!/^https:\/\/(www\.)?zotero\.org\//.test(url)) throw new ZotError('alamat login tidak dikenal', 0, 0)
  return { token, url }
}

async function pollOnce(token: string): Promise<Poll> {
  const r = await call('/keys/sessions/' + token, { method: 'GET' })
  if (r.status === 404 || r.status === 410) return { state: 'expired' }
  if (!r.ok) throw new ZotError('HTTP ' + r.status, r.status, 0)
  const j = await json(r)
  if (S(j.status) !== 'completed') return { state: 'pending' }
  const key = S(j.apiKey)
  const userId = S(j.userID)
  if (!/^[A-Za-z0-9]+$/.test(key) || !/^\d+$/.test(userId)) throw new ZotError('balasan login tidak valid', 0, 0)
  return { state: 'done', account: { userId, username: S(j.username) }, key }
}

// Menunggu sampai login selesai. Mengembalikan null kalau dibatalkan (stop.cancelled = true).
// Galat dengan status 410 berarti sesi kedaluwarsa, status 0 atau lainnya berarti jaringan bermasalah.
export async function waitLogin(token: string, stop: { cancelled: boolean }): Promise<Account | null> {
  const t0 = Date.now()
  let fails = 0
  while (!stop.cancelled) {
    if (Date.now() - t0 > MAX_MS) throw new ZotError('kedaluwarsa', 410, 0)
    try {
      const p = await pollOnce(token)
      fails = 0
      if (p.state === 'expired') throw new ZotError('kedaluwarsa', 410, 0)
      if (p.state === 'done') {
        if (stop.cancelled) {
          await revoke(p.key)
          return null
        }
        saveAccount(p.account, p.key)
        return p.account
      }
    } catch (e: any) {
      if (e && e.status === 410) throw e
      fails++
      if (fails >= MAX_FAILS) throw e
    }
    await sleep(POLL_MS)
  }
  return null
}

export async function cancelLogin(token: string): Promise<void> {
  if (!/^[A-Za-z0-9_-]+$/.test(token)) return
  try {
    await call('/keys/sessions/' + token, { method: 'DELETE' })
  } catch {
    /* upaya terbaik */
  }
}

// Data lokal dihapus dulu supaya UI langsung berubah, lalu kunci dicabut di server.
export async function logout(): Promise<void> {
  const key = getApiKey()
  setApiKey('')
  try {
    window.localStorage.removeItem(USER_LS)
  } catch {
    /* abaikan */
  }
  if (key) await revoke(key)
}
