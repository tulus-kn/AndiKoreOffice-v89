import { tr, useTx } from './tx'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useLocale } from './i18n'
import { pickLocalFile, startNew, type Ext } from './newDoc'
import { useMountTransition } from './useMountTransition'
import { FormaIcon, type FormaKind } from './formaIcons'

type Tone = 'word' | 'cell' | 'slide' | 'pdf'

const OFFICE: { ext: Ext; label: string; cls: Tone; badge: string }[] = [
  { ext: 'docx', label: 'Docs', cls: 'word', badge: 'W' },
  { ext: 'xlsx', label: 'Sheets', cls: 'cell', badge: 'X' },
  { ext: 'pptx', label: 'Slides', cls: 'slide', badge: 'P' },
  { ext: 'pdf', label: 'PDF', cls: 'pdf', badge: 'PDF' }
]

function zoClamp(a: { left: number; bottom: number }): CSSProperties {
  const w = Math.min(272, window.innerWidth - 16)
  const top = Math.min(a.bottom + 6, Math.max(8, window.innerHeight - 200))
  return {
    left: Math.max(8, Math.min(a.left - 24, window.innerWidth - w - 8)),
    top,
    maxHeight: window.innerHeight - top - 8,
    overflowY: 'auto'
  }
}

export function NewMenu(props: {
  anchor: { left: number; bottom: number } | null
  onClose: () => void
  navigate: (to: string) => void
}) {
  const { anchor, onClose, navigate } = props
  const { t } = useLocale()
  useTx()
  const [tone, setTone] = useState<Tone | null>(null)
  const { mounted, visible } = useMountTransition(!!anchor, 200)
  const last = useRef(anchor)
  if (anchor) last.current = anchor
  const a = anchor ?? last.current

  useEffect(() => {
    if (!anchor) return
    setTone(null)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [anchor, onClose])

  if (!mounted || !a) return null

  return (
    <div className={`nm-back${visible ? ' in' : ''}`} onClick={onClose}>
      <div
        className="nm"
        style={zoClamp(a)}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`nm-head tone-${tone ?? 'slide'}`}>
          <svg viewBox="0 0 320 84" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="nmg" x1="0" y1="0" x2="1" y2="1">
                <stop className="s1" offset="0" />
                <stop className="s2" offset="1" />
              </linearGradient>
            </defs>
            <rect width="320" height="84" fill="url(#nmg)" />
            <path className="w1" opacity=".55" d="M0 56 C60 30 110 80 170 52 S270 40 320 58 V84 H0Z" />
            <path className="w2" opacity=".6" d="M0 64 C70 40 120 84 180 62 S280 52 320 66 V84 H0Z" />
          </svg>
          <span>{tr('newLbl')}</span>
        </div>

        <div className="nm-label">{tr('officeDoc')}</div>
        <div onPointerLeave={() => setTone(null)}>
          {OFFICE.map((x) => (
            <button
              key={x.ext}
              type="button"
              className={`nm-item${x.ext === 'docx' ? ' def' : ''}`}
              onPointerEnter={() => setTone(x.cls)}
              onFocus={() => setTone(x.cls)}
              onClick={() => {
                onClose()
                startNew(x.ext, t('newDocTitle'), navigate)
              }}
            >
              <span className={`nm-ico forma ${x.cls}`}><FormaIcon kind={x.ext as FormaKind} size={24} /></span>
              <span className="nm-name">{tr('nm_' + x.ext)}</span>
              {x.ext === 'docx' && <span className="nm-def">{tr('dflt')}</span>}
              <span className="nm-ext">.{x.ext}</span>
            </button>
          ))}
        </div>

        <div className="nm-sep" />
        {/* ZO-NEWREF */}
        <div className="nm-label">{tr('refMgr')}</div>
        <button
          type="button"
          className="nm-item"
          onClick={() => {
            onClose()
            navigate('/ref')
          }}
        >
          <span className="nm-ico forma"><FormaIcon kind="ref" size={24} /></span>
          <span className="nm-name">{tr('refT')}</span>
        </button>
        <div className="nm-sep" />
        <button
          type="button"
          className="nm-open"
          onClick={() => {
            onClose()
            pickLocalFile(navigate)
          }}
        >
          {tr('openLocal')}
        </button>
      </div>
    </div>
  )
}
