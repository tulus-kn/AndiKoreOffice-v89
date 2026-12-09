import { useEffect, useRef, useState, type FocusEvent as RFocusEvent, type KeyboardEvent as RKeyEvent } from 'react'
import { tr, useTx } from './tx'
import type { Attachment, Note } from './refMeta'
import { NtAttPrev, isPdfAtt } from './NtAttPrev'
import { ntTitle } from './ntNotes'
import { useLocale } from './i18n'
import { zlabel } from './refSchemaL'
import { ZTYPES } from './refSchema'
import { Dropdown } from './Dropdown'
import { credsOf, defsOf, fromZ, MULTI, valueOf, withValue, zid } from './zrFields'
import type { RefItem } from './refStore'
import type { Collection, Tag } from './refMeta'
import { walk } from './ZrCollections'

// ZUI-5: panel Info. Ketuk satu kolom untuk mengedit. Enter atau keluar dari kolom menyimpan, Esc membatalkan, Tab pindah kolom.
// Penulis dan Item Type masih hanya baca (patch berikutnya).

function people(s: string): string[] {
  return s.split(';').map((p) => p.trim()).filter(Boolean)
}

// ZUI-18: status lipat seksi disimpan di localStorage; ikon seksi.
const SK = 'oo-web-local-zr-sec'

function readSec(): Record<string, boolean> {
  try {
    const d = JSON.parse(window.localStorage.getItem(SK) || '{}')
    return d && typeof d === 'object' ? d : {}
  } catch {
    return {}
  }
}

const P_TAG = 'M3 12V4h8l9 9-8 8zM7.5 8.5h.01'
const P_LIB = 'M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6'
const P_COLL = 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'
const P_CHV = 'M6 9l6 6 6-6'
const P_REL = 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'
const P_DOC = 'M6 3h8l5 5v13H6zM14 3v5h5M9 12h7M9 16h7'

// WARNA-5: kelas warna ikon menurut bentuk jalurnya.
function sicK(d: string): string {
  if (d === P_TAG) return 'si-tag'
  if (d === P_COLL) return 'si-coll'
  if (d === P_LIB) return 'si-lib'
  if (d === P_REL) return 'si-rel'
  if (d === P_DOC) return 'si-doc'
  if (d.indexOf('M10 14a4') === 0) return 'si-link'
  if (d.indexOf('M5 3h14v12') === 0) return 'si-note'
  if (d.indexOf('M20 11l-8.5') === 0) return 'si-att'
  return ''
}

function SIco(p: { d: string; s?: number }) {
  const s = p.s || 18
  return (
    <svg className={`zr-sic ${sicK(p.d)}`} width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={p.d} />
    </svg>
  )
}

export function ZrInfo(props: {
  item: RefItem
  onChange: (x: RefItem) => void
  fail: boolean
  tags: Tag[]
  onTags: (l: Tag[]) => void
  colls: Collection[]
  inColls: string[]
  onColls: (ids: string[]) => void
  related: RefItem[]
  onRelOpen: () => void
  onRelDel: (id: string) => void
  notes: Note[]
  onNoteAdd: () => void
  onNoteOpen: (id: string) => void
  onNoteDel: (id: string) => void
  atts: Attachment[]
  onAttAdd: (x: number, y: number) => void
  onAttOpen: (id: string) => void
  onAttDel: (id: string) => void
}) {
  useTx()
  const { locale } = useLocale()
  const x = props.item
  const tcur = fromZ(zid(x.type))
  const topts = ZTYPES.map((z) => ({ v: fromZ(z.id), label: zlabel('t', z.id, locale) })).sort((a, b) => a.label.localeCompare(b.label, locale))
  const defs = defsOf(x.type)
  const [edit, setEdit] = useState('')
  const [draft, setDraft] = useState('')
  const live = useRef('')

  // ZUI-18: seksi Tags dan Libraries and Collections
  const [sec, setSec] = useState<Record<string, boolean>>(readSec)
  const secOpen = (k: string): boolean => sec[k] !== false
  function secToggle(k: string) {
    const n = { ...sec, [k]: sec[k] === false }
    setSec(n)
    try {
      window.localStorage.setItem(SK, JSON.stringify(n))
    } catch {
      /* abaikan */
    }
  }

  const [tg, setTg] = useState<number | null>(null) // indeks tag yang diedit, -1 = tag baru
  const [tv, setTv] = useState('')
  const tref = useRef<number | null>(null)

  function tbegin(i: number) {
    tref.current = i
    setTg(i)
    setTv(i >= 0 && props.tags[i] ? props.tags[i].t : '')
  }

  function tstop() {
    tref.current = null
    setTg(null)
  }

  function tcommit(more: boolean) {
    const i = tref.current
    if (i === null) return
    const v = tv.trim()
    const list = props.tags.slice()
    if (i < 0) {
      if (!v) {
        tstop()
        return
      }
      if (!list.some((g) => g.t === v)) {
        list.push({ t: v, auto: false })
        props.onTags(list)
      }
      if (more) setTv('')
      else tstop()
      return
    }
    const old = list[i]
    tstop()
    if (!old) return
    if (!v) {
      list.splice(i, 1)
      props.onTags(list)
    } else if (v !== old.t) {
      if (list.some((g, k) => k !== i && g.t === v)) list.splice(i, 1)
      else list[i] = { t: v, auto: false }
      props.onTags(list)
    }
  }

  function tkey(e: RKeyEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      tstop()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      tcommit(true)
    }
  }

  const [cm, setCm] = useState(false)
  const cmenu = useRef<HTMLDivElement>(null)
  const cbtn = useRef<HTMLButtonElement>(null)
  const cclosing = useRef(false)

  function cshut() {
    const el = cmenu.current
    if (!el || !el.animate) {
      setCm(false)
      return
    }
    if (cclosing.current) return
    cclosing.current = true
    const a = el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 140, easing: 'ease-in' })
    a.onfinish = () => {
      cclosing.current = false
      setCm(false)
    }
  }

  useEffect(() => {
    if (!cm) return
    const el = cmenu.current
    if (el && el.animate) el.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.9,.25,1)' })
    const down = (e: PointerEvent) => {
      const t = e.target as Node
      if (cmenu.current && cmenu.current.contains(t)) return
      if (cbtn.current && cbtn.current.contains(t)) return
      cshut()
    }
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cshut()
    }
    document.addEventListener('pointerdown', down, true)
    document.addEventListener('keydown', k)
    return () => {
      document.removeEventListener('pointerdown', down, true)
      document.removeEventListener('keydown', k)
    }
  }, [cm])

  const liveColls = props.colls.filter((c) => !c.deleted)
  const inSet = props.inColls.filter((id) => liveColls.some((c) => c.id === id))
  const addable = walk(props.colls, null).filter((r) => props.inColls.indexOf(r.c.id) < 0)

  // ZUI-7: baris penulis. Satu orang ditulis "Belakang, Depan"; beberapa orang dipisah ";".
  const crs = credsOf(x.type)

  // ZUI-8: ganti jenis item. Semua data tetap tersimpan; kolom yang tidak ada di jenis baru hanya tidak tampil.
  function chType(v: string) {
    if (v === tcur) return
    stop()
    cstop()
    props.onChange({ ...x, type: v, modified: Date.now() })
  }

  function putMany(m: Record<string, string[]>) {
    const next: RefItem = { ...x, modified: Date.now() }
    const cr: Record<string, string> = { ...(x.creators || {}) }
    Object.keys(m).forEach((k) => {
      const v = m[k].join('; ')
      if (crs.indexOf(k) === 0) next.author = v
      else if (v) cr[k] = v
      else delete cr[k]
    })
    next.creators = cr
    props.onChange(next)
  }

  function cmove(c: string, i: number, c2: string) {
    if (c2 === c) return
    cstop()
    const a = people(srcOf(c))
    const n = a.splice(i, 1)[0]
    if (!n) return
    const b = people(srcOf(c2))
    b.push(n)
    putMany({ [c]: a, [c2]: b })
  }
  type CEdit = { c: string; i: number; ins: boolean }
  const [ce, setCe] = useState<CEdit | null>(null)
  const [cl, setCl] = useState('')
  const [cf, setCf] = useState('')
  const cref = useRef<CEdit | null>(null)

  function srcOf(c: string): string {
    return crs.indexOf(c) === 0 ? x.author : (x.creators && x.creators[c]) || ''
  }

  function putPeople(c: string, list: string[]) {
    const v = list.join('; ')
    const next: RefItem = { ...x, modified: Date.now() }
    if (crs.indexOf(c) === 0) {
      next.author = v
    } else {
      const cr: Record<string, string> = { ...(x.creators || {}) }
      if (v) cr[c] = v
      else delete cr[c]
      next.creators = cr
    }
    props.onChange(next)
  }

  function cbegin(c: string, i: number, ins: boolean) {
    const n = ins ? '' : people(srcOf(c))[i] || ''
    const k = n.indexOf(',')
    setCl(k < 0 ? n.trim() : n.slice(0, k).trim())
    setCf(k < 0 ? '' : n.slice(k + 1).trim())
    const e: CEdit = { c, i, ins }
    cref.current = e
    setCe(e)
  }

  function cstop() {
    cref.current = null
    setCe(null)
  }

  function ccommit() {
    const e = cref.current
    if (!e) return
    cstop()
    const a = cl.trim()
    const b = cf.trim()
    const nv = a && b ? a + ', ' + b : a || b
    const list = people(srcOf(e.c))
    if (e.ins) {
      if (!nv) return
      list.splice(e.i, 0, nv)
    } else if (!nv) {
      list.splice(e.i, 1)
    } else if (list[e.i] === nv) {
      return
    } else {
      list[e.i] = nv
    }
    putPeople(e.c, list)
  }

  function cremove(c: string, i: number) {
    cstop()
    const list = people(srcOf(c))
    list.splice(i, 1)
    putPeople(c, list)
  }

  function ckey(e: RKeyEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      cstop()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      ccommit()
    }
  }

  function cfoc(e: RFocusEvent<HTMLInputElement>) {
    const el = e.currentTarget
    if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' })
  }

  function crView(c: string) {
    const lab = zlabel('c', c, locale)
    const cro = crs.map((k) => ({ v: k, label: zlabel('c', k, locale) }))
    const list = people(srcOf(c))
    const rows = list.map((n, i) => ({ n, i, ins: false }))
    if (ce && ce.c === c && ce.ins) rows.splice(ce.i, 0, { n: '', i: ce.i, ins: true })
    else if (!list.length && crs.indexOf(c) === 0) rows.push({ n: '', i: 0, ins: true })
    return rows.map((r) => {
      const on = !!ce && ce.c === c && ce.i === r.i && ce.ins === r.ins
      return (
        <div className="zr-fr" key={c + ':' + r.i + (r.ins ? 'n' : '')}>
          <dt>{crs.length > 1 && !r.ins ? <Dropdown value={c} options={cro} onChange={(v) => cmove(c, r.i, v)} /> : lab}</dt>
          <dd>
            {on ? (
              <div
                className="zr-cn"
                onBlur={(ev) => {
                  if (!ev.currentTarget.contains(ev.relatedTarget as Node | null)) ccommit()
                }}
              >
                <input className="zr-in" dir="auto" value={cl} autoFocus autoComplete="off" enterKeyHint="next" aria-label={tr('zrLastName')} placeholder={tr('zrLastName')} onChange={(ev) => setCl(ev.target.value)} onKeyDown={ckey} onFocus={cfoc} />
                <span className="zr-cs" aria-hidden="true">,</span>
                <input className="zr-in" dir="auto" value={cf} autoComplete="off" enterKeyHint="done" aria-label={tr('zrFirstName')} placeholder={tr('zrFirstName')} onChange={(ev) => setCf(ev.target.value)} onKeyDown={ckey} onFocus={cfoc} />
              </div>
            ) : (
              <div className="zr-cr">
                <button type="button" className="zr-val" dir="auto" onClick={() => cbegin(c, r.i, r.ins)}>
                  {r.n || '\u00a0'}
                </button>
                {!r.ins && (
                  <>
                    <button type="button" className="zr-ca" aria-label={tr('zrRemoveCreator')} onClick={() => cremove(c, r.i)}>−</button>
                    <button type="button" className="zr-ca" aria-label={tr('zrAddCreator')} onClick={() => cbegin(c, r.i + 1, true)}>+</button>
                  </>
                )}
              </div>
            )}
          </dd>
        </div>
      )
    })
  }

  const rowDefs = defs.filter((d) => d.f !== 'abstractNote')
  const absDef = defs.find((d) => d.f === 'abstractNote')
  const order = rowDefs.map((d) => d.f).concat(absDef ? ['abstractNote'] : [])

  function begin(f: string) {
    const d = defs.find((e) => e.f === f)
    if (!d) return
    live.current = f
    setDraft(valueOf(x, d))
    setEdit(f)
  }

  function stop() {
    live.current = ''
    setEdit('')
  }

  function commit(f: string, v: string) {
    if (live.current !== f) return
    stop()
    const d = defs.find((e) => e.f === f)
    if (!d) return
    const nv = v.trim()
    if (nv === valueOf(x, d).trim()) return
    if (f === 'title' && !nv) return
    props.onChange({ ...withValue(x, d, v), modified: Date.now() })
  }

  function key(e: RKeyEvent, f: string) {
    if (e.key === 'Escape') {
      e.preventDefault()
      stop()
    } else if (e.key === 'Enter') {
      if (MULTI.indexOf(f) < 0 || e.shiftKey) {
        e.preventDefault()
        commit(f, draft)
      }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const i = order.indexOf(f) + (e.shiftKey ? -1 : 1)
      commit(f, draft)
      if (i >= 0 && i < order.length) begin(order[i])
    }
  }

  function cell(f: string) {
    const d = defs.find((e) => e.f === f)
    if (!d) return null
    if (edit !== f) {
      return (
        <button type="button" className="zr-val" dir="auto" onClick={() => begin(f)}>
          {valueOf(x, d) || '\u00a0'}
        </button>
      )
    }
    const common = {
      className: 'zr-in',
      dir: 'auto' as const,
      value: draft,
      autoFocus: true,
      autoComplete: 'off',
      'aria-label': zlabel('f', f, locale),
      onBlur: () => commit(f, draft),
      onKeyDown: (e: RKeyEvent) => key(e, f),
      onFocus: (e: RFocusEvent<HTMLElement>) => {
        const el = e.currentTarget
        if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' })
      }
    }
    return MULTI.indexOf(f) >= 0 ? (
      <textarea {...common} rows={f === 'abstractNote' ? 6 : 3} onChange={(e) => setDraft(e.target.value)} />
    ) : (
      <input {...common} enterKeyHint="done" onChange={(e) => setDraft(e.target.value)} />
    )
  }


  const nTag = props.tags.length
  const secColls = (
    <section className="zr-sec">
      <div className="zr-sh">
        <button type="button" className="zr-shb sc-colls" aria-expanded={secOpen('colls')} onClick={() => secToggle('colls')}>
          <SIco d={P_LIB} />
          <span dir="auto">{tr('zrSecColls')}</span>
        </button>
        <button type="button" ref={cbtn} className="zr-ca zr-sa" aria-label={tr('zrAddCollA')} aria-haspopup="menu" aria-expanded={cm} onClick={() => (cm ? cshut() : setCm(true))}>
          +
        </button>
        <button type="button" className="zr-ca zr-sa" aria-label={tr('zrToggleSec')} onClick={() => secToggle('colls')}>
          <span className={`zr-sch${secOpen('colls') ? ' open' : ''}`}>
            <SIco d={P_CHV} s={14} />
          </span>
        </button>
        {cm && (
          <div className="zr-smc" ref={cmenu} role="menu">
            {!addable.length && <div className="zr-tg-hd">{tr('zrNoCollToAdd')}</div>}
            {addable.map((r) => (
              <button
                type="button"
                key={r.c.id}
                className="zr-tg-mi"
                role="menuitem"
                style={{ paddingInlineStart: 8 + r.depth * 14 }}
                onClick={() => {
                  cshut()
                  props.onColls(props.inColls.concat([r.c.id]))
                }}
              >
                <SIco d={P_COLL} s={16} />
                <span dir="auto">{r.c.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {secOpen('colls') && (
        <div className="zr-sbd">
          <div className="zr-sr">
            <SIco d={P_LIB} />
            <span className="zr-sn" dir="auto">{tr('zrMyLibrary')}</span>
          </div>
          {inSet.map((id) => {
            const c = liveColls.find((k) => k.id === id)
            return (
              <div className="zr-sr" key={id}>
                <SIco d={P_COLL} />
                <span className="zr-sn" dir="auto">{c ? c.name : id}</span>
                <button type="button" className="zr-ca zr-sa" aria-label={tr('zrRemoveCollA')} onClick={() => props.onColls(props.inColls.filter((k) => k !== id))}>
                  −
                </button>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )

  const tagInput = (
    <input
      className="zr-in"
      dir="auto"
      value={tv}
      autoFocus
      autoComplete="off"
      enterKeyHint="done"
      aria-label={tr('zrAddTagA')}
      onChange={(e) => setTv(e.target.value)}
      onKeyDown={tkey}
      onBlur={() => tcommit(false)}
      onFocus={(e) => {
        const el = e.currentTarget
        if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' })
      }}
    />
  )

  const secTags = (
    <section className="zr-sec">
      <div className="zr-sh">
        <button type="button" className="zr-shb sc-tags" aria-expanded={secOpen('tags')} onClick={() => secToggle('tags')}>
          <SIco d={P_TAG} />
          <span dir="auto">{tr(nTag === 1 ? 'zrSecTag1' : 'zrSecTags').replace('{n}', String(nTag))}</span>
        </button>
        <button
          type="button"
          className="zr-ca zr-sa"
          aria-label={tr('zrAddTagA')}
          onClick={() => {
            if (!secOpen('tags')) secToggle('tags')
            tbegin(-1)
          }}
        >
          +
        </button>
        <button type="button" className="zr-ca zr-sa" aria-label={tr('zrToggleSec')} onClick={() => secToggle('tags')}>
          <span className={`zr-sch${secOpen('tags') ? ' open' : ''}`}>
            <SIco d={P_CHV} s={14} />
          </span>
        </button>
      </div>
      {secOpen('tags') && (
        <div className="zr-sbd">
          {props.tags.map((g, i) => (
            <div className="zr-sr" key={g.t}>
              <SIco d={P_TAG} />
              {tg === i ? (
                tagInput
              ) : (
                <button type="button" className="zr-val" dir="auto" onClick={() => tbegin(i)}>
                  {g.t}
                </button>
              )}
              <button
                type="button"
                className="zr-ca zr-sa"
                aria-label={tr('zrRemoveTagA')}
                onClick={() => {
                  tstop()
                  props.onTags(props.tags.filter((k, n) => n !== i))
                }}
              >
                −
              </button>
            </div>
          ))}
          {tg === -1 && (
            <div className="zr-sr" key="new">
              <SIco d={P_TAG} />
              {tagInput}
              <button type="button" className="zr-ca zr-sa" aria-label={tr('zrRemoveTagA')} onClick={tstop}>
                −
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )

  const secAtts = (
    <section className="zr-sec">
      <div className="zr-sh">
        <button type="button" className="zr-shb sc-atts" aria-expanded={secOpen('atts')} onClick={() => secToggle('atts')}>
          <SIco d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 5 5l-8.5 8.5a1.7 1.7 0 0 1-2.5-2.5L14 8" />
          <span dir="auto">{(props.atts.length === 1 ? tr('ntSecAtt1') : tr('ntSecAtt')).replace('{n}', String(props.atts.length))}</span>
        </button>
        <button
          type="button"
          className="zr-ca zr-sa"
          aria-label={tr('zrAddAttach')}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            props.onAttAdd(document.documentElement.dir === 'rtl' ? r.left : r.right - 240, r.bottom)
          }}
        >
          +
        </button>
        <button type="button" className="zr-ca zr-sa" aria-label={tr('zrToggleSec')} onClick={() => secToggle('atts')}>
          <span className={`zr-sch${secOpen('atts') ? ' open' : ''}`}>
            <SIco d={P_CHV} s={14} />
          </span>
        </button>
      </div>
      {secOpen('atts') && (() => {
        const pa = props.atts.find(isPdfAtt)
        return pa ? <NtAttPrev key={pa.id} att={pa} onClick={() => props.onAttOpen(pa.id)} /> : null
      })()}
      {secOpen('atts') && props.atts.length > 0 && (
        <div className="zr-sbd">
          {props.atts.map((a) => (
            <div className="zr-sr" key={a.id} data-att={a.id}>
              <SIco d={a.kind === 'web' ? 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1' : 'M6 3h8l5 5v13H6zM14 3v5h5'} />
              <button type="button" className="zr-sn" dir="auto" style={{ background: 'transparent', border: 0, color: 'inherit', font: 'inherit', textAlign: 'start', padding: 0 }} onClick={() => props.onAttOpen(a.id)}>
                {a.title || '\u00a0'}
              </button>
              <button type="button" className="zr-ca zr-sa" aria-label={tr('ntDelAtt')} onClick={() => props.onAttDel(a.id)}>
                −
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  )

  const secNotes = (
    <section className="zr-sec">
      <div className="zr-sh">
        <button type="button" className="zr-shb sc-notes" aria-expanded={secOpen('notes')} onClick={() => secToggle('notes')}>
          <SIco d="M5 3h14v12l-6 6H5zM13 21v-6h6" />
          <span dir="auto">{(props.notes.length === 1 ? tr('ntSecNote1') : tr('ntSecNotes')).replace('{n}', String(props.notes.length))}</span>
        </button>
        <button
          type="button"
          className="zr-ca zr-sa"
          aria-label={tr('zrAddNote')}
          onClick={() => {
            if (!secOpen('notes')) secToggle('notes')
            props.onNoteAdd()
          }}
        >
          +
        </button>
        <button type="button" className="zr-ca zr-sa" aria-label={tr('zrToggleSec')} onClick={() => secToggle('notes')}>
          <span className={`zr-sch${secOpen('notes') ? ' open' : ''}`}>
            <SIco d={P_CHV} s={14} />
          </span>
        </button>
      </div>
      {secOpen('notes') && props.notes.length > 0 && (
        <div className="zr-sbd">
          {props.notes.map((n) => (
            <div className="zr-sr" key={n.id}>
              <SIco d="M5 3h14v12l-6 6H5zM13 21v-6h6" />
              <button type="button" className="zr-sn" dir="auto" style={{ background: 'transparent', border: 0, color: 'inherit', font: 'inherit', textAlign: 'start', padding: 0 }} onClick={() => props.onNoteOpen(n.id)}>
                {ntTitle(n.html) || '\u00a0'}
              </button>
              <button type="button" className="zr-ca zr-sa" aria-label={tr('ntDelNote')} onClick={() => props.onNoteDel(n.id)}>
                −
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  )

  const secRel = (
    <section className="zr-sec">
      <div className="zr-sh">
        <button type="button" className="zr-shb sc-rel" aria-expanded={secOpen('rel')} onClick={() => secToggle('rel')}>
          <SIco d={P_REL} />
          <span dir="auto">{tr('zrSecRel').replace('{n}', String(props.related.length))}</span>
        </button>
        <button
          type="button"
          className="zr-ca zr-sa"
          aria-label={tr('zrAddRelA')}
          onClick={() => {
            if (!secOpen('rel')) secToggle('rel')
            props.onRelOpen()
          }}
        >
          +
        </button>
        <button type="button" className="zr-ca zr-sa" aria-label={tr('zrToggleSec')} onClick={() => secToggle('rel')}>
          <span className={`zr-sch${secOpen('rel') ? ' open' : ''}`}>
            <SIco d={P_CHV} s={14} />
          </span>
        </button>
      </div>
      {secOpen('rel') && props.related.length > 0 && (
        <div className="zr-sbd">
          {props.related.map((r) => (
            <div className="zr-sr" key={r.id}>
              <SIco d={P_DOC} />
              <span className="zr-sn" dir="auto">{r.title || '\u00a0'}</span>
              <button type="button" className="zr-ca zr-sa" aria-label={tr('zrRemoveRelA')} onClick={() => props.onRelDel(r.id)}>
                −
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  )

  return (
    <div className="zr-info">
      <h3 className="zr-title" dir="auto">{x.title}</h3>
      {props.fail && <div className="zr-fail" role="alert">{tr('refSaveFail')}</div>}
      <dl className="zr-fields">
        <div className="zr-fr">
          <dt>{tr('zrItemType')}</dt>
          <dd>
            <Dropdown value={tcur} options={topts} onChange={chType} />
          </dd>
        </div>
        {crs.map((c) => crView(c))}
        {rowDefs.map((d) => (
          <div className="zr-fr" key={d.f}>
            <dt>{zlabel('f', d.f, locale)}</dt>
            <dd>{cell(d.f)}</dd>
          </div>
        ))}
        {x.added > 0 && (
          <div className="zr-fr">
            <dt>{tr('zrDateAdded')}</dt>
            <dd dir="auto">{new Date(x.added).toLocaleString(tr('dateLoc'))}</dd>
          </div>
        )}
        {(x.modified || 0) > 0 && (
          <div className="zr-fr">
            <dt>{tr('zrModified')}</dt>
            <dd dir="auto">{new Date(x.modified as number).toLocaleString(tr('dateLoc'))}</dd>
          </div>
        )}
      </dl>
      {absDef && (
        <section className="zr-abs">
          <h4>{zlabel('f', 'abstractNote', locale)}</h4>
          {cell('abstractNote')}
        </section>
      )}
      {secAtts}
      {secNotes}
      {secColls}
      {secTags}
      {secRel}
    </div>
  )
}
