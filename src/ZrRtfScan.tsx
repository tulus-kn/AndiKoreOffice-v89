import { useEffect, useMemo, useRef, useState } from 'react'
import { tr, useTx } from './tx'
import { zsToast } from './zsToast'
import { loadRefs } from './refStore'
import type { RefItem } from './refStore'
import { scanRtf, type RtfHit, type RtfScanOut } from './rtfScan'
import { useLocale } from './i18n' // ZRTF-4
import { ZrSelect } from './ZrSelect'
import { BIB_STYLES, BIB_DEFAULT, BIB_LOCALES } from './zbStyles'
import { styleIsNote, rtfEngine, utf8b64 } from './refBib'
import { composeRtf } from './rtfOut' // ZRTF-5
import { savePath, nativeFilesOk } from './nativeFiles'

// ZRTF-1: dialog RTF Scan (meniru Zotero PC). Halaman 1: pilih berkas. ZRTF-3: halaman 2 Verify Cited Items.
// Halaman 3 (Document Formatting) dan 4 (Complete) menyusul di patch berikutnya.
const FMT = [
  '{Smith, 2009}',
  'Smith {2009}',
  '{Smith et al., 2009}',
  '{John Smith, 2009}',
  '{Smith, 2009, 10-14}',
  '{Smith, "Title," 2009}',
  '{Jones, 2005; Smith, 2009}'
]

type Grp = 'unmapped' | 'ambiguous' | 'mapped'

// Kunci simpanan sama dengan Create Bibliography
const K = 'oo-web-local-zbib-'

function load(k: string, d: string): string {
  try {
    return window.localStorage.getItem(K + k) || d
  } catch {
    return d
  }
}

function save(k: string, v: string): void {
  try {
    window.localStorage.setItem(K + k, v)
  } catch {
    /* abaikan */
  }
}

export function ZrRtfScan(props: { onClose: () => void }) {
  useTx()
  const [inName, setInName] = useState('')
  const [outName, setOutName] = useState('')
  const [out, setOut] = useState(false)
  const [page, setPage] = useState(0)
  const [busy, setBusy] = useState(false)
  const [scan, setScan] = useState<RtfScanOut | null>(null)
  const [items, setItems] = useState<RefItem[]>([])
  const [res, setRes] = useState<Record<string, string>>({})
  const [shut, setShut] = useState<Record<string, boolean>>({})
  const [pk, setPk] = useState<RtfHit | null>(null)
  const [q, setQ] = useState('')
  const { locale } = useLocale()
  const [sty, setSty] = useState<string>(() => {
    const v = load('style', BIB_DEFAULT)
    return BIB_STYLES.some((s) => s.id === v) ? v : BIB_DEFAULT
  })
  const [sq, setSq] = useState('')
  const [lang, setLang] = useState<string>(() => {
    const v = load('lang', 'en-US')
    return BIB_LOCALES.indexOf(v) >= 0 ? v : 'en-US'
  })
  const [endn, setEndn] = useState<boolean>(() => load('disp', 'foot') === 'end')
  const [note, setNote] = useState<boolean | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let live = true
    setNote(null)
    styleIsNote(sty)
      .then((v) => {
        if (live) setNote(v)
      })
      .catch((e) => console.warn('ZRTF style', e))
    return () => {
      live = false
    }
  }, [sty])

  useEffect(() => {
    const box = listRef.current
    const el = box ? box.querySelector('.on') : null
    if (page === 2 && box && el) box.scrollTop += el.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2
  }, [page])

  const styles = useMemo(() => {
    const k = sq.trim().toLowerCase()
    return k ? BIB_STYLES.filter((s) => s.title.toLowerCase().indexOf(k) >= 0 || s.id.indexOf(k) >= 0) : BIB_STYLES
  }, [sq])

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
  const gone = useRef(false)
  const inFile = useRef<File | null>(null)
  const txtRef = useRef('')
  const fwd = useRef(true)

  function close() {
    if (gone.current) return
    gone.current = true
    setOut(true)
    window.setTimeout(props.onClose, 170)
  }

  function pickIn() {
    import('./FilePicker')
      .then((m) =>
        m.showFilePicker(() => {}, {
          accept: '.rtf',
          onPick: (f: File, p?: string) => {
            inFile.current = f
            setInName(p || f.name)
          }
        })
      )
      .catch((e) => {
        console.warn('ZRTF picker in', e)
        zsToast(tr('zexPickFail'))
      })
  }

  function pickOut() {
    const base = inName ? inName.replace(/^.*\//, '').replace(/\.rtf$/i, '') : 'Scan'
    import('./FilePicker')
      .then((m) =>
        m.showFilePicker(() => {}, {
          save: {
            name: base + ' (ZenRef).rtf',
            ext: 'rtf',
            types: [{ ext: 'rtf', label: 'RTF' }],
            onSave: async (dir: string, name: string) => {
              setOutName((dir ? dir + '/' : '') + name)
            }
          }
        })
      )
      .catch((e) => {
        console.warn('ZRTF picker out', e)
        zsToast(tr('zexPickFail'))
      })
  }

  async function run() {
    if (!scan || busy) return
    setBusy(true)
    try {
      const pick: Record<string, string> = {}
      for (const h of scan.hits) pick[h.part.key] = idsOf(h)[0]
      const used = items.filter((x) => scan.hits.some((h) => pick[h.part.key] === x.id))
      const [isNote, m] = await Promise.all([styleIsNote(sty), rtfEngine(used, sty, lang)])
      const data = composeRtf(txtRef.current, scan.cites, (k) => m.cslId[pick[k]], m.eng, isNote, endn)
      if (!nativeFilesOk()) throw new Error(tr('zexNoNative'))
      if (gone.current) return
      await savePath(outName, utf8b64(data))
      fwd.current = true
      setPage(3)
    } catch (e) {
      console.warn('ZRTF output', e)
      zsToast(tr('zrsFail'))
    } finally {
      setBusy(false)
    }
  }

  async function next() {
    if (page === 2) {
      await run()
      return
    }
    if (page === 1) {
      if (!ready) return
      fwd.current = true
      setPage(2)
      return
    }
    if (page !== 0) return
    const f = inFile.current
    if (!f) return
    setBusy(true)
    try {
      const [txt, refs] = await Promise.all([f.text(), loadRefs()])
      setItems(refs)
      txtRef.current = txt
      setScan(scanRtf(txt, refs))
      setRes({})
      setShut({})
      fwd.current = true
      setPage(1)
    } catch (e) {
      console.warn('ZRTF scan', e)
      zsToast(tr('zexPickFail'))
    } finally {
      setBusy(false)
    }
  }

  function back() {
    if (page === 0) return
    fwd.current = false
    setPk(null)
    setPage(page - 1)
  }

  const byId = (id: string) => items.find((x) => x.id === id)
  const stOf = (h: RtfHit): Grp => (res[h.part.key] ? 'mapped' : h.state)
  const idsOf = (h: RtfHit): string[] => (res[h.part.key] ? [res[h.part.key]] : h.items)
  const hits = scan ? scan.hits : []
  const ready = hits.length > 0 && hits.every((h) => stOf(h) === 'mapped')

  function cite(h: RtfHit): string {
    const p = h.part
    let s = p.author + (p.etal ? ' et al.' : '') + (p.year ? ', ' + p.year : '')
    if (p.pages) s += ', ' + p.pages
    if (h.count > 1) s += '  ×' + h.count
    return s
  }

  const groups: { k: Grp; l: string }[] = [
    { k: 'unmapped', l: tr('zrsUnm') },
    { k: 'ambiguous', l: tr('zrsAmb') },
    { k: 'mapped', l: tr('zrsMap') }
  ]

  let plist: RefItem[] = []
  if (pk) {
    const k = q.trim().toLowerCase()
    const cand = pk.items.map(byId).filter((x): x is RefItem => !!x)
    const base = !k && cand.length ? cand : items
    plist = (k ? base.filter((x) => (x.title + ' ' + x.author + ' ' + x.year).toLowerCase().indexOf(k) >= 0) : base).slice(0, 80)
  }

  const pg = 'zrs-pg ' + (fwd.current ? 'f' : 'b')

  return (
    <div className={'zr-dlg' + (out ? ' out' : '')} role="dialog" aria-modal="true" aria-label={tr('zmbRtf')} onClick={close}>
      <div className={'zr-card zrs-card' + (page === 2 ? ' zr-bib' : '')} onClick={(e) => e.stopPropagation()}>
        <h3 className="zr-dt" dir="auto">{tr('zmbRtf')}</h3>
        {page === 0 ? (
          <div key="p0" className={pg}>
            <h4 className="zrs-h" dir="auto">{tr('zrsIntroH')}</h4>
            <p className="zrs-p" dir="auto">{tr('zrsIntro')}</p>
            <ul className="zrs-fm">
              {FMT.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <p className="zrs-p" dir="auto">{tr('zrsStart')}</p>
            <div className="zrs-row">
              <span dir="auto">{tr('zrsIn')}</span>
              <input className="zr-in" dir="auto" readOnly value={inName} placeholder={tr('zrsNone')} aria-label={tr('zrsIn')} />
              <button type="button" className="zr-btn" onClick={pickIn}>{tr('zrsChoose')}</button>
            </div>
            <div className="zrs-row">
              <span dir="auto">{tr('zrsOut')}</span>
              <input className="zr-in" dir="auto" readOnly value={outName} placeholder={tr('zrsNone')} aria-label={tr('zrsOut')} />
              <button type="button" className="zr-btn" onClick={pickOut}>{tr('zrsChoose')}</button>
            </div>
          </div>
        ) : page === 1 ? (
          <div key="p1" className={pg}>
            <h4 className="zrs-h" dir="auto">{tr('zrsVerifyH')}</h4>
            <p className="zrs-p" dir="auto">{tr('zrsVerifyP')}</p>
            <div className="zrs-th"><span>{tr('zrsColCite')}</span><span>{tr('zrsColItem')}</span></div>
            <div className="zrs-tree">
              {hits.length === 0 ? (
                <div className="zrs-empty" dir="auto">{tr('zrsNoCites')}</div>
              ) : (
                groups.map((g) => {
                  const rows = hits.filter((h) => stOf(h) === g.k)
                  const sh = !!shut[g.k]
                  return (
                    <div key={g.k}>
                      <button type="button" className="zrs-g" aria-expanded={!sh} onClick={() => setShut({ ...shut, [g.k]: !sh })}>
                        <span aria-hidden="true">{sh ? '▸' : '▾'}</span> {g.l} ({rows.length})
                      </button>
                      {!sh &&
                        rows.map((h) => {
                          const ids = idsOf(h)
                          const it = ids.length === 1 ? byId(ids[0]) : undefined
                          return (
                            <button type="button" key={h.part.key} className="zrs-r" dir="auto" onClick={() => { setQ(''); setPk(h) }}>
                              <span>{cite(h)}</span>
                              <span>{it ? it.title : ''}</span>
                            </button>
                          )
                        })}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        ) : page === 2 ? (
          <div key="p2" className={pg}>
            <h4 className="zrs-h" dir="auto">{tr('zrsFmtH')}</h4>
            <div className="zr-bib-lbl">{tr('zbStyle')}:</div>
            <input className="zr-in" dir="auto" value={sq} autoComplete="off" enterKeyHint="search" placeholder={tr('zbSearch')} aria-label={tr('zbSearch')} onChange={(e) => setSq(e.target.value)} />
            <div className="zr-bib-list" role="listbox" aria-label={tr('zbStyle')} ref={listRef}>
              {styles.length === 0 ? (
                <div className="zr-bib-empty">{tr('zbNoStyle')}</div>
              ) : (
                styles.map((s) => (
                  <button type="button" key={s.id} role="option" aria-selected={s.id === sty} className={'zr-bib-it' + (s.id === sty ? ' on' : '')} dir="auto" title={s.title} onClick={() => { setSty(s.id); save('style', s.id) }}>
                    {s.title}
                  </button>
                ))
              )}
            </div>
            <div className="zr-bib-row">
              <span>{tr('zbLang')}:</span>
              <div style={{ flex: 1 }}>
                <ZrSelect value={lang} options={langOpts} onChange={(v: string) => { setLang(v); save('lang', v) }} label={tr('zbLang')} />
              </div>
            </div>
            <div className="zr-bib-lbl">{tr('zbDisplay')}:</div>
            <div className="zr-bib-grp">
              {[false, true].map((v) => (
                <label key={String(v)} className={note !== true ? 'off' : ''}>
                  <input type="radio" name="zrs-disp" checked={endn === v} disabled={note !== true} onChange={() => { setEndn(v); save('disp', v ? 'end' : 'foot') }} />
                  <span>{v ? tr('zbEnd') : tr('zbFoot')}</span>
                </label>
              ))}
            </div>
          </div>
        ) : (
          <div key="p3" className={pg}>
            <h4 className="zrs-h" dir="auto">{tr('zrsDoneH')}</h4>
            <p className="zrs-p" dir="auto">{tr('zrsDoneP')}</p>
          </div>
        )}
        <div className="zrs-foot">
          <button type="button" className="zr-btn" onClick={close}>{tr('zrCancel')}</button>
          <button type="button" className="zr-btn" disabled={page === 0 || page === 3 || busy} onClick={back}>{tr('zrsBack')}</button>
          <button type="button" className="zr-btn zr-pri" disabled={page === 0 ? busy || !inName || !outName : page === 1 ? !ready : busy} onClick={() => (page === 3 ? close() : void next())}>{page === 3 ? tr('zrsFinish') : tr('zrsNext')}</button>
        </div>
        {pk && (
          <div className="zrs-pk">
            <input className="zr-in" dir="auto" autoFocus value={q} autoComplete="off" enterKeyHint="search" placeholder={tr('zrsSearch')} aria-label={tr('zrsSearch')} onChange={(e) => setQ(e.target.value)} />
            <div className="zrs-pl">
              {plist.map((x) => (
                <button type="button" key={x.id} className="zrs-r zrs-pi" dir="auto" onClick={() => { setRes({ ...res, [pk.part.key]: x.id }); setPk(null) }}>
                  <span>{(x.author || '') + (x.year ? ' (' + x.year + ')' : '')}</span>
                  <span>{x.title}</span>
                </button>
              ))}
            </div>
            <div className="zrs-foot">
              <button type="button" className="zr-btn" onClick={() => setPk(null)}>{tr('zrCancel')}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
