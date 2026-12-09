import { useState, useRef } from 'react'
import { tr, useTx } from './tx'
import { FormaIcon } from './formaIcons' // ZAB-2

// ZAB-1: dialog About ZenRef (gaya sama dengan dialog lain).
const ABOUT_VER = '0.1.0'

export function ZrAbout(props: { onClose: () => void }) {
  useTx()
  const [out, setOut] = useState(false)
  const gone = useRef(false)

  function close() {
    if (gone.current) return
    gone.current = true
    setOut(true)
    window.setTimeout(props.onClose, 170)
  }

  return (
    <div className={'zr-dlg' + (out ? ' out' : '')} role="dialog" aria-modal="true" aria-label={tr('zmbAbout')} onClick={close}>
      <div className="zr-card zab-card" onClick={(e) => e.stopPropagation()}>
        <div className="zab-top">
          <div className="zab-ico" aria-hidden="true"><FormaIcon kind="ref" size={32} /></div>
          <div className="zab-nm">
            <div className="zab-n">ZenRef</div>
            <div className="zab-v">{tr('zabVer')} {ABOUT_VER}</div>
          </div>
        </div>
        <p className="zab-tag" dir="auto">{tr('zabTag')}</p>
        <p className="zab-p" dir="auto">{tr('zabDesc')}</p>
        <p className="zab-b" dir="auto">{tr('zabBrand')}</p>
        <div className="zr-da">
          <button type="button" className="zr-btn zr-pri" onClick={close}>{tr('zabOk')}</button>
        </div>
      </div>
    </div>
  )
}
