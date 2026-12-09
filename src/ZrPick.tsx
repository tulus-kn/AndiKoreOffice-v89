import { useEffect, useRef, useState } from 'react'
import { tr, useTx } from './tx'
import { ZrSelect, type ZrOpt } from './ZrSelect'
import { matches } from './zrSearch'
import type { RefItem } from './refStore'

// ZUI-19: dialog Select Items. Pilih satu tampilan (My Library, koleksi, ...), cari, centang beberapa item, lalu Select.
const CK = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12l5 5 9-10" />
  </svg>
)

export function ZrPick(props: {
  opts: ZrOpt[]
  itemsOf: (view: string) => RefItem[]
  skip: string[]
  onOk: (ids: string[]) => void
  onClose: () => void
}) {
  useTx()
  const [view, setView] = useState('lib')
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<string[]>([])
  const [out, setOut] = useState(false)
  const tm = useRef(0)

  useEffect(() => () => window.clearTimeout(tm.current), [])

  function close() {
    if (out) return
    setOut(true)
    tm.current = window.setTimeout(props.onClose, 170)
  }

  function ok() {
    if (out || !sel.length) return
    props.onOk(sel)
    close()
  }

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const rows = props
    .itemsOf(view)
    .filter((x) => props.skip.indexOf(x.id) < 0 && (!q.trim() || matches(x, q, 'all')))
    .sort((a, b) => a.title.localeCompare(b.title))

  function toggle(id: string) {
    setSel(sel.indexOf(id) >= 0 ? sel.filter((k) => k !== id) : sel.concat([id]))
  }

  return (
    <div className={`zr-dlg${out ? ' out' : ''}`} role="dialog" aria-modal="true" aria-label={tr('zrSelectItems')} onClick={close}>
      <div className="zr-card zr-pkc" onClick={(e) => e.stopPropagation()}>
        <h3 className="zr-dt" dir="auto">{tr('zrSelectItems')}</h3>
        <div className="zr-dl">
          <ZrSelect value={view} options={props.opts} onChange={setView} label={tr('zrSelectItems')} />
        </div>
        <div className="zr-dl">
          <input
            className="zr-in"
            dir="auto"
            value={q}
            placeholder={tr('zrSearchAll')}
            aria-label={tr('zrSearchAll')}
            autoComplete="off"
            enterKeyHint="search"
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.preventDefault()
            }}
          />
        </div>
        <div className="zr-pk-list" role="group">
          {rows.map((x) => {
            const on = sel.indexOf(x.id) >= 0
            const a = x.author.split(';')[0].split(',')[0].trim()
            return (
              <button type="button" key={x.id} className={`zr-pk-r${on ? ' on' : ''}`} role="checkbox" aria-checked={on} onClick={() => toggle(x.id)}>
                <span className="zr-pk-ck" aria-hidden="true">{on ? CK : null}</span>
                <span className="zr-pk-t" dir="auto">{x.title || '\u00a0'}</span>
                <span className="zr-pk-a" dir="auto">{a}</span>
              </button>
            )
          })}
          {!rows.length && <div className="zr-note">{tr('refEmpty')}</div>}
        </div>
        <div className="zr-da">
          <button type="button" className="zr-btn" onClick={close}>{tr('zrCancel')}</button>
          <button type="button" className="zr-btn zr-pri" disabled={!sel.length} onClick={ok}>{tr('zrPickOk')}</button>
        </div>
      </div>
    </div>
  )
}
