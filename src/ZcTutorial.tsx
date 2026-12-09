import { useEffect, useRef, useState } from 'react'
import { tr, useTx } from './tx'
import { useMountTransition } from './useMountTransition'
import { zcImgAdded, zcImgPin, zcImgDone } from './zcTutorImgs'
import { zcLogo } from './zcTutorLogo'
import { ZcCat } from './ZcCat'

// ZCT-4: dialog tutor Zotero Connector, gaya dialog Settings (zr-dlg, zr-card)
const STORE = 'https://chromewebstore.google.com/detail/zotero-connector/ekhagklcjbdpajgpjgmbionohlpdbjgc'
const L_ELIXIR = 'https://github.com/SF-FLAM/ElixirBrowser'
const L_QUETTA = 'https://play.google.com/store/apps/details?id=net.quetta.browser'
const L_EDGE = 'https://play.google.com/store/apps/details?id=com.microsoft.emmx'
const L_VIVALDI = 'https://play.google.com/store/apps/details?id=com.vivaldi.browser'
const L_TITANIUM = 'https://play.google.com/store/apps/details?id=io.github.jqssun.helium'
const LAST = 4

function openUrl(u: string) {
  try {
    window.open(u, '_blank')
  } catch {
    /* tanpa cadangan */
  }
}

function BCard(props: { name: string; desc: string; url: string }) {
  return (
    <div className="zct-bc">
      <div>
        <div className="zct-bn">{props.name}</div>
        <div className="zct-bd">{props.desc}</div>
      </div>
      <button type="button" className="zr-btn zct-pri" onClick={() => openUrl(props.url)}>
        {tr('zctGet')}
      </button>
    </div>
  )
}

export function ZcTutorial(props: { open: boolean; onClose: () => void }) {
  useTx()
  const { mounted } = useMountTransition(props.open, 220)
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const x0 = useRef<number | null>(null)
  useEffect(() => {
    if (props.open) {
      setI(0)
      setDir(1)
    }
  }, [props.open])
  if (!mounted) return null

  const head = [tr('zctS1T'), tr('zctS2T'), tr('zctS3T'), tr('zctS4T'), tr('zctS5T')]
  const body = [tr('zctS1B'), tr('zctS2B'), tr('zctS3B'), tr('zctS4B'), tr('zctS5B')]
  const imgs = [zcImgAdded, zcImgAdded, zcImgPin, zcImgDone]

  const go = (d: number) => {
    const n = Math.min(LAST, Math.max(0, i + d))
    if (n !== i) {
      setDir(d)
      setI(n)
    }
  }
  const jump = (n: number) => {
    if (n !== i) {
      setDir(n > i ? 1 : -1)
      setI(n)
    }
  }
  const up = (x: number) => {
    if (x0.current === null) return
    const dx = x - x0.current
    x0.current = null
    if (Math.abs(dx) < 48) return
    const rtl = document.documentElement.dir === 'rtl'
    go((rtl ? dx > 0 : dx < 0) ? 1 : -1)
  }

  return (
    <div className={'zr-dlg zl-ctr' + (props.open ? '' : ' out')} onClick={props.onClose}>
      <div className="zr-card zct-dlg" role="dialog" aria-modal="true" aria-label="Zotero Connector" onClick={(e) => e.stopPropagation()}>
        <div className="zct-hd">
          <h3 className="zr-dt">Zotero Connector</h3>
          <span className="zct-step">
            {tr('zctSlide', { n: String(i + 1) })} / {LAST + 1}
          </span>
        </div>
        <div
          className="zct-stage"
          onPointerDown={(e) => {
            x0.current = e.clientX
          }}
          onPointerUp={(e) => up(e.clientX)}
          onPointerCancel={() => {
            x0.current = null
          }}
        >
          <div key={i} className={'zct-slide' + (dir < 0 ? ' bk' : '')}>
            {i === 4 ? (
              <div className="zct-hero">
                <div className="zct-z">
                  <img src={zcLogo} alt="Andy Kore Office" draggable={false} />
                </div>
              </div>
            ) : null}
            <h4 className="zct-h">{head[i]}</h4>
            <p className="zct-p">{body[i]}</p>
            {i === 4 ? <ZcCat /> : null}
            {i === 0 ? (
              <>
                <BCard name="Elixir Browser" desc={tr('zctElx')} url={L_ELIXIR} />
                <BCard name="Quetta" desc={tr('zctQut')} url={L_QUETTA} />
                <BCard name="Microsoft Edge" desc={tr('zctOk')} url={L_EDGE} />
                <BCard name="Vivaldi" desc={tr('zctOk')} url={L_VIVALDI} />
                <BCard name="Titanium" desc={tr('zctOk')} url={L_TITANIUM} />
                <div className="zct-warn">{tr('zctNo')}</div>
              </>
            ) : null}
            {i >= 1 && i <= 3 ? <img className="zct-img" src={imgs[i]} alt={head[i]} draggable={false} /> : null}
          </div>
        </div>
        <div className="zct-dots">
          {[0, 1, 2, 3, 4].map((k) => (
            <button
              key={k}
              type="button"
              className={'zct-dot' + (k === i ? ' on' : '')}
              aria-label={tr('zctSlide', { n: String(k + 1) })}
              onClick={() => jump(k)}
            />
          ))}
        </div>
        <div className="zr-da">
          <button type="button" className="zr-btn" onClick={props.onClose}>
            {tr('zctClose')}
          </button>
          <button type="button" className="zr-btn" disabled={i === 0} onClick={() => go(-1)}>
            {tr('zctBack')}
          </button>
          {i < LAST ? (
            <button type="button" className="zr-btn zct-pri" onClick={() => go(1)}>
              {tr('zctNext')}
            </button>
          ) : (
            <button type="button" className="zr-btn zct-pri" onClick={() => openUrl(STORE)}>
              {tr('zctInstall')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
