// ZLIB-1: kirim indeks library ke server lokal Zotero Local API (ZotConnector.setLibrary)
import type { RefItem } from './refStore'

const ZT: Record<string, string> = { 'article-journal': 'journalArticle', chapter: 'bookSection' }

export function pushConnectorLibrary(items: RefItem[]): void {
  const c = (window as any).Capacitor
  if (!c || typeof c.nativePromise !== 'function' || items.length === 0) return
  const arr = items.map((i) => {
    const f = i.fields || {}
    return {
      key: i.id,
      title: i.title,
      author: i.author,
      doi: String(f.DOI || '').replace(/^https?:\/\/(dx\.)?doi\.org\//i, ''),
      url: i.url || '',
      date: f.date || i.year || '',
      type: ZT[i.type] || i.type
    }
  })
  try {
    c.nativePromise('ZotConnector', 'setLibrary', { json: JSON.stringify(arr) }).catch(() => undefined)
  } catch {
    /* abaikan */
  }
}
