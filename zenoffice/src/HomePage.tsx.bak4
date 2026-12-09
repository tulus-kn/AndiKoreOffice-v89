import { useCallback, useEffect, useMemo, useState, type DragEvent } from 'react'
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
import { listRecents, type RecentItem } from './recents'
import { openFileObject, pickLocalFile, startNew, type Ext } from './newDoc'

type Kind = 'all' | 'word' | 'cell' | 'slide' | 'pdf'
type Item = WorkspaceFile | RecentItem

const CARDS: { ext?: Ext; label: string; sub: string; cls: string; badge: string }[] = [
  { ext: 'docx', label: 'Docs', sub: '.docx', cls: 'word', badge: 'W' },
  { ext: 'xlsx', label: 'Sheets', sub: '.xlsx', cls: 'cell', badge: 'X' },
  { ext: 'pptx', label: 'Slides', sub: '.pptx', cls: 'slide', badge: 'P' },
  { ext: 'pdf', label: 'PDF', sub: '.pdf', cls: 'pdf', badge: 'PDF' }
]

const CHIPS: { k: Kind; label: string }[] = [
  { k: 'all', label: 'All' },
  { k: 'word', label: 'Docs' },
  { k: 'cell', label: 'Sheets' },
  { k: 'slide', label: 'Slides' },
  { k: 'pdf', label: 'PDFs' }
]

const STAR_KEY = 'oo-web-local-stars'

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
  if (d.toDateString() === now.toDateString()) return 'Today'
  const y = new Date(now)
  y.setDate(now.getDate() - 1)
  if (d.toDateString() === y.toDateString()) return 'Yesterday'
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function greeting(): string {
  const h = new Date().getHours()
  if (h >= 5 && h < 12) return 'Good morning'
  if (h >= 12 && h < 18) return 'Good afternoon'
  if (h >= 18 && h < 22) return 'Good evening'
  return 'Good night'
}

function loadStars(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(STAR_KEY) || '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export function HomePage(props: { navigate: (to: string) => void }) {
  const { navigate } = props
  const { t } = useLocale()
  const fsOk = useMemo(() => supportsFileSystemAccess(), [])
  const [dir, setDir] = useState<FileSystemDirectoryHandle | null>(null)
  const [needAuth, setNeedAuth] = useState(false)
  const [files, setFiles] = useState<WorkspaceFile[]>([])
  const [recents, setRecents] = useState<RecentItem[]>([])
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [view, setView] = useState<'recent' | 'starred'>('recent')
  const [kind, setKind] = useState<Kind>('all')
  const [q, setQ] = useState('')
  const [stars, setStars] = useState<string[]>(loadStars)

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

  async function openWorkspaceFile(file: Item) {
    try {
      const buffer = 'buffer' in file ? file.buffer : await readFileBuffer(file.handle)
      setPendingDoc({ title: file.name, fileType: file.fileType, buffer, handle: 'buffer' in file ? undefined : file.handle })
      navigate(`/editor?open=${file.fileType}`)
    } catch (e) {
      setError(`${t('openFailed')}${(e as Error)?.message || e}`)
    }
  }


  async function onReauth() {
    if (!dir) return
    const perm = await ensurePermission(dir, 'readwrite')
    if (perm !== 'granted') {
      setError(t('permDenied'))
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
      .filter((f) => (view === 'starred' ? stars.includes(f.name) : true))
      .filter((f) => (needle ? f.name.toLowerCase().includes(needle) : true))
      .sort((a, b) => b.lastModified - a.lastModified)
  }, [files, recents, kind, view, q, stars])

  const side = (k: Kind, label: string, cls: string, badge: string) => (
    <button
      type="button"
      className={`zh-nav${kind === k && view === 'recent' ? ' on' : ''}`}
      onClick={() => {
        setView('recent')
        setKind(k)
      }}
    >
      <span className={`zh-mini ${cls}`}>{badge}</span>
      {label}
    </button>
  )

  return (
    <div
      className={`zh${dragOver ? ' over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
    >
      <aside className="zh-side">
        <div className="zh-brand">
          <span className="zh-logo">OO</span>
          <b>office-web-local</b>
        </div>

        <button
          type="button"
          className={`zh-nav${view === 'recent' && kind === 'all' ? ' on' : ''}`}
          onClick={() => {
            setView('recent')
            setKind('all')
          }}
        >
          <span className="zh-gl">◷</span>Recent
        </button>
        <button type="button" className={`zh-nav${view === 'starred' ? ' on' : ''}`} onClick={() => setView('starred')}>
          <span className="zh-gl">☆</span>Starred
        </button>
        {needAuth && (
          <button type="button" className="zh-nav" onClick={() => void onReauth()}>
            <span className="zh-gl">⟳</span>Re-authorize folder
          </button>
        )}

        <div className="zh-line" />
        <div className="zh-cap">WORKSPACE</div>
        {side('word', 'Docs', 'word', 'W')}
        {side('cell', 'Sheets', 'cell', 'X')}
        {side('slide', 'Slides', 'slide', 'P')}
        {side('pdf', 'PDF', 'pdf', 'PDF')}

        <div className="zh-foot">
          <button type="button" className="zh-open" onClick={() => pickLocalFile(navigate)}>
            ↑ Open local file
          </button>
          <div className="zh-where">
            <span className="zh-dot" />
            <span>
              <b>On this device</b>
              <i>{dir ? dir.name : 'No folder selected'}</i>
            </span>
          </div>
          {dir && (
            <div className="zh-mini-links">
              <button type="button" className="linkish" onClick={() => void refreshList(dir)}>
                Refresh
              </button>
              <button
                type="button"
                className="linkish mute"
                onClick={() => {
                  void clearDirectoryHandle()
                  setDir(null)
                  setFiles([])
                }}
              >
                Clear workspace
              </button>
            </div>
          )}
        </div>
      </aside>

      <main className="zh-main">
        <div className="zh-in">
          <div className="zh-hello">{greeting()}</div>
          <h1 className="zh-title">What would you like to create today?</h1>
          <p className="zh-sub">Open a file or start something new. Everything stays on this device.</p>

          {error && <div className="banner warn">{error}</div>}

          <div className="zh-cards">
            {CARDS.map((c) => (
              <button
                key={c.label}
                type="button"
                className={`zh-card${c.ext ? '' : ' off'}`}
                disabled={!c.ext}
                onClick={() => c.ext && startNew(c.ext, t('newDocTitle'), navigate)}
              >
                <span className={`zh-ico ${c.cls}`}>{c.badge}</span>
                <span className="zh-ct">
                  <b>{c.label}</b>
                  <i>{c.sub}</i>
                </span>
              </button>
            ))}
          </div>

          <div className="zh-bar">
            <h2>
              {view === 'starred' ? 'Starred' : 'Recent'} <span>· {shown.length} files</span>
            </h2>
            <input className="zh-search" placeholder="Search files" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="zh-chips">
              {CHIPS.map((c) => (
                <button key={c.k} type="button" className={kind === c.k ? 'on' : ''} onClick={() => setKind(c.k)}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="zh-head">
            <span />
            <span />
            <span>Name</span>
            <span>Modified</span>
            <span>Size</span>
          </div>

          {!shown.length ? (
            <div className="zh-empty">
              <b>No files yet</b>
              <span>Files you save will show up here.</span>
            </div>
          ) : (
            shown.map((f) => (
              <div key={f.name} className="zh-row" role="button" tabIndex={0} onClick={() => void openWorkspaceFile(f)}>
                <button
                  type="button"
                  className={`zh-star${stars.includes(f.name) ? ' on' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleStar(f.name)
                  }}
                >
                  {stars.includes(f.name) ? '★' : '☆'}
                </button>
                <span className={`zh-mini ${kindOf(f.fileType)}`}>{f.fileType.slice(0, 3).toUpperCase()}</span>
                <span className="zh-name">{f.name}</span>
                <span className="zh-mut">{fmtDate(f.lastModified)}</span>
                <span className="zh-mut">{formatSize(f.size)}</span>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  )
}
