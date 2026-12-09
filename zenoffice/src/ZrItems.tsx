import { tyKey, tyPath } from './zrTypeIcons'
import { Fragment, useEffect, useRef, useState, type CSSProperties, useLayoutEffect } from 'react'
import { tr, useTx } from './tx'
import { useLocale } from './i18n'
import { zlabel } from './refSchemaL'
import type { RefItem } from './refStore'
import type { Attachment, Note } from './refMeta'
import { ntTitle } from './ntNotes'
import { makePress } from './zrPress'

// ZUI-3: tabel item. NT-1: baris catatan (mandiri dan anak item) dengan panah buka-tutup.
type Col = 'title' | 'creator' | 'year'
type Sort = { col: Col | 'added' | 'modified' | 'itemType' | 'container'; asc: boolean }
type Top = { id: string; title: string; creator: string; year: string; x?: RefItem; n?: Note; a?: Attachment } // ZID-2: a = lampiran mandiri

const KEY = 'oo-web-local-zr-sort'
const ZID: Record<string, string> = { 'article-journal': 'journalArticle', chapter: 'bookSection' }

function readSort(): Sort {
  try {
    const d = JSON.parse(window.localStorage.getItem(KEY) || '{}')
    return { col: ['creator', 'year', 'added', 'modified', 'itemType', 'container'].indexOf(d.col) >= 0 ? d.col : 'title', asc: d.asc !== false }
  } catch {
    return { col: 'title', asc: true }
  }
}

// Aturan Zotero: satu nama belakang, dua "A and B", tiga atau lebih "A et al."
function creatorText(author: string, loc: string): string {
  const names = author.split(';').map((s) => s.split(',')[0].trim()).filter(Boolean)
  if (names.length < 2) return names[0] || ''
  if (names.length > 2) return names[0] + ' et al.'
  const LF = (Intl as any).ListFormat
  return LF ? new LF(loc, { type: 'conjunction' }).format(names) : names.join(' & ')
}

// ZUI-15: tahun dari field Date (diutamakan) atau year; hanya empat angka pertama.
function yearOf(x: RefItem): string {
  const d = (x.fields && x.fields.date) || x.year || ''
  const m = /\d{4}/.exec(d)
  return m ? m[0] : ''
}

function TypeIcon(props: { type: string; label: string }) {
  const book = props.type === 'book' || props.type === 'chapter' || props.type === 'bookSection'
  const tk = tyKey(ZID[props.type] || props.type)
  return (
    <svg className={`zr-ti${book ? ' book' : ' ty-' + tk}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" role="img" aria-label={props.label}>
      {book ? <path d="M5 3h14v18H5zM8 3v18" /> : <path d={tyPath(tk)} />}
    </svg>
  )
}

function NoteIcon() {
  return (
    <svg className="zr-ti nt-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 3h14v12l-6 6H5zM13 21v-6h6" />
    </svg>
  )
}

// SORT-1: nilai urut per baris. Nilai kosong selalu di bawah, naik maupun turun.
function sortKey(col: string, t: Top, loc: string): string | number {
  if (col === 'title') return t.title
  if (col === 'year') return t.year
  if (col === 'creator') return t.creator
  const x = t.x
  if (col === 'added') return x ? x.added : t.n ? t.n.added : t.a ? t.a.added : 0
  if (col === 'modified') return x ? Number(x.modified) || x.added : t.n ? t.n.added : t.a ? t.a.added : 0
  if (col === 'itemType') return x ? zlabel('t', ZID[x.type] || x.type, loc) : ''
  if (col === 'container') return x ? x.container : ''
  return ''
}

function cmpTop(p: string | number, q: string | number, loc: string, asc: boolean): number {
  const pe = p === '' || p === 0
  const qe = q === '' || q === 0
  if (pe || qe) return pe && qe ? 0 : pe ? 1 : -1
  const r = typeof p === 'number' && typeof q === 'number' ? p - q : String(p).localeCompare(String(q), loc)
  return r * (asc ? 1 : -1)
}

export function ZrItems(props: {
  qcDrag?: (e: any, id: string) => void // ZQC-6
  qcPrep?: (id: string, pt: string, shift: boolean) => void
  items: RefItem[]
  notes?: Note[]
  onSelNote?: (id: string) => void
  atts?: Attachment[]
  onSelAtt?: (id: string) => void
  state: 'load' | 'ok' | 'err'
  sel: string
  onSel: (id: string) => void
  onCtx?: (id: string, x: number, y: number) => void
  multi?: string[] | null
  barOut?: boolean
  onTog?: (id: string) => void
  onMAct?: (a: string) => void
}) {
  useTx()
  const { locale } = useLocale()
  const [sort, setSort] = useState<Sort>(readSort)
  useEffect(() => {
    const h = (e: Event) => setSort((e as CustomEvent).detail as Sort)
    window.addEventListener('zr-sort', h)
    return () => window.removeEventListener('zr-sort', h)
  }, [])
  const [open, setOpen] = useState<Record<string, boolean>>({})
  // GLIDE-7: sorotan biru meluncur di belakang teks (cara sama dengan zs-nav-pill di Settings)
  const listRef = useRef<HTMLDivElement | null>(null)
  const glideEl = useRef<HTMLDivElement | null>(null)
  const glideSeen = useRef(false)
  const glideSel = useRef<string | null>(null)
  const glideTimer = useRef<number>(0)
  useLayoutEffect(() => {
    const list = listRef.current
    const g = glideEl.current
    if (!list || !g) return
    const many = list.querySelectorAll('.zr-row.sel').length > 1 || !!list.closest('.zr-table.multi')
    const row = props.multi || many ? null : (list.querySelector('.zr-row.sel') as HTMLElement | null)
    if (!row) {
      list.classList.remove('pill-on')
      list.classList.remove('pill-moving')
      window.clearTimeout(glideTimer.current)
      g.style.transition = 'none'
      g.style.opacity = '0'
      glideSeen.current = false
      glideSel.current = null
      return
    }
    const lr = list.getBoundingClientRect()
    const r = row.getBoundingClientRect()
    const top = r.top - lr.top + list.scrollTop - list.clientTop
    const first = !glideSeen.current
    const moved = !first && glideSel.current !== props.sel
    if (first) g.style.transition = 'none'
    g.style.height = r.height + 'px'
    g.style.transform = 'translateY(' + top + 'px)'
    g.style.opacity = '1'
    list.classList.add('pill-on')
    if (moved) {
      list.classList.add('pill-moving')
      window.clearTimeout(glideTimer.current)
      glideTimer.current = window.setTimeout(() => list.classList.remove('pill-moving'), 300)
    }
    if (first) {
      void g.offsetHeight
      g.style.transition = ''
      glideSeen.current = true
    }
    glideSel.current = props.sel
  })
  const [closing, setClosing] = useState<Record<string, boolean>>({})
  const press = useRef(makePress()).current
  const notes = props.notes || []
  const atts = props.atts || []

  // catatan anak yang terpilih (misalnya baru dibuat) membuka induknya
  useEffect(() => {
    const n: { parent: string } | undefined = notes.find((k) => k.id === props.sel) || atts.find((k) => k.id === props.sel)
    if (n && n.parent && !open[n.parent]) setOpen((o) => ({ ...o, [n.parent]: true }))
  }, [props.sel])

  function by(col: Col) {
    const next = { col, asc: sort.col === col ? !sort.asc : true }
    setSort(next)
    window.dispatchEvent(new CustomEvent('zr-sort', { detail: next }))
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* abaikan */
    }
  }

  // NT-8: animasi buka-tutup baris anak. Saat menutup, baris keluar dulu baru dilepas dari daftar.
  const closeTm = useRef<Record<string, number>>({}).current
  useEffect(() => () => Object.keys(closeTm).forEach((k) => window.clearTimeout(closeTm[k])), [])
  function toggleKids(id: string) {
    if (closeTm[id]) return
    if (!open[id]) {
      setOpen((o) => ({ ...o, [id]: true }))
      return
    }
    setClosing((c) => ({ ...c, [id]: true }))
    closeTm[id] = window.setTimeout(() => {
      delete closeTm[id]
      setOpen((o) => ({ ...o, [id]: false }))
      setClosing((c) => ({ ...c, [id]: false }))
    }, 200)
  }
  const kidAnim = (id: string): string => (closing[id] ? ' zr-kout' : ' zr-kin')

  const kids: Record<string, Note[]> = {}
  notes.forEach((n) => {
    if (n.parent) (kids[n.parent] = kids[n.parent] || []).push(n)
  })
  Object.keys(kids).forEach((k) => kids[k].sort((a, b) => a.added - b.added))
  const akids: Record<string, Attachment[]> = {}
  atts.forEach((a) => {
    if (a.parent) (akids[a.parent] = akids[a.parent] || []).push(a)
  })
  Object.keys(akids).forEach((k) => akids[k].sort((a, b) => a.added - b.added))

  const itemTops: Top[] = props.items.map((x) => ({ id: x.id, title: x.title, creator: creatorText(x.author, locale), year: yearOf(x), x }))
  const noteTops: Top[] = notes.filter((n) => !n.parent).map((n) => ({ id: n.id, title: ntTitle(n.html), creator: '', year: '', n }))
  const attTops: Top[] = atts.filter((a) => !a.parent).map((a) => ({ id: a.id, title: a.title, creator: '', year: '', a }))
  const tops = itemTops.concat(noteTops, attTops)
  tops.sort((a, b) => {
    const p = sortKey(sort.col, a, locale)
    const q = sortKey(sort.col, b, locale)
    return cmpTop(p, q, locale, sort.asc)
  })

  const head = (col: Col, label: string) => (
    <button type="button" className={`zr-th ${col}`} aria-sort={sort.col === col ? (sort.asc ? 'ascending' : 'descending') : 'none'} onClick={() => by(col)}>
      <span>{label}</span>
      {sort.col === col && (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <path d={sort.asc ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
        </svg>
      )}
    </button>
  )

  const chev = (id: string, has: boolean) =>
    has ? (
      <span
        className={`zr-tw${open[id] && !closing[id] ? ' open' : ''}`}
        role="button"
        aria-expanded={!!open[id] && !closing[id]}
        aria-label={tr('zrToggleSec')}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation()
          toggleKids(id)
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </span>
    ) : (
      <span className="zr-tw" />
    )

  const attRow = (a: Attachment, anim: string = '', i: number = 0, top: boolean = false) => (
    <button type="button" key={a.id} data-att={a.id} style={{ '--k': i } as CSSProperties} className={`zr-row${props.sel === a.id ? ' sel' : ''}${anim}`} aria-pressed={props.sel === a.id} onClick={() => props.onSelAtt && props.onSelAtt(a.id)}>
      <span className={`zr-c title${top ? '' : ' kid'}`}>
        {top ? <span className="zr-tw" /> : null}
        <svg className="zr-ti nt-aico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={a.kind === 'web' ? 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1' : 'M6 3h8l5 5v13H6zM14 3v5h5'} />
        </svg>
        <span dir="auto">{a.title}</span>
      </span>
      <span className="zr-c creator" />
      <span className="zr-c year" />
    </button>
  )

  const noteRow = (n: Note, kid: boolean, anim: string = '', i: number = 0) => (
    <button type="button" key={n.id} style={{ '--k': i } as CSSProperties} className={`zr-row${props.sel === n.id ? ' sel' : ''}${anim}`} aria-pressed={props.sel === n.id} onClick={() => props.onSelNote && props.onSelNote(n.id)}>
      <span className={`zr-c title${kid ? ' kid' : ''}`}>
        {kid ? null : <span className="zr-tw" />}
        <NoteIcon />
        <span dir="auto">{ntTitle(n.html)}</span>
      </span>
      <span className="zr-c creator" />
      <span className="zr-c year" />
    </button>
  )

  return (
    <div className={`zr-table${props.multi ? ' multi' : ''}${props.multi && props.barOut ? ' leaving' : ''}`}>
      {props.multi && (
        <div className={`zr-msbar${props.barOut ? ' out' : ''}`}>
          <span className="zr-mcnt">{tr('zmsCount', { n: String(props.multi.length) })}</span>
          <button type="button" onClick={() => props.onMAct && props.onMAct('all')}>{tr('zmbSelAll')}</button>
          <button type="button" disabled={!props.multi.length} onClick={() => props.onMAct && props.onMAct('copy')}>{tr('zmbCopy')}</button>
          <button type="button" disabled={!props.multi.length} onClick={() => props.onMAct && props.onMAct('cut')}>{tr('zmbCut')}</button>
          <button type="button" disabled={!props.multi.length} onClick={() => props.onMAct && props.onMAct('del')}>{tr('zmbDelete')}</button>
          <button type="button" onClick={() => props.onMAct && props.onMAct('cancel')}>{tr('zmsCancel')}</button>
        </div>
      )}
      <div className="zr-head">
        {head('title', tr('citeTitle'))}
        {head('creator', tr('citeAuthor'))}
        {head('year', tr('zrColYear'))}
      </div>
      <div className="zr-list" ref={listRef}>
        {tops.map((t) => {
          const x = t.x
          if (!x) return t.a ? attRow(t.a, '', 0, true) : noteRow(t.n as Note, false)
          const ks = kids[x.id] || []
          return (
            <Fragment key={x.id}>
              <button
                type="button"
                className={`zr-row${props.multi ? (props.multi.indexOf(x.id) >= 0 ? ' msel' : '') + (props.barOut && props.sel === x.id ? ' sel' : '') : props.sel === x.id ? ' sel' : ''}`}
                aria-pressed={props.sel === x.id}
                draggable={!!props.qcDrag}
                onDragStart={(e) => (props.qcDrag ? props.qcDrag(e, x.id) : undefined)}
                onPointerDown={(e) => {
                  if (props.qcPrep) props.qcPrep(x.id, e.pointerType, e.shiftKey)
                  press.down(e, (px, py) => (props.onCtx ? props.onCtx(x.id, px, py) : undefined))
                }}
                onPointerMove={press.move}
                onPointerUp={press.end}
                onPointerCancel={press.end}
                onPointerLeave={press.end}
                onContextMenu={(e) => (props.onCtx ? press.menu(e, (px, py) => (props.onCtx ? props.onCtx(x.id, px, py) : undefined)) : undefined)}
                onClick={() => {
                  if (press.took()) return
                  if (props.multi && props.onTog) props.onTog(x.id)
                  else props.onSel(x.id)
                }}
              >
                <span className="zr-c title">
                  {chev(x.id, ks.length + (akids[x.id] || []).length > 0)}
                  <TypeIcon type={x.type} label={zlabel('t', ZID[x.type] || x.type, locale)} />
                  <span dir="auto">{x.title}</span>
                </span>
                <span className="zr-c creator" dir="auto">{t.creator}</span>
                <span className="zr-c year">{t.year}</span>
              </button>
              {open[x.id] && ks.map((n, i) => noteRow(n, true, kidAnim(x.id), i))}
              {open[x.id] && (akids[x.id] || []).map((a, i) => attRow(a, kidAnim(x.id), ks.length + i))}
            </Fragment>
          )
        })}
        {props.state === 'err' && <div className="zr-note">{tr('refLoadFail')}</div>}
        {props.state === 'ok' && !tops.length && <div className="zr-note">{tr('refEmpty')}</div>}
        <div className="zr-glide" ref={glideEl} aria-hidden="true" />
      </div>
    </div>
  )
}
