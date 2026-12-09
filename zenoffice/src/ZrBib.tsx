import { useEffect, useMemo, useRef, useState } from 'react'
import { tr, useTx } from './tx'
import { useLocale } from './i18n'
import { ZrSelect } from './ZrSelect'
import { zsToast } from './zsToast'
import { savePath, nativeFilesOk } from './nativeFiles'
import type { RefItem } from './refStore'
import { BIB_STYLES, BIB_DEFAULT, BIB_LOCALES } from './zbStyles'
import { buildBib, copyOut, printOut, styleIsNote, utf8b64, type BibMode, type BibOut } from './refBib'

// ZBIB-1: popup Create Bibliography from Item (meniru dialog Zotero).
type Method = 'rtf' | 'html' | 'copy' | 'print'
const K = 'oo-web-local-zbib-'

function rd(k: string, d: string): string {
  try {
    return window.localStorage.getItem(K + k) || d
  } catch {
    return d
  }
}

function wr(k: string, v: string): void {
  try {
    window.localStorage.setItem(K + k, v)
  } catch {
    /* abaikan */
  }
}

function Radio(props: { name: string; checked: boolean; disabled?: boolean; label: string; onPick: () => void }) {
  return (
    <label className={props.disabled ? 'off' : ''}>
      <input type="radio" name={props.name} checked={props.checked} disabled={props.disabled} onChange={props.onPick} />
      <span>{props.label}</span>
    </label>
  )
}

export function ZrBib(props: { item: RefItem; onClose: () => void }) {
  useTx()
  const { locale } = useLocale()
  const [sel, setSel] = useState<string>(() => {
    const v = rd('style', BIB_DEFAULT)
    return BIB_STYLES.some((s) => s.id === v) ? v : BIB_DEFAULT
  })
  const [q, setQ] = useState('')
  const [lang, setLang] = useState<string>(() => {
    const v = rd('lang', 'en-US')
    return BIB_LOCALES.indexOf(v) >= 0 ? v : 'en-US'
  })
  const [endn, setEndn] = useState<boolean>(() => rd('disp', 'foot') === 'end')
  const [mode, setMode] = useState<BibMode>(() => (rd('mode', 'bib') === 'notes' ? 'notes' : 'bib'))
  const [method, setMethod] = useState<Method>(() => {
    const v = rd('method', 'rtf')
    return v === 'html' || v === 'copy' || v === 'print' ? v : 'rtf'
  })
  const [note, setNote] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [out, setOut] = useState(false)
  const tm = useRef(0)
  const gone = useRef(false)
  const selRef = useRef<HTMLButtonElement | null>(null)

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

  useEffect(() => {
    if (selRef.current) selRef.current.scrollIntoView({ block: 'nearest' })
  }, [])

  useEffect(() => {
    let live = true
    setNote(null)
    styleIsNote(sel)
      .then((v) => {
        if (live) setNote(v)
      })
      .catch((e) => {
        console.warn('ZBIB style', e)
      })
    return () => {
      live = false
    }
  }, [sel])

  const list = useMemo(() => {
    const k = q.trim().toLowerCase()
    return k ? BIB_STYLES.filter((s) => s.title.toLowerCase().indexOf(k) >= 0 || s.id.indexOf(k) >= 0) : BIB_STYLES
  }, [q])

  const langOpts = useMemo(
    () =>
      BIB_LOCALES.map((c) => {
        let label = c
        try {
          const n = new (Intl as any).DisplayNames([locale], { type: 'language' }).of(c)
          if (n) label = n + ' (' + c + ')'
        } catch {
          /* pakai kode bahasa */
        }
        return { v: c, label }
      }).sort((x, y) => x.label.localeCompare(y.label, locale)),
    [locale]
  )

  async function ok() {
    if (busy) return
    setBusy(true)
    wr('style', sel)
    wr('lang', lang)
    wr('disp', endn ? 'end' : 'foot')
    wr('mode', mode)
    wr('method', method)
    let o: BibOut
    try {
      o = await buildBib({ item: props.item, style: sel, lang, mode, endnotes: endn, heading: tr('zbNotes'), title: tr('zbTitle') })
    } catch (e) {
      console.warn('ZBIB build', e)
      zsToast(tr('zbFail'))
      setBusy(false)
      return
    }
    if (method === 'copy') {
      try {
        await copyOut(o)
        zsToast(tr('zbCopied'))
      } catch (e) {
        console.warn('ZBIB copy', e)
        zsToast(tr('zbCopyFail'))
        setBusy(false)
        return
      }
      close()
      return
    }
    if (method === 'print') {
      printOut(o)
      close()
      return
    }
    const ext = method === 'rtf' ? 'rtf' : 'html'
    const data = ext === 'rtf' ? o.rtf : o.html
    close()
    import('./FilePicker')
      .then((m) =>
        m.showFilePicker(() => {}, {
          save: {
            name: tr('zbFileName') + '.' + ext,
            ext,
            types: [{ ext, label: ext.toUpperCase() }],
            onSave: async (dir: string, name: string) => {
              if (!nativeFilesOk()) throw new Error(tr('zexNoNative'))
              await savePath((dir ? dir + '/' : '') + name, utf8b64(data))
            }
          }
        })
      )
      .catch((e) => {
        console.warn('ZBIB picker', e)
        zsToast(tr('zexPickFail'))
      })
  }

  return (
    <div className={`zr-dlg${out ? ' out' : ''}`} role="dialog" aria-modal="true" aria-label={tr('zbTitle')} onClick={close}>
      <div className="zr-card zr-bib" onClick={(e) => e.stopPropagation()}>
        <h3 className="zr-dt" dir="auto">{tr('zbTitle')}</h3>
        <div className="zr-bib-lbl">{tr('zbStyle')}:</div>
        <input className="zr-in" dir="auto" value={q} autoComplete="off" enterKeyHint="search" placeholder={tr('zbSearch')} aria-label={tr('zbSearch')} onChange={(e) => setQ(e.target.value)} />
        <div className="zr-bib-list" role="listbox" aria-label={tr('zbStyle')}>
          {list.length === 0 ? (
            <div className="zr-bib-empty">{tr('zbNoStyle')}</div>
          ) : (
            list.map((s) => (
              <button type="button" key={s.id} role="option" aria-selected={s.id === sel} ref={s.id === sel ? selRef : undefined} className={`zr-bib-it${s.id === sel ? ' on' : ''}`} dir="auto" onClick={() => setSel(s.id)}>
                {s.title}
              </button>
            ))
          )}
        </div>
        <div className="zr-bib-row">
          <span>{tr('zbLang')}:</span>
          <div style={{ flex: 1 }}>
            <ZrSelect value={lang} options={langOpts} onChange={setLang} label={tr('zbLang')} />
          </div>
        </div>
        <div className="zr-bib-lbl">{tr('zbDisplay')}:</div>
        <div className="zr-bib-grp">
          <Radio name="zb-disp" checked={!endn} disabled={note !== true} label={tr('zbFoot')} onPick={() => setEndn(false)} />
          <Radio name="zb-disp" checked={endn} disabled={note !== true} label={tr('zbEnd')} onPick={() => setEndn(true)} />
        </div>
        <div className="zr-bib-lbl">{tr('zbMode')}:</div>
        <div className="zr-bib-grp">
          <Radio name="zb-mode" checked={mode === 'notes'} label={tr('zbNotes')} onPick={() => setMode('notes')} />
          <Radio name="zb-mode" checked={mode === 'bib'} label={tr('zbBib')} onPick={() => setMode('bib')} />
        </div>
        <div className="zr-bib-lbl">{tr('zbMethod')}:</div>
        <div className="zr-bib-grp">
          <Radio name="zb-method" checked={method === 'rtf'} label={tr('zbRtf')} onPick={() => setMethod('rtf')} />
          <Radio name="zb-method" checked={method === 'html'} label={tr('zbHtml')} onPick={() => setMethod('html')} />
          <Radio name="zb-method" checked={method === 'copy'} label={tr('zbCopy')} onPick={() => setMethod('copy')} />
          <Radio name="zb-method" checked={method === 'print'} label={tr('zbPrint')} onPick={() => setMethod('print')} />
        </div>
        <div className="zr-da">
          <button type="button" className="zr-btn" onClick={close}>{tr('zrCancel')}</button>
          <button type="button" className="zr-btn zr-pri" disabled={busy} onClick={() => void ok()}>{busy ? tr('zbBusy') : tr('ok')}</button>
        </div>
      </div>
    </div>
  )
}
