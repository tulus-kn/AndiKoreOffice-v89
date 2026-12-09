import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTx } from './tx'
import { useLocale } from './i18n'
import { ZrSelect } from './ZrSelect'
import { BIB_STYLES, BIB_DEFAULT, BIB_LOCALES } from './zbStyles'

// ZQC-1: panel Export (Quick Copy) di Settings ZenRef, meniru Zotero. Baru menyimpan pengaturan.
const K = 'oo-web-local-zr-qc-'
type NoteFmt = 'mdrt' | 'md' | 'rt'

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

function okNum(v: string): boolean {
  return /^[0-9]+$/.test(v) && Number(v) >= 1
}

function Chk(props: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <label className="zl-ck">
      <input type="checkbox" checked={props.on} onChange={(e) => props.onChange(e.target.checked)} />
      <span>{props.label}</span>
    </label>
  )
}

// ZQC-5: Site-Specific Settings (tabel dan dialog tambah atau ubah). Baru menyimpan pengaturan.
type Site = { id: string; dom: string; style: string; lang: string; html: boolean }

function siteOk(x: any): x is Site {
  return !!x && typeof x.id === 'string' && typeof x.dom === 'string' && typeof x.style === 'string' && typeof x.lang === 'string' && typeof x.html === 'boolean'
}

function loadSites(): Site[] {
  const raw = rd('sites', '[]')
  try {
    const a = JSON.parse(raw)
    return Array.isArray(a) ? a.filter(siteOk) : []
  } catch {
    wr('sites-bad', raw)
    return []
  }
}

function saveSites(a: Site[]): void {
  wr('sites', JSON.stringify(a))
}

function normDom(v: string): string {
  const s = v.trim().toLowerCase().replace(/^[a-z][a-z0-9+.-]*:\/\//, '').replace(/\/+$/, '')
  return /^[^\s\/]+(\/\S*)?$/.test(s) ? s : ''
}

function newId(): string {
  return String(Date.now()) + Math.random().toString(36).slice(2, 6)
}

function styleTitle(id: string): string {
  const s = BIB_STYLES.find((x) => x.id === id)
  return s ? s.title : id
}

function mkLangOpts(locale: string) {
  return BIB_LOCALES.map((c) => {
    let label = c
    try {
      const n = new (Intl as any).DisplayNames([locale], { type: 'language' }).of(c)
      if (n) label = n + ' (' + c + ')'
    } catch {
      /* pakai kode bahasa */
    }
    return { v: c, label }
  }).sort((x, y) => x.label.localeCompare(y.label, locale))
}

function SiteDlg(props: { init: Site | null; defStyle: string; defLang: string; taken: string[]; host: Element; onSave: (s: Site) => void; onClose: () => void }) {
  const tr = useTx()
  const { locale } = useLocale()
  const [dom, setDom] = useState<string>(props.init ? props.init.dom : '')
  const [style, setStyle] = useState<string>(props.init ? props.init.style : props.defStyle)
  const [lang, setLang] = useState<string>(props.init ? props.init.lang : props.defLang)
  const [html, setHtml] = useState<boolean>(props.init ? props.init.html : false)
  const [err, setErr] = useState('')
  const [out, setOut] = useState(false)
  const gone = useRef(false)
  const tm = useRef(0)
  const styleOpts = useMemo(() => BIB_STYLES.map((s) => ({ v: s.id, label: s.title })), [])
  const langOpts = useMemo(() => mkLangOpts(locale), [locale])
  const ttl = props.init ? tr('zeEditT') : tr('zeAddT')

  function close() {
    if (gone.current) return
    gone.current = true
    setOut(true)
    tm.current = window.setTimeout(props.onClose, 170)
  }

  useEffect(() => () => window.clearTimeout(tm.current), [])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (document.querySelector('.zr-pop')) return
      e.stopPropagation()
      close()
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [])

  function ok() {
    if (gone.current) return
    const d = normDom(dom)
    if (!d) {
      setErr(tr('zeErrDom'))
      return
    }
    if (props.taken.indexOf(d) >= 0) {
      setErr(tr('zeErrDup'))
      return
    }
    props.onSave({ id: props.init ? props.init.id : newId(), dom: d, style, lang, html })
    close()
  }

  return createPortal(
    <div
      className={`zr-dlg zl-sub${out ? ' out' : ''}`}
      onClick={(e) => {
        e.stopPropagation()
        close()
      }}
    >
      <div className="zr-card" role="dialog" aria-modal="true" aria-label={ttl} onClick={(e) => e.stopPropagation()}>
        <h3 className="zr-dt">{ttl}</h3>
        <p className="zl-qc-fl">{tr('zeDomain')}</p>
        <input
          className="zl-qc-i"
          type="text"
          dir="ltr"
          value={dom}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-label={tr('zeDomain')}
          onChange={(e) => {
            setDom(e.target.value)
            setErr('')
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') ok()
          }}
        />
        <p className="zl-qc-fl">{tr('zeItemFmt')}</p>
        <ZrSelect value={style} options={styleOpts} onChange={setStyle} label={tr('zeItemFmt')} />
        <p className="zl-qc-fl">{tr('zeLang')}</p>
        <ZrSelect value={lang} options={langOpts} onChange={setLang} label={tr('zeLang')} />
        <div className="zl-qc-fl">
          <Chk on={html} label={tr('zeAsHtml')} onChange={setHtml} />
        </div>
        {err && <div className="zr-fail zl-err">{err}</div>}
        <div className="zr-da">
          <button type="button" className="zr-btn" onClick={close}>{tr('cancel')}</button>
          <button type="button" className="zr-btn zl-go" onClick={ok}>{tr('zeSaveBtn')}</button>
        </div>
      </div>
    </div>,
    props.host
  )
}

export function ZrQuickCopy() {
  const tr = useTx()
  const { locale } = useLocale()
  const [style, setStyle] = useState<string>(() => {
    const v = rd('style', BIB_DEFAULT)
    return BIB_STYLES.some((s) => s.id === v) ? v : BIB_DEFAULT
  })
  const [lang, setLang] = useState<string>(() => {
    const v = rd('lang', 'en-US')
    return BIB_LOCALES.indexOf(v) >= 0 ? v : 'en-US'
  })
  const [html, setHtml] = useState<boolean>(() => rd('html', '0') === '1')
  const [nf, setNf] = useState<NoteFmt>(() => {
    const v = rd('nf', 'mdrt')
    return v === 'md' || v === 'rt' ? v : 'mdrt'
  })
  const [mdLinks, setMdLinks] = useState<boolean>(() => rd('mdl', '1') === '1')
  const [rtLinks, setRtLinks] = useState<boolean>(() => rd('rtl', '0') === '1')
  const [lim, setLim] = useState<string>(() => rd('lim', '50'))
  const [sites, setSites] = useState<Site[]>(loadSites)
  const [pick, setPick] = useState('')
  const [gone, setGone] = useState('')
  const [dlg, setDlg] = useState<'' | 'add' | 'edit'>('')
  const wrap = useRef<HTMLDivElement>(null)
  const tmr = useRef(0)
  useEffect(() => () => window.clearTimeout(tmr.current), [])
  const cur = sites.find((x) => x.id === pick) || null
  const host = dlg && wrap.current ? wrap.current.closest('.zr') : null

  function onSave(s: Site) {
    const a = dlg === 'edit' ? sites.map((x) => (x.id === s.id ? s : x)) : sites.concat([s])
    saveSites(a)
    setSites(a)
    setPick(s.id)
  }

  function drop() {
    if (!cur) return
    const id = cur.id
    const rest = sites.filter((x) => x.id !== id)
    saveSites(rest)
    setGone(id)
    window.clearTimeout(tmr.current)
    tmr.current = window.setTimeout(() => {
      setSites(rest)
      setGone('')
      setPick('')
    }, 170)
  }

  const styleOpts = useMemo(() => BIB_STYLES.map((s) => ({ v: s.id, label: s.title })), [])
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
  const nfOpts = [
    { v: 'mdrt', label: tr('zeNfMdRt') },
    { v: 'md', label: tr('zeNfMd') },
    { v: 'rt', label: tr('zeNfRt') }
  ]

  return (
    <>
      <h4 className="zl-ph">{tr('zlExport')}</h4>
      <p className="zl-qc-t">{tr('zeQuick')}</p>
      <p className="zl-qc-p">{tr('zeQcDesc')}</p>
      <p className="zl-qc-p">{tr('zeQcDesc2')}</p>

      <p className="zl-qc-f">{tr('zeItemFmt')}</p>
      <div className="zl-qc-r">
        <div className="zl-qc-s">
          <ZrSelect
            value={style}
            options={styleOpts}
            onChange={(v) => {
              setStyle(v)
              wr('style', v)
            }}
            label={tr('zeItemFmt')}
          />
        </div>
      </div>
      <div className="zl-qc-r">
        <span className="zl-qc-l">{tr('zeLang')}</span>
        <div className="zl-qc-s">
          <ZrSelect
            value={lang}
            options={langOpts}
            onChange={(v) => {
              setLang(v)
              wr('lang', v)
            }}
            label={tr('zeLang')}
          />
        </div>
        <Chk
          on={html}
          label={tr('zeAsHtml')}
          onChange={(v) => {
            setHtml(v)
            wr('html', v ? '1' : '0')
          }}
        />
      </div>

      <p className="zl-qc-f">{tr('zeNoteFmt')}</p>
      <div className="zl-qc-r">
        <div className="zl-qc-s">
          <ZrSelect
            value={nf}
            options={nfOpts}
            onChange={(v) => {
              const n: NoteFmt = v === 'md' || v === 'rt' ? v : 'mdrt'
              setNf(n)
              wr('nf', n)
            }}
            label={tr('zeNoteFmt')}
          />
        </div>
      </div>
      <div className="zl-qc-r">
        <span className="zl-qc-l">{tr('zeMd')}</span>
        <Chk
          on={mdLinks}
          label={tr('zeLinks')}
          onChange={(v) => {
            setMdLinks(v)
            wr('mdl', v ? '1' : '0')
          }}
        />
      </div>
      <div className="zl-qc-r">
        <span className="zl-qc-l">{tr('zeRt')}</span>
        <Chk
          on={rtLinks}
          label={tr('zeLinks')}
          onChange={(v) => {
            setRtLinks(v)
            wr('rtl', v ? '1' : '0')
          }}
        />
      </div>

      <p className="zl-qc-f">{tr('zeSites')}</p>
      <div className="zl-qc-tw" ref={wrap} role="table">
        <div className="zl-qc-gr zl-qc-hd" role="row">
          <span role="columnheader">{tr('zeColDom')}</span>
          <span role="columnheader">{tr('zeColFmt')}</span>
          <span role="columnheader">{tr('zeColLang')}</span>
          <span role="columnheader">{tr('zeColHtml')}</span>
        </div>
        {sites.map((s) => (
          <div
            key={s.id}
            role="row"
            tabIndex={0}
            aria-selected={s.id === pick}
            className={`zl-qc-gr zl-qc-row${s.id === pick ? ' on' : ''}${gone === s.id ? ' out' : ''}`}
            onClick={() => setPick(s.id)}
            onDoubleClick={() => {
              setPick(s.id)
              setDlg('edit')
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setPick(s.id)
                setDlg('edit')
              } else if (e.key === ' ') {
                e.preventDefault()
                setPick(s.id)
              }
            }}
          >
            <span dir="ltr">{s.dom}</span>
            <span>{styleTitle(s.style)}</span>
            <span dir="ltr">{s.lang}</span>
            <span>{s.html ? '✓' : ''}</span>
          </div>
        ))}
      </div>
      <div className="zl-qc-bt">
        <button type="button" className="zr-btn" disabled={!cur} onClick={() => setDlg('edit')}>{tr('zeEdit')}</button>
        <span className="sp" />
        <button type="button" className="zr-btn" disabled={!cur} aria-label={tr('zeRemove')} onClick={drop}>−</button>
        <button type="button" className="zr-btn" aria-label={tr('zeAdd')} onClick={() => setDlg('add')}>+</button>
      </div>
      {dlg && host && (
        <SiteDlg
          key={dlg + (cur ? cur.id : '')}
          init={dlg === 'edit' ? cur : null}
          defStyle={style}
          defLang={lang}
          taken={sites.filter((x) => !(dlg === 'edit' && cur && x.id === cur.id)).map((x) => x.dom)}
          host={host}
          onSave={onSave}
          onClose={() => setDlg('')}
        />
      )}

      <div className="zl-qc-r zl-qc-lim">
        <span className="zl-qc-l">{tr('zeDis1')}</span>
        <input
          className="zl-qc-n"
          type="number"
          min={1}
          inputMode="numeric"
          value={lim}
          aria-label={tr('zeDis1')}
          onChange={(e) => {
            const v = e.target.value
            setLim(v)
            if (okNum(v)) wr('lim', v)
          }}
          onBlur={() => {
            if (!okNum(lim)) setLim(rd('lim', '50'))
          }}
        />
        <span className="zl-qc-l">{tr('zeDis2')}</span>
      </div>
    </>
  )
}
