import { useState } from 'react'
import { tr, useTx } from './tx'
import { RefPage } from './RefPage'
import { ZrLayout } from './ZrLayout'
import './zr.css'

// ZUI-2: memilih UI lama atau UI baru (beta). UI lama tidak diubah.
const KEY = 'oo-web-local-zr-ui'

function readPref(): boolean {
  try {
    return window.localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function RefSwitch(props: { navigate: (to: string) => void }) {
  useTx()
  const [beta, setBeta] = useState(readPref)

  function choose(v: boolean) {
    setBeta(v)
    try {
      window.localStorage.setItem(KEY, v ? '1' : '0')
    } catch {
      /* abaikan */
    }
  }

  if (beta) return <ZrLayout onLegacy={() => choose(false)} navigate={props.navigate} />
  return (
    <>
      <RefPage />
      <button type="button" className="zr-try" onClick={() => choose(true)}>
        {tr('layout')} · β
      </button>
    </>
  )
}
