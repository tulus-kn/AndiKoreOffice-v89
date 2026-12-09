// SORT-1: urutan item dipakai bersama oleh header tabel (ZrItems) dan tombol urut di toolbar (ZrLayout).
// Satu kunci penyimpanan; perubahan disiarkan lewat peristiwa 'zr-sort'.
export const SORT_KEY = 'oo-web-local-zr-sort'
export const SORT_COLS = ['title', 'creator', 'year', 'added', 'modified', 'itemType', 'container']
export type SortS = { col: string; asc: boolean }

export function readSortS(): SortS {
  try {
    const d = JSON.parse(window.localStorage.getItem(SORT_KEY) || '{}')
    return { col: SORT_COLS.indexOf(d.col) >= 0 ? d.col : 'title', asc: d.asc !== false }
  } catch {
    return { col: 'title', asc: true }
  }
}

export function applySort(s: SortS): void {
  try {
    window.localStorage.setItem(SORT_KEY, JSON.stringify(s))
  } catch {
    /* abaikan */
  }
  window.dispatchEvent(new CustomEvent('zr-sort', { detail: s }))
}
