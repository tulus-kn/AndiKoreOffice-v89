import { tr } from './tx'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type TouchEvent as RTouch } from 'react'
import { createRoot } from 'react-dom/client'
import { FormaIcon, kindFromCls } from './formaIcons'
import { ZoFileIcon } from './zoFileIcons'
import { deletePath, hasAllFiles, listDir, searchFiles, makeDir, readPath, renamePath, requestAllFiles, storageInfo, thumbPath, lastSaveDir, rememberSaveDir, type DirEntry } from './nativeFiles'
import { openFileObject, pickLocalFileSystem } from './newDoc'

const FILTERS: { k: string; label: string; exts: string[] }[] = [
  { k: 'office', get label() { return tr('fl_office') }, exts: ['docx', 'doc', 'odt', 'rtf', 'xlsx', 'xls', 'ods', 'csv', 'pptx', 'ppt', 'odp', 'pdf'] },
  { k: 'word', get label() { return tr('fl_word') }, exts: ['docx', 'doc', 'odt', 'rtf'] },
  { k: 'cell', get label() { return tr('fl_cell') }, exts: ['xlsx', 'xls', 'ods', 'csv'] },
  { k: 'slide', get label() { return tr('fl_slide') }, exts: ['pptx', 'ppt', 'odp'] },
  { k: 'pdf', get label() { return tr('fl_pdf') }, exts: ['pdf'] },
  { k: 'all', get label() { return tr('fl_all') }, exts: [] }
]
const PLACES = [
  { label: 'Internal storage', path: '' },
  { label: 'Downloads', path: 'Download' },
  { label: 'Documents', path: 'Documents' },
  { label: 'ZenOffice', path: 'Documents/ZenOffice' },
  { label: 'Pictures', path: 'Pictures' },
  { label: 'DCIM', path: 'DCIM' }
]

const PLTR: Record<string, string> = { 'Internal storage': 'plInternal', Downloads: 'plDownloads', Documents: 'plDocuments', Pictures: 'plPictures' }
type Sort = { key: 'name' | 'size' | 'modified' | 'type'; asc: boolean }
type Dlg = { kind: 'delete' | 'rename' | 'mkdir'; item?: DirEntry } | null
type Menu = { x: number; y: number; item: DirEntry | null } | null

function extOf(n: string): string {
  const i = n.lastIndexOf('.')
  return i >= 0 ? n.slice(i + 1).toLowerCase() : ''
}

function kindCls(ext: string): 'word' | 'cell' | 'slide' | 'pdf' {
  if (ext === 'xlsx' || ext === 'xls' || ext === 'ods' || ext === 'csv') return 'cell'
  if (ext === 'pptx' || ext === 'ppt' || ext === 'odp') return 'slide'
  if (ext === 'pdf') return 'pdf'
  return 'word'
}

function fmtSize(b: number): string {
  if (!b) return '0 B'
  const u = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.min(Math.floor(Math.log(b) / Math.log(1024)), u.length - 1)
  return (b / 1024 ** i).toFixed(i ? 1 : 0) + ' ' + u[i]
}

function fmtDate(ms: number): string {
  return new Date(ms).toLocaleString(tr('dateLoc'), { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function FolderIcon(props: { size: number }) {
  return (
    <svg viewBox="0 0 24 24" width={props.size} height={props.size} aria-hidden="true">
      <path d="M3 6.5A2.5 2.5 0 015.5 4H9l2 2.5h7.5A2.5 2.5 0 0121 9v8.5a2.5 2.5 0 01-2.5 2.5h-13A2.5 2.5 0 013 17.5z" fill="#f5b942" />
    </svg>
  )
}

function Ic(props: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={props.d} />
    </svg>
  )
}

export type PickOpts = {
  accept?: string
  onPick?: (f: File, path?: string) => void
  onCancel?: () => void
  onSystem?: () => void
  save?: { name: string; ext: string; types?: { ext: string; label: string }[]; onSave: (dir: string, name: string, ext?: string) => Promise<void> }
}

const MIME_EXT: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp', svg: 'image/svg+xml',
  webp: 'image/webp', tif: 'image/tiff', tiff: 'image/tiff', pdf: 'application/pdf', txt: 'text/plain', csv: 'text/csv',
  xml: 'text/xml', json: 'application/json', ttf: 'font/ttf', otf: 'font/otf', woff: 'font/woff', woff2: 'font/woff2',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
}
const MIME_GROUP: Record<string, string[]> = {
  'image/*': ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'svg', 'webp', 'tif', 'tiff'],
  'text/*': ['txt', 'csv', 'xml', 'html', 'json', 'md'],
  'audio/*': ['mp3', 'wav', 'ogg', 'm4a'],
  'video/*': ['mp4', 'webm', 'mkv', 'mov']
}

function mimeOf(n: string): string {
  return MIME_EXT[extOf(n)] || ''
}

function acceptExts(accept: string): string[] {
  const out: string[] = []
  for (const raw of accept.split(',')) {
    const t = raw.trim().toLowerCase()
    if (!t) continue
    if (t.charAt(0) === '.') out.push(t.slice(1))
    else if (MIME_GROUP[t]) out.push(...MIME_GROUP[t])
    else for (const e of Object.keys(MIME_EXT)) if (MIME_EXT[e] === t) out.push(e)
  }
  return Array.from(new Set(out))
}

const IMG_EXTS = new Set(['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'heic', 'heif'])
const OFFICE_EXTS = new Set(['docx', 'doc', 'odt', 'rtf', 'xlsx', 'xls', 'ods', 'csv', 'pptx', 'ppt', 'odp', 'pdf'])
const thumbCache = new Map<string, string>()
const thumbQueue: Array<() => void> = []
let thumbBusy = 0
let sharedIO: IntersectionObserver | null = null
const ioCb = new WeakMap<Element, () => void>()

function thumbPump(): void {
  while (thumbBusy < 4 && thumbQueue.length) {
    const job = thumbQueue.shift()
    if (!job) break
    thumbBusy++
    job()
  }
}

function thumbEnqueue(run: () => Promise<void>): void {
  thumbQueue.push(() => {
    void run().finally(() => {
      thumbBusy--
      thumbPump()
    })
  })
  thumbPump()
}

function watchVisible(el: Element, cb: () => void): () => void {
  if (!sharedIO) {
    sharedIO = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue
          const f = ioCb.get(e.target)
          if (f) {
            ioCb.delete(e.target)
            if (sharedIO) sharedIO.unobserve(e.target)
            f()
          }
        }
      },
      { rootMargin: '300px' }
    )
  }
  ioCb.set(el, cb)
  sharedIO.observe(el)
  return () => {
    ioCb.delete(el)
    if (sharedIO) sharedIO.unobserve(el)
  }
}

function FileGlyph(props: { size: number; image?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={props.size} height={props.size} aria-hidden="true">
      <path d="M6 2h8l5 5v15H6z" fill="#dfe4ee" />
      <path d="M14 2l5 5h-5z" fill="#b6bfd0" />
      {props.image ? (
        <>
          <path d="M8 19l3-4.5 2 2.5 2-3 2 5z" fill="#6fa8f5" />
          <circle cx="10" cy="11" r="1.4" fill="#f5b942" />
        </>
      ) : null}
    </svg>
  )
}

function Thumb(props: { path: string; size: number; stamp: number; fallback: ReactNode }) {
  const { path, size, stamp, fallback } = props
  const key = path + '|' + size + '|' + stamp
  const [src, setSrc] = useState<string>(() => thumbCache.get(key) || '')
  const [bad, setBad] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (src || bad || !ref.current) return undefined
    let dead = false
    const stop = watchVisible(ref.current, () => {
      thumbEnqueue(async () => {
        if (dead) return
        try {
          const u = await thumbPath(path, Math.min(256, size * 2))
          thumbCache.set(key, u)
          if (thumbCache.size > 700) {
            const first = thumbCache.keys().next().value
            if (first !== undefined) thumbCache.delete(first)
          }
          if (!dead) setSrc(u)
        } catch {
          if (!dead) setBad(true)
        }
      })
    })
    return () => {
      dead = true
      stop()
    }
  }, [key, src, bad, path, size])
  return (
    <span ref={ref} className="fp-tb" style={{ width: size, height: size }}>
      {src ? <img src={src} alt="" draggable={false} /> : fallback}
    </span>
  )
}

function zoBase(n: string): string {
  const i = n.lastIndexOf('/')
  return i >= 0 ? n.slice(i + 1) : n
}
function zoDir(n: string): string {
  const i = n.lastIndexOf('/')
  return i >= 0 ? n.slice(0, i) : ''
}
const ZO_SC_D = {
  here: 'M3 7h6l2 2h10v10H3z',
  sub: 'M3 6h5l2 2h6v4M3 6v11h8M11 14h4l2 2h4v4H11z',
  all: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'
}
const EMPTY_LIST: DirEntry[] = []
const SORT_KEYS = ['name', 'size', 'modified', 'type'] as const
const SORT_LABEL: Record<Sort['key'], string> = {
  get name() { return tr('byName') },
  get size() { return tr('bySize') },
  get modified() { return tr('colModified') },
  get type() { return tr('colType') }
}
const ZMIN = 0.7
const ZMAX = 2.5
const PREF_KEY = 'oo-fp-prefs'
type Prefs = { sort: Sort; grid: boolean; zoom: number }
let prefsMem: Prefs | null = null

function loadPrefs(): Prefs {
  if (prefsMem) return prefsMem
  const d: Prefs = { sort: { key: 'name', asc: true }, grid: false, zoom: 1 }
  try {
    const r = JSON.parse(window.localStorage.getItem(PREF_KEY) || '{}')
    if (r && r.sort && (SORT_KEYS as readonly string[]).includes(r.sort.key)) d.sort = { key: r.sort.key, asc: r.sort.asc !== false }
    if (typeof r.grid === 'boolean') d.grid = r.grid
    if (typeof r.zoom === 'number' && r.zoom >= ZMIN && r.zoom <= ZMAX) d.zoom = r.zoom
  } catch {
    /* abaikan */
  }
  prefsMem = d
  return d
}

function savePrefs(p: Prefs): void {
  prefsMem = p
  try {
    window.localStorage.setItem(PREF_KEY, JSON.stringify(p))
  } catch {
    /* abaikan */
  }
}

function ordLabel(k: Sort['key'], asc: boolean): string {
  if (k === 'size') return asc ? tr('ordSmall') : tr('ordLarge')
  if (k === 'modified') return asc ? tr('ordOld') : tr('ordNew')
  return asc ? tr('ordAZ') : tr('ordZA')
}

function typeLabel(it: DirEntry): string {
  if (it.dir) return tr('typeFolder')
  const e = extOf(it.name)
  return e ? tr('typeExtFile', { e: e.toUpperCase() }) : tr('typeFile')
}

function ScrollRail(props: { el: HTMLElement | null; tick: string }) {
  const { el, tick } = props
  const [m, setM] = useState({ top: 0, h: 0, th: 0, tt: 0, show: false })
  const [on, setOn] = useState(false)
  const [awake, setAwake] = useState(false)
  const wakeT = useRef(0)
  const wake = useCallback(() => {
    setAwake(true)
    window.clearTimeout(wakeT.current)
    wakeT.current = window.setTimeout(() => setAwake(false), 1100)
  }, [])
  const rail = useRef<HTMLDivElement>(null)
  const mRef = useRef(m)
  mRef.current = m

  const calc = useCallback(() => {
    if (!el) return
    const ch = el.clientHeight
    const sh = el.scrollHeight
    if (ch <= 0 || sh <= ch + 1) {
      setM((p) => (p.show ? { ...p, show: false } : p))
      return
    }
    const th = Math.max(36, Math.round((ch * ch) / sh))
    const tt = Math.round((el.scrollTop / (sh - ch)) * (ch - th))
    setM({ top: el.offsetTop, h: ch, th, tt, show: true })
  }, [el])

  useEffect(() => {
    if (!el) return undefined
    const r = window.requestAnimationFrame(calc)
    return () => window.cancelAnimationFrame(r)
  }, [el, calc, tick])

  useEffect(() => {
    if (!el) return undefined
    const sc = () => {
      calc()
      wake()
    }
    el.addEventListener('scroll', sc, { passive: true })
    const ro = new ResizeObserver(calc)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', sc)
      ro.disconnect()
    }
  }, [el, calc])

  useEffect(() => {
    const r = rail.current
    if (!el || !r) return undefined
    let y0 = 0
    let s0 = 0
    let drag = false
    const down = (e: PointerEvent) => {
      e.preventDefault()
      const cur = mRef.current
      const ty = r.getBoundingClientRect().top + cur.tt
      if (e.clientY >= ty && e.clientY <= ty + cur.th) {
        drag = true
        y0 = e.clientY
        s0 = el.scrollTop
        setOn(true)
        try {
          r.setPointerCapture(e.pointerId)
        } catch {
          /* abaikan */
        }
      } else {
        el.scrollBy({ top: (e.clientY < ty ? -1 : 1) * el.clientHeight * 0.9, behavior: 'smooth' })
      }
    }
    const move = (e: PointerEvent) => {
      if (!drag) return
      const cur = mRef.current
      const room = cur.h - cur.th
      if (room <= 0) return
      el.scrollTop = s0 + ((e.clientY - y0) * (el.scrollHeight - el.clientHeight)) / room
    }
    const up = () => {
      drag = false
      setOn(false)
    }
    r.addEventListener('pointerdown', down)
    r.addEventListener('pointermove', move)
    r.addEventListener('pointerup', up)
    r.addEventListener('pointercancel', up)
    return () => {
      r.removeEventListener('pointerdown', down)
      r.removeEventListener('pointermove', move)
      r.removeEventListener('pointerup', up)
      r.removeEventListener('pointercancel', up)
    }
  }, [el])

  return (
    <div ref={rail} className={`fp-rail${on ? ' on' : ''}${awake ? ' awake' : ''}`} style={{ top: m.top, height: m.h, display: m.show ? 'block' : 'none' }}>
      <i style={{ height: m.th, transform: 'translateY(' + m.tt + 'px)' }} />
    </div>
  )
}

const PLACE_D: Record<string, string> = {
  'Internal storage': 'M7 3h10a1 1 0 011 1v16a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1zM11 18h2',
  Downloads: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  Documents: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
  ZenOffice: 'M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z',
  Pictures: 'M4 5h16v14H4zM4 16l4.5-5 4 4 3-3L20 16M15 9h.01',
  DCIM: 'M4 8h3l1.5-2h7L17 8h3v11H4zM12 16.5a3.2 3.2 0 100-6.4 3.2 3.2 0 000 6.4z',
  folder: 'M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z'
}

function PlaceIcon(props: { k: string }) {
  return (
    <span className="fp-pi">
      <Ic d={PLACE_D[props.k] || PLACE_D.folder} />
    </span>
  )
}

function zsSwapExt(n: string, e: string, types: { ext: string }[]): string {
  const i = n.lastIndexOf('.')
  const cur = i > 0 ? n.slice(i + 1).toLowerCase() : ''
  const base = i > 0 && types.some((t) => t.ext === cur) ? n.slice(0, i) : n
  return base + '.' + e
}

function Picker(props: { navigate: (to: string) => void; onDone: () => void; opts?: PickOpts }) {
  const { navigate, onDone, opts } = props
  const ax = opts && opts.accept ? acceptExts(opts.accept) : []
  const FL = useMemo(() => (opts && opts.save && opts.save.types ? opts.save.types.map((t) => ({ k: t.ext, label: t.label, exts: [t.ext] })) : ax.length ? [{ k: 'accept', label: opts && opts.save && ax[0] ? ax[0].toUpperCase() + ' files' : 'Supported files', exts: ax }, ...FILTERS] : FILTERS), [ax.join(',')])
  const [shown, setShown] = useState(false)
  const [perm, setPerm] = useState<boolean | null>(null)
  const [hist, setHist] = useState<string[]>([opts && opts.save ? lastSaveDir() : 'Download'])
  const [hi, setHi] = useState(0)
  const [data, setData] = useState<{ p: string; list: DirEntry[] } | null>(null)
  const [sel, setSel] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [sort, setSort] = useState<Sort>(() => loadPrefs().sort)
  const [grid, setGrid] = useState(() => loadPrefs().grid)
  const [zoom, setZoom] = useState(() => loadPrefs().zoom)
  const [sOpen, setSOpen] = useState(false)
  const [fname, setFname] = useState(opts && opts.save ? opts.save.name : '')
  const [conf, setConf] = useState<string | null>(null)
  const [dark, setDark] = useState(false)
  const [filter, setFilter] = useState(opts && opts.save && opts.save.types ? opts.save.ext.toLowerCase() : ax.length ? 'accept' : opts ? 'all' : 'office')
  const [fOpen, setFOpen] = useState(false)
  const [q, setQ] = useState('')
  const [menu, setMenu] = useState<Menu>(null)
  const [menuOut, setMenuOut] = useState(false)
  const [dlg, setDlg] = useState<Dlg>(null)
  const [dlgShown, setDlgShown] = useState(false)
  const [text, setText] = useState('')
  const [toast, setToast] = useState<{ msg: string; n: number } | null>(null)
  const [free, setFree] = useState('')
  const [nonce, setNonce] = useState(0)
  const lp = useRef({ t: 0, fired: false, sx: 0, sy: 0, lt: 0, ln: '' })
  const [listEl, setListEl] = useState<HTMLDivElement | null>(null)
  const mp = useRef({ x: 0, y: 0, on: false })
  const hovEl = useRef<HTMLElement | null>(null)
  const ta = useRef({ s: '', t: 0 })
  const closing = useRef(false)
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {})
  const path = hist[hi]
  const raw = useMemo(() => (data && data.p === path ? data.list : EMPTY_LIST), [data, path])
  const loaded = !!data && data.p === path
  // ZO-SRCH: cakupan pencarian (folder ini / dengan subfolder / semua penyimpanan)
  const [scope, setScope] = useState<'here' | 'sub' | 'all'>(() => {
    try {
      const v = window.localStorage.getItem('oo-web-local-fp-scope')
      return v === 'sub' || v === 'all' ? v : 'here'
    } catch {
      return 'here'
    }
  })
  const [scOpen, setScOpen] = useState(false)
  // ZO-SRCH3: kotak search berbentuk ikon yang melebar menutupi breadcrumb
  const [sxOpen, setSxOpen] = useState(false)
  const [sxw, setSxw] = useState(220)
  const sxIn = useRef<HTMLInputElement | null>(null)
  function openSx() {
    const b = document.querySelector('.fp-crumbs') as HTMLElement | null
    setSxw((b ? b.getBoundingClientRect().width : 180) + 36)
    setSxOpen(true)
    if (sxIn.current) sxIn.current.focus()
    window.setTimeout(() => {
      if (sxIn.current) sxIn.current.focus()
    }, 60)
  }
  function sxBlur() {
    if (sxIn.current) sxIn.current.blur()
  }
  const [sres, setSres] = useState<{ k: string; list: DirEntry[]; trunc: boolean } | null>(null)
  const srchOn = !(opts && opts.save) && scope !== 'here' && q.trim().length > 0
  const skey = scope + '|' + path + '|' + q.trim()
  const srchBusyNow = srchOn && !(sres && sres.k === skey)

  useEffect(() => {
    if (!opts || !opts.save || !sel) return
    const it = raw.find((x) => x.name === sel)
    if (it && !it.dir) setFname(sel)
  }, [sel])

  useEffect(() => {
    const el = document.querySelector('.fp') as HTMLElement | null
    if (!el) return
    const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g)
    if (!m || m.length < 3) return
    setDark((0.299 * +m[0] + 0.587 * +m[1] + 0.114 * +m[2]) / 255 < 0.5)
  }, [])

  const zoomRef = useRef(zoom)
  zoomRef.current = zoom
  const setHovEl = useCallback((row: HTMLElement | null) => {
    if (hovEl.current === row) return
    if (hovEl.current) hovEl.current.classList.remove('hov')
    hovEl.current = row
    if (row) row.classList.add('hov')
  }, [])
  const syncHover = useCallback(() => {
    const m = mp.current
    if (!m.on) return
    const el = document.elementFromPoint(m.x, m.y) as HTMLElement | null
    setHovEl(el && el.closest ? (el.closest('.fp-row, .fp-tile') as HTMLElement | null) : null)
  }, [setHovEl])
  useEffect(() => {
    const mv = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        mp.current.on = false
        setHovEl(null)
        return
      }
      mp.current = { x: e.clientX, y: e.clientY, on: true }
      const t = e.target as HTMLElement | null
      setHovEl(t && t.closest ? (t.closest('.fp-row, .fp-tile') as HTMLElement | null) : null)
    }
    const lv = () => {
      mp.current.on = false
      setHovEl(null)
    }
    window.addEventListener('pointermove', mv, true)
    document.addEventListener('mouseleave', lv)
    return () => {
      window.removeEventListener('pointermove', mv, true)
      document.removeEventListener('mouseleave', lv)
    }
  }, [setHovEl])
  useEffect(() => {
    const r = window.requestAnimationFrame(syncHover)
    const t = window.setTimeout(syncHover, 260)
    return () => {
      window.cancelAnimationFrame(r)
      window.clearTimeout(t)
    }
  }, [data, path, grid, zoom, sort, q, filter, syncHover])
  useEffect(() => {
    const el = listEl
    if (!el) return undefined
    let r = 0
    const f = () => {
      window.cancelAnimationFrame(r)
      r = window.requestAnimationFrame(syncHover)
    }
    el.addEventListener('scroll', f, { passive: true })
    return () => {
      window.cancelAnimationFrame(r)
      el.removeEventListener('scroll', f)
    }
  }, [listEl, syncHover])

  useEffect(() => {
    const el = listEl
    if (!el) return undefined
    let d0 = 0
    let z0 = 1
    const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY)
    const ts = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        d0 = dist(e.touches)
        z0 = zoomRef.current
      } else d0 = 0
    }
    const tm = (e: TouchEvent) => {
      if (e.touches.length !== 2 || d0 <= 0) return
      e.preventDefault()
      setZoom(Math.min(ZMAX, Math.max(ZMIN, Math.round(((z0 * dist(e.touches)) / d0) * 100) / 100)))
    }
    const te = () => {
      d0 = 0
    }
    el.addEventListener('touchstart', ts, { passive: true })
    el.addEventListener('touchmove', tm, { passive: false })
    el.addEventListener('touchend', te, { passive: true })
    el.addEventListener('touchcancel', te, { passive: true })
    return () => {
      el.removeEventListener('touchstart', ts)
      el.removeEventListener('touchmove', tm)
      el.removeEventListener('touchend', te)
      el.removeEventListener('touchcancel', te)
    }
  }, [listEl])

  useEffect(() => {
    savePrefs({ sort, grid, zoom })
  }, [sort, grid, zoom])

  useEffect(() => {
    let acc = 0
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      e.stopImmediatePropagation()
      const t = e.target as HTMLElement | null
      if (!t || !t.closest || !t.closest('.fp-main')) return
      acc += e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY
      if (Math.abs(acc) < 50) return
      const dir = acc < 0 ? 1 : -1
      acc = 0
      setZoom((z) => Math.min(ZMAX, Math.max(ZMIN, Math.round((z + dir * 0.15) * 100) / 100)))
    }
    window.addEventListener('wheel', onWheel, { passive: false, capture: true })
    return () => window.removeEventListener('wheel', onWheel, true)
  }, [])
  const join = (n: string) => (srchOn ? n : path ? path + '/' + n : n)

  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    setShown(false)
    window.setTimeout(onDone, 200)
  }, [onDone])

  function show(msg: string) {
    setToast((p) => ({ msg, n: (p ? p.n : 0) + 1 }))
  }
  function reload() {
    setNonce((n) => n + 1)
  }
  function go(p: string) {
    if (p === path) return
    setHist((h) => [...h.slice(0, hi + 1), p])
    setHi(hi + 1)
    setSel('')
    setQ('')
  }
  function back() {
    if (hi > 0) {
      setHi(hi - 1)
      setSel('')
      setQ('')
    }
  }
  function fwd() {
    if (hi < hist.length - 1) {
      setHi(hi + 1)
      setSel('')
      setQ('')
    }
  }
  function up() {
    if (path) go(path.split('/').slice(0, -1).join('/'))
  }
  function openMenu(x: number, y: number, item: DirEntry | null) {
    setMenuOut(false)
    setMenu({ x: Math.min(x, window.innerWidth - 190), y: Math.min(y, window.innerHeight - 150), item })
  }
  function closeMenu() {
    setMenuOut(true)
    window.setTimeout(() => {
      setMenu(null)
      setMenuOut(false)
    }, 120)
  }
  function openDlg(d: NonNullable<Dlg>) {
    setDlg(d)
    setText(d.kind === 'rename' && d.item ? d.item.name : d.kind === 'mkdir' ? tr('newFolder') : '')
    setDlgShown(false)
    window.setTimeout(() => setDlgShown(true), 20)
  }
  function closeDlg() {
    setDlgShown(false)
    window.setTimeout(() => setDlg(null), 170)
  }

  const refreshFree = useCallback(() => {
    void storageInfo()
      .then((s) => setFree(s.total ? tr('freeSpace', { a: fmtSize(s.free) }) : ''))
      .catch(() => {})
  }, [])

  const checkPerm = useCallback(() => {
    void hasAllFiles().then(setPerm).catch(() => setPerm(false))
  }, [])

  useEffect(() => {
    try {
      ;(document.activeElement as HTMLElement | null)?.blur()
    } catch {
      /* abaikan */
    }
    window.focus()
    const t = window.setTimeout(() => setShown(true), 20)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    checkPerm()
    window.addEventListener('focus', checkPerm)
    document.addEventListener('visibilitychange', checkPerm)
    return () => {
      window.removeEventListener('focus', checkPerm)
      document.removeEventListener('visibilitychange', checkPerm)
    }
  }, [checkPerm])

  useEffect(() => {
    const k = (e: KeyboardEvent) => keyRef.current(e)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  useEffect(() => {
    if (!srchOn || !perm) {
      setSres(null)
      return undefined
    }
    let dead = false
    const t = window.setTimeout(() => {
      searchFiles(scope === 'all' ? '' : path, q.trim())
        .then((r) => {
          if (!dead) setSres({ k: skey, list: r.list, trunc: r.truncated })
        })
        .catch(() => {
          if (!dead) setSres({ k: skey, list: [], trunc: false })
        })
    }, 350)
    return () => {
      dead = true
      window.clearTimeout(t)
    }
  }, [srchOn, perm, scope, path, q, skey, nonce])

  useEffect(() => {
    if (!q && document.activeElement !== sxIn.current) setSxOpen(false)
  }, [q])

  useEffect(() => {
    if (!scOpen) return undefined
    const away = (e: Event) => {
      const t = e.target as HTMLElement | null
      if (!t || !t.closest || !t.closest('.fp-scd')) setScOpen(false)
    }
    document.addEventListener('pointerdown', away, true)
    return () => document.removeEventListener('pointerdown', away, true)
  }, [scOpen])

  useEffect(() => {
    if (!perm) return undefined
    let dead = false
    setErr('')
    listDir(path)
      .then((list) => {
        if (!dead) setData({ p: path, list })
      })
      .catch((e) => {
        if (dead) return
        setData({ p: path, list: [] })
        setErr(String((e && e.message) || e))
      })
    return () => {
      dead = true
    }
  }, [perm, path, nonce])

  useEffect(() => {
    if (perm) refreshFree()
  }, [perm, nonce, refreshFree])

  useEffect(() => {
    const el = document.querySelector('.fp .sel')
    if (el) el.scrollIntoView({ block: 'nearest' })
  }, [sel])

  const items = useMemo(() => {
    const exts = FL.find((f) => f.k === filter)?.exts ?? []
    const ql = q.trim().toLowerCase()
    const src = srchOn ? (sres && sres.k === skey ? sres.list : EMPTY_LIST) : raw
    const out = src.filter((e) => (e.dir || filter === 'all' || exts.includes(extOf(e.name))) && (srchOn || !ql || e.name.toLowerCase().includes(ql)))
    const m = sort.asc ? 1 : -1
    out.sort((a, b) => {
      if (a.dir !== b.dir) return a.dir ? -1 : 1
      const byName = a.name.toLowerCase().localeCompare(b.name.toLowerCase())
      if (sort.key === 'type') return extOf(a.name).localeCompare(extOf(b.name)) * m || byName
      if (sort.key === 'size') return (a.size - b.size) * m || byName
      if (sort.key === 'modified') return (a.modified - b.modified) * m || byName
      return byName * m
    })
    return out
  }, [raw, q, sort, filter, FL, srchOn, sres, skey])

  async function openSel(name: string) {
    if (!name || busy) return
    if (opts && opts.save) {
      setFname(name)
      void doSave(name)
      return
    }
    setBusy(true)
    try {
      const buf = await readPath(join(name))
      const file = new File([buf], name, { type: mimeOf(name) })
      if (opts && opts.onPick) opts.onPick(file, join(name))
      else await openFileObject(file, navigate, join(name))
      close()
    } catch (e) {
      show(String((e as Error)?.message || e))
      setBusy(false)
    }
  }

  async function doSave(nameArg?: string, force?: boolean) {
    const sv = opts && opts.save
    if (!sv || busy || !loaded) return
    let n = (nameArg !== undefined ? nameArg : fname).trim().replace(/[\\/:*?"<>|]/g, '_')
    if (!n) return
    const te = sv.types ? (sv.types.find((t) => t.ext === extOf(n))?.ext ?? filter) : (sv.ext || '').toLowerCase()
    if (te && extOf(n) !== te) n += '.' + te
    const low = n.toLowerCase()
    const hit = raw.find((e) => e.name.toLowerCase() === low)
    if (hit && hit.dir) {
      show(tr('nameIsFolder'))
      return
    }
    if (hit && !force) {
      setConf(n)
      return
    }
    setBusy(true)
    try {
      await sv.onSave(path, n, te)
      rememberSaveDir(path)
      close()
    } catch (e) {
      show(String((e as Error)?.message || e))
      setBusy(false)
    }
  }

  
function openItem(it: DirEntry) {
    if (it.dir) go(join(it.name))
    else void openSel(it.name)
  }

  function clickRow(it: DirEntry) {
    if (lp.current.fired) {
      lp.current.fired = false
      return
    }
    if (it.dir) go(join(it.name))
    else {
      const now = Date.now()
      const again = lp.current.ln === it.name && now - lp.current.lt < 600
      lp.current.ln = it.name
      lp.current.lt = now
      if (again) void openSel(it.name)
      else setSel(it.name)
    }
  }

  function press(e: RTouch, item: DirEntry | null) {
    if (e.touches.length > 1) {
      window.clearTimeout(lp.current.t)
      return
    }
    const t = e.touches[0]
    lp.current.sx = t.clientX
    lp.current.sy = t.clientY
    const x = t.clientX
    const y = t.clientY
    window.clearTimeout(lp.current.t)
    lp.current.fired = false
    lp.current.t = window.setTimeout(() => {
      lp.current.fired = true
      if (item) setSel(item.name)
      openMenu(x, y, item)
    }, 450)
  }
  function moveTouch(e: RTouch) {
    const t = e.touches[0]
    if (!t || e.touches.length > 1 || Math.abs(t.clientX - lp.current.sx) > 10 || Math.abs(t.clientY - lp.current.sy) > 10) window.clearTimeout(lp.current.t)
  }
  function release() {
    window.clearTimeout(lp.current.t)
  }

  function menuAct(a: string) {
    const it = menu ? menu.item : null
    closeMenu()
    if (a === 'open' && it) openItem(it)
    else if (a === 'rename' && it) openDlg({ kind: 'rename', item: it })
    else if (a === 'delete' && it) openDlg({ kind: 'delete', item: it })
    else if (a === 'mkdir') openDlg({ kind: 'mkdir' })
    else if (a === 'refresh') reload()
  }

  async function submitDlg() {
    const d = dlg
    if (!d) return
    try {
      if (d.kind === 'delete' && d.item) {
        await deletePath(join(d.item.name))
        setSel('')
        show(tr('deleted'))
      } else if (d.kind === 'rename' && d.item) {
        const n = text.trim()
        if (!n) return
        await renamePath(join(d.item.name), n)
        setSel(n)
      } else if (d.kind === 'mkdir') {
        const n = text.trim()
        if (!n) return
        await makeDir(path, n)
      }
      closeDlg()
      reload()
    } catch (e) {
      show(String((e as Error)?.message || e))
    }
  }

  keyRef.current = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName
    const inField = tag === 'INPUT' || tag === 'TEXTAREA'
    if (e.key === 'Escape') {
      e.preventDefault()
      if (conf !== null) setConf(null)
      else if (dlg) closeDlg()
      else if (menu) closeMenu()
      else if (sOpen) setSOpen(false)
      else if (fOpen) setFOpen(false)
      else if (q) setQ('')
      else close()
      return
    }
    if (conf !== null || dlg || inField || menu) return
    const cur = items.find((x) => x.name === sel)
    if (e.altKey && e.key === 'ArrowLeft') {
      e.preventDefault()
      back()
    } else if (e.altKey && e.key === 'ArrowRight') {
      e.preventDefault()
      fwd()
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const i = items.findIndex((x) => x.name === sel)
      const n = e.key === 'ArrowDown' ? Math.min(i + 1, items.length - 1) : Math.max(i - 1, 0)
      if (items[n]) setSel(items[n].name)
    } else if (e.key === 'Enter') {
      if (cur) openItem(cur)
    } else if (e.key === 'Backspace') {
      e.preventDefault()
      up()
    } else if (e.key === 'F2') {
      if (cur) openDlg({ kind: 'rename', item: cur })
    } else if (e.key === 'Delete') {
      if (cur) openDlg({ kind: 'delete', item: cur })
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now()
      ta.current.s = now - ta.current.t < 700 ? ta.current.s + e.key.toLowerCase() : e.key.toLowerCase()
      ta.current.t = now
      const hit = items.find((x) => x.name.toLowerCase().startsWith(ta.current.s))
      if (hit) setSel(hit.name)
    }
  }

  const segs = path ? path.split('/') : []
  const curFilter = FL.find((f) => f.k === filter) ?? FL[0]
  const selItem = items.find((x) => x.name === sel)

  function th(k: Sort['key'], label: string) {
    const on = sort.key === k
    return (
      <button type="button" className={`fp-th${on ? ' on' : ''}${on && !sort.asc ? ' desc' : ''}`} onClick={() => setSort((s) => (s.key === k ? { key: k, asc: !s.asc } : { key: k, asc: true }))}>
        {label}
        <i className="fp-sa">▲</i>
      </button>
    )
  }

  function icon(it: DirEntry, size: number) {
    if (it.dir) return <FolderIcon size={size} />
    const ext = extOf(it.name)
    if (OFFICE_EXTS.has(ext)) return <FormaIcon kind={kindFromCls(kindCls(ext))} size={size} />
    if (IMG_EXTS.has(ext)) return <Thumb path={join(it.name)} size={size} stamp={it.modified} fallback={<FileGlyph size={size} image />} />
    return <ZoFileIcon ext={ext} size={size} />
  }

  return (
    <div
      className={`fp-back${shown ? ' in' : ''}${dark ? ' fp-dark' : ''}`}
      onMouseDown={(e) => {
        const t = e.target as HTMLElement
        if (menu && !t.closest('.fp-menu')) closeMenu()
        if (fOpen && !t.closest('.fp-fd')) setFOpen(false)
        if (sOpen && !t.closest('.fp-sd')) setSOpen(false)
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="fp" role="dialog" aria-label={opts && opts.save ? tr('saveAs') : tr('openLocalNoDots')}>
        <div className="fp-title">
          <span>{opts && opts.save ? tr('saveAs') : tr('openLocalNoDots')}</span>
          <button type="button" className="fp-x" onClick={close} aria-label={tr('close')}>
            <Ic d="M5 5l14 14M19 5L5 19" />
          </button>
        </div>

        <div className="fp-body">
          <nav className="fp-places">
            {PLACES.map((p) => (
              <button key={p.label} type="button" className={path === p.path ? 'on' : ''} onClick={() => go(p.path)}>
                <PlaceIcon k={p.label} />
                {PLTR[p.label] ? tr(PLTR[p.label]) : p.label}
              </button>
            ))}
          </nav>

          <section className="fp-main" style={{ '--fpz': zoom } as any}>
            <div className="fp-bar">
              <button type="button" className="fp-ib" disabled={hi === 0} onClick={back} aria-label={tr('back')} title={tr('backTip')}>
                <Ic d="M15 5l-7 7 7 7" />
              </button>
              <button type="button" className="fp-ib" disabled={hi >= hist.length - 1} onClick={fwd} aria-label={tr('forward')} title={tr('forwardTip')}>
                <Ic d="M9 5l7 7-7 7" />
              </button>
              <button type="button" className="fp-ib" disabled={!path} onClick={up} aria-label={tr('up')} title={tr('upTip')}>
                <Ic d="M12 19V5M5 12l7-7 7 7" />
              </button>
              <div className="fp-crumbs">
                <button type="button" onClick={() => go('')}>{tr('plInternal')}</button>
                {segs.map((s, i) => (
                  <span key={i} className="fp-crumb">
                    <i>›</i>
                    <button type="button" onClick={() => go(segs.slice(0, i + 1).join('/'))}>{s}</button>
                  </span>
                ))}
              </div>
              <div className="fp-sx">
                <button type="button" className={`fp-ib${q ? ' act' : ''}`} onClick={openSx} aria-label={tr('search')} title={tr('search')}>
                  <Ic d="M10.5 4a6.5 6.5 0 104.1 11.5L20 21" />
                </button>
                <div className={`fp-sbox${sxOpen ? ' open' : ''}`} style={{ width: sxOpen ? sxw : 36 }}>
                  <Ic d="M10.5 4a6.5 6.5 0 104.1 11.5L20 21" />
                  <input
                    ref={sxIn}
                    value={q}
                    tabIndex={sxOpen ? 0 : -1}
                    onChange={(e) => setQ(e.target.value)}
                    onBlur={() => { if (!q) setSxOpen(false) }}
                    onKeyDown={(e) => { if (e.key === 'Escape' && !q) { e.stopPropagation(); setSxOpen(false); sxBlur() } }}
                    placeholder={tr('search')}
                  />
                  <button type="button" className="fp-sx-x" aria-label={tr('cancel')} onClick={() => { setQ(''); setSxOpen(false); sxBlur() }}>✕</button>
                </div>
              </div>
              {!(opts && opts.save) && (
                <div className="fp-scd">
                  <button
                    type="button"
                    className={`fp-ib${scOpen || scope !== 'here' ? ' act' : ''}${scope !== 'here' ? ' dot' : ''}`}
                    onClick={() => setScOpen(!scOpen)}
                    aria-label={tr('srchScope')}
                    title={tr('srchScope') + ': ' + (scope === 'all' ? tr('srchAll') : scope === 'sub' ? tr('srchSub') : tr('srchHere'))}
                  >
                    <Ic d={ZO_SC_D[scope]} />
                  </button>
                  <div className={`fp-slist${scOpen ? ' open' : ''}`}>
                    {(['here', 'sub', 'all'] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        className={k === scope ? 'on' : ''}
                        onClick={() => {
                          setScope(k)
                          setScOpen(false)
                          try {
                            window.localStorage.setItem('oo-web-local-fp-scope', k)
                          } catch {
                            /* abaikan */
                          }
                        }}
                      >
                        <b>{k === scope ? '✓' : ''}</b>
                        {k === 'all' ? tr('srchAll') : k === 'sub' ? tr('srchSub') : tr('srchHere')}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <button type="button" className="fp-ib" onClick={() => setGrid(!grid)} aria-label={tr('toggleView')} title={tr('listGrid')}>
                <Ic d={grid ? 'M4 7h16M4 12h16M4 17h16' : 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'} />
              </button>
              <div className="fp-sd">
                <button type="button" className={`fp-ib${sOpen ? ' act' : ''}`} onClick={() => setSOpen(!sOpen)} aria-label={tr('sort')} title={tr('sort') + ': ' + SORT_LABEL[sort.key] + ', ' + ordLabel(sort.key, sort.asc)}>
                  <Ic d="M8 5v14M4 15l4 4 4-4M16 19V5M12 9l4-4 4 4" />
                </button>
                <div className={`fp-slist${sOpen ? ' open' : ''}`}>
                  {SORT_KEYS.map((k) => (
                    <button key={k} type="button" className={sort.key === k ? 'on' : ''} onClick={() => { setSort((s) => ({ ...s, key: k })); setSOpen(false) }}>
                      <b>{sort.key === k ? '✓' : ''}</b>
                      {SORT_LABEL[k]}
                    </button>
                  ))}
                  <hr />
                  {[true, false].map((a) => (
                    <button key={String(a)} type="button" className={sort.asc === a ? 'on' : ''} onClick={() => { setSort((s) => ({ ...s, asc: a })); setSOpen(false) }}>
                      <b>{sort.asc === a ? '✓' : ''}</b>
                      {ordLabel(sort.key, a)}
                    </button>
                  ))}
                </div>
              </div>
              
<button type="button" className="fp-ib" onClick={() => openDlg({ kind: 'mkdir' })} aria-label={tr('newFolder')} title={tr('newFolder')}>
                <Ic d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2zM12 11v6M9 14h6" />
              </button>
              <button type="button" className="fp-ib" onClick={reload} aria-label={tr('refresh')} title={tr('refresh')}>
                <Ic d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7" />
              </button>
            </div>

            {perm === false ? (
              <div className="fp-perm">
                <b>{tr('permNeedT')}</b>
                <span>{tr('permNeedD')}</span>
                <button type="button" className="fp-ok" onClick={() => void requestAllFiles()}>{tr('grantAccess')}</button>
              </div>
            ) : (
              <>
                {!grid && (
                  <div className="fp-head">
                    <span />
                    {th('name', tr('byName'))}
                    {th('size', tr('bySize'))}
                    {th('modified', tr('colModified'))}
                    {th('type', tr('colType'))}
                  </div>
                )}
                <div
                  key={path}
                  ref={setListEl}
                  className={grid ? 'fp-grid' : 'fp-list'}
                  onContextMenu={(e) => {
                    e.preventDefault()
                    openMenu(e.clientX, e.clientY, null)
                  }}
                  onTouchStart={(e) => {
                    if (e.target === e.currentTarget) press(e, null)
                  }}
                  onTouchMove={moveTouch}
                  onTouchEnd={release}
                  onTouchCancel={release}
                >
                  {err && <div className="fp-empty">{err}</div>}
                  {!err && perm && loaded && !srchBusyNow && !items.length && <div className="fp-empty">{q ? tr('noResults') : tr('folderEmpty')}</div>}
                  {items.map((it, i) => (
                    <div
                      key={it.name}
                      className={`${grid ? 'fp-tile' : 'fp-row'}${srchOn && !grid ? ' sr' : ''}${sel === it.name ? ' sel' : ''}`}
                      style={{ animationDelay: Math.min(i, 14) * 16 + 'ms' }}
                      onClick={() => clickRow(it)}
                      onDoubleClick={() => {
                        if (!it.dir) void openSel(it.name)
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setSel(it.name)
                        openMenu(e.clientX, e.clientY, it)
                      }}
                      onTouchStart={(e) => press(e, it)}
                      onTouchMove={moveTouch}
                      onTouchEnd={release}
                  onTouchCancel={release}
                    >
                      <span className="fp-ic">{icon(it, Math.round((grid ? 72 : 26) * zoom))}</span>
                      <span className="fp-name">{srchOn ? <>{zoBase(it.name)}{!grid && <small className="fp-from" title={tr('srchShow')} onClick={(ev) => { ev.stopPropagation(); go(zoDir(it.name)) }}>{zoDir(it.name) || tr('plInternal')}</small>}</> : it.name}</span>
                      {grid && srchOn ? <span className="fp-tfrom" title={tr('srchShow')} onClick={(ev) => { ev.stopPropagation(); go(zoDir(it.name)) }}>{zoDir(it.name) || tr('plInternal')}</span> : null}
                      {grid && it.modified ? <span className="fp-mut fp-tdate">{fmtDate(it.modified)}</span> : null}
                      {!grid && <span className="fp-mut">{it.dir ? '' : fmtSize(it.size)}</span>}
                      {!grid && <span className="fp-mut">{it.modified ? fmtDate(it.modified) : ''}</span>}
                      {!grid && <span className="fp-mut">{typeLabel(it)}</span>}
                    </div>
                  ))}
                </div>
                <ScrollRail el={listEl} tick={items.length + ':' + (grid ? 'g' : 'l') + ':' + zoom + ':' + (loaded ? 1 : 0)} />
                <div className="fp-stat">
                  <span>{srchOn ? (srchBusyNow ? tr('srchBusy') : tr('srchCount', { n: items.length }) + (sres && sres.trunc ? '+' : '')) : tr('nItems', { n: items.length })}</span>
                  <span>{free}</span>
                </div>
              </>
            )}
          </section>
        </div>

        <div className="fp-foot">
          <input
            className="fp-file"
            readOnly={!(opts && opts.save)}
            value={opts && opts.save ? fname : sel}
            onChange={(e) => setFname(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && opts && opts.save) {
                e.preventDefault()
                void doSave()
              }
            }}
            placeholder={tr('fileName')}
          />
          <div className="fp-fd">
            <button type="button" className={`fp-fsel${fOpen ? ' open' : ''}`} onClick={() => setFOpen(!fOpen)}>
              {curFilter.label}
              <i>▾</i>
            </button>
            <div className={`fp-flist${fOpen ? ' open' : ''}`}>
              {FL.map((f) => (
                <button
                  key={f.k}
                  type="button"
                  className={f.k === filter ? 'on' : ''}
                  onClick={() => {
                    setFilter(f.k)
                    {
                      const zt = opts && opts.save ? opts.save.types : undefined
                      if (zt) setFname((n0: string) => zsSwapExt(n0, f.k, zt))
                    }
                    setFOpen(false)
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <button type="button" className="fp-link" onClick={() => { close(); if (opts && opts.onSystem) opts.onSystem(); else pickLocalFileSystem(navigate) }}>
            {tr('systemPicker')}
          </button>
          <button type="button" className="fp-ok" disabled={opts && opts.save ? !fname.trim() || busy || perm !== true : !selItem || busy} onClick={() => { if (opts && opts.save) void doSave(); else if (selItem) openItem(selItem) }}>
            {busy ? (opts && opts.save ? tr('saving') : tr('opening')) : opts && opts.save ? tr('save') : tr('open')}
          </button>
          <button type="button" className="fp-cancel" onClick={close}>{tr('cancel')}</button>
        </div>

        {menu && (
          <div className={`fp-menu${menuOut ? ' out' : ''}`} style={{ left: menu.x, top: menu.y }} onContextMenu={(e) => e.preventDefault()}>
            {menu.item ? (
              <>
                <button type="button" onClick={() => menuAct('open')}>{tr('open')}</button>
                <button type="button" onClick={() => menuAct('rename')}>{tr('rename')}</button>
                <button type="button" className="danger" onClick={() => menuAct('delete')}>{tr('delete')}</button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => menuAct('mkdir')}>{tr('newFolder')}</button>
                <button type="button" onClick={() => menuAct('refresh')}>{tr('refresh')}</button>
              </>
            )}
          </div>
        )}

        {dlg && (
          <div
            className={`fp-dback${dlgShown ? ' in' : ''}`}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeDlg()
            }}
          >
            <form
              className="fp-dlg"
              onSubmit={(e) => {
                e.preventDefault()
                void submitDlg()
              }}
            >
              <div className="fp-title">
                <span>{dlg.kind === 'delete' ? tr('delete') : dlg.kind === 'rename' ? tr('rename') : tr('newFolder')}</span>
                <button type="button" className="fp-x" onClick={closeDlg} aria-label={tr('close')}>
                  <Ic d="M5 5l14 14M19 5L5 19" />
                </button>
              </div>
              <div className="fp-dbody">
                {dlg.kind === 'delete' ? (
                  <div className="fp-warn">
                    <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">
                      <path d="M12 3l10 18H2z" fill="#ffcc00" />
                      <path d="M12 9v6M12 17.5v.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <span>
                      {tr(dlg.item && dlg.item.dir ? 'deleteAskDir' : 'deleteAsk', { n: dlg.item ? dlg.item.name : '' })}
                    </span>
                  </div>
                ) : (
                  <input className="fp-file" autoFocus value={text} onChange={(e) => setText(e.target.value)} onFocus={(e) => e.currentTarget.select()} />
                )}
              </div>
              <div className="fp-dfoot">
                <button type="submit" className="fp-ok">{tr('ok')}</button>
                <button type="button" className="fp-cancel" onClick={closeDlg}>{tr('cancel')}</button>
              </div>
            </form>
          </div>
        )}

        {conf !== null && (
          <div
            className="fp-dback pop"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setConf(null)
            }}
          >
            <div className="fp-dlg">
              <div className="fp-title">
                <span>{tr('replaceFile')}</span>
                <button type="button" className="fp-x" onClick={() => setConf(null)} aria-label={tr('close')}>
                  <Ic d="M5 5l14 14M19 5L5 19" />
                </button>
              </div>
              <div className="fp-dbody">
                <div className="fp-warn">
                  <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">
                    <path d="M12 3l10 18H2z" fill="#ffcc00" />
                    <path d="M12 9v6M12 17.5v.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  <span>{tr('replaceAsk', { n: String(conf) })}</span>
                </div>
              </div>
              <div className="fp-dfoot">
                <button
                  type="button"
                  className="fp-ok"
                  autoFocus
                  onClick={() => {
                    const n = conf
                    setConf(null)
                    void doSave(n, true)
                  }}
                >
                  {tr('replace')}
                </button>
                <button type="button" className="fp-cancel" onClick={() => setConf(null)}>{tr('cancel')}</button>
              </div>
            </div>
          </div>
        )}

        
{toast && (
          <div key={toast.n} className="fp-toast">
            {toast.msg}
          </div>
        )}
      </div>
    </div>
  )
}

export function showFilePicker(navigate: (to: string) => void, opts?: PickOpts): void {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  let handled = false
  const oc = opts && opts.onCancel
  const op = opts && opts.onPick
  const os = opts && opts.onSystem
  const wrapped: PickOpts | undefined =
    opts && oc
      ? {
          ...opts,
          onPick: op ? (f: File, p?: string) => { handled = true; op(f, p) } : undefined,
          onSystem: os ? () => { handled = true; os() } : undefined
        }
      : opts
  const done = () => {
    root.unmount()
    host.remove()
    if (oc && !handled) oc()
  }
  root.render(<Picker navigate={navigate} onDone={done} opts={wrapped} />)
}
