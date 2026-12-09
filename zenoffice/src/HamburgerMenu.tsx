import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { tr, useTx } from './tx'
import { useMountTransition } from './useMountTransition'
import { loadRecentLog, clearRecentLog } from './recentLog'
import { loadRecentPaths, clearRecentPaths } from './recentPath'
import { clearRecents } from './recents'
import { FormaIcon, type FormaKind } from './formaIcons'

type Tone = 'word' | 'cell' | 'slide' | 'pdf'
type Row = { name: string; path?: string; t: number; star: boolean }

function kindOf(name: string): FormaKind {
  const e = (name.split('.').pop() || '').toLowerCase()
  if (['xlsx', 'xls', 'ods', 'csv'].includes(e)) return 'xlsx' as FormaKind
  if (['pptx', 'ppt', 'odp'].includes(e)) return 'pptx' as FormaKind
  if (e === 'pdf') return 'pdf' as FormaKind
  return 'docx' as FormaKind
}

function toneOf(name: string): Tone {
  const k = kindOf(name) as string
  return k === 'xlsx' ? 'cell' : k === 'pptx' ? 'slide' : k === 'pdf' ? 'pdf' : 'word'
}

function loadStars(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem('oo-web-local-stars') || '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

function build(): Row[] {
  const stars = loadStars()
  const map = new Map<string, Row>()
  for (const r of loadRecentLog()) map.set(r.name, { name: r.name, t: r.t, star: stars.includes(r.name) })
  for (const p of loadRecentPaths()) {
    const star = stars.includes(p.path) || stars.includes(p.name)
    const prev = map.get(p.name)
    if (!prev) map.set(p.name, { name: p.name, path: p.path, t: p.t, star })
    else {
      prev.path = p.path
      prev.star = prev.star || star
      if (p.t > prev.t) prev.t = p.t
    }
  }
  return Array.from(map.values()).sort((a, b) => (a.star === b.star ? b.t - a.t : a.star ? -1 : 1))
}

function fmtFull(t: number): string {
  return new Date(t).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

function place(a: { left: number; bottom: number }): CSSProperties {
  const w = Math.min(250, window.innerWidth - 16)
  const top = Math.min(a.bottom + 6, Math.max(8, window.innerHeight - 200))
  return {
    left: Math.max(8, Math.min(a.left, window.innerWidth - w - 8)),
    top,
    maxHeight: window.innerHeight - top - 8,
    overflowY: 'auto'
  }
}

const SV = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

function Head(props: { id: string; tone: Tone; title: string; children?: ReactNode }) {
  return (
    <div className={`nm-head tone-${props.tone}`}>
      <svg viewBox="0 0 320 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={props.id} x1="0" y1="0" x2="1" y2="1">
            <stop className="s1" offset="0" />
            <stop className="s2" offset="1" />
          </linearGradient>
          <pattern id={props.id + 'd'} width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.3" fill="#fff" opacity=".35" />
          </pattern>
        </defs>
        <rect width="320" height="84" fill={`url(#${props.id})`} />
        <rect width="320" height="84" fill={`url(#${props.id}d)`} />
        <circle cx="285" cy="14" r="46" fill="#fff" opacity=".18" />
        <circle cx="318" cy="70" r="36" fill="#fff" opacity=".14" />
        <circle cx="248" cy="80" r="18" fill="#fff" opacity=".12" />
      </svg>
      <span>{props.title}</span>
      {props.children}
    </div>
  )
}

export function HamburgerMenu(props: {
  anchor: { left: number; bottom: number } | null
  onClose: () => void
  goHome: () => void
  onSettings: () => void
}) {
  const { anchor, onClose, goHome, onSettings } = props
  useTx()
  const { mounted, visible } = useMountTransition(!!anchor, 200)
  const last = useRef(anchor)
  if (anchor) last.current = anchor
  const a = anchor ?? last.current
  const [rows, setRows] = useState<Row[]>([])
  const [confirm, setConfirm] = useState(false)
  const [fly, setFly] = useState(false)
  const [tone, setTone] = useState<Tone>('slide')
  const [pos, setPos] = useState<CSSProperties>({})
  const rowRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const closeT = useRef(0)
  const fm = useMountTransition(fly && !!anchor, 180)

  useEffect(() => {
    if (!anchor) {
      setFly(false)
      return
    }
    setConfirm(false)
    setFly(false)
    setTone('slide')
    setRows(build())
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const onLog = () => setRows(build())
    window.addEventListener('keydown', onKey)
    window.addEventListener('zs-recent-log-changed', onLog)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('zs-recent-log-changed', onLog)
    }
  }, [anchor, onClose])

  useEffect(() => {
    if (!confirm) return
    const id = window.setTimeout(() => setConfirm(false), 3000)
    return () => window.clearTimeout(id)
  }, [confirm])

  if (!mounted || !a) return null

  const openFly = () => {
    window.clearTimeout(closeT.current)
    setTone('slide')
    const r = rowRef.current?.getBoundingClientRect()
    const m = menuRef.current?.getBoundingClientRect()
    if (!r || !m) return
    const fw = Math.min(320, window.innerWidth - 16)
    let left = m.right + 6
    if (left + fw > window.innerWidth - 8) left = Math.max(8, m.left - fw - 6)
    const top = Math.max(8, Math.min(m.top, window.innerHeight - 240))
    setPos({ left, top, width: fw, maxHeight: window.innerHeight - top - 8 })
    setFly(true)
  }
  const hov = (t: Tone) => () => {
    setTone(t)
    window.clearTimeout(closeT.current)
    closeT.current = window.setTimeout(() => setFly(false), 140)
  }
  const keepFly = () => window.clearTimeout(closeT.current)

  const go = (view: string) => {
    onClose()
    goHome()
    ;(window as any).__zsHm = { kind: 'view', view }
    window.setTimeout(() => window.dispatchEvent(new Event('zs-hm')), 60)
  }
  const openRow = (r: Row) => {
    onClose()
    goHome()
    ;(window as any).__zsHm = { kind: 'open', name: r.name, path: r.path }
    window.setTimeout(() => window.dispatchEvent(new Event('zs-hm')), 60)
  }
  const doClear = async () => {
    if (!confirm) {
      setConfirm(true)
      return
    }
    try {
      await clearRecents()
    } catch {}
    clearRecentLog()
    clearRecentPaths()
    setRows([])
    setConfirm(false)
  }

  const starN = rows.filter((r) => r.star).length
  const pinned = rows.filter((r) => r.star)
  const rest = rows.filter((r) => !r.star)
  const d = (n: number) => ({ animationDelay: n * 28 + 'ms' })

  const renderRow = (r: Row, i: number) => (
    <button
      key={r.name}
      type="button"
      role="menuitem"
      className="nm-item hm-row"
      style={{ animationDelay: Math.min(i, 12) * 20 + 'ms' }}
      onPointerEnter={() => setTone(toneOf(r.name))}
      onClick={() => openRow(r)}
    >
      <span className="hm-ico"><FormaIcon kind={kindOf(r.name)} size={24} /></span>
      <span className="hm-txt">
        <span className="hm-name">{r.name}</span>
        <span className="hm-sub2">{fmtFull(r.t)}</span>
      </span>
      {r.star && <span className="hm-star">★</span>}
      <span className={`hm-ext hm-e-${toneOf(r.name)}`}>{(r.name.split('.').pop() || '').toUpperCase().slice(0, 4)}</span>
    </button>
  )

  return (
    <div className={`nm-back${visible ? ' in' : ''}`} onClick={onClose}>
      <div ref={menuRef} className="nm hm-menu" role="menu" style={place(a)} onClick={(e) => e.stopPropagation()}>
        <Head id="hmg" tone={tone} title="Andy Kore Office">
          <div className="hm-count">{rows.length}</div>
        </Head>
        <div className="hm-list" onPointerLeave={() => setTone('slide')}>
          <button
            ref={rowRef}
            type="button"
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={fly}
            className={`hm-it${fly ? ' on' : ''}`}
            style={d(0)}
            onPointerEnter={openFly}
            onClick={openFly}
          >
            <span className="hm-chip hm-c-recent"><svg {...SV}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg></span>
            <span className="hm-lbl">{tr('hmRecent')}</span>
            <svg {...SV} width={16} height={16} className="hm-chev"><path d="M9 6l6 6-6 6" /></svg>
          </button>
          <button type="button" role="menuitem" className="hm-it" style={d(1)} onPointerEnter={hov('word')} onClick={() => go('recent')}>
            <span className="hm-chip hm-c-all"><svg {...SV}><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
            <span className="hm-lbl">{tr('hmViewAll')}</span>
          </button>
          <button type="button" role="menuitem" className="hm-it danger" style={d(2)} onPointerEnter={hov('pdf')} onClick={() => void doClear()}>
            <span className="hm-chip hm-c-clear"><svg {...SV}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3" /></svg></span>
            <span className="hm-lbl">{confirm ? tr('tapClear') : tr('clearRecent')}</span>
          </button>
          <div className="hm-sep" />
          <button type="button" role="menuitem" className="hm-it" style={d(3)} onPointerEnter={hov('slide')} onClick={() => go('starred')}>
            <span className="hm-chip hm-c-star"><svg {...SV}><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" /></svg></span>
            <span className="hm-lbl">{tr('hmStarred')}</span>
            {starN > 0 && <span className="hm-badge">{starN}</span>}
          </button>
          <button type="button" role="menuitem" className="hm-it" style={d(4)} onPointerEnter={hov('cell')} onClick={() => go('templates')}>
            <span className="hm-chip hm-c-tpl"><svg {...SV}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg></span>
            <span className="hm-lbl">{tr('hmTemplates')}</span>
          </button>
          <button type="button" role="menuitem" className="hm-it" style={d(5)} onPointerEnter={hov('pdf')} onClick={() => go('trash')}>
            <span className="hm-chip hm-c-trash"><svg {...SV}><path d="M4 7h16M6 7l1 12h10l1-12M9 7V4h6v3" /></svg></span>
            <span className="hm-lbl">{tr('hmTrash')}</span>
          </button>
          <div className="hm-sep" />
          <button
            type="button"
            role="menuitem"
            className="hm-it"
            style={d(6)}
            onPointerEnter={hov('word')}
            onClick={() => {
              onClose()
              onSettings()
            }}
          >
            <span className="hm-chip hm-c-set"><svg {...SV}><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></svg></span>
            <span className="hm-lbl">{tr('settings')}</span>
          </button>
        </div>
      </div>

      {fm.mounted && (
        <div className={`hm-fly${fm.visible ? ' in' : ''}`} role="menu" style={pos} onPointerEnter={keepFly} onClick={(e) => e.stopPropagation()}>
          <Head id="hmg2" tone={tone} title={tr('hmRecent')} />
          {rows.length === 0 && <div className="hm-empty">{tr('hmEmpty')}</div>}
          {pinned.length > 0 && <div className="hm-grp">{tr('pinned')}</div>}
          {pinned.map((r, i) => renderRow(r, i))}
          {pinned.length > 0 && rest.length > 0 && <div className="hm-grp">{tr('hmRecent')}</div>}
          {rest.map((r, i) => renderRow(r, i + pinned.length))}
        </div>
      )}
    </div>
  )
}
