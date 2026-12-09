import type { RefItem } from './refStore'

// ZUI-13: pencarian item. Semua kata harus ada (urutan bebas, huruf besar kecil diabaikan).
// ZUI-17: tag ikut dibaca di "All Fields & Tags" dan "Everything" (parameter tags). Catatan dan lampiran belum ada.
export type SMode = 'tcy' | 'all' | 'every'

const KEY = 'oo-web-local-zr-smode'

export function readMode(): SMode {
  try {
    const v = window.localStorage.getItem(KEY)
    return v === 'tcy' || v === 'every' ? v : 'all'
  } catch {
    return 'all'
  }
}

export function saveMode(m: SMode): void {
  try {
    window.localStorage.setItem(KEY, m)
  } catch {
    /* abaikan */
  }
}

function vals(o?: Record<string, string>): string[] {
  return o ? Object.keys(o).map((k) => o[k] || '') : []
}

export function matches(x: RefItem, q: string, mode: SMode, tags: string[] = []): boolean {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
  if (!terms.length) return true
  let parts: string[] = [x.title, x.author, x.year].concat(vals(x.creators), x.fields && x.fields.date ? [x.fields.date] : [])
  if (mode !== 'tcy') parts = parts.concat([x.container, x.publisher, x.volume, x.issue, x.pages, x.url], vals(x.fields), tags)
  const hay = parts.join('\n').replace(/[;,]/g, ' ').toLowerCase()
  return terms.every((t) => hay.indexOf(t) >= 0)
}
