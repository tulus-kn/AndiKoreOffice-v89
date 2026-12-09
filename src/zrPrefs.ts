// ZTRASH1: preferensi ZenRef. Hari hapus otomatis Sampah; 'never' = tidak pernah.
import { TRASH_DAYS } from './refMeta'

const KEY = 'oo-web-local-zr-trash-days'
export const TRASH_CHOICES = ['7', '14', '30', '60', '90', 'never']

export function readTrashRaw(): string {
  try {
    const v = localStorage.getItem(KEY)
    return v && TRASH_CHOICES.includes(v) ? v : String(TRASH_DAYS)
  } catch { return String(TRASH_DAYS) }
}

export function readTrashDays(): number {
  const v = readTrashRaw()
  return v === 'never' ? Infinity : Number(v)
}

export function saveTrashDays(v: string) {
  try { localStorage.setItem(KEY, v) } catch { /* ignore */ }
}

// ZREN1: ganti nama lampiran baru otomatis (bawaan mati).
const KEY_REN = 'oo-web-local-zr-autorename'
export function readAutoRename(): boolean {
  try { return localStorage.getItem(KEY_REN) === '1' } catch { return false }
}
export function saveAutoRename(on: boolean) {
  try { localStorage.setItem(KEY_REN, on ? '1' : '0') } catch { /* ignore */ }
}

// ZOPEN1: buka lampiran dengan 'editor' (bawaan) atau 'external' (daftar Bagikan Android).
const KEY_OW = 'oo-web-local-zr-openwith'
export function readOpenWith(): string {
  try { return localStorage.getItem(KEY_OW) === 'external' ? 'external' : 'editor' } catch { return 'editor' }
}
export function saveOpenWith(v: string) {
  try { localStorage.setItem(KEY_OW, v === 'external' ? 'external' : 'editor') } catch { /* ignore */ }
}

// ZTAG1: tag otomatis (kata kunci, subject heading) dari konektor. Bawaan hidup, sama seperti Zotero.
const KEY_TG = 'oo-web-local-zr-autotag'
export function readAutoTag(): boolean {
  try { return localStorage.getItem(KEY_TG) !== '0' } catch { return true }
}
export function saveAutoTag(on: boolean) {
  try { localStorage.setItem(KEY_TG, on ? '1' : '0') } catch { /* ignore */ }
}
