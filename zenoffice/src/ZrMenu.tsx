import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ICO } from './ZrCtx'

// ZUI-9: menu popup kecil (tombol ikon + daftar). Dipakai untuk aksi koleksi dan aksi item.
// ZUI-10: animasi masuk dan keluar.
export type ZrMenuItem = { key: string; label: string; ico?: string; onPick: () => void; danger?: boolean; on?: boolean; off?: boolean }

export function ZrMenu(props: { icon: ReactNode; label: string; items: ZrMenuItem[]; align?: 'start' | 'end' }) {
  const [open, setOpen] = useState(false)
  const [out, setOut] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const tm = useRef(0)

  function show() {
    window.clearTimeout(tm.current)
    setOut(false)
    setOpen(true)
  }

  function hide() {
    window.clearTimeout(tm.current)
    setOut(true)
    tm.current = window.setTimeout(() => {
      setOpen(false)
      setOut(false)
    }, 130)
  }

  useEffect(() => () => window.clearTimeout(tm.current), [])

  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) hide()
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        hide()
      }
    }
    document.addEventListener('pointerdown', down)
    window.addEventListener('keydown', key, true)
    return () => {
      document.removeEventListener('pointerdown', down)
      window.removeEventListener('keydown', key, true)
    }
  }, [open])

  const live = open && !out

  return (
    <div className="zr-menu" ref={box}>
      <button type="button" className="zr-icon" aria-label={props.label} aria-haspopup="menu" aria-expanded={live} onClick={() => (live ? hide() : show())}>
        {props.icon}
      </button>
      {open && (
        <div className={`zr-pop${props.align === 'start' ? ' start' : ''}${out ? ' out' : ''}`} role="menu">
          {props.items.map((it) => (
            <button
              key={it.key}
              type="button"
              role="menuitem"
              className={`zr-mi${it.danger ? ' danger' : ''}`}
              disabled={it.off}
              onClick={() => {
                hide()
                it.onPick()
              }}
            >
              <span className="zr-ck" aria-hidden="true">{it.on ? '✓' : ''}</span>
              {it.ico && ICO[it.ico] ? (
                <svg className={`zr-mi-g cg-${it.ico}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none', verticalAlign: 'middle', marginInlineEnd: 12 }}>
                  <path d={ICO[it.ico]} />
                </svg>
              ) : null}
              <span>{it.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
