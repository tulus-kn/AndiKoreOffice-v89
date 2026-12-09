import { useEffect, useRef, useState } from 'react'
import { tr, useTx } from './tx'
import { zsToast } from './zsToast'
import type { RefItem } from './refStore'
import { runIdents, type IdentRun } from './refIdent'

// ZID-1: dialog Add Item(s) by Identifier. Hasil diambil lewat refIdent, lalu diserahkan ke layout lewat onAdd.
function failText(r: IdentRun): string {
  if (r.none) return r.badIsbn ? tr('refIdIsbnBad', { n: String(r.badIsbn) }) : tr('refIdBad')
  const bits: string[] = []
  if (r.net) bits.push(tr('refIdNet'))
  if (r.miss) bits.push(tr('refIdMiss', { n: String(r.miss) }))
  if (r.dup) bits.push(tr('refImpDup', { n: String(r.dup) }))
  if (r.badIsbn) bits.push(tr('refIdIsbnBad', { n: String(r.badIsbn) }))
  return bits.join(' \u00b7 ') || tr('refIdBad')
}

export function ZrIdent(props: { getItems: () => RefItem[]; onAdd: (fresh: RefItem[]) => Promise<void>; onClose: () => void }) {
  useTx()
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [out, setOut] = useState(false)
  const tm = useRef(0)
  const dead = useRef(false)

  function close() {
    if (dead.current) return
    dead.current = true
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

  async function ok() {
    if (busy || !text.trim()) return
    setBusy(true)
    setMsg('')
    let r: IdentRun
    try {
      r = await runIdents(text, props.getItems())
    } catch (e) {
      console.warn('ZID run', e)
      if (!dead.current) {
        setMsg(tr('refIdNet'))
        setBusy(false)
      }
      return
    }
    if (dead.current) return
    if (!r.fresh.length) {
      setMsg(failText(r))
      setBusy(false)
      return
    }
    try {
      await props.onAdd(r.fresh)
    } catch (e) {
      console.warn('ZID save', e)
      if (!dead.current) {
        setMsg(tr('refSaveFail'))
        setBusy(false)
      }
      return
    }
    const parts = [tr('refImpOk', { n: String(r.fresh.length) })]
    if (r.dup) parts.push(tr('refImpDup', { n: String(r.dup) }))
    if (r.miss) parts.push(tr('refIdMiss', { n: String(r.miss) }))
    if (r.badIsbn) parts.push(tr('refIdIsbnBad', { n: String(r.badIsbn) }))
    if (r.net) parts.push(tr('refIdNet'))
    zsToast('\u2713 ' + parts.join(' \u00b7 '))
    close()
  }

  return (
    <div className={`zr-dlg${out ? ' out' : ''}`} role="dialog" aria-modal="true" aria-label={tr('refIdT')} onClick={close}>
      <div className="zr-card zr-ident" onClick={(e) => e.stopPropagation()}>
        <h3 className="zr-dt" dir="auto">{tr('refIdT')}</h3>
        <label className="zr-dl">
          {tr('refIdHint')}
          <textarea
            className="zr-in zr-id-ta"
            dir="ltr"
            value={text}
            autoFocus
            autoComplete="off"
            spellCheck={false}
            placeholder={tr('refIdPh')}
            onChange={(e) => {
              setText(e.target.value)
              setMsg('')
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault()
                void ok()
              }
            }}
          />
        </label>
        {msg && <div className="zr-id-msg" role="alert" dir="auto">{msg}</div>}
        <div className="zr-da">
          <button type="button" className="zr-btn" onClick={close}>{tr('zrCancel')}</button>
          <button type="button" className="zr-btn zr-pri" disabled={busy || !text.trim()} onClick={() => void ok()}>{busy ? tr('refIdBusy') : tr('citeAdd')}</button>
        </div>
      </div>
    </div>
  )
}
