import { TY_ICO } from './zrTypeIcons'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

// ZUI-11: menu konteks (tekan-lama atau klik kanan) dengan submenu, animasi masuk dan keluar.
export type CtxItem = { key: string; label?: string; ico?: string; onPick?: () => void; sub?: CtxItem[]; off?: boolean; danger?: boolean; on?: boolean; sep?: boolean }

export const ICO: Record<string, string> = {
  ...TY_ICO,
  // MBAR-ICO2
  mbPaste: 'M9 4h6v3H9zM7 5.5H5.5a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V6.5a1 1 0 0 0-1-1H17M8 12h8M8 16h5',
  // MBAR-ICO: ikon menu bar dan menu tekan-lama
  mbSearch: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  mbLayout: 'M4 5h16v14H4zM9 5v14',
  mbDensity: 'M4 7h16M4 12h16M4 17h16',
  mbFont: 'M5 19l7-14 7 14M8 14h8',
  mbCols: 'M4 5h16v14H4zM9.5 5v14M14.5 5v14',
  mbSort: 'M8 5v14M4 15l4 4 4-4M16 19V5M12 9l4-4 4 4',
  mbRtf: 'M4 8h13l-3-3M20 16H7l3 3',
  mbPlug: 'M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3',
  mbPuzzle: 'M5 9h4V7a2 2 0 1 1 4 0v2h4v4h-2a2 2 0 1 0 0 4h2v4H5z',
  mbCode: 'M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14',
  mbDocs: 'M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z',
  mbInfo: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.5v.5',
  mbSel: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6',
  note: 'M5 3h14v12l-6 6H5zM13 21v-6h6',
  clip: 'M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 5 5l-8.5 8.5a1.7 1.7 0 0 1-2.5-2.5L14 8',
  coll: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 10v4M10 12h4',
  book: 'M5 3h14v18H5zM8 3v18',
  dup: 'M4 4l8 8 8-8M12 12v8',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  export: 'M12 15V4M7 9l5-5 5 5M5 20h14',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  report: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4',
  sync: 'M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5',
  file: 'M6 3h8l5 5v13H6zM14 3v5h5',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  restore: 'M4 12a8 8 0 1 1 3 6M4 5v7h7',
  rename: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4'
}

function Sub(props: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [st, setSt] = useState({ flip: false, dy: 0, mh: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    const par = el ? el.parentElement : null
    const host = el ? (el.closest('.zr-cxs') as HTMLElement | null) : null
    if (!el || !par || !host) return
    const hr = host.getBoundingClientRect()
    const pr = par.getBoundingClientRect()
    const w = el.offsetWidth
    const h0 = el.offsetHeight
    const mh = hr.height - 24
    const h = Math.min(h0, mh)
    const rtl = document.documentElement.dir === 'rtl'
    const flip = rtl ? pr.left - w < hr.left + 4 : pr.right + w > hr.right - 4
    const top = pr.top - 5
    let dy = 0
    if (top + h > hr.bottom - 4) dy = hr.bottom - 4 - (top + h)
    if (top + dy < hr.top + 4) dy = hr.top + 4 - top
    setSt({ flip, dy, mh: h0 > mh ? mh : 0 })
  }, [])
  return (
    <div ref={ref} className={`zr-cx zr-cxsub${st.flip ? ' flip' : ''}`} style={{ marginTop: st.dy, ...(st.mh ? { maxHeight: st.mh, overflowY: 'auto' as const, overscrollBehavior: 'contain' as const } : {}) }} role="menu">
      {props.children}
    </div>
  )
}

export function ZrCtx(props: { x: number; y: number; items: CtxItem[]; label: string; inline: boolean; scroll?: boolean; onClose: () => void }) {
  const [out, setOut] = useState(false)
  const [path, setPath] = useState<string[]>([])
  const [pos, setPos] = useState({ l: props.x, t: props.y })
  const box = useRef<HTMLDivElement>(null)
  const tm = useRef(0)
  const gone = useRef(false)

  function close() {
    if (gone.current) return
    gone.current = true
    setOut(true)
    tm.current = window.setTimeout(props.onClose, 130)
  }

  useEffect(() => () => window.clearTimeout(tm.current), [])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close()
      }
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [])

  useLayoutEffect(() => {
    const el = box.current
    const host = el ? (el.offsetParent as HTMLElement | null) : null
    if (!el || !host) return
    const hr = host.getBoundingClientRect()
    const w = el.offsetWidth
    const h = el.offsetHeight
    let l = props.x - hr.left
    let t = props.y - hr.top
    if (l + w > hr.width - 4) l = props.x - hr.left - w
    if (l + w > hr.width - 4) l = hr.width - w - 4
    if (l < 4) l = 4
    if (t + h > hr.height - 4) t = hr.height - h - 4
    if (t < 4) t = 4
    setPos({ l, t })
  }, [])

  function toggle(lvl: number, key: string) {
    setPath((p) => (p[lvl] === key ? p.slice(0, lvl) : [...p.slice(0, lvl), key]))
  }

  function pick(it: CtxItem) {
    if (it.onPick) it.onPick()
    close()
  }

  const render = (list: CtxItem[], lvl: number): ReactNode =>
    list.map((it) => {
      if (it.sep) return <div key={it.key} className="zr-cs-sep" role="separator" />
      const has = !!it.sub
      const isOpen = has && path[lvl] === it.key
      return (
        <div className="zr-cxw" key={it.key}>
          <button
            type="button"
            role="menuitem"
            className={`zr-mi zr-cxi${it.danger ? ' danger' : ''}`}
            disabled={it.off}
            aria-haspopup={has ? 'menu' : undefined}
            aria-expanded={has ? isOpen : undefined}
            onClick={() => (has ? toggle(lvl, it.key) : pick(it))}
          >
            {it.on !== undefined ? (
              <span className="zr-ck" aria-hidden="true">{it.on ? '✓' : ''}</span>
            ) : (
              <svg className={`zr-cxg cg-${it.ico || 'x'}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {it.ico && ICO[it.ico] ? <path d={ICO[it.ico]} /> : null}
              </svg>
            )}
            <span className="zr-cxl" dir="auto">{it.label}</span>
            {has && (
              <svg className="zr-cxc" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 6l6 6-6 6" />
              </svg>
            )}
          </button>
          {has && isOpen && (props.inline ? <div className="zr-cxn">{render(it.sub as CtxItem[], lvl + 1)}</div> : <Sub>{render(it.sub as CtxItem[], lvl + 1)}</Sub>)}
        </div>
      )
    })

  return (
    <div
      className={`zr-cxs${out ? ' out' : ''}`}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      onContextMenu={(e) => {
        e.preventDefault()
        if (e.target === e.currentTarget) close()
      }}
    >
      <div ref={box} className={`zr-cx${props.inline ? ' inl' : ''}${props.scroll ? ' scr' : ''}`} style={{ left: pos.l, top: pos.t }} role="menu" aria-label={props.label}>
        {render(props.items, 0)}
      </div>
    </div>
  )
}
