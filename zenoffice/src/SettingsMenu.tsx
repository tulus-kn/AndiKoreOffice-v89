import { tr, useTx } from './tx'
import { useEffect, useRef, useState } from 'react'
import { THEMES, type Theme } from './theme'

import { useMountTransition } from './useMountTransition'
import { clearRecents } from './recents'

export function SettingsMenu(props: {
  anchor: { left: number; bottom: number } | null
  onClose: () => void
  theme: Theme
  setTheme: (t: Theme) => void
}) {
  const { anchor, onClose, theme, setTheme } = props
  const { mounted, visible } = useMountTransition(!!anchor, 200)
  const last = useRef(anchor)
  if (anchor) last.current = anchor
  const a = anchor ?? last.current
  const [open, setOpen] = useState<'theme' | 'scale' | null>(null)
  
  const [confirmClear, setConfirmClear] = useState(false)
  useTx()

  useEffect(() => {
    if (!anchor) return
    setOpen(null)
    setConfirmClear(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [anchor, onClose])

  if (!mounted || !a) return null
  const cur = THEMES.find((x) => x.value === theme)

  return (
    <div className={`nm-back${visible ? ' in' : ''}`} onClick={onClose}>
      <div
        className="nm sm"
        style={{ left: Math.max(8, a.left - 8), top: a.bottom + 6 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm-title">{tr('settings')}</div>

        <div className="sm-field">
          <span>{tr('ifaceTheme')}</span>
          <button type="button" className={`sm-sel${open === 'theme' ? ' open' : ''}`} onClick={() => setOpen(open === 'theme' ? null : 'theme')}>
            {cur?.label ?? 'Light'}
            <i>▾</i>
          </button>
          <div className={`sm-list${open === 'theme' ? ' open' : ''}`}>
            {THEMES.map((x) => (
              <button
                key={x.value}
                type="button"
                className={`sm-opt${x.value === theme ? ' on' : ''}`}
                onClick={() => {
                  setTheme(x.value)
                  setOpen(null)
                }}
              >
                {x.label}
              </button>
            ))}
          </div>
        </div>

        <div className="sm-actions">
          <button
            type="button"
            className="sm-act"
            onClick={() => {
              window.dispatchEvent(new Event('oo-recents-changed'))
              onClose()
            }}
          >
            {tr('refreshIndex')}
          </button>
          <button
            type="button"
            className={`sm-act danger${confirmClear ? ' on' : ''}`}
            onClick={async () => {
              if (!confirmClear) {
                setConfirmClear(true)
                return
              }
              await clearRecents()
              setConfirmClear(false)
              onClose()
            }}
          >
            {confirmClear ? tr('tapClear') : tr('clearRecent')}
          </button>
        </div>
      </div>
    </div>
  )
}
