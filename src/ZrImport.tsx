import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { tr, useTx } from './tx'
import { zsToast } from './zsToast'
import type { RefItem } from './refStore'
import { parseRefs } from './refImport'

// MBAR-4: dialog Import (gaya ZrIdent). Hasil diserahkan ke layout lewat onAdd.
const dkey = (a: { title: string; author: string; year: string }): string =>
  [a.title, a.author, a.year].join('|').toLowerCase().replace(/\s+/g, ' ').trim()

export function ZrImport(props: { clip: boolean; getItems: () => RefItem[]; newId: () => string; onAdd: (fresh: RefItem[]) => Promise<void>; onClose: () => void }) {
  useTx()
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [out, setOut] = useState(false)
  const tm = useRef(0)
  const dead = useRef(false)
  const fileRef = useRef<HTMLInputElement>(null)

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

  useEffect(() => {
    if (!props.clip) return
    try {
      const cb = navigator.clipboard
      if (cb && cb.readText) {
        cb.readText().then(
          (t) => {
            if (!dead.current && t) setText(t)
          },
          () => {
            /* papan klip tidak terbaca: kotak dibiarkan kosong */
          }
        )
      }
    } catch {
      /* abaikan */
    }
  }, [])

  function pickFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    const r = new FileReader()
    r.onload = () => {
      setText(String(r.result || ''))
      setMsg('')
    }
    r.onerror = () => console.warn('MBAR-4 read', r.error)
    r.readAsText(file)
  }

  async function ok() {
    if (busy || !text.trim()) return
    const list = parseRefs(text)
    if (!list.length) {
      setMsg(tr('refImpNone'))
      return
    }
    const have: Record<string, number> = {}
    props.getItems().forEach((x) => {
      have[dkey(x)] = 1
    })
    const fresh: RefItem[] = []
    let dup = 0
    const now = Date.now()
    for (const x of list) {
      const k = dkey(x)
      if (have[k]) {
        dup++
        continue
      }
      have[k] = 1
      fresh.push({ id: props.newId(), ...x, added: now })
    }
    if (!fresh.length) {
      setMsg(tr('refImpDup', { n: String(dup) }))
      return
    }
    setBusy(true)
    setMsg('')
    try {
      await props.onAdd(fresh)
    } catch (e) {
      console.warn('MBAR-4 save', e)
      if (!dead.current) {
        setMsg(tr('refSaveFail'))
        setBusy(false)
      }
      return
    }
    const parts = [tr('refImpOk', { n: String(fresh.length) })]
    if (dup) parts.push(tr('refImpDup', { n: String(dup) }))
    zsToast('\u2713 ' + parts.join(' \u00b7 '))
    close()
  }

  return (
    <div className={`zr-dlg${out ? ' out' : ''}`} role="dialog" aria-modal="true" aria-label={tr('refImpT')} onClick={close}>
      <div className="zr-card zr-ident" onClick={(e) => e.stopPropagation()}>
        <h3 className="zr-dt" dir="auto">{tr('refImpT')}</h3>
        <div className="zr-imp">
          <span className="zr-dl">{tr('refImpHint')}</span>
          <button type="button" className="zr-btn zr-imp-b" disabled={busy} onClick={() => fileRef.current && fileRef.current.click()}>{tr('refImpFile')}</button>
          <input ref={fileRef} type="file" hidden onChange={pickFile} />
          <textarea
            className="zr-in zr-id-ta"
            dir="ltr"
            value={text}
            autoComplete="off"
            spellCheck={false}
            placeholder={tr('refImpPaste')}
            onChange={(e) => {
              setText(e.target.value)
              setMsg('')
            }}
          />
        </div>
        {msg && <div className="zr-id-msg" role="alert" dir="auto">{msg}</div>}
        <div className="zr-da">
          <button type="button" className="zr-btn" onClick={close}>{tr('zrCancel')}</button>
          <button type="button" className="zr-btn zr-pri" disabled={busy || !text.trim()} onClick={() => void ok()}>{busy ? tr('refIdBusy') : tr('refImport')}</button>
        </div>
      </div>
    </div>
  )
}
