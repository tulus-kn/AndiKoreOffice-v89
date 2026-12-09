// ZADV2 (sakelar di ujung baris), ZADV1: pane Advanced di Settings. Sakelar "Allow other applications" memanggil ZotConnector.getAllow/setAllow.
import { useEffect, useRef, useState } from 'react'
import { useTx } from './tx'
import { readBidi, saveBidi } from './zsBidi' // ZBIDI1

type Cap = { nativePromise: (plugin: string, method: string, args: object) => Promise<any> }

function cap(): Cap | null {
  const c = (window as any).Capacitor
  return c && typeof c.nativePromise === 'function' ? (c as Cap) : null
}

export function ZrAdvanced() {
  const tr = useTx()
  const [on, setOn] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const alive = useRef(true)
  const [bidi, setBidi] = useState(readBidi)

  function flipBidi() {
    const n = !bidi
    setBidi(n)
    saveBidi(n)
  }

  useEffect(() => {
    alive.current = true
    const c = cap()
    if (c) {
      c.nativePromise('ZotConnector', 'getAllow', {})
        .then((r) => { if (alive.current) setOn(!!(r && r.on)) })
        .catch(() => undefined)
    }
    return () => { alive.current = false }
  }, [])

  async function flip() {
    const c = cap()
    if (!c || on === null || busy) return
    setBusy(true)
    try {
      await c.nativePromise('ZotConnector', 'setAllow', { on: !on })
      // jeda supaya mematikan lalu menyalakan tidak berebut port
      await new Promise((r) => setTimeout(r, 1500))
      const r = await c.nativePromise('ZotConnector', 'getAllow', {})
      if (alive.current) setOn(!!(r && r.on))
    } catch (e) {
      // biarkan status lama
    }
    if (alive.current) setBusy(false)
  }

  return (
    <>
      <h4 className="zl-ph">{tr('zlAdvanced')}</h4>
      <div className="zl-row zl-aw">
        <span className="zl-aw-t">{tr('zlAllow')}</span>
        {busy ? <span className="zr-dm">{tr('zlAllowBusy')}</span> : null}
        <button
          type="button"
          role="switch"
          className={'zl-sw' + (on ? ' on' : '')}
          aria-checked={!!on}
          aria-label={tr('zlAllow')}
          disabled={on === null || busy}
          onClick={flip}
        ><i /></button>
      </div>
      <p className="zr-dm zl-aw-d">{tr('zlAllowDesc')}</p>
      <h4 className="zl-ph zl-sub">{tr('zlLangRegion')}</h4>
      <div className="zl-row zl-aw">
        <span className="zl-aw-t">{tr('zlBidi')}</span>
        <button
          type="button"
          role="switch"
          className={'zl-sw' + (bidi ? ' on' : '')}
          aria-checked={bidi}
          aria-label={tr('zlBidi')}
          onClick={flipBidi}
        ><i /></button>
      </div>
      <p className="zr-dm zl-aw-d">{tr('zlBidiDesc')}</p>
      <h4 className="zl-ph zl-sub">{tr('zlShortcuts')}</h4>
      <div className="zl-row zl-aw">
        <span className="zl-aw-t">{tr('zlScBib')}</span>
        <span className="zl-kb" dir="ltr">Ctrl+Shift+<kbd>C</kbd></span>
      </div>
      <div className="zl-row zl-aw">
        <span className="zl-aw-t">{tr('zlScCite')}</span>
        <span className="zl-kb" dir="ltr">Ctrl+Shift+<kbd>A</kbd></span>
      </div> {/* ZSC1 */}
      <h4 className="zl-ph zl-sub">{tr('zlDataDir')}</h4>
      <p className="zr-dm zl-aw-d">{tr('zlDataDirDesc')}</p> {/* ZDD1 */}
    </>
  )
}
