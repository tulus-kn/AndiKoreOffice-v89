import { useEffect, useRef, useState } from 'react'
import { tr, useTx } from './tx'
import { useLocale } from './i18n'
import { zlabel } from './refSchemaL'
import type { Attachment } from './refMeta'

const PREV_MAX = 40 * 1024 * 1024

function fmtSize(n: number): string {
  if (n < 1024) return n + ' B'
  if (n < 1048576) return (n / 1024).toFixed(1) + ' KB'
  if (n < 1073741824) return (n / 1048576).toFixed(1) + ' MB'
  return (n / 1073741824).toFixed(1) + ' GB'
}

// NT-2: panel info lampiran (tautan web). NT-3: lampiran berkas (jenis dan ukuran). NT-4: tombol Buka dan preview PDF.
export function NtAttInfo(props: { att: Attachment; onDelete: () => void; onRename: () => void; onOpen?: () => void }) {
  useTx()
  const { locale } = useLocale()
  const a = props.att
  const file = a.kind === 'file'
  const isPdf = file && (a.mime === 'application/pdf' || /\.pdf$/i.test(a.title))
  const href = !file && /^(https?:|mailto:)/i.test(a.url) ? a.url : ''
  const cv = useRef<HTMLCanvasElement>(null)
  const [pages, setPages] = useState(0)
  const [ok, setOk] = useState(false)

  useEffect(() => {
    setOk(false)
    setPages(0)
    const c = cv.current
    if (!isPdf || !a.path || a.size > PREV_MAX || !c) return
    let gone = false
    const w = Math.max(200, Math.min(560, (c.parentElement ? c.parentElement.clientWidth : 360) - 24))
    import('./zrPreview')
      .then((m) => m.pdfPreview(a.path, c, w, () => gone))
      .then((n) => {
        if (gone) return
        setPages(n)
        setOk(n > 0)
      })
      .catch((e) => console.warn('NT-4 preview', e))
    return () => {
      gone = true
    }
  }, [a.id, a.path, a.size, isPdf])

  return (
    <div className="zr-info nt-att">
      <h3 className="zr-title" dir="auto">{a.title}</h3>
      <div className="nt-ai">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={file ? 'M6 3h8l5 5v13H6zM14 3v5h5' : 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'} />
        </svg>
        {file ? (
          <span dir="ltr">{[fmtSize(a.size), a.mime].filter(Boolean).join(' \u00b7 ')}</span>
        ) : href ? (
          <a href={href} target="_blank" rel="noopener noreferrer" dir="ltr">{a.url}</a>
        ) : (
          <span dir="ltr">{a.url}</span>
        )}
      </div>
      {isPdf && <canvas ref={cv} className="nt-pv" style={{ display: ok ? 'block' : 'none' }} aria-hidden="true" />}
      <dl className="zr-fields">
        <div className="zr-fr">
          <dt>{tr('citeTitle')}</dt>
          <dd dir="auto">{a.title}</dd>
        </div>
        {pages > 0 && (
          <div className="zr-fr">
            <dt>{zlabel('f', 'pages', locale)}</dt>
            <dd>{pages}</dd>
          </div>
        )}
        {!file && (
          <div className="zr-fr">
            <dt>{tr('ntAccessed')}</dt>
            <dd dir="auto">{new Date(a.added).toLocaleString(tr('dateLoc'))}</dd>
          </div>
        )}
      </dl>
      <div className="nt-ad">
        {props.onOpen && (
          <button type="button" className="zr-btn zr-pri" onClick={props.onOpen}>{tr('open')}</button>
        )}
        <button type="button" className="zr-btn" onClick={props.onRename}>{tr('ntRenAtt')}</button>
        <button type="button" className="zr-btn" onClick={props.onDelete}>{tr('ntDelAtt')}</button>
      </div>
    </div>
  )
}
