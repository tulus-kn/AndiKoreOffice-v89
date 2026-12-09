// ZCITE1: "Include URLs of paper articles in references". Bawaan mati, seperti Zotero.
// Mati = artikel jurnal/majalah/koran yang punya rentang halaman dicetak tanpa URL. Hanya untuk bibliografi dan sitasi, bukan ekspor.
const KEY = 'zs-cite-url'

export function readCiteUrl(): boolean {
  try { return localStorage.getItem(KEY) === '1' } catch { return false }
}

export function saveCiteUrl(on: boolean) {
  try { localStorage.setItem(KEY, on ? '1' : '0') } catch { /* ignore */ }
}

const PAPER = ['article-journal', 'article-magazine', 'article-newspaper']

export function citeFilter(c: any): any {
  if (!c || readCiteUrl()) return c
  if (c.URL && c.page && PAPER.indexOf(c.type) >= 0) {
    const o = { ...c }
    delete o.URL
    return o
  }
  return c
}
