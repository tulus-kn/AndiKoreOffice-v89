import { useEffect, useRef, useState } from 'react'
import { THEMES, type Theme } from './theme'
import { SCALES, getScale, setScale } from './uiScale'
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
  const [scale, setScaleState] = useState<number>(getScale)
  const [confirmClear, setConfirmClear] = useState(false)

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
        <div className="sm-title">Settings</div>

        <div className="sm-field">
          <span>Interface theme</span>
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

        <div className="sm-field">
          <span>Interface scale</span>
          <button type="button" className={`sm-sel${open === 'scale' ? ' open' : ''}`} onClick={() => setOpen(open === 'scale' ? null : 'scale')}>
            {Math.round(scale * 100)}%
            <i>▾</i>
          </button>
          <div className={`sm-list${open === 'scale' ? ' open' : ''}`}>
            {SCALES.map((x) => (
              <button
                key={x}
                type="button"
                className={`sm-opt${x === scale ? ' on' : ''}`}
                onClick={() => {
                  setScaleState(x)
                  setScale(x)
                  setOpen(null)
                }}
              >
                {Math.round(x * 100)}%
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
            Refresh index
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
            {confirmClear ? 'Tap again to clear all recent' : 'Clear recent'}
          </button>
        </div>
      </div>
    </div>
  )
}
