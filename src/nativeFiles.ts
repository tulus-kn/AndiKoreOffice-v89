export const NATIVE_DIR = 'Documents/ZenOffice'
const EXTS = new Set(['docx', 'doc', 'odt', 'rtf', 'xlsx', 'xls', 'ods', 'csv', 'pptx', 'ppt', 'odp', 'pdf'])

export interface NativeFile {
  name: string
  fileType: string
  size: number
  modified: number
}

function cap(): any {
  const c = (window as any).Capacitor
  if (!c || typeof c.nativePromise !== 'function') return null
  if (typeof c.isNativePlatform === 'function' && !c.isNativePlatform()) return null
  return c
}

export function nativeFilesOk(): boolean {
  return !!cap()
}

export async function listNativeFiles(): Promise<NativeFile[]> {
  const c = cap()
  if (!c) return []
  const r = await c.nativePromise('FileSave', 'list', {})
  const out: NativeFile[] = []
  for (const f of r.files || []) {
    const n = String(f.name)
    const i = n.lastIndexOf('.')
    const ext = i >= 0 ? n.slice(i + 1).toLowerCase() : ''
    if (!EXTS.has(ext)) continue
    out.push({ name: n, fileType: ext, size: Number(f.size) || 0, modified: Number(f.modified) || 0 })
  }
  return out
}

export async function readNativeFile(name: string): Promise<ArrayBuffer> {
  const c = cap()
  if (!c) throw new Error('Native tidak tersedia')
  const r = await c.nativePromise('FileSave', 'read', { name })
  const bin = atob(String(r.data || ''))
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes.buffer as ArrayBuffer
}

export interface DirEntry {
  name: string
  dir: boolean
  size: number
  modified: number
}

export async function hasAllFiles(): Promise<boolean> {
  const c = cap()
  if (!c) return false
  const r = await c.nativePromise('FileSave', 'hasAllFiles', {})
  return !!r.ok
}

export async function requestAllFiles(): Promise<void> {
  const c = cap()
  if (!c) return
  await c.nativePromise('FileSave', 'requestAllFiles', {})
}

export async function listDir(path: string): Promise<DirEntry[]> {
  const c = cap()
  if (!c) return []
  const r = await c.nativePromise('FileSave', 'listDir', { path })
  return (r.entries || []).map((e: any) => ({
    name: String(e.name),
    dir: !!e.dir,
    size: Number(e.size) || 0,
    modified: Number(e.modified) || 0
  }))
}

export async function readPath(path: string): Promise<ArrayBuffer> {
  const c = cap()
  if (!c) throw new Error('Native tidak tersedia')
  const r = await c.nativePromise('FileSave', 'readPath', { path })
  const bin = atob(String(r.data || ''))
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes.buffer as ArrayBuffer
}

export async function renamePath(path: string, name: string): Promise<void> {
  const c = cap()
  if (!c) return
  await c.nativePromise('FileSave', 'renamePath', { path, name })
}

export async function deletePath(path: string): Promise<void> {
  const c = cap()
  if (!c) return
  await c.nativePromise('FileSave', 'deletePath', { path })
}

export async function makeDir(path: string, name: string): Promise<void> {
  const c = cap()
  if (!c) return
  await c.nativePromise('FileSave', 'makeDir', { path, name })
}

export async function storageInfo(): Promise<{ free: number; total: number }> {
  const c = cap()
  if (!c) return { free: 0, total: 0 }
  const r = await c.nativePromise('FileSave', 'storageInfo', {})
  return { free: Number(r.free) || 0, total: Number(r.total) || 0 }
}

export async function thumbPath(path: string, size: number): Promise<string> {
  const c = cap()
  if (!c) throw new Error('Native tidak tersedia')
  const r = await c.nativePromise('FileSave', 'thumb', { path, size })
  return 'data:image/jpeg;base64,' + String(r.data || '')
}

export async function savePath(path: string, data: string): Promise<void> {
  const c = cap()
  if (!c) throw new Error('Native tidak tersedia')
  await c.nativePromise('FileSave', 'savePath', { path, data })
}

const SAVE_DIR_KEY = 'oo-fp-savedir'
const SAVE_DIR_DEF = 'Documents/ZenOffice'

export function lastSaveDir(): string {
  try {
    const v = window.localStorage.getItem(SAVE_DIR_KEY)
    return v === null ? SAVE_DIR_DEF : v
  } catch {
    return SAVE_DIR_DEF
  }
}

export function rememberSaveDir(d: string): void {
  try {
    window.localStorage.setItem(SAVE_DIR_KEY, d)
  } catch {
    /* abaikan */
  }
}

export async function searchFiles(path: string, query: string): Promise<{ list: DirEntry[]; truncated: boolean }> {
  const c = cap()
  if (!c) return { list: [], truncated: false }
  const r = await c.nativePromise('FileSave', 'searchFiles', { path, query })
  const list: DirEntry[] = (r.entries || []).map((e: any) => ({
    name: String(e.name),
    dir: !!e.dir,
    size: Number(e.size) || 0,
    modified: Number(e.modified) || 0
  }))
  return { list, truncated: !!r.truncated }
}
