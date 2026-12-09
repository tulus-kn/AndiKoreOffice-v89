import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactElement } from 'react'
import { createPortal } from 'react-dom'

// ZUI-10: dropdown buatan sendiri (pengganti <select> bawaan Android), dengan animasi buka dan tutup.
// ZSELW1: daftar melebar sesuai isi (min = lebar tombol), opsi satu baris.
export type ZrOpt = { v: string; label: string }

export function ZrSelect(props: { value: string; options: ZrOpt[]; onChange: (v: string) => void; label: string }) {
  const [open, setOpen] = useState(false)
  const [out, setOut] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  // ZQC-3: daftar memakai position:fixed supaya bisa keluar dari batas dialog.
  const [pos, setPos] = useState<{ top?: number; bottom?: number; left: number; width: number; maxH: number } | null>(null)
  const lst = useRef<HTMLDivElement>(null)
  const tm = useRef(0)
  const cur = props.options.find((o) => o.v === props.value)

  function place() {
    const el = box.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const vh = window.innerHeight
    const below = vh - r.bottom - 12
    const above = r.top - 12
    const up = below < 180 && above > below
    const room = Math.max(120, up ? above : below)
    setPos({ left: r.left, width: r.width, maxH: Math.min(room, vh * 0.5), ...(up ? { bottom: vh - r.top + 4 } : { top: r.bottom + 4 }) })
  }

  function show() {
    window.clearTimeout(tm.current)
    place()
    setOut(false)
    setOpen(true)
  }

  function hide() {
    window.clearTimeout(tm.current)
    setOut(true)
    tm.current = window.setTimeout(() => {
      setOpen(false)
      setOut(false)
    }, 140)
  }

  useEffect(() => () => window.clearTimeout(tm.current), [])

  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node) && !(lst.current && lst.current.contains(e.target as Node))) hide()
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        hide()
      }
    }
    const t0 = Date.now()
    const move = (e: Event) => {
      if (e.type === 'scroll' && Date.now() - t0 < 300) return
      if (e.target instanceof Node && ((box.current && box.current.contains(e.target)) || (lst.current && lst.current.contains(e.target)))) return
      hide()
    }
    document.addEventListener('pointerdown', down)
    window.addEventListener('scroll', move, true)
    window.addEventListener('resize', move)
    window.addEventListener('keydown', key, true)
    const on = lst.current ? lst.current.querySelector('.zr-mi.on') : null
    if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' })
    return () => {
      document.removeEventListener('pointerdown', down)
      window.removeEventListener('scroll', move, true)
      window.removeEventListener('resize', move)
      window.removeEventListener('keydown', key, true)
    }
  }, [open])

  // ZQC-4: koreksi posisi. Kalau ada induk yang jadi blok penampung (transform), selisihnya dihitung dan ditutup.
  useLayoutEffect(() => {
    const el = lst.current
    if (!open || !pos || !el) return
    const a = el.style.animation
    el.style.animation = 'none'
    const r = el.getBoundingClientRect()
    const wantT = pos.top !== undefined ? pos.top : window.innerHeight - (pos.bottom || 0) - r.height
    const dx = pos.left - r.left
    const dy = wantT - r.top
    el.style.animation = a
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
      el.style.left = pos.left + dx + 'px'
      if (pos.top !== undefined) el.style.top = pos.top + dy + 'px'
      else el.style.bottom = (pos.bottom || 0) - dy + 'px'
    }
  }, [open, pos])

  // ZQC-4: daftar dipindah ke akar .zr supaya tidak terpotong panel atau kartu dialog.
  const host = open && box.current ? box.current.closest('.zr') : null
  const portal = (n: ReactElement) => (host ? createPortal(n, host) : n)
  const live = open && !out

  return (
    <div className="zr-sel" ref={box}>
      <button type="button" className="zr-select zr-sb" aria-haspopup="listbox" aria-expanded={live} aria-label={props.label} onClick={() => (live ? hide() : show())}>
        <span dir="auto">{cur ? cur.label : ''}</span>
        <svg className={`zr-sc${live ? ' up' : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && portal(
        <div
          ref={lst}
          className={`zr-pop zr-lb${out ? ' out' : ''}`}
          role="listbox"
          style={pos ? { position: 'fixed', top: pos.top ?? 'auto', bottom: pos.bottom ?? 'auto', left: pos.left, right: 'auto', minWidth: pos.width, width: 'max-content', maxWidth: 'calc(100vw - ' + (pos.left + 8) + 'px)', maxHeight: pos.maxH, zIndex: 1100 } : undefined}
        >
          {props.options.map((o) => {
            const on = o.v === props.value
            return (
              <button
                key={o.v}
                type="button"
                role="option"
                aria-selected={on}
                className={`zr-mi${on ? ' on' : ''}`}
                onClick={() => {
                  props.onChange(o.v)
                  hide()
                }}
              >
                <span className="zr-ck" aria-hidden="true">{on ? '✓' : ''}</span>
                <span dir="auto">{o.label}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
