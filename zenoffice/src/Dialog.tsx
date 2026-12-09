import { useRef } from 'react'
import { useMountTransition } from './useMountTransition'

export type DialogAction = { label: string; tone?: 'primary' | 'danger' | 'plain'; onClick: () => void }
export type DialogSpec = { title: string; text: string; actions: DialogAction[] }

export function Dialog(props: { spec: DialogSpec | null; onDismiss: () => void }) {
  const { mounted, visible } = useMountTransition(!!props.spec, 220)
  const last = useRef(props.spec)
  if (props.spec) last.current = props.spec
  const s = props.spec ?? last.current
  if (!mounted || !s) return null
  return (
    <div className={`dlg-back${visible ? ' in' : ''}`} onClick={props.onDismiss}>
      <div className="dlg" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3>{s.title}</h3>
        <p>{s.text}</p>
        <div className="dlg-actions">
          {s.actions.map((a) => (
            <button key={a.label} type="button" className={`dlg-btn ${a.tone ?? 'plain'}`} onClick={a.onClick}>
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
