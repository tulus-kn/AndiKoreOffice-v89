import { forgetRecentPathsByName } from './recentPath'
const KEY = 'zs-recent-log'
const STAR_KEY = 'oo-web-local-stars'
const MAX = 50

export type RecentLogItem = { name: string; t: number }

export function loadRecentLog(): RecentLogItem[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(v) ? v.filter((x) => x && typeof x.name === 'string' && typeof x.t === 'number') : []
  } catch {
    return []
  }
}

function save(list: RecentLogItem[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)))
  } catch {}
  window.dispatchEvent(new Event('zs-recent-log-changed'))
}

export function touchRecent(name: string): void {
  save([{ name, t: Date.now() }, ...loadRecentLog().filter((x) => x.name !== name)])
}

export function forgetRecent(name: string): void {
  save(loadRecentLog().filter((x) => x.name !== name))
  forgetRecentPathsByName(name)
}

export function renameRecent(from: string, to: string): void {
  const list = loadRecentLog().filter((x) => x.name !== to)
  save(list.map((x) => (x.name === from ? { ...x, name: to } : x)))
}

export function clearRecentLog(): void {
  let stars: string[] = []
  try {
    const v = JSON.parse(localStorage.getItem(STAR_KEY) || '[]')
    if (Array.isArray(v)) stars = v
  } catch {}
  save(loadRecentLog().filter((x) => stars.includes(x.name)))
}

export function seedRecentLog(files: { name: string; modified: number }[]): void {
  try {
    if (localStorage.getItem(KEY) !== null) return
  } catch {
    return
  }
  const items = [...files]
    .sort((a, b) => (b.modified || 0) - (a.modified || 0))
    .slice(0, 20)
    .map((f) => ({ name: f.name, t: f.modified || Date.now() }))
  save(items)
}
