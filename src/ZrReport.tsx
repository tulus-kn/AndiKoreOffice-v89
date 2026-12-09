import { useEffect, useRef, useState } from 'react'
import { tr, useTx } from './tx'
import { useLocale } from './i18n'
import { zlabel } from './refSchemaL'
import { defsOf, credsOf, valueOf, zid } from './zrFields'
import type { RefItem } from './refStore'

// ZUI-11: laporan satu item (Generate Report from Item), hanya baca. Kolom kosong tidak ditampilkan.
function people(s: string): string[] {
  return (s || '').split(';').map((t) => t.trim()).filter(Boolean)
}

function nm(s: string): string {
  const k = s.indexOf(',')
  return k < 0 ? s.trim() : (s.slice(k + 1).trim() + ' ' + s.slice(0, k).trim()).trim()
}

export function ZrReport(props: { item: RefItem; onClose: () => void }) {
  useTx()
  const { locale } = useLocale()
  const x = props.item
  const [out, setOut] = useState(false)
  const tm = useRef(0)
  const gone = useRef(false)

  function close() {
    if (gone.current) return
    gone.current = true
    setOut(true)
    tm.current = window.setTimeout(props.onClose, 170)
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

  const rows: { k: string; l: string; v: string }[] = []
  rows.push({ k: 'type', l: tr('zrItemType'), v: zlabel('t', zid(x.type), locale) })
  credsOf(x.type).forEach((c, i) => {
    const src = i === 0 ? x.author : (x.creators && x.creators[c]) || ''
    people(src).forEach((n, j) => rows.push({ k: 'c' + c + j, l: zlabel('c', c, locale), v: nm(n) }))
  })
  defsOf(x.type).forEach((d) => {
    if (d.f === 'title') return
    const v = valueOf(x, d)
    if (v) rows.push({ k: 'f' + d.f, l: zlabel('f', d.f, locale), v })
  })
  if (x.added > 0) rows.push({ k: 'added', l: tr('zrDateAdded'), v: new Date(x.added).toLocaleString(tr('dateLoc')) })
  if ((x.modified || 0) > 0) rows.push({ k: 'mod', l: tr('zrModified'), v: new Date(x.modified as number).toLocaleString(tr('dateLoc')) })

  return (
    <div className={`zr-dlg${out ? ' out' : ''}`} role="dialog" aria-modal="true" aria-label={tr('zrReport')} onClick={close}>
      <div className="zr-card zr-rep" onClick={(e) => e.stopPropagation()}>
        <div className="zr-rh">
          <h3 className="zr-dt" dir="auto">{tr('zrReport')}</h3>
          <button type="button" className="zr-icon" aria-label={tr('close')} onClick={close}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="zr-rb">
          <h2 className="zr-rt" dir="auto">{x.title}</h2>
          <dl className="zr-rd">
            {rows.map((r) => (
              <div className="zr-rr" key={r.k}>
                <dt>{r.l}</dt>
                <dd dir="auto">{r.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}
