import { tr, useTx } from './tx'
import { ensureLocCss } from './zsLoc'
import zoLogo from './zoLogoData'
import './zoLayout'
import { zoShareDialog } from './zoShare'
import { ZoClock, zoFmtStamp } from './ZoClock'
import { NATIVE_DIR as ZS_NDIR } from './nativeFiles'
import { zsToast } from './zsToast'
import { loadRecentPaths, touchRecentPath, forgetRecentPath, type RecentPathItem } from './recentPath'
import { readPath as zsReadPath } from './nativeFiles'
import { zoWatchIncoming } from './zoIncoming'
import { useEffect as zoUseEffect, useRef as zoUseRef } from 'react'
import { loadRecentLog, touchRecent, forgetRecent, renameRecent, seedRecentLog, type RecentLogItem } from './recentLog'
import type { CSSProperties as ZsCSS } from 'react'
import { ZenFileMenu, menuColors, type MenuTarget } from './ZenFileMenu'
import { Fragment as ZsFrag } from 'react'
import { useCallback, useEffect, useMemo, useState, type DragEvent } from 'react'
import { FormaIcon, kindFromCls } from './formaIcons'
import { NATIVE_DIR, listNativeFiles, nativeFilesOk, readNativeFile, storageInfo } from './nativeFiles'
import {
  clearDirectoryHandle,
  ensurePermission,
  listOfficeFiles,
  loadDirectoryHandle,
  readFileBuffer,
  supportsFileSystemAccess,
  type WorkspaceFile
} from './fs/workspace'
import { useLocale } from './i18n'
import { setPendingDoc } from './pendingDoc'
import { listRecents, removeRecent, type RecentItem } from './recents'
import { openFileObject, pickLocalFile, startNew, type Ext } from './newDoc'
import { getProfile, initials } from './profile'
import { TemplatesPage } from './TemplatesPage'
import { TrashPage } from './TrashPage'

type Kind = 'all' | 'word' | 'cell' | 'slide' | 'pdf'
type View = 'recent' | 'starred' | 'files' | 'templates' | 'trash'
type Item = WorkspaceFile | RecentItem

const CARDS: { ext: Ext; label: string; cls: string }[] = [
  { ext: 'docx', get label() { return tr('chipDocs') }, cls: 'word' },
  { ext: 'xlsx', get label() { return tr('chipSheets') }, cls: 'cell' },
  { ext: 'pptx', get label() { return tr('chipSlides') }, cls: 'slide' },
  { ext: 'pdf', label: 'PDF', cls: 'pdf' }
]

const CHIPS: { k: Kind; label: string }[] = [
  { k: 'all', get label() { return tr('chipAll') } },
  { k: 'word', get label() { return tr('chipDocs') } },
  { k: 'cell', get label() { return tr('chipSheets') } },
  { k: 'slide', get label() { return tr('chipSlides') } },
  { k: 'pdf', get label() { return tr('chipPdfs') } }
]

const INFO: Record<string, { title: string; desc: string }> = {
  word: { get title() { return tr('infoWordT') }, get desc() { return tr('infoWordD') } },
  cell: { get title() { return tr('infoCellT') }, get desc() { return tr('infoCellD') } },
  slide: { get title() { return tr('infoSlideT') }, get desc() { return tr('infoSlideD') } },
  pdf: { get title() { return tr('infoPdfT') }, get desc() { return tr('infoPdfD') } }
}

const D_HOME = 'M3 11l9-8 9 8M5 10v10h14V10'
const D_FILES = 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'
const D_TPL = 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'
const D_TRASH = 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z'
const D_STAR = 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'

const STAR_KEY = 'oo-web-local-stars'
const skey = (f: any): string => (f && f.zsPath) || f.name

function Ico(props: { d: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={props.d} />
    </svg>
  )
}

function kindOf(ft: string): Exclude<Kind, 'all'> {
  if (ft === 'xlsx' || ft === 'xls' || ft === 'ods') return 'cell'
  if (ft === 'pptx' || ft === 'ppt' || ft === 'odp') return 'slide'
  if (ft === 'pdf') return 'pdf'
  return 'word'
}

function formatSize(bytes: number): string {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`
}

function fmtDate(ms: number): string {
  const d = new Date(ms)
  const now = new Date()
  if (d.toDateString() === now.toDateString()) return tr('today')
  const y = new Date(now)
  y.setDate(now.getDate() - 1)
  if (d.toDateString() === y.toDateString()) return tr('yesterday')
  return d.toLocaleDateString(tr('dateLoc'), { month: 'short', day: 'numeric' })
}

function loadStars(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(STAR_KEY) || '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

// ZS-V2
export function HomePage(props: { navigate: (to: string) => void }) {
  const { navigate } = props
  const zoNavRef = zoUseRef(navigate)
  zoNavRef.current = navigate
  zoUseEffect(() => zoWatchIncoming((to: string) => zoNavRef.current(to)), [])
  const { t } = useLocale()
  useTx()
  const [profile, setProf] = useState(getProfile)
  useEffect(() => {
    const f = () => setProf(getProfile())
    window.addEventListener('zs-profile-changed', f)
    return () => window.removeEventListener('zs-profile-changed', f)
  }, [])
  const fsOk = useMemo(() => supportsFileSystemAccess(), [])
  const [dir, setDir] = useState<FileSystemDirectoryHandle | null>(null)
  const [needAuth, setNeedAuth] = useState(false)
  const [files, setFiles] = useState<WorkspaceFile[]>([])
  const [recents, setRecents] = useState<RecentItem[]>([])
  const [error, setErrorRaw] = useState('')
  const setError = (m: string | null | undefined) => {
    if (m) zsToast(String(m))
  }
  void setErrorRaw
  const [dragOver, setDragOver] = useState(false)
  const [view, setView] = useState<View>('recent')
  const [kind, setKind] = useState<Kind>('all')
  const [q, setQ] = useState('')
  const [sortKey, setSortKey] = useState<'date' | 'name' | 'size'>('date')
  const [sortAsc, setSortAsc] = useState(false)
  const [layout, setLayout] = useState<'list' | 'grid'>(() => {
    try {
      return localStorage.getItem('zs-layout') === 'grid' ? 'grid' : 'list'
    } catch {
      return 'list'
    }
  })
  const [zoClock, setZoClock] = useState<boolean>(() => {
    try {
      return localStorage.getItem('oo-web-local-home-clock') === '1'
    } catch {
      return false
    }
  })
  const toggleClock = () => {
    const n = !zoClock
    setZoClock(n)
    try { localStorage.setItem('oo-web-local-home-clock', n ? '1' : '0') } catch {}
  }
  const pickLayout = (l: 'list' | 'grid') => {
    setLayout(l)
    try {
      localStorage.setItem('zs-layout', l)
    } catch {}
  }
  const [stars, setStars] = useState<string[]>(loadStars)
  const [rowMenu, setRowMenu] = useState<MenuTarget | null>(null)
  const [leaving, setLeaving] = useState('')
  const [nativeFiles, setNativeFiles] = useState<any[]>([])
  const [disk, setDisk] = useState<{ free: number; total: number }>({ free: 0, total: 0 })
  const [rlog, setRlog] = useState<RecentLogItem[]>(loadRecentLog)
  const [showLoc, setShowLoc] = useState<boolean>(() => {
    try {
      return localStorage.getItem('zs-show-loc') === '1'
    } catch {
      return false
    }
  })
  const toggleLoc = () =>
    setShowLoc((v) => {
      try {
        localStorage.setItem('zs-show-loc', v ? '0' : '1')
      } catch {}
      return !v
    })
  useEffect(() => {
    ensureLocCss()
  }, [])
  const locOf = (f: any): string => (f.zsPath ? f.zsPath.split('/').slice(0, -1).join('/') || '/' : ZS_NDIR)
  const [plog, setPlog] = useState<RecentPathItem[]>(loadRecentPaths)
  useEffect(() => {
    const f = () => setPlog(loadRecentPaths())
    window.addEventListener('zs-recent-log-changed', f)
    return () => window.removeEventListener('zs-recent-log-changed', f)
  }, [])
  useEffect(() => {
    const f = () => setRlog(loadRecentLog())
    window.addEventListener('zs-recent-log-changed', f)
    return () => window.removeEventListener('zs-recent-log-changed', f)
  }, [])
  useEffect(() => {
    if (nativeFiles.length) seedRecentLog(nativeFiles)
  }, [nativeFiles])
  const loadNative = useCallback(() => {
    if (!nativeFilesOk()) return
    void listNativeFiles().then(setNativeFiles).catch(() => {})
  }, [])
  useEffect(() => {
    loadNative()
    window.addEventListener('oo-recents-changed', loadNative)
    return () => window.removeEventListener('oo-recents-changed', loadNative)
  }, [loadNative])
  useEffect(() => {
    if (nativeFilesOk()) void storageInfo().then(setDisk).catch(() => {})
  }, [])

  const refreshList = useCallback(async (handle: FileSystemDirectoryHandle) => {
    setFiles(await listOfficeFiles(handle))
  }, [])

  useEffect(() => {
    if (!fsOk) return
    let cancelled = false
    ;(async () => {
      try {
        const saved = await loadDirectoryHandle()
        if (!saved || cancelled) return
        const perm = await saved.queryPermission({ mode: 'readwrite' })
        setDir(saved)
        if (perm === 'granted') {
          setNeedAuth(false)
          await refreshList(saved)
        } else {
          setNeedAuth(true)
        }
      } catch (e) {
        console.warn(e)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [fsOk, refreshList])

  useEffect(() => {
    const load = () => void listRecents().then(setRecents).catch(() => {})
    load()
    window.addEventListener('oo-recents-changed', load)
    return () => window.removeEventListener('oo-recents-changed', load)
  }, [])

  function toggleStar(name: string) {
    const next = stars.includes(name) ? stars.filter((n) => n !== name) : [...stars, name]
    setStars(next)
    try {
      localStorage.setItem(STAR_KEY, JSON.stringify(next))
    } catch {}
  }

  function openRowMenu(e: { currentTarget: HTMLElement }, name: string) {
    const r = e.currentTarget.getBoundingClientRect()
    const { bg, fg } = menuColors(e.currentTarget)
    const w = 168
    const h = 172
    const x = Math.max(8, Math.min(r.right - w, window.innerWidth - w - 8))
    const y = r.bottom + 4 + h > window.innerHeight ? Math.max(8, r.top - h - 4) : r.bottom + 4
    setRowMenu({ name, x, y, bg, fg })
  }

  function onFileDone(kind: 'rename' | 'delete' | 'copy' | 'forget' | 'open' | 'pin' | 'openCopy', name: string, to?: string, size?: number) {
    if (kind === 'open' || kind === 'pin' || kind === 'openCopy') {
      zsRecentAction(kind, name)
      return
    }
    if (kind === 'forget') {
      setLeaving(name)
      window.setTimeout(() => {
        forgetRecent(name)
        setLeaving('')
      }, 260)
      return
    }
    if (kind === 'delete') window.setTimeout(() => forgetRecent(name), 260)
    if (kind === 'rename' && to) renameRecent(name, to)
    const moveStar = (from: string, into?: string) => {
      setStars((prev) => {
        if (!prev.includes(from)) return prev
        const next = prev.filter((n) => n !== from)
        if (into && !next.includes(into)) next.push(into)
        try {
          localStorage.setItem(STAR_KEY, JSON.stringify(next))
        } catch {}
        return next
      })
    }
    if (kind === 'delete') {
      setLeaving(name)
      window.setTimeout(() => {
        setNativeFiles((fs) => fs.filter((f) => f.name !== name))
        setLeaving('')
      }, 260)
      moveStar(name)
    } else if (kind === 'rename' && to) {
      setNativeFiles((fs) => fs.map((f) => (f.name === name ? { ...f, name: to } : f)))
      moveStar(name, to)
    } else if (kind === 'copy' && to) {
      const ext = to.slice(to.lastIndexOf('.') + 1).toLowerCase()
      setNativeFiles((fs) => [{ name: to, fileType: ext, size: size ?? 0, modified: Date.now() }, ...fs])
    }
    if (kind !== 'copy') void removeRecent(name).then(() => listRecents().then(setRecents)).catch(() => {})
  }

  function zsRecentAction(kind: 'open' | 'pin' | 'openCopy', name: string) {
    const f: any = nativeByName.get(name) || pathItems.find((x: any) => x.name === name)
    if (!f) return
    if (kind === 'open') {
      if (f.zsPath) void openByPath(f.zsPath)
      else void openNative(f)
      return
    }
    if (kind === 'pin') {
      const k = skey(f)
      setStars((prev) => {
        const next = prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]
        try {
          localStorage.setItem(STAR_KEY, JSON.stringify(next))
        } catch {}
        return next
      })
      return
    }
    void (async () => {
      try {
        const buf = f.zsPath ? await zsReadPath(f.zsPath) : await readNativeFile(f.name)
        setPendingDoc({ title: tr('copyOf', { n: String(f.name) }), fileType: f.fileType, buffer: buf, ephemeral: true })
        navigate('/editor?open=' + f.fileType)
      } catch (e) {
        setError(tr('openFileFail') + ((e as Error)?.message || e))
      }
    })()
  }

  function goView(v: View) {
    setView(v)
    setKind('all')
    setQ('')
    loadNative()
  }

  const hmRef = zoUseRef<() => void>(() => {})
  hmRef.current = () => {
    const w = window as any
    const p = w.__zsHm
    if (!p) return
    w.__zsHm = null
    if (p.kind === 'view') goView(p.view as View)
    else if (p.kind === 'open') {
      if (p.path) void openByPath(p.path)
      else void openNative({ name: p.name, fileType: (String(p.name).split('.').pop() || 'docx').toLowerCase() })
    }
  }
  useEffect(() => {
    const f = () => hmRef.current()
    window.addEventListener('zs-hm', f)
    f()
    return () => window.removeEventListener('zs-hm', f)
  }, [])

  async function openWorkspaceFile(file: Item) {
    const zp = (file as any).zsPath as string | undefined
    if (zp) {
      await openByPath(zp)
      return
    }
    try {
      const buffer = 'buffer' in file ? file.buffer : await readFileBuffer(file.handle)
      setPendingDoc({ title: file.name, fileType: file.fileType, buffer, handle: 'buffer' in file ? undefined : file.handle })
      navigate(`/editor?open=${file.fileType}`)
    } catch (e) {
      setError(tr('openFileFail') + ((e as Error)?.message || e))
    }
  }

  async function openByPath(p: string) {
    try {
      const buffer = await zsReadPath(p)
      const name = p.split('/').pop() || p
      const ext = (name.split('.').pop() || 'docx').toLowerCase()
      touchRecentPath(p, buffer.byteLength)
      setPendingDoc({ title: name, fileType: ext, buffer, ephemeral: true, path: p })
      navigate('/editor?open=' + ext)
    } catch (e) {
      const msg = String((e as Error)?.message || e)
      if (msg.includes('tidak valid')) {
        forgetRecentPath(p)
        zsToast(tr('fileNotFound', { n: p.split('/').pop() || p }))
      } else {
        setError(tr('openFileFail') + msg)
      }
    }
  }

  async function openNative(f: any) {
    try {
      const buffer = await readNativeFile(f.name)
      touchRecent(f.name)
      setPendingDoc({ title: f.name, fileType: f.fileType, buffer, handle: undefined, nativeName: f.name })
      navigate('/editor?open=' + f.fileType)
    } catch (e) {
      setError(tr('openFileFail') + ((e as Error)?.message || e))
    }
  }

  async function zoShareRow(f: any) {
    try {
      let buffer: ArrayBuffer
      if (f.zsPath) buffer = await zsReadPath(f.zsPath)
      else if ('native' in f) buffer = await readNativeFile(f.name)
      else if ('buffer' in f) buffer = f.buffer
      else buffer = await readFileBuffer(f.handle)
      const ft = String(f.fileType || 'docx').toLowerCase()
      zoShareDialog({ name: f.name, ext: ft, types: [{ ext: ft, label: ft.toUpperCase() }], getBuffer: async () => buffer })
    } catch (e) {
      setError(tr('openFileFail') + ((e as Error)?.message || e))
    }
  }

  async function onReauth() {
    if (!dir) return
    const perm = await ensurePermission(dir, 'readwrite')
    if (perm !== 'granted') {
      setError(tr('storageDenied'))
      return
    }
    setNeedAuth(false)
    await refreshList(dir)
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files?.[0]
    if (f) void openFileObject(f, navigate)
  }

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const names = new Set(files.map((f) => f.name))
    const merged: Item[] = [...files, ...recents.filter((r) => !names.has(r.name))]
    return merged
      .filter((f) => (kind === 'all' ? true : kindOf(f.fileType) === kind))
      .filter((f) => (view === 'starred' ? stars.includes(skey(f)) : true))
      .filter((f) => (needle ? f.name.toLowerCase().includes(needle) : true))
      .sort((a, b) => b.lastModified - a.lastModified)
  }, [files, recents, kind, view, q, stars])

  const nativeItems: any[] = nativeFiles.map((f) => ({ name: f.name, fileType: f.fileType, lastModified: f.modified, size: f.size, native: true }))
  const merged: any[] = nativeFilesOk() ? nativeItems : [...files, ...recents.filter((r) => !files.some((f) => f.name === r.name))]
  const nativeByName = new Map<string, any>(nativeItems.map((f): [string, any] => [f.name, f]))
  const recentItems: any[] = rlog
    .filter((r) => nativeByName.has(r.name))
    .map((r) => ({ ...nativeByName.get(r.name), lastModified: r.t }))
    .filter((f) => (kind === 'all' || kindOf(f.fileType) === kind) && (!q || f.name.toLowerCase().includes(q.toLowerCase())))
  const pathItems: any[] = plog
    .map((r) => ({ name: r.name, fileType: (r.name.split('.').pop() || '').toLowerCase(), size: r.size, modified: r.t, lastModified: r.t, zsPath: r.path }))
    .filter((f) => (kind === 'all' || kindOf(f.fileType) === kind) && (!q || f.name.toLowerCase().includes(q.toLowerCase())))
  const recentAll: any[] = [...recentItems, ...pathItems]
  const pathOnlyNames: string[] = pathItems.filter((f) => !nativeByName.has(f.name)).map((f) => f.name)
  const listBase: any[] =
    view === 'files' || (view === 'starred' && nativeFilesOk()) // ZS15
      ? nativeItems.filter((f) => (kind === 'all' || kindOf(f.fileType) === kind) && (!q || f.name.toLowerCase().includes(q.toLowerCase())) && (view !== 'starred' || stars.includes(skey(f))))
      : view === 'recent' && nativeFilesOk()
        ? recentAll
        : (shown as any[])
  const cmp = (a: any, b: any) => {
    const r =
      sortKey === 'name'
        ? String(a.name).localeCompare(String(b.name), undefined, { numeric: true, sensitivity: 'base' })
        : sortKey === 'size'
          ? (Number(a.size) || 0) - (Number(b.size) || 0)
          : (Number(a.lastModified) || 0) - (Number(b.lastModified) || 0)
    return sortAsc ? r : -r
  }
  const listSorted: any[] = [...listBase, ...(view === 'starred' && nativeFilesOk() ? pathItems.filter((f) => stars.includes(f.zsPath)) : [])].sort(cmp)
  const listShown: any[] =
    view === 'recent' && sortKey === 'date'
      ? [...listSorted.filter((f) => stars.includes(skey(f))), ...listSorted.filter((f) => !stars.includes(skey(f)))]
      : listSorted
  const groupOn = sortKey === 'date'
  const grp = (f: any) => {
    if (view === 'recent' && stars.includes(skey(f))) return tr('pinned')
    const d = new Date(f.lastModified)
    const now = new Date()
    if (d.toDateString() === now.toDateString()) return tr('today')
    const y = new Date(now)
    y.setDate(now.getDate() - 1)
    if (d.toDateString() === y.toDateString()) return tr('yesterday')
    return tr('earlier')
  }
  const pickSort = (k: 'date' | 'name' | 'size') => {
    if (k === sortKey) setSortAsc(!sortAsc)
    else {
      setSortKey(k)
      setSortAsc(k === 'name')
    }
  }
  const totalSize = merged.reduce((n, f) => n + (Number(f.size) || 0), 0)
  const activity = [...merged].sort((a, b) => b.lastModified - a.lastModified).slice(0, 20)
  const pct = disk.total ? Math.min(100, Math.max(2, (totalSize / disk.total) * 100)) : 0
  const viewLabel = view === 'trash' ? tr('vTrash') : view === 'templates' ? tr('vTemplates') : view === 'starred' ? tr('vStarred') : view === 'files' ? tr('vFiles') : tr('vHome')
  const panelTitle = view === 'starred' ? tr('panelStarred') : view === 'files' ? tr('vFiles') : tr('panelRecent')

  return (
    <div
      className={`of${dragOver ? ' over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
    >
      <div className="zs-app">
        <aside className="zs-side">
          <div className="zs-brand">
            <img className="zs-logo" src={zoLogo} alt="" />
            <b>
              Andy Kore <span>Office</span>
            </b>
          </div>
          <div className="zs-ws">
            <small>{tr('workspace')}</small>
            <strong>{tr('personalWs')}</strong>
            <span>{nativeFilesOk() ? NATIVE_DIR : dir ? dir.name : tr('noFolder')}</span>
          </div>
          <div>
            <div className="zo-newopen">
              <button
                type="button"
                className="zo-new"
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect()
                  window.dispatchEvent(new CustomEvent('zs-open-new', { detail: { left: r.left, bottom: r.bottom } }))
                }}
              >
                <span aria-hidden="true">+</span> {tr('zohNew')}
              </button>
              <button type="button" className="zo-open" onClick={() => pickLocalFile(navigate)}>
                {tr('zohOpen')}
              </button>
            </div>
            <div className="zs-label">{tr('mainMenu')}</div>
            <nav className="zs-nav">
              <button type="button" className={view === 'recent' ? 'on' : ''} onClick={() => goView('recent')}>
                <Ico d={D_HOME} />
                {tr('vHome')}
              </button>
              <button type="button" className={view === 'files' ? 'on' : ''} onClick={() => goView('files')}>
                <Ico d={D_FILES} />
                {tr('vFiles')}
              </button>
              <button type="button" className={view === 'starred' ? 'on' : ''} onClick={() => goView('starred')}>
                <Ico d={D_STAR} />
                {tr('vStarred')}
              </button>
              <button type="button" className={view === 'templates' ? 'on' : ''} onClick={() => goView('templates')}>
                <Ico d={D_TPL} />
                {tr('vTemplates')}
              </button>
              <button type="button" className={view === 'trash' ? 'on' : ''} onClick={() => goView('trash')}>
                <Ico d={D_TRASH} />
                {tr('vTrash')}
              </button>
            </nav>
          </div>
          <div>
            <div className="zs-label">{tr('applications')}</div>
            <nav className="zs-nav">
              {CARDS.map((c) => (
                <button key={c.label} type="button" onClick={() => startNew(c.ext, t('newDocTitle'), navigate)}>
                  <FormaIcon kind={kindFromCls(c.cls)} size={20} />
                  {INFO[c.cls].title}
                </button>
              ))}
                <button type="button" onClick={() => navigate('/ref')}>
                  <FormaIcon kind="ref" size={20} />
                  {tr('refT')}
                </button>
                <button type="button" onClick={() => navigate('/md')}>
                  <FormaIcon kind="md" size={20} />
                  {tr('mdT')}
                </button>
            </nav>
          </div>
          <div className="zs-side-bottom">
            <div className="zs-storage">
              <div className="zs-storage-top">
                <strong>{tr('storage')}</strong>
                <span>{formatSize(totalSize)}</span>
              </div>
              {disk.total > 0 && (
                <div className="zs-track">
                  <i style={{ width: `${pct}%` }} />
                </div>
              )}
              <small>{disk.total ? tr('freeOf', { a: formatSize(disk.free), b: formatSize(disk.total) }) : tr('nDocs', { n: merged.length })}</small>
            </div>
          <button type="button" className="zs-profile" onClick={() => window.dispatchEvent(new CustomEvent('zs-open-settings', { detail: 'profile' }))}>
            <span className="zs-avatar" style={profile.photo ? { backgroundImage: `url(${profile.photo})`, backgroundSize: 'cover', backgroundPosition: 'center' } : { background: profile.color }}>{profile.photo ? null : initials(profile.name)}</span>
            <span className="zs-pname">
              <strong>{profile.name}</strong>
              <small>{tr('profSettings')}</small>
            </span>
          </button>
          </div>
        </aside>

        <main className={'zs-main' + (view === 'templates' ? ' tpl-on' : '') + (view === 'trash' ? ' trash-on' : '')}>
          <header className="zs-top">
            <div className={`zs-crumb${zoClock ? ' zo-crumb-clock' : ''}`}>
              {tr('workspaceCrumb')} <span> / </span> <b>{viewLabel}</b>
              <ZoClock on={zoClock} />
            </div>
            <div className="zs-top-actions">
              <label className="zs-search">
                <span>⌕</span>
                <input placeholder={tr('searchPh')} value={q} onChange={(e) => setQ(e.target.value)} />
              </label>
            </div>
          </header>

          {view === 'templates' && <TemplatesPage navigate={navigate} />}
          {view === 'trash' && <TrashPage />}

          {error && <div className="banner warn">{error}</div>}


          <div className="zs-head">
            <div>
              <h2>{tr('appsTitle')}</h2>
              <p>{tr('appsSub')}</p>
            </div>
            <span>{tr('toolsAvail6')}</span>
          </div>
          <section className="zs-tools">
            {CARDS.map((c) => (
              <button key={c.label} type="button" className="zs-tool" onClick={() => startNew(c.ext, t('newDocTitle'), navigate)}>
                <span className={`zs-tile ${c.cls}`}>
                  <FormaIcon kind={kindFromCls(c.cls)} size={26} />
                </span>
                <strong>{INFO[c.cls].title}</strong>
                <small>{INFO[c.cls].desc}</small>
              </button>
            ))}
            <button type="button" className="zs-tool" onClick={() => navigate('/ref')}>
              <span className="zs-tile ref">
                <FormaIcon kind="ref" size={26} />
              </span>
              <strong>{tr('refT')}</strong>
              <small>{tr('refD')}</small>
            </button>
            <button type="button" className="zs-tool" onClick={() => navigate('/md')}>
              <span className="zs-tile md">
                <FormaIcon kind="md" size={26} />
              </span>
              <strong>{tr('mdT')}</strong>
              <small>{tr('mdD')}</small>
            </button>
          </section>

          <div className="zs-lower">
            <section className="zs-panel">
              <div className="zs-panel-head">
                <h2>
                  {panelTitle} <span>· {listShown.length}</span>
                </h2>
                <div className="zs-tabs">
                  {CHIPS.map((c) => (
                    <button key={c.k} type="button" className={kind === c.k ? 'on' : ''} onClick={() => setKind(c.k)}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="zs-viewtabs">
                <button type="button" className={view === 'recent' ? 'on' : ''} onClick={() => goView('recent')}>
                  {tr('tabRecent')}
                </button>
                <button type="button" className={view === 'starred' ? 'on' : ''} onClick={() => goView('starred')}>
                  {tr('vStarred')}
                </button>
                <button type="button" className={view === 'files' ? 'on' : ''} onClick={() => goView('files')}>
                  {tr('vFiles')}
                </button>
              </div>

              <div className="zs-sortbar">
                <span>{tr('sort')}</span>
                {(['date', 'name', 'size'] as const).map((k) => (
                  <button key={k} type="button" className={sortKey === k ? 'on' : ''} onClick={() => pickSort(k)}>
                    {k === 'date' ? tr('byDate') : k === 'name' ? tr('byName') : tr('bySize')}
                    {sortKey === k ? (sortAsc ? ' ↑' : ' ↓') : ''}
                  </button>
                ))}
                <button type="button" className="zs-sortdir" aria-label={tr('reverse')} title={tr('reverse')} onClick={() => setSortAsc(!sortAsc)}>
                  <svg
                    viewBox="0 0 24 24"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ transform: sortAsc ? 'rotate(180deg)' : 'none', transition: 'transform .3s cubic-bezier(.2,.8,.2,1)' }}
                  >
                    <path d="M12 5v14M6 13l6 6 6-6" />
                  </svg>
                </button>
                <span className="zs-sp" />
                <div className="zs-layout" role="group" aria-label={tr('zohClock')} style={{ marginInlineEnd: 8 }}>
                  <button type="button" className={zoClock ? 'on' : ''} aria-label={tr('zohClock')} aria-pressed={zoClock} title={tr('zohClock')} onClick={toggleClock}>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                  </button>
                </div>
                <div className="zs-layout" role="group" aria-label={tr('location')} style={{ marginRight: 8 }}>
                  <button type="button" className={showLoc ? 'on' : ''} aria-label={tr('showLoc')} aria-pressed={showLoc} title={tr('showLoc')} onClick={toggleLoc}>
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    </svg>
                  </button>
                </div>
                <div className="zs-layout" role="group" aria-label={tr('layout')}>
                  <button type="button" className={layout === 'list' ? 'on' : ''} aria-label={tr('listView')} onClick={() => pickLayout('list')}>
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                  <button type="button" className={layout === 'grid' ? 'on' : ''} aria-label={tr('gridView')} onClick={() => pickLayout('grid')}>
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
                      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
                      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
                      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
                    </svg>
                  </button>
                </div>
              </div>
              <ZenFileMenu target={rowMenu} names={nativeFiles.map((f) => f.name)} onClose={() => setRowMenu(null)} canForget={view === 'recent'} pathNames={pathOnlyNames} starredNames={[...nativeItems, ...pathItems].filter((f: any) => stars.includes(skey(f))).map((f: any) => f.name)} onDone={onFileDone} />
              {layout === 'list' && (
                <div className="zo-cols" aria-hidden="true">
                  <span>{tr('zohColName')}</span>
                  <span>{tr('zohColModified')}</span>
                </div>
              )}
              <div className={`zs-scroll${layout === 'grid' ? ' grid' : ''}`} key={`${view}-${kind}-${sortKey}-${sortAsc}-${layout}`}>
{!listShown.length ? (
                <div className="zs-empty">
                  <b>{tr('noFiles')}</b>
                  <span>{tr('noFilesHint')}</span>
                </div>
              ) : (
                listShown.map((f, i) => (
                  <ZsFrag key={f.name}>
                  {groupOn && (i === 0 || grp(listShown[i - 1]) !== grp(f)) && <div className="zs-group">{grp(f)}</div>}
                  <div className={`zs-file${f.name === leaving ? ' zs-leave' : ''}`} style={{ '--i': Math.min(i, 14) } as ZsCSS} role="button" tabIndex={0} onClick={() => void ('native' in f ? openNative(f) : openWorkspaceFile(f))}>
                    <span className={`zs-ficon ${kindOf(f.fileType)}`}>
                      <FormaIcon kind={kindFromCls(kindOf(f.fileType))} size={24} />
                    </span>
                    <span className="zs-fname">
                      <strong>{f.name}</strong>
                      <small>
                        {f.fileType.toUpperCase()} · {formatSize(f.size)}
                        {showLoc && <span className="zs-loc"> · {locOf(f)}</span>}
                        {zoClock && !!f.lastModified && <span className="zs-loc"> · {zoFmtStamp(f.lastModified)}</span>}
                      </small>
                    </span>
                    <time>{fmtDate(f.lastModified)}</time>
                    <button
                      type="button"
                      className={`zs-star${stars.includes(skey(f)) ? ' on' : ''}`}
                      aria-label={tr('star')}
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleStar(skey(f))
                      }}
                    >
                      {stars.includes(skey(f)) ? '★' : '☆'}
                    </button>
                    <button type="button" className="zo-shic" aria-label={tr('zoShare')} title={tr('zoShare')} onClick={(e) => { e.stopPropagation(); void zoShareRow(f) }}>
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" /></svg>
                    </button>
                    {'native' in f || f.zsPath ? (
                      <button
                        type="button"
                        className="zs-more"
                        aria-label={tr('more')}
                        onClick={(e) => {
                          e.stopPropagation()
                          openRowMenu(e, f.name)
                        }}
                      >
                        ⋯
                      </button>
                    ) : (
                      <span className="zs-more-ph" />
                    )}
                  </div>
                  </ZsFrag>
                ))
              )}
</div>
            </section>

            <aside className="zs-panel">
              <div className="zs-panel-head">
                <h2>{tr('wsOverview')}</h2>
              </div>
              <div className="zs-stats">
                <div className="zs-stat">
                  <small>{tr('totalDocs')}</small>
                  <strong>{merged.length}</strong>
                </div>
                <div className="zs-stat">
                  <small>{tr('panelStarred')}</small>
                  <strong>{merged.filter((f) => stars.includes(skey(f))).length + pathItems.filter((f) => stars.includes(f.zsPath)).length}</strong>
                </div>
              </div>
              <div className="zs-activity">
                <h3>{tr('recentActivity')}</h3>
                <div className="zs-act-list">
{!activity.length && <p className="zs-none">{tr('noActivity')}</p>}
                {activity.map((f) => (
                  <div key={f.name} className="zs-act">
                    <span className={`zs-dot ${kindOf(f.fileType)}`} />
                    <p>
                      <b>{f.name}</b> {tr('updated')}
                      <small>
                        {fmtDate(f.lastModified)} · {INFO[kindOf(f.fileType)].title}
                      </small>
                    </p>
                  </div>
                ))}
</div>
              </div>
              <div className="zs-quick">
                <h3>{tr('quickAccess')}</h3>
                <button type="button" onClick={() => pickLocalFile(navigate)}>
                  {tr('openLocalNoDots')} <span>→</span>
                </button>
                {needAuth && (
                  <button type="button" onClick={() => void onReauth()}>
                    {tr('reauthFolder')} <span>→</span>
                  </button>
                )}
                {dir && (
                  <button type="button" onClick={() => void refreshList(dir)}>
                    {tr('refresh')} <span>→</span>
                  </button>
                )}
                {dir && (
                  <button
                    type="button"
                    onClick={() => {
                      void clearDirectoryHandle()
                      setDir(null)
                      setFiles([])
                    }}
                  >
                    {tr('navClearWorkspace')} <span>→</span>
                  </button>
                )}
              </div>
            </aside>
          </div>

          <footer className="zs-foot">
            <span>ZENOFFICE © 2026</span>
            <span>Powered by ONLYOFFICE · AGPLv3</span>
          </footer>
        </main>
      </div>
    </div>
  )
}
