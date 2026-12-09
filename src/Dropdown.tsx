import { useEffect, useRef, useState } from 'react'
import { useMountTransition } from './useMountTransition'

export type DdOption = { v: string; label: string }

export function Dropdown(props: { value: string; options: DdOption[]; onChange: (v: string) => void }) {
  const { value, options, onChange } = props
  const [open, setOpen] = useState(false)
  const { mounted, visible } = useMountTransition(open, 180)
  const box = useRef<HTMLDivElement>(null)
  const cur = options.find((o) => o.v === value) || options[0]

  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', down)
    window.addEventListener('keydown', key, true)
    return () => {
      document.removeEventListener('pointerdown', down)
      window.removeEventListener('keydown', key, true)
    }
  }, [open])

  return (
    <div className="rf-dd" ref={box}>
      <button
        type="button"
        className={`rf-dd-btn${open ? ' open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span>{cur ? cur.label : ''}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {mounted && (
        <div className={`rf-dd-panel${visible ? ' in' : ''}`} role="listbox">
          {options.map((o, i) => (
            <button
              key={o.v}
              type="button"
              role="option"
              aria-selected={o.v === value}
              className={`rf-dd-opt${o.v === value ? ' on' : ''}`}
              style={{ transitionDelay: visible ? `${i * 18}ms` : '0ms' }}
              onClick={() => {
                onChange(o.v)
                setOpen(false)
              }}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
