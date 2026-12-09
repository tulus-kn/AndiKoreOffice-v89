import { useEffect, useMemo, useRef, useState } from 'react'
import { tr, useTx } from './tx'
import { Dropdown } from './Dropdown'
import { openFileObject } from './newDoc'

const API = 'https://templates.onlyoffice.com/api/forms'
const V2 = 'https://oforms.onlyoffice.com/dashboard/v2/api/oforms'
const PER = 24
const TYPES = [
  { v: 'docx', k: 'tplDocs' },
  { v: 'xlsx', k: 'tplSheets' },
  { v: 'pptx', k: 'tplSlides' },
  { v: 'pdf', k: 'tplPdf' },
] as const
const LANGS = [
  { v: 'en', label: 'English' }, { v: 'fr', label: 'Français' }, { v: 'de', label: 'Deutsch' },
  { v: 'es', label: 'Español' }, { v: 'pt', label: 'Português' }, { v: 'it', label: 'Italiano' },
  { v: 'ja', label: '日本語' }, { v: 'zh', label: '中文' }, { v: 'ar', label: 'عربي' },
]

type Card = { id: number; name_form: string; description_card: string; preview: string; format: string }
type Cat = { name: string; urlReq: string }
type Meta = Record<string, Cat[]>
type Detail = { id: number; name: string; desc: string; size: number; updated: string; url: string; fname: string; ext: string; preview: string }

const metaCache = new Map<string, Meta>()
const listCache = new Map<string, Card[]>()

async function getJson(u: string) {
  const r = await fetch(u)
  if (!r.ok) throw new Error('HTTP ' + r.status)
  return r.json()
}
async function loadMeta(loc: string): Promise<Meta> {
  const c = metaCache.get(loc)
  if (c) return c
  const d = await getJson(`${API}?locale=${loc}`)
  const m: Meta = d.categoriesByPurpose || {}
  metaCache.set(loc, m)
  return m
}
async function loadOne(loc: string, type: string, cat: string): Promise<Card[]> {
  const key = `${loc}|${type}|${cat}`
  const c = listCache.get(key)
  if (c) return c
  const d = await getJson(`${API}?locale=${loc}&type=${type}${cat ? '&category=' + encodeURIComponent(cat) : ''}`)
  const out: Card[] = (d.sections || []).flatMap((s: any) => s.data || [])
  listCache.set(key, out)
  return out
}
async function loadList(loc: string, type: string, cats: string[]): Promise<Card[]> {
  const parts = await Promise.all((cats.length ? cats : ['']).map((c) => loadOne(loc, type, c)))
  const seen = new Set<number>()
  const out: Card[] = []
  for (const p of parts) for (const x of p) if (!seen.has(x.id)) { seen.add(x.id); out.push(x) }
  return out
}
async function loadDetail(loc: string, card: Card): Promise<Detail> {
  const d = await getJson(`${V2}?locale=${loc}&filters%5Bid%5D%5B%24eq%5D=${card.id}&pagination%5BpageSize%5D=1`)
  const a = d.data?.[0]
  if (!a) throw new Error('empty')
  const files: any[] = a.file_oform || []
  const f = files.find((x) => String(x.ext).replace('.', '').toLowerCase() === card.format) || files[0]
  if (!f) throw new Error('nofile')
  return {
    id: card.id, name: a.name_form || card.name_form, desc: a.template_desc || a.description_card || '',
    size: Number(f.size) || 0, updated: a.updatedAt || '', url: f.url, fname: f.name || `${card.name_form}.${card.format}`,
    ext: String(f.ext || '.' + card.format).replace('.', '').toUpperCase(), preview: a.card_prewiew?.url || card.preview,
  }
}
function fmtSize(kb: number) {
  return kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : Math.max(1, Math.round(kb)) + ' KB'
}
function fmtDate(s: string) {
  const d = new Date(s)
  return isNaN(+d) ? '' : d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
}
function pageList(cur: number, n: number): (number | '…')[] {
  if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1)
  const s = new Set([1, 2, cur - 1, cur, cur + 1, n - 1, n].filter((x) => x >= 1 && x <= n))
  const a = [...s].sort((x, y) => x - y)
  const out: (number | '…')[] = []
  a.forEach((x, i) => { if (i && x - a[i - 1] > 1) out.push('…'); out.push(x) })
  return out
}

export function TemplatesPage(props: { navigate: (to: string) => void }) {
  useTx()
  const [loc, setLoc] = useState('en')
  const [type, setType] = useState<string>('docx')
  const [purpose, setPurpose] = useState('')
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [meta, setMeta] = useState<Meta>({})
  const [items, setItems] = useState<Card[]>([])
  const [busy, setBusy] = useState(true)
  const [err, setErr] = useState(false)
  const [pick, setPick] = useState<Card | null>(null)
  const [det, setDet] = useState<Detail | null>(null)
  const [detErr, setDetErr] = useState(false)
  const [closing, setClosing] = useState(false)
  const [opening, setOpening] = useState(false)
  const rid = useRef(0)
  const scrollRef = useRef<HTMLDivElement>(null)
  // tplbg-begin
  useEffect(() => {
    const sync = () => {
      const el = scrollRef.current as HTMLElement | null
      if (!el) return
      let n: HTMLElement | null = el.parentElement
      let col = ''
      while (n) {
        const c = getComputedStyle(n).backgroundColor
        if (c && c !== 'transparent' && c !== 'rgba(0, 0, 0, 0)') { col = c; break }
        n = n.parentElement
      }
      if (col) el.style.setProperty('--tpl-bg', col)
    }
    sync()
    const t = setInterval(sync, 500)
    return () => clearInterval(t)
  }, [])
  // tplbg-end




  useEffect(() => {
    const fit = () => {
      const el = scrollRef.current
      if (!el) return
      let bottom = window.innerHeight
      let par = el.parentElement
      while (par && par !== document.body) {
        const ov = getComputedStyle(par).overflowY
        if (ov !== 'visible') bottom = Math.min(bottom, par.getBoundingClientRect().bottom)
        par = par.parentElement
      }
      const er = el.getBoundingClientRect()
      const k = el.offsetHeight > 0 && er.height > 0 ? er.height / el.offsetHeight : 1
      el.style.height = Math.max(200, (bottom - er.top) / k - 8) + 'px'
    }
    fit()
    window.addEventListener('resize', fit)
    const ro = new ResizeObserver(fit)
    if (scrollRef.current?.parentElement) ro.observe(scrollRef.current.parentElement)
    const t = setTimeout(fit, 300)
    const t2 = setTimeout(fit, 900)
    return () => { window.removeEventListener('resize', fit); ro.disconnect(); clearTimeout(t); clearTimeout(t2) }
  }, [])


  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [type, loc, purpose, cat, page])

  useEffect(() => {
    let ok = true
    loadMeta(loc).then((m) => ok && setMeta(m)).catch(() => {})
    return () => { ok = false }
  }, [loc])

  const purposes = Object.keys(meta)
  const catOptions = useMemo(() => {
    const src = purpose ? meta[purpose] || [] : Object.values(meta).flat()
    return src.slice().sort((a, b) => a.name.localeCompare(b.name))
  }, [meta, purpose])

  useEffect(() => {
    const my = ++rid.current
    setBusy(true); setErr(false)
    const cats = cat ? [cat] : purpose ? (meta[purpose] || []).map((c) => c.urlReq) : []
    if (purpose && !cat && !cats.length) return // tunggu meta
    loadList(loc, type, cats)
      .then((r) => { if (my === rid.current) { setItems(r); setBusy(false) } })
      .catch(() => { if (my === rid.current) { setErr(true); setBusy(false) } })
  }, [loc, type, purpose, cat, meta])

  useEffect(() => { setPage(1) }, [loc, type, purpose, cat, q])

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return s ? items.filter((x) => x.name_form.toLowerCase().includes(s)) : items
  }, [items, q])
  const pages = Math.max(1, Math.ceil(shown.length / PER))
  const cur = Math.min(page, pages)
  const slice = shown.slice((cur - 1) * PER, cur * PER)

  function openCard(c: Card) {
    setPick(c); setDet(null); setDetErr(false); setClosing(false)
    loadDetail(loc, c).then(setDet).catch(() => setDetErr(true))
  }
  function closeCard() {
    setClosing(true)
    setTimeout(() => { setPick(null); setDet(null); setClosing(false); setOpening(false) }, 180)
  }
  async function useIt() {
    if (!det || opening) return
    setOpening(true)
    try {
      const r = await fetch(det.url)
      if (!r.ok) throw new Error('HTTP ' + r.status)
      const blob = await r.blob()
      await openFileObject(new File([blob], det.fname, { type: blob.type }), props.navigate)
      closeCard() // tplclose-done
    } catch {
      setDetErr(true); setOpening(false)
    }
  }

  return (
    <div className="tpl-root" ref={scrollRef}>
      <h2 className="tpl-title">{tr('vTemplates')}</h2>
      <div className="tpl-bar">
        <label className="zs-search tpl-search">
          <span>⌕</span>
          <input placeholder={tr('tplSearch')} value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="tpl-dd">
          <Dropdown value={cat} onChange={setCat} options={[{ v: '', label: tr('tplCategory') }, ...catOptions.map((c) => ({ v: c.urlReq, label: c.name }))]} />
        </div>
        <div className="tpl-dd">
          <Dropdown
            value={purpose}
            onChange={(v) => { setPurpose(v); setCat('') }}
            options={[{ v: '', label: tr('tplPurpose') }, ...purposes.map((p) => ({ v: p, label: p === 'business' ? tr('tplBusiness') : p === 'personal' ? tr('tplPersonal') : p }))]}
          />
        </div>
        <div className="tpl-dd">
          <Dropdown value={loc} onChange={(v) => { setLoc(v); setCat('') }} options={LANGS} />
        </div>
      </div>
      <div className="tpl-tabs">
        {TYPES.map((t) => (
          <button key={t.v} type="button" className={type === t.v ? 'on' : ''} onClick={() => setType(t.v)}>
            {tr(t.k)}
          </button>
        ))}
      </div>

      {busy ? (
        <p className="tpl-note">{tr('tplLoading')}</p>
      ) : err ? (
        <p className="tpl-note">{tr('tplErr')}</p>
      ) : !shown.length ? (
        <p className="tpl-note">{tr('tplEmpty')}</p>
      ) : (
        <>
          <div className="tpl-grid" key={`${loc}|${type}|${purpose}|${cat}|${cur}`}>
            {slice.map((c, i) => (
              <button key={c.id} type="button" className="tpl-card" style={{ animationDelay: `${Math.min(i, 20) * 28}ms` }} onClick={() => openCard(c)}>
                <span className="tpl-thumb">
                  <img src={c.preview} alt="" loading="lazy" />
                </span>
                <span className="tpl-name">{c.name_form}</span>
              </button>
            ))}
          </div>
          {pages > 1 && (
            <div className="tpl-pager">
              <button type="button" disabled={cur <= 1} onClick={() => setPage(cur - 1)}>‹</button>
              {pageList(cur, pages).map((p, i) =>
                p === '…' ? <span key={'e' + i}>…</span> : (
                  <button key={p} type="button" className={p === cur ? 'on' : ''} onClick={() => setPage(p)}>{p}</button>
                ),
              )}
              <button type="button" disabled={cur >= pages} onClick={() => setPage(cur + 1)}>›</button>
            </div>
          )}
        </>
      )}

      {pick && (
        <div className={`tpl-ov${closing ? ' out' : ''}`} onClick={closeCard}>
          <div className="tpl-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="tpl-x" onClick={closeCard}>×</button>
            <div className="tpl-m-img">
              <img src={det?.preview || pick.preview} alt="" />
            </div>
            <div className="tpl-m-body">
              <h3>{det?.name || pick.name_form}</h3>
              <p className="tpl-m-desc">{det ? det.desc : detErr ? tr('tplErr') : tr('tplLoading')}</p>
              {det && (
                <div className="tpl-m-meta">
                  <div>{tr('tplType')}: <b>{det.ext}</b></div>
                  {det.size > 0 && <div>{tr('tplSize')}: <b>{fmtSize(det.size)}</b></div>}
                  {det.updated && <div>{tr('tplUpdated')}: <b>{fmtDate(det.updated)}</b></div>}
                </div>
              )}
              {det && detErr && <p className="tpl-m-err">{tr('tplErr')}</p>}
              <div className="tpl-m-act">
                <button type="button" className="tpl-b" onClick={closeCard}>{tr('tplCancel')}</button>
                <button type="button" className="tpl-b pri" disabled={!det || opening} onClick={useIt}>
                  {opening ? tr('tplOpening') : tr('tplUse')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
