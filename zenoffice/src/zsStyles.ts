// ZSTY1: gaya sitasi tambahan dari berkas .csl ("Add from File"). Disimpan di localStorage, folder plugin tetap hanya-baca.
export interface CustomStyle { id: string; title: string; xml: string }
export type AddRes = { ok: true; id: string; title: string } | { ok: false; err: 'bad' | 'quota' }

const KEY = 'zs-cstyles'

export function readCustom(): CustomStyle[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(v) ? v.filter((x: any) => x && typeof x.id === 'string' && typeof x.title === 'string' && typeof x.xml === 'string') : []
  } catch {
    return []
  }
}

function writeCustom(l: CustomStyle[]): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(l)); return true } catch { return false }
}

export function customStyleXml(id: string): string | null {
  const c = readCustom().find((x) => x.id === id)
  return c ? c.xml : null
}

export function addCustomStyle(text: string): AddRes {
  const bad: AddRes = { ok: false, err: 'bad' }
  if (!text || text.length > 1500000) return bad
  let d: Document
  try { d = new DOMParser().parseFromString(text, 'application/xml') } catch { return bad }
  const root = d.documentElement
  if (!root || root.localName !== 'style' || d.getElementsByTagName('parsererror').length > 0) return bad
  if (root.getElementsByTagName('citation').length === 0) return bad
  const info = root.getElementsByTagName('info')[0]
  const idEl = info ? info.getElementsByTagName('id')[0] : null
  if (!idEl) return bad
  let id = (idEl.textContent || '').trim().replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop() || ''
  id = id.toLowerCase().replace(/\.csl$/, '').replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '')
  if (!id) return bad
  const tEl = info.getElementsByTagName('title')[0]
  const title = ((tEl && tEl.textContent) || '').trim() || id
  const list = readCustom().filter((x) => x.id !== id)
  list.push({ id, title, xml: text })
  if (!writeCustom(list)) return { ok: false, err: 'quota' }
  return { ok: true, id, title }
}

export function removeCustomStyle(id: string) {
  writeCustom(readCustom().filter((x) => x.id !== id))
}
