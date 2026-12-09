import { useRef } from 'react'
import { tr } from './tx'
import { useMountTransition } from './useMountTransition'
import type { RecRec } from './recovery'

type Props = {
  items: RecRec[]
  open: boolean
  onClose: () => void
  onRestore: (r: RecRec) => void
  onDiscard: (r: RecRec) => void
}

export function RecoveryDialog(props: Props) {
  const { mounted, visible } = useMountTransition(props.open, 220)
  const last = useRef(props.items)
  if (props.items.length) last.current = props.items
  const shown = props.items.length ? props.items : last.current
  if (!mounted) return null
  return (
    <div className={`dlg-back${visible ? ' in' : ''}`} onClick={props.onClose}>
      <div className="dlg" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3>{tr('recTitle')}</h3>
        <p>{tr('recText')}</p>
        <div style={{ maxHeight: '40vh', overflowY: 'auto', margin: '4px 0 8px' }}>
          {shown.map((r) => (
            <div
              key={r.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 0',
                borderTop: '1px solid rgba(128,128,128,.25)'
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.title}</div>
                <div style={{ fontSize: 12, opacity: 0.65 }}>
                  {Math.max(1, Math.round(r.buffer.byteLength / 1024))} KB · {new Date(r.t).toLocaleString(tr('dateLoc'))}
                </div>
              </div>
              <button type="button" className="dlg-btn danger" onClick={() => props.onDiscard(r)}>
                {tr('recDiscard')}
              </button>
              <button type="button" className="dlg-btn primary" onClick={() => props.onRestore(r)}>
                {tr('recRestore')}
              </button>
            </div>
          ))}
        </div>
        <div className="dlg-actions">
          <button type="button" className="dlg-btn plain" onClick={props.onClose}>
            {tr('recLater')}
          </button>
        </div>
      </div>
    </div>
  )
}
