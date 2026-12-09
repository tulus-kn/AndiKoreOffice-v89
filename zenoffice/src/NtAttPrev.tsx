import { useEffect, useRef, useState } from 'react'
import { tr, useTx } from './tx'
import type { Attachment } from './refMeta'

// NT-5: preview halaman pertama PDF lampiran di seksi Attachments item induk. Berkas di atas 40 MB tidak dipreview.
export const PREV_MAX = 40 * 1024 * 1024

export function isPdfAtt(a: Attachment): boolean {
  return a.kind === 'file' && !a.deleted && !!a.path && a.size <= PREV_MAX && (a.mime === 'application/pdf' || /\.pdf$/i.test(a.path))
}

export function NtAttPrev(props: { att: Attachment; onClick: () => void }) {
  useTx()
  const a = props.att
  const box = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const [ok, setOk] = useState(false)

  useEffect(() => {
    setOk(false)
    const c = cv.current
    if (!c) return
    let gone = false
    const w = Math.max(200, Math.min(560, (box.current ? box.current.clientWidth : 360) - 24))
    import('./zrPreview')
      .then((m) => m.pdfPreview(a.path, c, w, () => gone))
      .then((n) => {
        if (!gone) setOk(n > 0)
      })
      .catch((e) => console.warn('NT-5 preview', e))
    return () => {
      gone = true
    }
  }, [a.id, a.path])

  return (
    <div
      ref={box}
      className="nt-pvw"
      data-att={a.id}
      role="button"
      tabIndex={0}
      aria-label={tr('open')}
      onClick={props.onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter') props.onClick()
      }}
    >
      <canvas ref={cv} className="nt-pv" style={{ display: ok ? 'block' : 'none' }} aria-hidden="true" />
    </div>
  )
}
