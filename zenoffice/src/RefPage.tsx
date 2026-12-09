import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { tr, useTx } from './tx'
import { Dialog, type DialogSpec } from './Dialog'
import { Dropdown } from './Dropdown'
import { useMountTransition } from './useMountTransition'
import { loadRefs, newId, saveRefs, type RefItem, type RefType } from './refStore'
import { ZTYPES } from './refSchema' // REF11-3
import { zlabel } from './refSchemaL'
import { useLocale } from './i18n'
import { parseRefs, type Imported } from './refImport'
import { fetchDoi, parseDoi } from './refDoi'
import { fetchIsbn, parseIsbn } from './refIsbn' // REF10e
import { toCslJson } from './refExport'
import { nativeFilesOk } from './nativeFiles'
import { saveNative } from './nativeSave'

// REF11-3: formulir mengikuti skema Zotero (refSchema.ts). 5 jenis lama tetap disimpan dengan id lama.
type CoreKey = 'title' | 'year' | 'container' | 'publisher' | 'volume' | 'issue' | 'pages' | 'url'
type Form = { id: string; type: RefType; vals: Record<string, string>; cre: Record<string, string> }
interface FDef { f: string; col: CoreKey | '' }

const LEGACY5 = ['book', 'article-journal', 'chapter', 'thesis', 'webpage']
const TO_Z: Record<string, string> = { 'article-journal': 'journalArticle', chapter: 'bookSection' }
const FROM_Z: Record<string, string> = { journalArticle: 'article-journal', bookSection: 'chapter' }
const CORE: Record<string, CoreKey> = { title: 'title', date: 'year', publicationTitle: 'container', publisher: 'publisher', volume: 'volume', issue: 'issue', pages: 'pages', url: 'url' }
const MULTI = ['abstractNote', 'extra']

function zid(t: string): string {
  return TO_Z[t] || t
}

function yr4(s: string): string {
  const m = /(\d{4})/.exec(s)
  return m ? m[1] : ''
}

function defsOf(t: string): FDef[] {
  const z = ZTYPES.find((x) => x.id === zid(t))
  const used: Record<string, number> = {}
  const out: FDef[] = (z ? z.fields : []).map((e) => {
    const k = CORE[e.base || e.f]
    let col: CoreKey | '' = ''
    if (k && !used[k]) { used[k] = 1; col = k }
    return { f: e.f, col }
  })
  if (!out.some((d) => d.f === 'title')) out.unshift({ f: 'title', col: 'title' })
  return out
}

function credsOf(t: string): string[] {
  const z = ZTYPES.find((x) => x.id === zid(t))
  return z && z.creators.length ? z.creators : ['author']
}

function formRows(t: string): { k: string; id: string; cre: boolean }[] {
  const out: { k: string; id: string; cre: boolean }[] = [{ k: 'f:title', id: 'title', cre: false }]
  credsOf(t).forEach((c) => out.push({ k: 'c:' + c, id: c, cre: true }))
  defsOf(t).forEach((d) => { if (d.f !== 'title') out.push({ k: 'f:' + d.f, id: d.f, cre: false }) })
  return out
}

// REF11-3d: mode ringkas = judul, kreator utama, dan kolom inti (tanggal, wadah, penerbit, volume, nomor, halaman, URL)
function essential(t: string, r: { k: string; id: string; cre: boolean }): boolean {
  if (r.k === 'f:title') return true
  if (r.cre) return r.id === credsOf(t)[0]
  const d = defsOf(t).find((x) => x.f === r.id)
  return !!d && d.col !== ''
}

function typeOpts(loc: string): { v: string; label: string }[] {
  return ZTYPES.map((z) => ({ v: FROM_Z[z.id] || z.id, label: zlabel('t', z.id, loc) }))
    .sort((a, b) => a.label.localeCompare(b.label, loc))
}

const EMPTY: Form = { id: '', type: 'book', vals: {}, cre: {} }

function toForm(x: RefItem): Form {
  const fl = x.fields || {}
  const vals: Record<string, string> = {}
  defsOf(x.type).forEach((d) => {
    vals[d.f] = d.col === 'year' ? (fl[d.f] || x.year) : d.col ? x[d.col] : (fl[d.f] || '')
  })
  const cre: Record<string, string> = {}
  credsOf(x.type).forEach((c, i) => { cre[c] = i === 0 ? x.author : (x.creators && x.creators[c]) || '' })
  return { id: x.id, type: x.type, vals, cre }
}

function typeLabel(t: RefType, loc: string): string {
  return zlabel('t', zid(t), loc)
}

export function RefPage() {
  useTx()
  const { locale } = useLocale() // REF11-3
  const [items, setItems] = useState<RefItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadErr, setLoadErr] = useState(false)
  const [q, setQ] = useState('')
  const [form, setForm] = useState<Form | null>(null)
  const [formErr, setFormErr] = useState('')
  const [shake, setShake] = useState(0)
  const [busy, setBusy] = useState(false)
  const [showAll, setShowAll] = useState(false) // REF11-3d
  const [absOpen, setAbsOpen] = useState(false) // REF11-3f
  const [leaving, setLeaving] = useState('')
  const [err, setErr] = useState('')
  const [dlg, setDlg] = useState<DialogSpec | null>(null)
  const [impOpen, setImpOpen] = useState(false) // REF10a
  const [impText, setImpText] = useState('')
  const [impMsg, setImpMsg] = useState('')
  const imt = useMountTransition(impOpen, 220)
  const fileRef = useRef<HTMLInputElement>(null)
  const [idOpen, setIdOpen] = useState(false) // REF10b
  const [idText, setIdText] = useState('')
  const [idMsg, setIdMsg] = useState('')
  const [idRun, setIdRun] = useState(false)
  const idt = useMountTransition(idOpen, 220)
  const { mounted, visible } = useMountTransition(!!form, 220)
  const last = useRef<Form | null>(form)
  if (form) last.current = form
  const f = form ?? last.current

  useEffect(() => {
    let on = true
    loadRefs()
      .then((r) => {
        if (on) setItems(r)
      })
      .catch((e) => {
        console.warn('REF4b load', e)
        if (on) setLoadErr(true)
      })
      .then(() => {
        if (on) setLoading(false)
      })
    return () => {
      on = false
    }
  }, [])

  useEffect(() => {
    if (!err) return
    const tm = setTimeout(() => setErr(''), 4500)
    return () => clearTimeout(tm)
  }, [err])

  useEffect(() => {
    if (!form) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) setForm(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [form, busy])

  useEffect(() => { // REF10a
    if (!impOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) setImpOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [impOpen, busy])

  function openImport() {
    setImpMsg('')
    setImpText('')
    setImpOpen(true)
  }

  function pickFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    const r = new FileReader()
    r.onload = () => {
      setImpText(String(r.result || ''))
      setImpMsg('')
    }
    r.onerror = () => console.warn('REF10a read', r.error)
    r.readAsText(file)
  }

  async function doImport() {
    if (busy) return
    const list = parseRefs(impText)
    if (!list.length) {
      setImpMsg(tr('refImpNone'))
      setShake((n) => n + 1)
      return
    }
    const key = (a: { title: string; author: string; year: string }): string =>
      [a.title, a.author, a.year].join('|').toLowerCase().replace(/\s+/g, ' ').trim()
    const have: Record<string, number> = {}
    items.forEach((x) => { have[key(x)] = 1 })
    const fresh: RefItem[] = []
    let dup = 0
    const now = Date.now()
    for (const x of list) {
      const k = key(x)
      if (have[k]) { dup++; continue }
      have[k] = 1
      fresh.push({ id: newId(), ...x, added: now })
    }
    if (!fresh.length) {
      setImpMsg(tr('refImpDup', { n: dup }))
      setShake((n) => n + 1)
      return
    }
    const next = fresh.concat(items)
    setBusy(true)
    try {
      await saveRefs(next)
      setItems(next)
      const parts = [tr('refImpOk', { n: fresh.length })]
      if (dup) parts.push(tr('refImpDup', { n: dup }))
      setImpOpen(false)
      setImpText('')
      setErr('\u2713 ' + parts.join(' \u00b7 '))
    } catch (e) {
      console.warn('REF10a save', e)
      setImpMsg(tr('refSaveFail'))
      setShake((n) => n + 1)
    }
    setBusy(false)
  }

  useEffect(() => { // REF10b
    if (!idOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) setIdOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [idOpen, busy])

  function openDoi() {
    setIdMsg('')
    setIdText('')
    setIdOpen(true)
  }

  async function doDoi() {
    if (busy) return
    const seen: Record<string, number> = {}
    const ids: { isbn: boolean; v: string }[] = []
    let badIsbn = 0
    idText.split(/\n+/).forEach((ln) => {
      let hit = false
      ln.split(/\s+/).forEach((tk) => {
        const d = parseDoi(tk)
        if (!d) return
        hit = true
        const k = 'd' + d.toLowerCase()
        if (!seen[k]) { seen[k] = 1; ids.push({ isbn: false, v: d }) }
      })
      if (hit) return
      const b = parseIsbn(ln)
      if (b) {
        const k = 'i' + b
        if (!seen[k]) { seen[k] = 1; ids.push({ isbn: true, v: b }) }
        return
      }
      const m = /^\s*(?:isbn(?:-?1[03])?\s*[:=]?\s*)?([0-9][0-9\- ]*[0-9Xx])\s*$/i.exec(ln)
      const n = m ? m[1].replace(/[\- ]/g, '').length : 0
      if (n === 10 || n === 13) badIsbn++
    })
    if (!ids.length) {
      setIdMsg(badIsbn ? tr('refIdIsbnBad', { n: badIsbn }) : tr('refIdBad'))
      setShake((n) => n + 1)
      return
    }
    setBusy(true)
    setIdRun(true)
    setIdMsg('')
    const key = (a: { title: string; author: string; year: string }): string =>
      [a.title, a.author, a.year].join('|').toLowerCase().replace(/\s+/g, ' ').trim()
    const have: Record<string, number> = {}
    const urls: Record<string, number> = {}
    items.forEach((x) => {
      have[key(x)] = 1
      if (x.url) urls[x.url.toLowerCase()] = 1
    })
    const fresh: RefItem[] = []
    let dup = 0
    let miss = 0
    let net = false
    const now = Date.now()
    for (const id of ids) {
      let x: Imported
      try {
        x = await (id.isbn ? fetchIsbn(id.v) : fetchDoi(id.v))
      } catch (e: any) {
        const m = String((e && e.message) || e)
        if (m === 'notfound' || m === 'format') { miss++; continue }
        console.warn('REF10b fetch', e)
        net = true
        break
      }
      if (!x.title && !x.author) { miss++; continue }
      const k = key(x)
      const u = x.url.toLowerCase()
      if (have[k] || (u && urls[u])) { dup++; continue }
      have[k] = 1
      if (u) urls[u] = 1
      fresh.push({ id: newId(), ...x, added: now })
    }
    if (fresh.length) {
      const next = fresh.concat(items)
      try {
        await saveRefs(next)
        setItems(next)
        const parts = [tr('refImpOk', { n: fresh.length })]
        if (dup) parts.push(tr('refImpDup', { n: dup }))
        if (miss) parts.push(tr('refIdMiss', { n: miss }))
        if (badIsbn) parts.push(tr('refIdIsbnBad', { n: badIsbn }))
        if (net) parts.push(tr('refIdNet'))
        setIdOpen(false)
        setIdText('')
        setErr('\u2713 ' + parts.join(' \u00b7 '))
      } catch (e) {
        console.warn('REF10b save', e)
        setIdMsg(tr('refSaveFail'))
        setShake((n) => n + 1)
      }
    } else {
      const bits: string[] = []
      if (net) bits.push(tr('refIdNet'))
      if (miss) bits.push(tr('refIdMiss', { n: miss }))
      if (dup) bits.push(tr('refImpDup', { n: dup }))
      if (badIsbn) bits.push(tr('refIdIsbnBad', { n: badIsbn }))
      setIdMsg(bits.join(' \u00b7 ') || tr('refIdBad'))
      setShake((n) => n + 1)
    }
    setIdRun(false)
    setBusy(false)
  }

  async function doExport() { // REF10c
    if (busy) return
    if (!items.length) {
      setErr(tr('refExpEmpty'))
      return
    }
    const name = 'zenref-export.json'
    const text = toCslJson(items)
    setBusy(true)
    try {
      let saved = name
      if (nativeFilesOk()) {
        const buf = new TextEncoder().encode(text).buffer as ArrayBuffer
        const r = await saveNative(name, buf, true)
        if (!r) throw new Error('save: null')
        if (r.name) saved = r.name
      } else {
        const u = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
        const a = document.createElement('a')
        a.href = u
        a.download = name
        document.body.appendChild(a)
        a.click()
        a.remove()
        setTimeout(() => URL.revokeObjectURL(u), 1000)
      }
      setErr('\u2713 ' + tr('refExpOk', { n: items.length, name: saved }))
    } catch (e) {
      console.warn('REF10c export', e)
      setErr(tr('refExpFail'))
    }
    setBusy(false)
  }

  function openNew() {
    setFormErr('')
    setForm({ ...EMPTY })
  }

  function openEdit(x: RefItem) {
    if (loadErr) return
    setFormErr('')
    setForm(toForm(x))
  }

  async function submit() { // REF11-3
    if (!form || busy) return
    const defs = defsOf(form.type)
    const cs = credsOf(form.type)
    const cv = (k: string): string => (form.cre[k] || '').trim()
    if (!(form.vals.title || '').trim() || (LEGACY5.indexOf(form.type) >= 0 && !cv(cs[0]))) {
      setFormErr(tr('refNeed'))
      setShake((n) => n + 1)
      return
    }
    const old = items.find((x) => x.id === form.id)
    const keep = !!old && old.type === form.type
    const col: Record<CoreKey, string> = keep && old
      ? { title: old.title, year: old.year, container: old.container, publisher: old.publisher, volume: old.volume, issue: old.issue, pages: old.pages, url: old.url }
      : { title: '', year: '', container: '', publisher: '', volume: '', issue: '', pages: '', url: '' }
    const fields: Record<string, string> = keep && old && old.fields ? { ...old.fields } : {}
    const creators: Record<string, string> = keep && old && old.creators ? { ...old.creators } : {}
    defs.forEach((d) => {
      const v = (form.vals[d.f] || '').trim()
      if (d.col) col[d.col] = d.col === 'year' ? yr4(v) : v
      if (!d.col || d.col === 'year') {
        if (v) fields[d.f] = v
        else delete fields[d.f]
      }
    })
    cs.slice(1).forEach((c) => {
      const v = cv(c)
      if (v) creators[c] = v
      else delete creators[c]
    })
    const base: RefItem = {
      id: form.id || newId(),
      type: form.type,
      author: cv(cs[0]),
      title: col.title,
      year: col.year,
      container: col.container,
      publisher: col.publisher,
      volume: col.volume,
      issue: col.issue,
      pages: col.pages,
      url: col.url,
      creators,
      fields,
      added: Date.now()
    }
    if (old) base.added = old.added
    const next = old ? items.map((x) => (x.id === base.id ? base : x)) : [base, ...items]
    setBusy(true)
    try {
      await saveRefs(next)
      setItems(next)
      setFormErr('')
      setForm(null)
    } catch (e) {
      console.warn('REF4b save', e)
      setFormErr(tr('refSaveFail'))
      setShake((n) => n + 1)
    }
    setBusy(false)
  }

  async function doDelete(id: string) {
    if (busy) return
    setBusy(true)
    setLeaving(id)
    await new Promise((r) => setTimeout(r, 300))
    const next = items.filter((x) => x.id !== id)
    try {
      await saveRefs(next)
      setItems(next)
    } catch (e) {
      console.warn('REF4b delete', e)
      setErr(tr('refSaveFail'))
    }
    setLeaving('')
    setBusy(false)
  }

  function askDelete(x: RefItem) {
    setDlg({
      title: tr('citeDelete'),
      text: tr('citeDelQ'),
      actions: [
        { label: tr('cancel'), tone: 'plain', onClick: () => setDlg(null) },
        {
          label: tr('citeDelete'),
          tone: 'danger',
          onClick: () => {
            setDlg(null)
            void doDelete(x.id)
          }
        }
      ]
    })
  }

  const ql = q.trim().toLowerCase()
  const shown = ql
    ? items.filter((x) => [x.title, x.author, x.year, x.container, x.publisher].join(' ').toLowerCase().indexOf(ql) >= 0)
    : items

  return (
    <div className="rf-page">
      <div className="rf-wrap">
        <div className="rf-head">
          <div>
            <h2>{tr('refT')}</h2>
            <small>{tr('refCount', { n: items.length })}</small>
          </div>
          <div className="rf-acts">
            <button type="button" className="rf-btn" disabled={loading || loadErr} onClick={openImport}>
              {tr('refImport')}
            </button>
            <button type="button" className="rf-btn" disabled={loading || loadErr} aria-label={tr('refIdT')} onClick={openDoi}>
              {tr('refIdBtn')}
            </button>
            <button type="button" className="rf-btn" disabled={loading || loadErr || busy} onClick={() => void doExport()}>
              {tr('refExport')}
            </button>
            <button type="button" className="rf-btn primary" disabled={loading || loadErr} onClick={openNew}>
              + {tr('citeAdd')}
            </button>
          </div>
        </div>
        <div className="rf-search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input value={q} placeholder={tr('refSearch')} autoComplete="off" onChange={(e) => setQ(e.target.value)} />
        </div>
        {err && <div className={`rf-err${err.charAt(0) === '\u2713' ? ' ok' : ''}`} key={err + shake}>{err}</div>}
        {loadErr && <div className="rf-err">{tr('refLoadFail')}</div>}
        <div className="rf-list">
          {shown.length > 0 && (
            <div className="rf-th">
              <span>{tr('citeTitle')}</span>
              <span>{tr('citeAuthor')}</span>
              <span>{tr('citeYear')}</span>
              <span>{tr('citeType')}</span>
              <i />
            </div>
          )}
          {shown.map((x, i) => (
            <div
              key={x.id}
              className={`rf-row${leaving === x.id ? ' out' : ''}`}
              role="button"
              tabIndex={0}
              style={leaving === x.id ? undefined : { animationDelay: `${Math.min(i, 10) * 35}ms` }}
              onClick={() => openEdit(x)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') openEdit(x)
              }}
            >
              <div className="rf-main">
                <strong>{x.title}</strong>
              </div>
              <div className="rf-cr">{x.author.split(';').map((s) => s.trim()).filter(Boolean).join('; ')}</div>
              <div className="rf-yr">{x.year}</div>
              <span className="rf-chip">{typeLabel(x.type, locale)}</span>
              <button
                type="button"
                className="rf-ib del"
                aria-label={tr('citeDelete')}
                onClick={(e) => {
                  e.stopPropagation()
                  askDelete(x)
                }}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3" />
                </svg>
              </button>
            </div>
          ))}
          {!loading && !loadErr && items.length === 0 && <div className="rf-empty">{tr('refEmpty')}</div>}
          {!loading && items.length > 0 && shown.length === 0 && <div className="rf-empty">{tr('refNoMatch')}</div>}
        </div>
      </div>

      {mounted && f && (
        <div className={`rf-back${visible ? ' in' : ''}`} onClick={() => { if (!busy) setForm(null) }}>
          <div className={`rf-modal${showAll ? ' wide' : ''}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h3>{f.id ? tr('citeEdit') : tr('citeAdd')}</h3>
            <div className="rf-top">
              <div className="rf-fld">
                <label>{tr('citeType')}</label>
                <Dropdown
                  value={f.type}
                  options={typeOpts(locale)}
                  onChange={(v) => setForm((p) => (p ? { ...p, type: v as RefType } : p))}
                />
              </div>
            </div>
            <div className={`rf-body${showAll ? ' grid' : ''}`}>
              <label className="rf-chk">
                <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
                <span>{tr('refShowAll')}</span>
              </label>
              {formRows(f.type).filter((r) => showAll || essential(f.type, r)).map((r, i) => {
                const val = r.cre ? f.cre[r.id] || '' : f.vals[r.id] || ''
                const set = (v: string) => setForm((q) => (q ? (r.cre ? { ...q, cre: { ...q.cre, [r.id]: v } } : { ...q, vals: { ...q.vals, [r.id]: v } }) : q))
                return (
                  <div className={`rf-fld${r.cre || r.id === 'title' || MULTI.indexOf(r.id) >= 0 ? ' full' : ''}`} key={r.k} style={{ animationDelay: `${Math.min(i + 1, 12) * 30}ms` }}>
                    <div className="rf-lrow">
                      <label>{zlabel(r.cre ? 'c' : 'f', r.id, locale)}</label>
                      {!r.cre && r.id === 'abstractNote' && (
                        <button type="button" className={`rf-exp${absOpen ? ' open' : ''}`} aria-expanded={absOpen} aria-label={zlabel('f', 'abstractNote', locale)} onClick={() => setAbsOpen((v) => !v)}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                        </button>
                      )}
                    </div>
                    {!r.cre && MULTI.indexOf(r.id) >= 0 ? (
                      <textarea className={`rf-ta sm${r.id === 'abstractNote' ? (absOpen ? ' abs tall' : ' abs') : ''}`} value={val} autoComplete="off" onChange={(e) => set(e.target.value)} />
                    ) : (
                      <input value={val} placeholder={r.cre ? tr('citeAuthorHint') : ''} autoComplete="off" onChange={(e) => set(e.target.value)} />
                    )}
                  </div>
                )
              })}
            </div>
            <div className="rf-foot">
              {formErr && <span className="rf-ferr" key={shake}>{formErr}</span>}
              <button type="button" className="rf-btn" disabled={busy} onClick={() => setForm(null)}>
                {tr('cancel')}
              </button>
              <button type="button" className="rf-btn primary" disabled={busy} onClick={() => void submit()}>
                {tr('save')}
              </button>
            </div>
          </div>
        </div>
      )}
      {idt.mounted && (
        <div className={`rf-back${idt.visible ? ' in' : ''}`} onClick={() => { if (!busy) setIdOpen(false) }}>
          <div className="rf-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h3>{tr('refIdT')}</h3>
            <div className="rf-body">
              <div className="rf-fld">
                <label>{tr('refIdHint')}</label>
                <textarea
                  className="rf-ta sm"
                  value={idText}
                  placeholder={tr('refIdPh')}
                  autoComplete="off"
                  spellCheck={false}
                  disabled={busy}
                  onChange={(e) => {
                    setIdText(e.target.value)
                    setIdMsg('')
                  }}
                />
              </div>
            </div>
            <div className="rf-foot">
              {idMsg && <span className="rf-ferr" key={shake}>{idMsg}</span>}
              <button type="button" className="rf-btn" disabled={busy} onClick={() => setIdOpen(false)}>
                {tr('cancel')}
              </button>
              <button type="button" className="rf-btn primary" disabled={busy || !idText.trim()} onClick={() => void doDoi()}>
                {idRun ? tr('refIdBusy') : tr('citeAdd')}
              </button>
            </div>
          </div>
        </div>
      )}
      {imt.mounted && (
        <div className={`rf-back${imt.visible ? ' in' : ''}`} onClick={() => { if (!busy) setImpOpen(false) }}>
          <div className="rf-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h3>{tr('refImpT')}</h3>
            <div className="rf-body">
              <div className="rf-fld">
                <label>{tr('refImpHint')}</label>
                <button type="button" className="rf-btn" disabled={busy} onClick={() => fileRef.current && fileRef.current.click()}>
                  {tr('refImpFile')}
                </button>
                <input ref={fileRef} type="file" hidden onChange={pickFile} />
              </div>
              <div className="rf-fld">
                <textarea
                  className="rf-ta"
                  value={impText}
                  placeholder={tr('refImpPaste')}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(e) => {
                    setImpText(e.target.value)
                    setImpMsg('')
                  }}
                />
              </div>
            </div>
            <div className="rf-foot">
              {impMsg && <span className="rf-ferr" key={shake}>{impMsg}</span>}
              <button type="button" className="rf-btn" disabled={busy} onClick={() => setImpOpen(false)}>
                {tr('cancel')}
              </button>
              <button type="button" className="rf-btn primary" disabled={busy || !impText.trim()} onClick={() => void doImport()}>
                {tr('refImport')}
              </button>
            </div>
          </div>
        </div>
      )}
      <Dialog spec={dlg} onDismiss={() => setDlg(null)} />
    </div>
  )
}
