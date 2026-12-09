import { NATIVE_DIR, deletePath, nativeFilesOk } from './nativeFiles'

export const DAYS = 30
export const TRASH_DIR = NATIVE_DIR + '/.trash'
const KEY = 'oo-web-local-trash'

export interface TrashItem {
  id: string
  name: string
  from: string
  tname: string
  at: number
}

function cap(): any {
  const c = (window as any).Capacitor
  if (!c || typeof c.nativePromise !== 'function') return null
  return c
}

async function move(path: string, to: string): Promise<void> {
  const c = cap()
  if (!c) throw new Error('native')
  await c.nativePromise('FileSave', 'movePath', { path, to })
}

export function readTrash(): TrashItem[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

function write(a: TrashItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(a))
  } catch {}
}

export async function moveToTrash(path: string): Promise<void> {
  const name = path.slice(path.lastIndexOf('/') + 1)
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  const tname = id + '_' + name
  await move(path, TRASH_DIR + '/' + tname)
  write([{ id, name, from: path, tname, at: Date.now() }, ...readTrash()])
}

export async function restoreItem(it: TrashItem): Promise<string> {
  const slash = it.from.lastIndexOf('/')
  const dot = it.from.lastIndexOf('.')
  const hasExt = dot > slash + 1
  const base = hasExt ? it.from.slice(0, dot) : it.from
  const ext = hasExt ? it.from.slice(dot) : ''
  let last: any = null
  for (let i = 0; i < 20; i++) {
    const to = i === 0 ? it.from : base + ' (' + i + ')' + ext
    try {
      await move(TRASH_DIR + '/' + it.tname, to)
      write(readTrash().filter((x) => x.id !== it.id))
      return to
    } catch (e: any) {
      last = e
      if (!/sudah dipakai/i.test(String((e && e.message) || e))) break
    }
  }
  throw last
}

export async function deleteForever(it: TrashItem): Promise<void> {
  try {
    await deletePath(TRASH_DIR + '/' + it.tname)
  } catch {}
  write(readTrash().filter((x) => x.id !== it.id))
}

export async function emptyTrash(): Promise<void> {
  for (const it of readTrash()) await deleteForever(it)
}

export async function purgeExpired(): Promise<void> {
  if (!nativeFilesOk()) return
  const lim = Date.now() - DAYS * 864e5
  for (const it of readTrash()) if (it.at < lim) await deleteForever(it)
}

if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    void purgeExpired().catch(() => {})
  }, 3000)
}
