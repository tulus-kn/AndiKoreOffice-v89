const KEY = 'zs-recent-paths'
const STAR_KEY = 'oo-web-local-stars'
const MAX = 30

export type RecentPathItem = { path: string; name: string; size: number; t: number }

export function loadRecentPaths(): RecentPathItem[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(v) ? v.filter((x) => x && typeof x.path === 'string' && typeof x.t === 'number') : []
  } catch {
    return []
  }
}

function save(list: RecentPathItem[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)))
  } catch {}
  window.dispatchEvent(new Event('zs-recent-log-changed'))
}

export function touchRecentPath(path: string, size: number): void {
  const name = path.split('/').pop() || path
  save([{ path, name, size, t: Date.now() }, ...loadRecentPaths().filter((x) => x.path !== path)])
}

export function forgetRecentPath(path: string): void {
  save(loadRecentPaths().filter((x) => x.path !== path))
}

export function forgetRecentPathsByName(name: string): void {
  const cur = loadRecentPaths()
  if (cur.some((x) => x.name === name)) save(cur.filter((x) => x.name !== name))
}

export function clearRecentPaths(): void {
  let stars: string[] = []
  try {
    const v = JSON.parse(localStorage.getItem(STAR_KEY) || '[]')
    if (Array.isArray(v)) stars = v
  } catch {}
  save(loadRecentPaths().filter((x) => stars.includes(x.path)))
}

export function bufToB64(buf: ArrayBuffer): string {
  const u8 = new Uint8Array(buf)
  let s = ''
  const CH = 0x8000
  for (let i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, Array.from(u8.subarray(i, i + CH)))
  return btoa(s)
}
