import { useEffect, useRef, useState } from 'react'
import { tr, useTx } from './tx'
import { ZrSelect } from './ZrSelect'
import { zsToast } from './zsToast'
import { savePath, nativeFilesOk } from './nativeFiles'
import type { RefItem } from './refStore'
import type { Meta } from './refMeta'
import { toCslJson } from './refExport'
import { toBibTeX, toRis } from './refExportFmt'

// ZEXP-1: popup Export Item (meniru Zotero). OK membuka FilePicker mode simpan.
type Fmt = 'json' | 'bib' | 'ris'
const FMTS = [
  { v: 'json', label: 'CSL JSON' },
  { v: 'bib', label: 'BibTeX' },
  { v: 'ris', label: 'RIS' }
]
const LS = 'zr-export-fmt'

function lastFmt(): Fmt {
  try {
    const v = window.localStorage.getItem(LS)
    if (v === 'json' || v === 'bib' || v === 'ris') return v
  } catch {
    /* abaikan */
  }
  return 'ris'
}

function b64(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000) as unknown as number[])
  }
  return btoa(s)
}

function build(fmt: Fmt, item: RefItem, meta: Meta, withNotes: boolean): string {
  if (fmt === 'json') return toCslJson([item])
  const im: any = (meta.items as any)[item.id]
  const tags: string[] = im && Array.isArray(im.tags) ? im.tags.map((g: any) => String(g.t)).filter(Boolean) : []
  const notes = withNotes ? meta.notes.filter((n) => n.parent === item.id && !n.deleted).map((n) => n.html) : []
  return fmt === 'bib' ? toBibTeX(item, { notes, tags }) : toRis(item, { notes, tags })
}

export function ZrExport(props: { item: RefItem; meta: Meta; onClose: () => void }) {
  useTx()
  const [fmt, setFmt] = useState<Fmt>(lastFmt)
  const [notes, setNotes] = useState(true)
  const [out, setOut] = useState(false)
  const tm = useRef(0)
  const gone = useRef(false)

  function close() {
    if (gone.current) return
    gone.current = true
    setOut(true)
    tm.current = window.setTimeout(props.onClose, 170)
  }

  useEffect(() => () => window.clearTimeout(tm.current), [])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close()
      }
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [])

  function ok() {
    const f = fmt
    let text = ''
    try {
      text = build(f, props.item, props.meta, notes)
    } catch (e) {
      console.warn('ZEXP build', e)
      zsToast(tr('zexFail'))
      return
    }
    try {
      window.localStorage.setItem(LS, f)
    } catch {
      /* abaikan */
    }
    const label = FMTS.find((x) => x.v === f)?.label || f.toUpperCase()
    import('./FilePicker')
      .then((m) =>
        m.showFilePicker(() => {}, {
          save: {
            name: tr('zexFileName') + '.' + f,
            ext: f,
            types: [{ ext: f, label }],
            onSave: async (dir: string, name: string) => {
              if (!nativeFilesOk()) throw new Error(tr('zexNoNative'))
              await savePath((dir ? dir + '/' : '') + name, b64(text))
            }
          }
        })
      )
      .catch((e) => {
        console.warn('ZEXP picker', e)
        zsToast(tr('zexPickFail'))
      })
    close()
  }

  return (
    <div className={`zr-dlg${out ? ' out' : ''}`} role="dialog" aria-modal="true" aria-label={tr('zexTitle')} onClick={close}>
      <div className="zr-card" onClick={(e) => e.stopPropagation()}>
        <h3 className="zr-dt" dir="auto">{tr('zexTitle')}</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '8px 0' }}>
          <span>{tr('zexFormat')}:</span>
          <div style={{ flex: 1 }}>
            <ZrSelect value={fmt} options={FMTS} onChange={(v) => setFmt(v as Fmt)} label={tr('zexFormat')} />
          </div>
        </div>
        {fmt !== 'json' && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '10px 0' }}>
            <input type="checkbox" checked={notes} onChange={(e) => setNotes(e.target.checked)} />
            <span>{tr('zexNotes')}</span>
          </label>
        )}
        <div className="zr-da">
          <button type="button" className="zr-btn" onClick={close}>{tr('zrCancel')}</button>
          <button type="button" className="zr-btn zr-pri" onClick={ok}>{tr('ok')}</button>
        </div>
      </div>
    </div>
  )
}
