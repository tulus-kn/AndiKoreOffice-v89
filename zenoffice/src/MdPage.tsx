import { useState } from 'react'
import { tr, useTx } from './tx'
import { FormaIcon } from './formaIcons'

// ZM-2: memuat OpenMarkdown (web statis, WASM) di dalam iframe satu origin
const SRC = import.meta.env.BASE_URL + 'vendor/openmarkdown/index.html?zm=3'

export function MdPage() {
  useTx()
  const [ready, setReady] = useState(false)
  return (
    <div className="zm-wrap">
      <iframe className={`zm-frame${ready ? ' on' : ''}`} src={SRC} title="ZenMark" onLoad={() => setReady(true)} />
      {!ready && (
        <div className="zm-ph zm-cover">
          <span className="zs-tile md">
            <FormaIcon kind="md" size={44} />
          </span>
          <strong>{tr('mdT')}</strong>
          <small>{tr('mdD')}</small>
        </div>
      )}
    </div>
  )
}
