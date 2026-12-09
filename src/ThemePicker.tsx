import { tr, useTx } from './tx'
import { useState, type CSSProperties } from 'react'
import { THEMES, type Theme } from './theme'

const BASE: string = ((import.meta as any).env && (import.meta as any).env.BASE_URL) || './'
const url = (v: string, thumb: boolean) => `${BASE}theme-previews/${v}${thumb ? '-t' : ''}.jpg`

function Shot({ v, thumb }: { v: Theme; thumb?: boolean }) {
  const t = !!thumb
  if (v === 'system')
    return (
      <span className="zpk-split">
        <img src={url('zen-light', t)} alt="" draggable={false} />
        <img src={url('zen-dark', t)} alt="" draggable={false} />
      </span>
    )
  return <img src={url(v, t)} alt="" draggable={false} />
}

export function ThemePicker({ theme, setTheme }: { theme: Theme; setTheme: (t: Theme) => void }) {
  const [sel, setSel] = useState<Theme>(theme)
  const [popKey, setPopKey] = useState(0)
  const cur = THEMES.find((x) => x.value === sel) ?? THEMES[0]
  const isActive = sel === theme
  useTx()
  return (
    <div className="zpk">
      <div className="zpk-grid" role="listbox" aria-label={tr('ifaceTheme')}>
        {THEMES.map((x, i) => (
          <button
            key={x.value}
            type="button"
            role="option"
            aria-selected={sel === x.value}
            className={`zpk-card${sel === x.value ? ' sel' : ''}`}
            style={{ '--i': i } as CSSProperties}
            onClick={() => setSel(x.value)}
          >
            <span className="zpk-thumb">
              <Shot v={x.value} thumb />
            </span>
            <span className="zpk-name">{x.label}</span>
            {theme === x.value && <i className="zpk-dot" aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div className="zpk-view">
        <div key={sel} className="zpk-shot">
          <Shot v={sel} />
        </div>
        <div className="zpk-bar">
          <div className="zpk-title">
            <strong>{cur.label}</strong>
            {isActive && (
              <em key={'a' + popKey} className="zpk-badge">
                {tr('active')}
              </em>
            )}
          </div>
          <button
            type="button"
            className="zs-primary zpk-apply"
            disabled={isActive}
            onClick={() => {
              setTheme(sel)
              setPopKey((k) => k + 1)
            }}
          >
            {isActive ? tr('applied') : tr('apply')}
          </button>
        </div>
      </div>
    </div>
  )
}
