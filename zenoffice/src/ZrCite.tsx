// ZCITE1 + ZSTY1: pane Cite di Settings (Style Manager dan Citation Options).
import { useRef, useState, type ChangeEvent } from 'react'
import { useTx } from './tx'
import { readCiteUrl, saveCiteUrl } from './zsCite'
import { addCustomStyle, readCustom, removeCustomStyle } from './zsStyles'
import { bibStyleAdd, bibStyleRemove } from './zbStyles'

function updOf(xml: string): string { // ZSTY2
  const m = /<updated>\s*([^<]+?)\s*<\/updated>/.exec(xml)
  if (!m) return ''
  const t = new Date(m[1])
  return isNaN(t.getTime()) ? '' : t.toLocaleDateString()
}

export function ZrCite() {
  const tr = useTx()
  const [on, setOn] = useState(readCiteUrl)
  const [list, setList] = useState(readCustom)
  const [err, setErr] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  function flip() {
    const n = !on
    setOn(n)
    saveCiteUrl(n)
  }

  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!f) return
    setErr('')
    let text = ''
    try { text = await f.text() } catch { setErr(tr('zlStyleBad')); return }
    const r = addCustomStyle(text)
    if (!r.ok) { setErr(tr(r.err === 'quota' ? 'zlStyleFull' : 'zlStyleBad')); return }
    bibStyleAdd(r.id, r.title)
    setList(readCustom())
  }

  function del(id: string) {
    removeCustomStyle(id)
    bibStyleRemove(id)
    setList(readCustom())
    setErr('')
  }

  return (
    <>
      <h4 className="zl-ph">{tr('zlStyleMgr')}</h4>
      <p className="zr-dm zl-aw-d">{tr('zlStyleMgrDesc')}</p>
      <div className="zl-st" role="table"> {/* ZSTY2 */}
        <div className="zl-st-h" role="row">
          <span role="columnheader">{tr('zlStyleColT')}</span>
          <span role="columnheader">{tr('zlStyleColU')}</span>
          <span />
        </div>
        <div className="zl-st-b">
          {list.length === 0 ? <div className="zl-st-e">{tr('zlStyleNone')}</div> : list.map((s) => (
            <div className="zl-st-r" role="row" key={s.id}>
              <span dir="auto" className="zl-st-t">{s.title}</span>
              <span className="zl-st-u" dir="ltr">{updOf(s.xml)}</span>
              <button type="button" className="zl-st-x" aria-label={tr('zlStyleDel')} title={tr('zlStyleDel')} onClick={() => del(s.id)}>−</button>
            </div>
          ))}
        </div>
      </div>
      <div className="zl-row">
        <button type="button" className="zr-btn" onClick={() => { if (fileRef.current) fileRef.current.click() }}>{tr('zlStyleAdd')}</button>
        {err ? <span className="zr-dm" role="alert">{err}</span> : null}
      </div>
      <input ref={fileRef} type="file" hidden onChange={pick} />
      <h4 className="zl-ph zl-sub">{tr('zlCiteOpts')}</h4>
      <div className="zl-row zl-aw">
        <span className="zl-aw-t">{tr('zlCiteUrl')}</span>
        <button
          type="button"
          role="switch"
          className={'zl-sw' + (on ? ' on' : '')}
          aria-checked={on}
          aria-label={tr('zlCiteUrl')}
          onClick={flip}
        ><i /></button>
      </div>
      <p className="zr-dm zl-aw-d">{tr('zlCiteUrlDesc')}</p>
    </>
  )
}
