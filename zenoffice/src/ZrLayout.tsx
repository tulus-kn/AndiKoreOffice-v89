import { tyIco } from './zrTypeIcons'
import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { tr, useTx } from './tx'
import { loadRefs, saveRefs, newId, type RefItem } from './refStore'
import { pushConnectorLibrary } from './zotLibPush' // ZLIB-1
import { takeConnectorRaw, parseSaveItems, connDedupe, connectorNotify, takeConnectorUpdates, pushConnectorTargets, type ConnIn } from './zotConnect' // ZCONN-5
import { loadMeta, saveMeta, emptyMeta, gcMeta, autoPurge, itemMeta, setItemMeta, trashItem, restoreItem, purgeTrash, type Meta, type Tag } from './refMeta'
import { ZrCollections, walk } from './ZrCollections'
import { readTrashDays, readAutoRename, readOpenWith, readAutoTag } from './zrPrefs' // ZTRASH1, ZREN1, ZOPEN1, ZTAG1
import { ZrMenu } from './ZrMenu'
import { ZrCtx, type CtxItem } from './ZrCtx'
import { ZrReport } from './ZrReport'
import { ZrExport } from './ZrExport'
import { ZrBib } from './ZrBib'
import { ZrRtfScan } from './ZrRtfScan' // ZRTF-1
import { ZrAbout } from './ZrAbout' // ZAB-1
import { ZrIdent } from './ZrIdent'
import { ZrImport } from './ZrImport'
import { saveNative } from './nativeSave'
import { nativeFilesOk } from './nativeFiles'
import { toCslJson } from './refExport'
import { pdfIdent } from './zrPdfId'
import { zsToast } from './zsToast'
import { qcCopy, qcPrep, qcPeek, qcFallback, qcDragSet, qcSettings, type QcKind } from './zrQc'
import { zlabel } from './refSchemaL'
import { ZTYPES } from './refSchema'
import { fromZ } from './zrFields'
import { useLocale } from './i18n'
import { matches, readMode, saveMode, type SMode } from './zrSearch'
import { applySort, readSortS, type SortS } from './zrSort'
// MBAR-SUB: daftar turunan koleksi, dipakai penyaring tampilan
const ZR_SUB: { on: boolean; map: Record<string, string[]> } = { on: false, map: {} }
import { ZrTags, tagPool, readFlag, saveFlag } from './ZrTags'
import { ZrPick } from './ZrPick'
import { ZrDialog, type ZrDlg } from './ZrDialog'
import { ZrLogin } from './ZrLogin'
import './zsBidi' // ZBIDI1
import { ZcTutorial } from './ZcTutorial'
import { getAccount } from './zotLogin'
import { runSync } from './zotRun'
import { planPush } from './zotPush'
import { sendPush } from './zotSend'
import { getApiKey } from './zotApi'
import { saveSync } from './zotSync'
import { takeInbox, inboxAck } from './zrInbox' // ZINB-1
import type { ApplyOut } from './zotApply'
import { NtEditor } from './NtEditor'
import { NtAttInfo } from './NtAttInfo'
import { readPath as ntReadPath } from './nativeFiles'
import { setPendingDoc as ntPending } from './pendingDoc'
import { ntNew, ntMatch, ntNewAtt } from './ntNotes'
import { ZrItems } from './ZrItems'
import { ZrInfo } from './ZrInfo'
import { attStore, attRemove, attSweep, attAutoRename } from './zrAttach'
import { zoShareDialog } from './zoShare' // ZOPEN2

// ZUI-2: kerangka tiga panel. Isi panel menyusul di ZUI-3 sampai ZUI-5.
type Mode = 'wide' | 'mid' | 'narrow'
type Side = 'left' | 'right'
type Sizes = Record<Side, number>

const KEY = 'oo-web-local-zr-sizes'
const LIMIT: Record<Side, [number, number]> = { left: [160, 360], right: [260, 520] }
const DEF: Sizes = { left: 220, right: 340 }

// ZUI-9: apakah item masuk tampilan (My Library, Recently Read, Unfiled Items, atau satu koleksi)
function inView(v: string, x: RefItem, m: Meta): boolean {
  const im = itemMeta(m, x.id)
  if (v === 'recent') return im.lastRead > 0
  if (v === 'unfiled') return im.colls.length === 0
  if (v.indexOf('c:') === 0) {
    const cid = v.slice(2)
    if (im.colls.indexOf(cid) >= 0) return true
    const ds = ZR_SUB.on ? ZR_SUB.map[cid] : undefined
    return !!ds && ds.some((d) => im.colls.indexOf(d) >= 0)
  }
  return true
}

const SORTI = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 5v14M4 16l3 3 3-3M17 19V5M14 8l3-3 3 3" />
  </svg>
)

const MAG = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="M15 15l5 5" />
  </svg>
)

const CHV = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
)

const MBICO = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
)

const NEWI = (
  <svg width="26" height="20" viewBox="0 0 30 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 3h8l5 5v4M5 3v16h6M13 3v5h5M17 17h6M20 14v6" />
    <path d="M25 9l2 2 2-2" />
  </svg>
)

const DOTS = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="5" cy="12" r="1.8" />
    <circle cx="12" cy="12" r="1.8" />
    <circle cx="19" cy="12" r="1.8" />
  </svg>
)

const NEWC = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <path d="M12 10v4M10 12h4" />
  </svg>
)

function clamp(side: Side, v: number): number {
  return Math.min(LIMIT[side][1], Math.max(LIMIT[side][0], v))
}

function readSizes(): Sizes {
  try {
    const d = JSON.parse(window.localStorage.getItem(KEY) || '{}')
    return { left: clamp('left', Number(d.left) || DEF.left), right: clamp('right', Number(d.right) || DEF.right) }
  } catch {
    return DEF
  }
}

function modeOf(w: number): Mode {
  return w >= 1100 ? 'wide' : w >= 700 ? 'mid' : 'narrow'
}

export function ZrLayout(props: { onLegacy: () => void; navigate: (to: string) => void }) {
  const [expIt, setExpIt] = useState<RefItem | null>(null) // ZEXP-1: popup Export Item
  const [rtfOpen, setRtfOpen] = useState(false) // ZRTF-1: dialog RTF Scan
  const [aboutOpen, setAboutOpen] = useState(false) // ZAB-1
  const [bibIt, setBibIt] = useState<RefItem | null>(null) // ZBIB-1: popup Create Bibliography
  const [impMode, setImpMode] = useState<'' | 'file' | 'clip'>('')
  const [idOpen, setIdOpen] = useState(false) // ZID-1: popup Add Item(s) by Identifier
  useTx()
  const { locale } = useLocale()
  const root = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<Mode>(() => modeOf(window.innerWidth))
  const [sizes, setSizes] = useState<Sizes>(readSizes)
  // MBAR-9: ukuran font daftar (7 tingkat, 2 = 100%)
  const FSM = [0.8, 0.9, 1, 1.1, 1.2, 1.35, 1.5]
  const [fsi, setFsi] = useState<number>(() => {
    try {
      const s = window.localStorage.getItem('oo-web-local-zr-fs')
      if (s === null) return 2
      const v = Number(s)
      return Number.isInteger(v) && v >= 0 && v <= 6 ? v : 2
    } catch {
      return 2
    }
  })
  function chFs(i: number) {
    const n = Math.max(0, Math.min(6, i))
    setFsi(n)
    try {
      window.localStorage.setItem('oo-web-local-zr-fs', String(n))
    } catch {
      /* abaikan */
    }
  }
  useEffect(() => {
    if (root.current) root.current.style.setProperty('--zr-fsm', String(FSM[fsi]))
  }, [fsi])
  // MBAR-7: kepadatan daftar (Compact atau Comfortable)
  const [dens, setDens] = useState<'compact' | 'comfort'>(() => {
    try {
      return window.localStorage.getItem('oo-web-local-zr-dens') === 'compact' ? 'compact' : 'comfort'
    } catch {
      return 'comfort'
    }
  })
  // MBAR-12: tampil atau sembunyi Collections Pane (mode lebar)
  const [hideC, setHideC] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('oo-web-local-zr-pane-c') === '0'
    } catch {
      return false
    }
  })
  const [paneT, setPaneT] = useState(false)
  const paneTm = useRef(0)
  function chPaneC(show: boolean) {
    window.clearTimeout(paneTm.current)
    setPaneT(true)
    setHideC(!show)
    try {
      window.localStorage.setItem('oo-web-local-zr-pane-c', show ? '1' : '0')
    } catch {
      /* abaikan */
    }
    paneTm.current = window.setTimeout(() => setPaneT(false), 320)
  }
  // MBAR-13: tampil atau sembunyi Item Pane (mode lebar dan menengah)
  const [hideI, setHideI] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('oo-web-local-zr-pane-i') === '0'
    } catch {
      return false
    }
  })
  function chPaneI(show: boolean) {
    window.clearTimeout(paneTm.current)
    setPaneT(true)
    setHideI(!show)
    try {
      window.localStorage.setItem('oo-web-local-zr-pane-i', show ? '1' : '0')
    } catch {
      /* abaikan */
    }
    paneTm.current = window.setTimeout(() => setPaneT(false), 320)
  }
  // MBAR-14: tampil atau sembunyi Tag Selector
  const [hideT, setHideT] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('oo-web-local-zr-pane-t') === '0'
    } catch {
      return false
    }
  })
  function chPaneT(show: boolean) {
    window.clearTimeout(paneTm.current)
    setPaneT(true)
    setHideT(!show)
    try {
      window.localStorage.setItem('oo-web-local-zr-pane-t', show ? '1' : '0')
    } catch {
      /* abaikan */
    }
    paneTm.current = window.setTimeout(() => setPaneT(false), 320)
  }
  // MBAR-15: tata letak Standard atau Stacked (mode lebar)
  const [stack, setStack] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('oo-web-local-zr-layout') === 'stack'
    } catch {
      return false
    }
  })
  const [layT, setLayT] = useState(false)
  const layTm = useRef(0)
  function chLay(st: boolean) {
    if (st === stack) return
    window.clearTimeout(layTm.current)
    setLayT(true)
    setStack(st)
    try {
      window.localStorage.setItem('oo-web-local-zr-layout', st ? 'stack' : 'std')
    } catch {
      /* abaikan */
    }
    layTm.current = window.setTimeout(() => setLayT(false), 300)
  }
  function chDens(v: 'compact' | 'comfort') {
    setDens(v)
    try {
      window.localStorage.setItem('oo-web-local-zr-dens', v)
    } catch {
      /* abaikan */
    }
  }
  const [drawer, setDrawer] = useState(false)
  const drag = useRef<{ side: Side; x: number; w: number } | null>(null)
  const [items, setItems] = useState<RefItem[]>([])
  const [state, setState] = useState<'load' | 'ok' | 'err'>('load')
  const [sel, setSel] = useState('')
  // ZMS-1: mode pilih banyak item
  const [multi, setMulti] = useState<string[] | null>(null)
  const [barOut, setBarOut] = useState(false)
  const mTok = useRef(0)
  const clipRef = useRef<{ items: RefItem[] } | null>(null)
  const [sheet, setSheet] = useState(false)

  // ZUI-9: koleksi, sampah, dan data tambahan (zenref-meta.json)
  const [meta, setMeta] = useState<Meta>(emptyMeta)
  const metaRef = useRef(meta)
  metaRef.current = meta
  const metaOk = useRef(false)
  const [view, setView] = useState('lib')
  const [dlg, setDlg] = useState<ZrDlg | null>(null)
  const [zl, setZl] = useState<'' | 'prompt' | 'settings'>('')
  const [zcOpen, setZcOpen] = useState(false)
  const [sy, setSy] = useState<{ msg: string; err: boolean; busy: boolean; out: boolean } | null>(null)
  const syTm = useRef(0)
  const syncing = useRef(false)
  useEffect(() => () => window.clearTimeout(syTm.current), [])
  const [failM, setFailM] = useState(false)
  const [ctx, setCtx] = useState<{ k: string; id: string; x: number; y: number } | null>(null)
  const [rep, setRep] = useState<RefItem | null>(null)
  const trashItems = meta.trash.map((e) => e.item)
  // ZUI-14: Filter Collections
  const [fc, setFc] = useState<'' | 'in' | 'out'>('')
  const [fq, setFq] = useState('')
  const fcRef = useRef<HTMLInputElement>(null)
  // ZUI-13: kotak cari
  const [q, setQ] = useState('')
  const [smode, setSmode] = useState<SMode>(readMode)
  const [sortS, setSortS] = useState<SortS>(readSortS)
  const [subColl, setSubColl] = useState<boolean>(() => {
    try {
      return localStorage.getItem('oo-web-local-zr-sub') === '1'
    } catch {
      return false
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem('oo-web-local-zr-sub', subColl ? '1' : '0')
    } catch {
      /* abaikan */
    }
  }, [subColl])
  // MBAR-COLS: kolom yang disembunyikan, tersimpan di perangkat
  const [hidCols, setHidCols] = useState<string[]>(() => {
    try {
      const v = JSON.parse(localStorage.getItem('oo-web-local-zr-cols') || '[]')
      return Array.isArray(v) ? v.filter((x: string) => x === 'creator' || x === 'year') : []
    } catch {
      return []
    }
  })
  useEffect(() => {
    document.documentElement.setAttribute('data-zr-hide', hidCols.join(' '))
    try {
      localStorage.setItem('oo-web-local-zr-cols', JSON.stringify(hidCols))
    } catch {
      /* abaikan */
    }
  }, [hidCols])
  useEffect(() => {
    const h = (e: Event) => setSortS((e as CustomEvent).detail as SortS)
    window.addEventListener('zr-sort', h)
    return () => window.removeEventListener('zr-sort', h)
  }, [])
  const base = view === 'trash' ? trashItems : items.filter((x) => inView(view, x, meta))
  // ZUI-17: panel tag. Tag terpilih menyaring daftar; pencarian ikut membaca tag.
  const [tagSel, setTagSel] = useState<string[]>([])
  const [pickFor, setPickFor] = useState('') // ZUI-19: id item yang sedang memilih Related
  const [tagAuto, setTagAuto] = useState<boolean>(() => readFlag('auto', true))
  const [tagAll, setTagAll] = useState<boolean>(() => readFlag('all', false))
  const tagList = tagPool(tagAll ? items : base, meta, tagAuto)
  const tagEff = tagSel.filter((t) => tagList.some((g) => g.t === t))
  const tagsOf = (x: RefItem): string[] => itemMeta(meta, x.id).tags.map((g) => g.t)
  ZR_SUB.on = subColl
  ZR_SUB.map = {}
  if (subColl) {
    const ch: Record<string, string[]> = {}
    meta.collections.forEach((c) => {
      const p = c.parent
      if (!c.deleted && p) (ch[p] = ch[p] || []).push(c.id)
    })
    const dd = (id: string, acc: string[]): string[] => {
      ;(ch[id] || []).forEach((k) => {
        if (acc.indexOf(k) >= 0) return
        acc.push(k)
        dd(k, acc)
      })
      return acc
    }
    meta.collections.forEach((c) => {
      ZR_SUB.map[c.id] = dd(c.id, [])
    })
  }
  const tagged = tagEff.length
    ? base.filter((x) => {
        const ts = tagsOf(x)
        return tagEff.every((t) => ts.indexOf(t) >= 0)
      })
    : base
  const shown = q.trim() ? tagged.filter((x) => matches(x, q, smode, tagsOf(x))) : tagged
  const tagAutoN = tagPool(items, meta, true).filter((g) => g.auto).length
  function tagCommit(next: Meta) {
    if (!metaOk.current) return
    const prev = metaRef.current
    setMeta(next)
    saveMeta(next).catch(() => {
      setMeta(prev)
      setFailM(true)
    })
  }
  function tagDelAuto() {
    if (!tagAutoN || !window.confirm(tr('zrDelAutoAsk').replace('{n}', String(tagAutoN)))) return
    const m = metaRef.current
    const nx: Meta['items'] = {}
    Object.keys(m.items).forEach((id) => {
      nx[id] = { ...m.items[id], tags: m.items[id].tags.filter((g) => !g.auto) }
    })
    tagCommit({ ...m, items: nx })
  }
  // ZUI-18: tag dan keanggotaan koleksi item terpilih (seksi di panel kanan)
  // ZUI-19: Related dua arah (A terkait B berarti B terkait A)
  function relMeta(m0: Meta, a: string, ids: string[], on: boolean): Meta {
    let m = m0
    const one = (p: string, q: string) => {
      const cur = itemMeta(m, p).related
      m = setItemMeta(m, p, { related: on ? (cur.indexOf(q) >= 0 ? cur : cur.concat([q])) : cur.filter((r) => r !== q) })
    }
    ids.forEach((b) => {
      one(a, b)
      one(b, a)
    })
    return m
  }
  const pickOpts: { v: string; label: string }[] = [{ v: 'lib', label: tr('zrMyLibrary') }]
    .concat(walk(meta.collections, null).map((r) => ({ v: 'c:' + r.c.id, label: '\u00a0\u00a0'.repeat(r.depth) + r.c.name })))
    .concat([{ v: 'recent', label: tr('zrRecentlyRead') }, { v: 'unfiled', label: tr('zrUnfiled') }])
  function infoProps(id: string) {
    const im = itemMeta(meta, id)
    return {
      tags: im.tags,
      onTags: (list: Tag[]) => tagCommit(setItemMeta(metaRef.current, id, { tags: list })),
      colls: meta.collections,
      inColls: im.colls,
      onColls: (ids: string[]) => tagCommit(setItemMeta(metaRef.current, id, { colls: ids })),
      related: im.related.map((rid) => items.find((x) => x.id === rid)).filter((x): x is RefItem => !!x),
      onRelOpen: () => setPickFor(id),
      onRelDel: (rid: string) => tagCommit(relMeta(metaRef.current, id, [rid], false)),
      notes: meta.notes.filter((n) => n.parent === id && !n.deleted).sort((a, b) => a.added - b.added),
      onNoteAdd: () => addNote(id),
      onNoteOpen: pickNote,
      onNoteDel: delNote,
      atts: meta.attachments.filter((a) => a.parent === id && !a.deleted).sort((a, b) => a.added - b.added),
      onAttAdd: (x: number, y: number) => ctxOpen('newatt', id, x, y),
      onAttOpen: pickAtt,
      onAttDel: delAtt
    }
  }
  // NT-1: catatan (meta.notes). Catatan mandiri tampil di My Library; catatan anak di bawah item induknya.
  const curNote = meta.notes.find((n) => n.id === sel && !n.deleted)
  const noteRows = meta.notes.filter((n) => !n.deleted && (n.parent ? shown.some((x) => x.id === n.parent) : view === 'lib' && !tagEff.length && ntMatch(n, q)))
  function addNote(parent: string) {
    if (!metaOk.current) {
      setFailM(true)
      return
    }
    const m = metaRef.current
    const n = ntNew(parent)
    if (!parent) {
      setQ('')
      setTagSel([])
      if (view !== 'lib') goView('lib')
    }
    putMeta({ ...m, notes: [...m.notes, n] })
    setSel(n.id)
  }
  function pickNote(id: string) {
    setSel(id)
  }
  function saveNote(id: string, html: string) {
    const m = metaRef.current
    if (!m.notes.some((n) => n.id === id)) return
    putMeta({ ...m, notes: m.notes.map((n) => (n.id === id ? { ...n, html, modified: Date.now() } : n)) })
  }
  function delNote(id: string) {
    const m = metaRef.current
    putMeta({ ...m, notes: m.notes.map((n) => (n.id === id ? { ...n, deleted: Date.now() } : n)) })
    if (sel === id) setSel('')
  }
  // NT-2: lampiran (meta.attachments). Tautan web dulu; berkas menyusul di patch berikutnya.
  const curAtt = meta.attachments.find((a) => a.id === sel && !a.deleted)
  // ZID-2: lampiran mandiri (tanpa induk) tampil di My Library tanpa filter tag, dan ikut pencarian judul.
  const attRows = meta.attachments.filter((a) => !a.deleted && (a.parent ? shown.some((x) => x.id === a.parent) : view === 'lib' && !tagEff.length && (!q.trim() || a.title.toLowerCase().indexOf(q.trim().toLowerCase()) >= 0)))
  function addWeb(parent: string) {
    setDlg({
      kind: 'link',
      title: tr('zrAttWeb'),
      ok: tr('ntOk'),
      onOk: (url, title) => {
        if (!metaOk.current) {
          setFailM(true)
          return
        }
        const m = metaRef.current
        const a = ntNewAtt(parent, url, title)
        putMeta({ ...m, attachments: [...m.attachments, a] })
        setSel(a.id)
      }
    })
  }
  // NT-3: lampiran berkas. Dipilih lewat FilePicker sendiri, disalin ke Documents/ZenOffice/ZenRef/<id>/.
  function addFile(parent: string) {
    import('./FilePicker')
      .then((m) =>
        m.showFilePicker(() => {}, {
          onPick: (f: File) => {
            void attachFile(parent, f)
          }
        })
      )
      .catch((e) => {
        console.warn('NT-3 picker', e)
        setFail(true)
      })
  }
  async function attachFile(parent: string, f: File) {
    if (!metaOk.current) {
      setFailM(true)
      return
    }
    try {
      // ZID-3: Add File mandiri untuk PDF mencoba mengenali DOI/ISBN dulu; hasilnya jadi item induk, PDF jadi anaknya.
      let hit: Awaited<ReturnType<typeof pdfIdent>> | null = null
      if (!parent && /\.pdf$/i.test(f.name)) hit = await pdfIdent(f, itemsRef.current)
      const par = parent || (hit && hit.kind === 'new' ? hit.item.id : hit && hit.kind === 'dup' ? hit.id : '')
      let a = await attStore(par, f)
      if (par && readAutoRename()) { // ZREN1
        const pit = hit && hit.kind === 'new' ? hit.item : itemsRef.current.find((x) => x.id === par)
        if (pit) a = await attAutoRename(a, pit)
      }
      if (hit && hit.kind === 'new') await addIdent([hit.item])
      if (hit && hit.kind === 'dup') zsToast(tr('zidPdfDup'))
      if (hit && hit.kind === 'none') zsToast(tr('zidPdfNoId'))
      if (hit && hit.kind === 'fail') zsToast(tr('zidPdfFail'))
      if (!par) {
        setQ('')
        setTagSel([])
        if (view !== 'lib') goView('lib')
      }
      const m = metaRef.current
      putMeta({ ...m, attachments: [...m.attachments, a] })
      setSel(par || a.id)
    } catch (e) {
      console.warn('NT-3 attach', e)
      setFail(true)
    }
  }
  // NT-4: buka lampiran berkas di editor (PDF memakai PDF buatan sendiri). Tidak dimasukkan ke recent beranda.
  const OPEN_EXT = ['pdf', 'docx', 'doc', 'odt', 'rtf', 'xlsx', 'xls', 'ods', 'csv', 'pptx', 'ppt', 'odp']
  const attExt = (p: string): string => (p.lastIndexOf('.') >= 0 ? p.slice(p.lastIndexOf('.') + 1).toLowerCase() : '')
  async function openAtt(id: string) {
    const a = metaRef.current.attachments.find((x) => x.id === id)
    if (!a || a.kind !== 'file') return
    const ext = attExt(a.path)
    const viaApp = OPEN_EXT.indexOf(ext) < 0 || readOpenWith() === 'external' // ZOPEN1
    try {
      const buffer = await ntReadPath(a.path)
      if (viaApp) {
        zoShareDialog({ name: a.path.slice(a.path.lastIndexOf('/') + 1), ext, types: [{ ext, label: ext.toUpperCase() }], getBuffer: async () => buffer }) // ZOPEN2
        return
      }
      ntPending({ title: a.title, fileType: ext, buffer, ephemeral: true, path: a.path })
      props.navigate('/editor?open=' + ext)
    } catch (e) {
      console.warn('NT-4 open', e)
      setFail(true)
    }
  }
  function pickAtt(id: string) {
    setSel(id)
  }
  // NT-5: hapus lampiran. Lampiran berkas: berkasnya ikut dihapus (setelah konfirmasi). Kalau berkas gagal dihapus, lampiran tetap ada.
  function delAtt(id: string) {
    const a0 = metaRef.current.attachments.find((x) => x.id === id)
    if (!a0) return
    if (a0.kind !== 'file') {
      void doDelAtt(id)
      return
    }
    setDlg({ kind: 'ask', title: tr('ntDelAtt'), msg: tr('ntDelAttQ'), ok: tr('zrDelete'), onOk: () => void doDelAtt(id) })
  }
  async function doDelAtt(id: string) {
    const a = metaRef.current.attachments.find((x) => x.id === id)
    if (!a) return
    if (a.kind === 'file' && a.path) {
      try {
        await attRemove(a.path)
      } catch (e) {
        console.warn('NT-5 hapus berkas', e)
        setFail(true)
        return
      }
    }
    // NT-7: animasi keluar dulu, baru dihapus dari data
    document.querySelectorAll('[data-att="' + id + '"]').forEach((el) => el.classList.add('nt-out'))
    await new Promise<void>((r) => window.setTimeout(r, 180))
    const m = metaRef.current
    putMeta({ ...m, attachments: m.attachments.filter((x) => x.id !== id) })
    if (sel === id) setSel('')
  }
  // NT-5: ganti nama lampiran = ubah judulnya di ZenRef. Nama berkas di penyimpanan tidak berubah.
  function renAtt(id: string) {
    const a = metaRef.current.attachments.find((x) => x.id === id)
    if (!a) return
    setDlg({
      kind: 'name',
      title: tr('ntRenAtt'),
      ok: tr('ntOk'),
      name: a.title,
      onOk: (name: string) => {
        if (!metaOk.current) {
          setFailM(true)
          return
        }
        const m = metaRef.current
        putMeta({ ...m, attachments: m.attachments.map((x) => (x.id === id ? { ...x, title: name } : x)) })
      }
    })
  }
  // NT-5: sekali saat ZenRef dibuka, hapus folder lampiran yatim (lampiran sudah dihapus atau item dibuang permanen).
  // Dilewati kalau meta belum dimuat dengan benar atau belum punya lampiran sama sekali.
  const attSwept = useRef(false)
  useEffect(() => {
    if (attSwept.current || !metaOk.current || meta.attachments.length === 0) return
    attSwept.current = true
    const keep = new Set(meta.attachments.filter((a) => !a.deleted).map((a) => a.id))
    void attSweep(keep).catch((e) => console.warn('NT-5 sweep', e))
  }, [meta])
  const smLabel = smode === 'tcy' ? tr('zrSearchTcy') : smode === 'all' ? tr('zrSearchAll') : tr('zrSearchEvery')
  const cur = shown.find((x) => x.id === sel)

  // ZUI-10: animasi ganti tampilan (daftar tengah) dan ganti item (panel kanan). Dilewati saat pertama muncul.
  const animOn = useRef(false)
  // ZQC-6: Quick Copy. Ctrl+Shift+C salin daftar pustaka, Ctrl+Shift+A salin sitasi, seret baris item (mouse) ke program lain.
  const [qcMouse, setQcMouse] = useState(false)
  const qcPtr = useRef('')
  const qcRun = useRef<(k: QcKind) => void>(() => undefined)
  qcRun.current = (k: QcKind) => {
    const its = qcPick(mIds())
    if (!its.length) return
    qcCopy(its, k)
      .then(() => zsToast(tr('zeCopied')))
      .catch((e) => {
        console.warn('ZQC copy', e)
        zsToast(tr('zeCopyFail'))
      })
  }
  function qcPick(ids: string[]): typeof shown {
    return ids.map((i) => shown.find((x) => x.id === i)).filter((x) => !!x) as typeof shown
  }
  function qcPrepFor(id: string, pt: string, shift: boolean) {
    if (pt !== 'mouse') return
    const cur = mIds()
    const its = qcPick(cur.indexOf(id) >= 0 ? cur : [id])
    if (!its.length || its.length > qcSettings().lim) return
    qcPrep(its, shift ? 'cite' : 'bib').catch(() => undefined)
  }
  function qcDrag(e: any, id: string) {
    const cur = mIds()
    const its = qcPick(cur.indexOf(id) >= 0 ? cur : [id])
    const s = qcSettings()
    if (qcPtr.current !== 'mouse' || !its.length || its.length > s.lim) {
      e.preventDefault()
      return
    }
    const k: QcKind = e.shiftKey ? 'cite' : 'bib'
    qcDragSet(e.dataTransfer, qcPeek(its, k) || qcFallback(its), s.html)
  }
  useEffect(() => {
    const d = (e: PointerEvent) => {
      qcPtr.current = e.pointerType
      setQcMouse(e.pointerType === 'mouse')
    }
    window.addEventListener('pointerdown', d, true)
    return () => window.removeEventListener('pointerdown', d, true)
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || !e.shiftKey || e.altKey) return
      const c = e.key.toLowerCase()
      if (c !== 'c' && c !== 'a') return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      const root = document.querySelector('.zr')
      if (!root || root.getClientRects().length === 0) return
      if (document.querySelector('.zr-dlg')) return
      e.preventDefault()
      qcRun.current(c === 'a' ? 'cite' : 'bib')
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    if (!animOn.current) return
    const l = document.querySelector('.zr .zr-mid .zr-list') as HTMLElement | null
    const s = document.documentElement.dir === 'rtl' ? -1 : 1
    if (l && l.animate) l.animate([{ opacity: 0, transform: 'translateX(' + 18 * s + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.25,1)' })
  }, [view])
  useEffect(() => {
    if (!animOn.current) return
    const r = document.querySelector('.zr .zr-right') as HTMLElement | null
    const k = r ? (r.firstElementChild as HTMLElement | null) : null
    if (k && k.animate) k.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.9,.25,1)' })
  }, [sel])
  useEffect(() => {
    animOn.current = true
  }, [])

  function pick(id: string) {
    setSel(id)
    if (view === 'trash') return
    if (mode === 'narrow') setSheet(true)
    const m = metaRef.current
    if (metaOk.current && Date.now() - itemMeta(m, id).lastRead > 30000) putMeta(setItemMeta(m, id, { lastRead: Date.now() }))
  }

  const itemsRef = useRef(items)
  itemsRef.current = items
  useEffect(() => { // ZLIB-1
    const t = window.setTimeout(() => pushConnectorLibrary(items), 1500)
    return () => window.clearTimeout(t)
  }, [items])
  const [fail, setFail] = useState(false)

  useEffect(() => {
    if (!fail) return
    const tm = setTimeout(() => setFail(false), 4500)
    return () => clearTimeout(tm)
  }, [fail])

  useEffect(() => {
    if (!failM) return
    const tm = setTimeout(() => setFailM(false), 4500)
    return () => clearTimeout(tm)
  }, [failM])

  // ZCONN-13: koleksi tujuan connector (koleksi yang sedang dibuka + daftar pilihan di popup)
  const connCollRef = useRef('')
  useEffect(() => {
    const cs = meta.collections.filter((c) => !c.deleted)
    const sel = cs.find((c) => 'c:' + c.id === view)
    connCollRef.current = sel ? sel.id : ''
    const ids = new Set(cs.map((c) => c.id))
    const kids = (p: string) => cs.filter((c) => (p === '' ? !c.parent || !ids.has(c.parent) : c.parent === p))
    const targets: { id: string; name: string; filesEditable: boolean; level: number }[] = [
      { id: 'L1', name: 'ZenRef', filesEditable: false, level: 0 }
    ]
    const walk = (p: string, level: number) => {
      if (level > 8) return
      kids(p)
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach((c) => {
          targets.push({ id: 'C' + c.id, name: c.name, filesEditable: false, level })
          walk(c.id, level + 1)
        })
    }
    walk('', 1)
    pushConnectorTargets(
      JSON.stringify({
        libraryID: 1,
        libraryName: 'ZenRef',
        libraryEditable: true,
        filesEditable: false,
        editable: true,
        id: sel ? sel.id : null,
        name: sel ? sel.name : 'ZenRef',
        targets
      })
    ).catch(() => undefined)
  }, [meta.collections, view])

  // ZCONN-5: item dari Zotero Connector (antrean native) masuk ke pustaka
  useEffect(() => {
    let on = true
    let busy = false
    let pending: ConnIn[] = []
    let failNotified = false // ZCONN-8
    const sess: Record<string, string[]> = {}
    let pendUp: { sid: string; target: string; tags: string; tries: number }[] = []
    const addBatch = async (batch: ConnIn[]): Promise<boolean> => {
      const prevI = itemsRef.current
      const first = batch.length > 0 ? batch[0].zin.item.title : ''
      batch = connDedupe(batch, prevI) // ZCONN-6
      if (batch.length === 0) {
        connectorNotify('Sudah ada di ZenRef, dilewati', first)
        return true
      }
      const label = batch[0].zin.item.title + (batch.length > 1 ? ' (+' + (batch.length - 1) + ' lainnya)' : '')
      const prevM = metaRef.current
      const im: Record<string, any> = { ...prevM.items }
      batch.forEach((b) => {
        im[b.zin.item.id] = { tags: readAutoTag() ? b.zin.tags : b.zin.tags.filter((g) => !g.auto), colls: (() => { const pc = b.collId && prevM.collections.some((c) => c.id === b.collId && !c.deleted) ? b.collId : connCollRef.current; return pc ? [pc] : [] })(), related: [], lastRead: 0, pub: false, modified: 0 }
      })
      const nm: Meta = { ...prevM, items: im }
      const ni = batch.map((b) => b.zin.item).concat(prevI)
      metaRef.current = nm
      setMeta(nm)
      itemsRef.current = ni
      setItems(ni)
      try {
        await saveRefs(ni)
        await saveMeta(nm)
        batch.forEach((b) => {
          if (b.sessionID) sess[b.sessionID] = (sess[b.sessionID] || []).concat(b.zin.item.id)
        })
        failNotified = false
        connectorNotify('Tersimpan di ZenRef', label)
        return true
      } catch (e) {
        console.warn('ZCONN-5 simpan', e)
        if (!failNotified) {
          failNotified = true
          connectorNotify('Gagal menyimpan ke ZenRef', label + ' - dicoba lagi otomatis')
        }
        metaRef.current = prevM
        setMeta(prevM)
        itemsRef.current = prevI
        setItems(prevI)
        saveRefs(prevI).catch(() => undefined)
        return false
      }
    }
    // ZCONN-13: updateSession dari popup connector (pindah koleksi, tambah tag)
    const applyUpdates = async () => {
      const raws = await takeConnectorUpdates()
      raws.forEach((r) => {
        try {
          const j = JSON.parse(r)
          pendUp.push({ sid: String(j.sessionID || ''), target: String(j.target || ''), tags: String(j.tags || ''), tries: 0 })
        } catch {
          /* abaikan */
        }
      })
      if (pendUp.length === 0) return
      const keep: { sid: string; target: string; tags: string; tries: number }[] = []
      const prevM = metaRef.current
      let im = prevM.items
      let changed = false
      pendUp.forEach((u) => {
        const ids = sess[u.sid]
        if (!ids || ids.length === 0) {
          u.tries += 1
          if (u.tries < 30) keep.push(u)
          return
        }
        const cid = u.target.charAt(0) === 'C' ? u.target.slice(1) : ''
        const okColl = cid !== '' && prevM.collections.some((c) => c.id === cid && !c.deleted)
        const tg = u.tags.split(',').map((x) => x.trim()).filter(Boolean)
        if (!changed) {
          im = { ...im }
          changed = true
        }
        ids.forEach((id) => {
          const cur = im[id]
          if (!cur) return
          const have = new Set(cur.tags.map((x) => x.t))
          const add = tg.filter((x) => !have.has(x)).map((x) => ({ t: x, auto: false }))
          im[id] = { ...cur, colls: u.target !== '' ? (okColl ? [cid] : []) : cur.colls, tags: cur.tags.concat(add) }
        })
      })
      pendUp = keep
      if (!changed) return
      const nm: Meta = { ...prevM, items: im }
      metaRef.current = nm
      setMeta(nm)
      try {
        await saveMeta(nm)
      } catch (e) {
        console.warn('ZCONN-13 simpan', e)
        metaRef.current = prevM
        setMeta(prevM)
      }
    }
    const tick = async () => {
      if (metaOk.current) { // ZALIVE-1
        try { window.localStorage.setItem('oo-web-local-zr-alive', String(Date.now())) } catch { /* dibiarkan */ }
      }
      if (busy || !metaOk.current) return
      busy = true
      try {
        const raws = (await takeConnectorRaw()).concat(takeInbox()) // ZINB-1
        raws.forEach((r) => {
          pending = pending.concat(parseSaveItems(r))
        })
        if (pending.length > 0) {
          const ok = await addBatch(pending)
          if (ok) {
            pending = []
            inboxAck() // ZINB-1
          }
        }
        await applyUpdates()
      } finally {
        busy = false
      }
    }
    const t = window.setInterval(() => {
      if (on) tick().catch(() => undefined)
    }, 2000)
    return () => {
      on = false
      window.clearInterval(t)
    }
  }, [])

  function change(next: RefItem) {
    const prev = itemsRef.current
    const list = prev.map((x) => (x.id === next.id ? next : x))
    itemsRef.current = list
    setItems(list)
    saveRefs(list).catch((e) => {
      console.warn('ZUI-5 save', e)
      itemsRef.current = prev
      setItems(prev)
      setFail(true)
    })
  }

  useEffect(() => {
    let on = true
    loadRefs()
      .then((r) => {
        if (!on) return
        setItems(r)
        setState('ok')
        loadMeta()
          .then((m) => {
            if (!on) return
            const ids = new Set(r.map((x) => x.id))
            // item yang ada di pustaka sekaligus di sampah (sisa penyimpanan yang terputus): pustaka menang
            const clean: Meta = { ...m, trash: m.trash.filter((e) => !ids.has(e.item.id)) }
            const nm = autoPurge(gcMeta(clean, ids), Date.now(), readTrashDays())
            metaRef.current = nm
            setMeta(nm)
            metaOk.current = true
          })
          .catch((e) => {
            console.warn('ZUI-9 meta', e)
          })
      })
      .catch((e) => {
        console.warn('ZUI-3 load', e)
        if (on) setState('err')
      })
    return () => {
      on = false
    }
  }, [])

  useEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      // tab yang tersembunyi bisa berlebar 0, jangan ganti mode saat itu
      if (el.clientWidth > 0) setMode(modeOf(el.clientWidth))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (mode === 'wide') setDrawer(false)
    if (mode !== 'narrow') setSheet(false)
  }, [mode])

  useEffect(() => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(sizes))
    } catch {
      /* abaikan */
    }
  }, [sizes])

  function down(side: Side, e: RPointerEvent<HTMLDivElement>) {
    drag.current = { side, x: e.clientX, w: sizes[side] }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function move(e: RPointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d) return
    const rtl = document.documentElement.dir === 'rtl' ? -1 : 1
    const delta = (e.clientX - d.x) * rtl * (d.side === 'left' ? 1 : -1)
    setSizes((s) => ({ ...s, [d.side]: clamp(d.side, d.w + delta) }))
  }

  function up() {
    drag.current = null
  }

  const splitter = (side: Side) => (
    <div
      className="zr-split"
      role="separator"
      aria-orientation="vertical"
      onPointerDown={(e) => down(side, e)}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    />
  )

  function syShow(msg: string, err: boolean, busy: boolean) {
    window.clearTimeout(syTm.current)
    setSy({ msg, err, busy, out: false })
    if (!busy) {
      syTm.current = window.setTimeout(() => {
        setSy((p) => (p ? { ...p, out: true } : p))
        syTm.current = window.setTimeout(() => setSy(null), 190)
      }, 6000)
    }
  }

  async function doSync() {
    if (syncing.current) return
    if (!metaOk.current) {
      setFailM(true)
      return
    }
    syncing.current = true
    syShow(tr('zySyncing'), false, true)
    try {
      let out: ApplyOut | null = null
      for (let n = 0; n < 3 && !out; n++) {
        const i0 = itemsRef.current
        const m0 = metaRef.current
        const r = await runSync(i0, m0, Date.now())
        if (itemsRef.current === i0 && metaRef.current === m0) out = r
      }
      if (!out) throw new Error('busy-local')
      const prevI = itemsRef.current
      const prevM = metaRef.current
      itemsRef.current = out.items
      setItems(out.items)
      metaRef.current = out.meta
      setMeta(out.meta)
      try {
        await saveRefs(out.items)
        await saveMeta(out.meta)
        await saveSync(out.sync)
      } catch (e) {
        console.warn('ZSYNC save', e)
        itemsRef.current = prevI
        setItems(prevI)
        metaRef.current = prevM
        setMeta(prevM)
        saveRefs(prevI).catch(() => undefined)
        saveMeta(prevM).catch(() => undefined)
        syShow(tr('zyErrSave'), true, false)
        return
      }
      const rp = out.report
      const total = rp.added + rp.updated + rp.conflicts + rp.trashed + rp.collections + rp.webAtts
      let msg = total === 0 ? '' : tr('zyDone', { a: String(rp.added), u: String(rp.updated), c: String(rp.conflicts), t: String(rp.trashed) })
      let isErr = false
      const acct = getAccount()
      const apiKey = getApiKey()
      if (acct && apiKey) {
        const plan = planPush(out.items, out.meta, out.sync, out.touched)
        const todo = plan.colls.length + plan.newItems.length + plan.dirtyItems.length + plan.webAtts.length + (plan.fileAtts ? plan.fileAtts.length : 0) /* ZFILE-2 */ + plan.trash.length + plan.dirtyColls.length + plan.delColls.length + (plan.relDirty ? 1 : 0) + plan.noteWork
        if (todo > 0) {
          const pr = await sendPush(acct.userId, apiKey, out.items, out.meta, out.sync, plan, Date.now())
          try {
            await saveSync(pr.sync)
          } catch (e) {
            console.warn('ZSYNC save push', e)
            syShow(tr('zyErrSave'), true, false)
            return
          }
          const pc = pr.report
          if (pc.added + pc.colls + pc.atts + pc.updated + pc.failed > 0) {
            const pm = tr('zyPushed', { n: String(pc.added + pc.colls + pc.atts), u: String(pc.updated), f: String(pc.failed) })
            msg = msg ? msg + ' ' + pm : pm
          }
          if (pc.errors.length > 0) {
            console.warn('ZSYNC push errors', pc.errors)
            msg = (msg ? msg + ' ' : '') + pc.errors[0]
            isErr = true
          }
          if (pr.error) {
            console.warn('ZSYNC push', pr.error)
            const st = pr.error && pr.error.status
            const em = st === 401 || st === 403 ? tr('zyErrAuth') : st === 412 ? tr('zyErrBusy') : tr('zyErrPush')
            msg = msg ? msg + ' ' + em : em
            isErr = true
          }
        }
      }
      syShow(msg || tr('zyUpToDate'), isErr, false)
    } catch (e: any) {
      console.warn('ZSYNC', e)
      const st = e && e.status
      const msg = String((e && e.message) || '')
      const busy = msg.indexOf('berubah') >= 0 || msg === 'busy-local'
      syShow(st === 401 || st === 403 ? tr('zyErrAuth') : busy ? tr('zyErrBusy') : tr('zlErrNet'), true, false)
    } finally {
      syncing.current = false
    }
  }

  // ZSYNC-21: sync otomatis sekali saat aplikasi dibuka (lewat doSync yang sama dengan tombol Sync)
  const autoSynced = useRef(false)
  useEffect(() => {
    if (autoSynced.current) return
    let tries = 0
    const t = window.setInterval(() => {
      tries++
      if (autoSynced.current || tries > 40) {
        window.clearInterval(t)
        return
      }
      if (!metaOk.current) return
      window.clearInterval(t)
      window.setTimeout(() => {
        if (autoSynced.current) return
        autoSynced.current = true
        if (!getAccount() || !getApiKey()) return
        if (typeof navigator !== 'undefined' && navigator.onLine === false) return
        void doSync()
      }, 1500)
    }, 500)
    return () => window.clearInterval(t)
  }, [])

  function putMeta(next: Meta) {
    if (!metaOk.current) {
      setFailM(true)
      return
    }
    const prev = metaRef.current
    metaRef.current = next
    setMeta(next)
    saveMeta(next).catch((e) => {
      console.warn('ZUI-9 meta', e)
      metaRef.current = prev
      setMeta(prev)
      setFailM(true)
    })
  }

  function goView(v: string) {
    setView(v)
    setQ('')
    setSel('')
    setSheet(false)
    setDrawer(false)
  }

  function newColl(parent: string) {
    setDlg({
      kind: 'name',
      title: tr('zrNewColl'),
      ok: tr('zrCreateColl'),
      name: tr('zrUntitled'),
      parents: [{ v: '', label: tr('zrMyLibrary') }].concat(
        walk(metaRef.current.collections, null).map((n) => ({ v: n.c.id, label: '\u00a0\u00a0'.repeat(n.depth) + n.c.name }))
      ),
      parent,
      onOk: (name, p) => {
        const col = { id: newId(), name, parent: p, deleted: 0 }
        const m = metaRef.current
        putMeta({ ...m, collections: [...m.collections, col] })
        goView('c:' + col.id)
      }
    })
  }

  function renameColl(id: string) {
    const col = metaRef.current.collections.find((x) => x.id === id)
    if (!col) return
    setDlg({
      kind: 'name',
      title: tr('zrRename'),
      ok: tr('zrOk'),
      name: col.name,
      onOk: (name) => {
        const m = metaRef.current
        putMeta({ ...m, collections: m.collections.map((x) => (x.id === id ? { ...x, name } : x)) })
      }
    })
  }

  function delColl(id: string) {
    const col = metaRef.current.collections.find((x) => x.id === id)
    if (!col) return
    setDlg({
      kind: 'ask',
      title: tr('zrDeleteColl'),
      msg: tr('zrDelCollQ', { n: col.name }),
      ok: tr('zrDelete'),
      onOk: () => {
        const m = metaRef.current
        const gone = new Set<string>([id])
        let grew = true
        while (grew) {
          grew = false
          m.collections.forEach((x) => {
            if (!gone.has(x.id) && gone.has(x.parent)) {
              gone.add(x.id)
              grew = true
            }
          })
        }
        const kept = { ...m, collections: m.collections.filter((x) => !gone.has(x.id)) }
        putMeta(gcMeta(kept, new Set(itemsRef.current.map((x) => x.id))))
        if (view.indexOf('c:') === 0 && gone.has(view.slice(2))) goView('lib')
      }
    })
  }

  function toggleColl(id: string, cid: string) {
    const m = metaRef.current
    const im = itemMeta(m, id)
    const colls = im.colls.indexOf(cid) >= 0 ? im.colls.filter((x) => x !== cid) : [...im.colls, cid]
    putMeta(setItemMeta(m, id, { colls }))
  }

  // Ke sampah: tulis meta dulu (item aman di sampah), baru buang dari pustaka.
  function toTrash(id: string) {
    const it = itemsRef.current.find((x) => x.id === id)
    if (!it) return
    if (!metaOk.current) {
      setFailM(true)
      return
    }
    const prevM = metaRef.current
    const prevI = itemsRef.current
    const nm = trashItem(prevM, it, Date.now())
    const ni = prevI.filter((x) => x.id !== id)
    metaRef.current = nm
    setMeta(nm)
    itemsRef.current = ni
    setItems(ni)
    setSel('')
    setSheet(false)
    saveMeta(nm)
      .then(() => saveRefs(ni))
      .catch((e) => {
        console.warn('ZUI-9 trash', e)
        metaRef.current = prevM
        setMeta(prevM)
        itemsRef.current = prevI
        setItems(prevI)
        setFailM(true)
        saveMeta(prevM).catch(() => undefined)
      })
  }

  // Pulihkan: tulis pustaka dulu, baru keluarkan dari sampah.
  function fromTrash(id: string) {
    if (!metaOk.current) {
      setFailM(true)
      return
    }
    const prevM = metaRef.current
    const prevI = itemsRef.current
    const r = restoreItem(prevM, id)
    const back = r.item
    if (!back) return
    const ni = [back, ...prevI]
    metaRef.current = r.meta
    setMeta(r.meta)
    itemsRef.current = ni
    setItems(ni)
    setSel('')
    saveRefs(ni)
      .then(() => saveMeta(r.meta))
      .catch((e) => {
        console.warn('ZUI-9 restore', e)
        metaRef.current = prevM
        setMeta(prevM)
        itemsRef.current = prevI
        setItems(prevI)
        setFailM(true)
        saveRefs(prevI).catch(() => undefined)
      })
  }

  function purge(id: string) {
    setDlg({
      kind: 'ask',
      title: tr('zrDelPerm'),
      msg: tr('zrDelPermQ'),
      ok: tr('zrDelete'),
      onOk: () => {
        putMeta(purgeTrash(metaRef.current, [id]))
        setSel('')
      }
    })
  }

  function emptyTrash() {
    const n = metaRef.current.trash.length
    if (!n) return
    setDlg({
      kind: 'ask',
      title: tr('zrEmptyTrash'),
      msg: tr('zrEmptyTrashQ', { n }),
      ok: tr('zrDelete'),
      onOk: () => {
        putMeta(purgeTrash(metaRef.current))
        setSel('')
      }
    })
  }

  function pickMode(m: SMode) {
    setSmode(m)
    saveMode(m)
  }

  // ZUI-12: New Item. Item kosong ber-jenis dibuat di koleksi yang sedang dibuka, lalu dipilih.
  function newItemOf(zt: string) {
    const prev = itemsRef.current
    const it: RefItem = { id: newId(), type: fromZ(zt), title: '', author: '', year: '', container: '', publisher: '', volume: '', issue: '', pages: '', url: '', added: Date.now() }
    const ni = [it, ...prev]
    itemsRef.current = ni
    setItems(ni)
    const cid = view.indexOf('c:') === 0 ? view.slice(2) : ''
    setQ('')
    if (view === 'trash' || view === 'recent' || (cid && !metaOk.current)) goView('lib')
    setSel(it.id)
    if (mode === 'narrow') setSheet(true)
    if (cid && metaOk.current) putMeta(setItemMeta(metaRef.current, it.id, { colls: [cid] }))
    saveRefs(ni).catch((e) => {
      console.warn('ZUI-12 new', e)
      itemsRef.current = prev
      setItems(prev)
      setSel('')
      setSheet(false)
      setFail(true)
    })
  }

  // ZUI-11: menu konteks item dan koleksi (tekan-lama atau klik kanan), duplikat item, laporan item
  function ctxOpen(k: string, id: string, x: number, y: number) {
    if (k === 'item' || k === 'trash') setSel(id)
    setCtx({ k, id, x, y })
  }

  function newCollFor(id: string) {
    setDlg({
      kind: 'name',
      title: tr('zrNewColl'),
      ok: tr('zrCreateColl'),
      name: tr('zrUntitled'),
      onOk: (name) => {
        const col = { id: newId(), name, parent: '', deleted: 0 }
        const m = metaRef.current
        const im = itemMeta(m, id)
        putMeta(setItemMeta({ ...m, collections: [...m.collections, col] }, id, { colls: [...im.colls, col.id] }))
      }
    })
  }

  // ZMS-1
  function mIds(): string[] {
    return multi ? multi : sel ? [sel] : []
  }
  function mEnter(id: string) {
    mTok.current++
    setBarOut(false)
    setMulti((p) => {
      const a = p || []
      return id && a.indexOf(id) < 0 ? [...a, id] : a
    })
  }
  function mTog(id: string) {
    setMulti((p) => {
      const a = p || []
      return a.indexOf(id) >= 0 ? a.filter((x) => x !== id) : [...a, id]
    })
  }
  function mExit() {
    const t = ++mTok.current
    setBarOut(true)
    window.setTimeout(() => {
      if (mTok.current !== t) return
      setMulti(null)
      setBarOut(false)
    }, 260)
  }
  function mAll() {
    if (view === 'trash') return
    mTok.current++
    setBarOut(false)
    setMulti(shown.map((x) => x.id))
  }
  function toTrashMany(ids: string[]) {
    if (!ids.length) return
    if (!metaOk.current) {
      setFailM(true)
      return
    }
    const prevM = metaRef.current
    const prevI = itemsRef.current
    const now = Date.now()
    let nm = prevM
    ids.forEach((id, i) => {
      const it = prevI.find((x) => x.id === id)
      if (it) nm = trashItem(nm, it, now + i)
    })
    const gone = new Set(ids)
    const ni = prevI.filter((x) => !gone.has(x.id))
    metaRef.current = nm
    setMeta(nm)
    itemsRef.current = ni
    setItems(ni)
    setSel('')
    setSheet(false)
    saveMeta(nm)
      .then(() => saveRefs(ni))
      .catch((e) => {
        console.warn('ZMS-1 trash', e)
        metaRef.current = prevM
        setMeta(prevM)
        itemsRef.current = prevI
        setItems(prevI)
        setFailM(true)
        saveMeta(prevM).catch(() => undefined)
      })
  }
  function mCopy(cut: boolean) {
    const ids = mIds()
    const its = itemsRef.current.filter((x) => ids.indexOf(x.id) >= 0)
    if (!its.length) return
    clipRef.current = { items: its.map((x) => ({ ...x })) }
    if (cut) toTrashMany(its.map((x) => x.id))
    if (multi) mExit()
  }
  function mDel() {
    const ids = mIds().filter((id) => itemsRef.current.some((x) => x.id === id))
    if (!ids.length) return
    toTrashMany(ids)
    if (multi) mExit()
  }
  function mPaste(target?: string) {
    const cp = clipRef.current
    if (!cp || !cp.items.length || (view === 'trash' && target === undefined)) return
    if (target && !metaOk.current) {
      setFailM(true)
      return
    }
    const cid = target !== undefined ? target : view.indexOf('c:') === 0 ? view.slice(2) : ''
    const prev = itemsRef.current
    const now = Date.now()
    const fresh = cp.items.map((x, i) => {
      const c: RefItem = { ...x, id: newId(), added: now + i }
      delete c.modified
      return c
    })
    const ni = [...fresh, ...prev]
    itemsRef.current = ni
    setItems(ni)
    if (target === undefined) setSel(fresh[0].id)
    if (cid && metaOk.current) {
      let nm = metaRef.current
      fresh.forEach((c) => {
        nm = setItemMeta(nm, c.id, { colls: [cid] })
      })
      putMeta(nm)
    }
    saveRefs(ni).catch((e) => {
      console.warn('ZMS-1 paste', e)
      itemsRef.current = prev
      setItems(prev)
      setFail(true)
    })
    if (target) goView('c:' + target)
  }
  function mAct(a: string) {
    if (a === 'copy') mCopy(false)
    else if (a === 'cut') mCopy(true)
    else if (a === 'del') mDel()
    else if (a === 'all') mAll()
    else mExit()
  }

  function dupItem(id: string) {
    const it = itemsRef.current.find((x) => x.id === id)
    if (!it) return
    const prev = itemsRef.current
    const copy: RefItem = { ...it, id: newId(), added: Date.now() }
    delete copy.modified
    const ni = [copy, ...prev]
    itemsRef.current = ni
    setItems(ni)
    setSel(copy.id)
    const m = metaRef.current
    const colls = itemMeta(m, id).colls
    if (colls.length && metaOk.current) putMeta(setItemMeta(m, copy.id, { colls: [...colls] }))
    saveRefs(ni).catch((e) => {
      console.warn('ZUI-11 dup', e)
      itemsRef.current = prev
      setItems(prev)
      setFail(true)
    })
  }

  // ZID-1: Add Item(s) by Identifier. Item hasil masuk ke koleksi yang sedang dibuka, item pertama dipilih.
  // MBAR-4: Export Library (CSL JSON), sama dengan tampilan lama
  async function expLib() {
    const list = itemsRef.current
    if (!list.length) {
      zsToast(tr('refExpEmpty'))
      return
    }
    const name = 'zenref-export.json'
    const text = toCslJson(list)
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
      zsToast('\u2713 ' + tr('refExpOk', { n: String(list.length), name: saved }))
    } catch (e) {
      console.warn('MBAR-4 export', e)
      zsToast(tr('refExpFail'))
    }
  }

  async function addIdent(fresh: RefItem[]): Promise<void> {
    if (!fresh.length) return
    const prev = itemsRef.current
    const ni = fresh.concat(prev)
    itemsRef.current = ni
    setItems(ni)
    const cid = view.indexOf('c:') === 0 ? view.slice(2) : ''
    setQ('')
    if (view === 'recent' || (cid && !metaOk.current)) goView('lib')
    setSel(fresh[0].id)
    if (cid && metaOk.current) {
      let mm = metaRef.current
      fresh.forEach((it) => {
        mm = setItemMeta(mm, it.id, { colls: [cid] })
      })
      putMeta(mm)
    }
    try {
      await saveRefs(ni)
    } catch (e) {
      itemsRef.current = prev
      setItems(prev)
      setSel('')
      throw e
    }
  }

  function ctxList(): CtxItem[] {
    if (!ctx) return []
    const id = ctx.id
    if (ctx.k === 'smode')
      return [
        { key: 'sm1', label: tr('zrSearchTcy'), on: smode === 'tcy', onPick: () => pickMode('tcy') },
        { key: 'sm2', label: tr('zrSearchAll'), on: smode === 'all', onPick: () => pickMode('all') },
        { key: 'sm3', label: tr('zrSearchEvery'), on: smode === 'every', onPick: () => pickMode('every') }
      ]
    if (ctx.k === 'tbatt') {
      const tg = cur ? cur.id : curNote && curNote.parent ? curNote.parent : curAtt && curAtt.parent ? curAtt.parent : ''
      return [
        { key: 'ta', label: tr('zidAddFile'), ico: 'file', onPick: () => addFile('') },
        { key: 'ts', sep: true },
        { key: 'tf', label: tr('zidAttFile'), ico: 'file', off: !tg, onPick: () => addFile(tg) },
        { key: 'tw', label: tr('zidAttWeb'), ico: 'link', off: !tg, onPick: () => addWeb(tg) }
      ]
    }
    if (ctx.k === 'newatt')
      return [
        { key: 'af', label: tr('zrAttFile'), ico: 'file', onPick: () => addFile(id) },
        { key: 'aw', label: tr('zrAttWeb'), ico: 'link', onPick: () => addWeb(id) }
      ]
    if (ctx.k === 'newnote')
      return [
        { key: 'ns', label: tr('ntNewStandalone'), ico: 'note', onPick: () => addNote('') },
        { key: 'ni', label: tr('ntNewItemNote'), ico: 'note', off: !(cur || curNote), onPick: () => addNote(cur ? cur.id : curNote ? curNote.parent : '') }
      ]
    if (ctx.k === 'sort') {
      const col = (k: string, label: string): CtxItem => ({ key: 's' + k, label, on: sortS.col === k, onPick: () => applySort({ col: k, asc: sortS.col === k ? sortS.asc : true }) })
      return [
        col('title', tr('citeTitle')),
        col('creator', tr('citeAuthor')),
        col('year', tr('zrColYear')),
        col('added', tr('zrSrtAdded')),
        col('modified', tr('zrSrtMod')),
        col('itemType', tr('zrSrtType')),
        col('container', tr('zrSrtPub')),
        { key: 'sp', sep: true },
        { key: 'sa', label: tr('zrSrtAsc'), on: sortS.asc, onPick: () => applySort({ col: sortS.col, asc: true }) },
        { key: 'sd', label: tr('zrSrtDesc'), on: !sortS.asc, onPick: () => applySort({ col: sortS.col, asc: false }) }
      ]
    }
    // MBAR-1: isi menu bar. Item yang fiturnya belum ada ditampilkan nonaktif.
    const newItemSub = (): CtxItem[] => {
      const fav = ['book', 'bookSection', 'document', 'journalArticle', 'newspaperArticle']
      const mk = (t: string): CtxItem => ({ key: 'f' + t, label: zlabel('t', t, locale), ico: tyIco(t), onPick: () => newItemOf(t) })
      const rest = ZTYPES.map((t) => t.id)
        .filter((t) => fav.indexOf(t) < 0)
        .map(mk)
        .sort((a, b) => (a.label || '').localeCompare(b.label || '', locale))
      return [...fav.filter((t) => ZTYPES.some((q) => q.id === t)).map(mk), { key: 'fsp', sep: true }, ...rest]
    }
    const mbFile = (): CtxItem[] => [
      {
        key: 'fn',
        label: tr('zrNewItem'),
        ico: 'file',
        sub: newItemSub(),
      },
      { key: 'fi', label: tr('zmbAddId'), ico: 'file', onPick: () => setIdOpen(true) },
      {
        key: 'fa',
        label: tr('zmbAddAtt'),
        ico: 'clip',
        off: !cur,
        sub: [
          { key: 'fa1', label: tr('zrAttFile'), ico: 'file', onPick: () => addFile(cur ? cur.id : '') },
          { key: 'fa2', label: tr('zrAttWeb'), ico: 'link', onPick: () => addWeb(cur ? cur.id : '') }
        ]
      },
      {
        key: 'fm',
        label: tr('zmbNewNote'),
        ico: 'note',
        sub: [
          { key: 'fm1', label: tr('zmbNoteStand'), ico: 'note', onPick: () => addNote('') },
          { key: 'fm2', label: tr('zmbNoteItem'), ico: 'note', off: !cur, onPick: () => addNote(cur ? cur.id : '') }
        ]
      },
      { key: 's1', sep: true },
      { key: 'fc', label: tr('zrNewColl'), ico: 'coll', onPick: () => newColl(selColl ? selColl.id : '') },
      { key: 's2', sep: true },
      { key: 'fim', label: tr('zmbImport'), ico: 'file', onPick: () => setImpMode('file') },
      { key: 'fic', label: tr('zmbImportClip'), ico: 'file', onPick: () => setImpMode('clip') },
      { key: 'fe', label: tr('zrExportLib'), ico: 'export', onPick: () => void expLib() }
    ]
    const mbEdit = (): CtxItem[] => [
      // ZMS-3: Undo/Redo/Cut/Copy/Paste/Delete dipindah ke bilah pilih dan menu koleksi
      {
        key: 'e8',
        ico: 'mbSearch', label: tr('zmbFind'),
        onPick: () =>
          void window.setTimeout(() => {
            const el = document.querySelector('.zr .zr-si') as HTMLInputElement | null
            if (el) el.focus()
          }, 240)
      },
      { key: 's4', sep: true },
      { key: 'e10', label: tr('zlSettings'), ico: 'list', onPick: () => setZl('settings') }
    ]
    const mbView = (): CtxItem[] => [
      {
        key: 'v1',
        ico: 'mbLayout', label: tr('zmbLayout'),
        sub: [
          { key: 'v11', label: tr('zmbStd'), on: !stack, off: mode !== 'wide', onPick: () => chLay(false) },
          { key: 'v12', label: tr('zmbStack'), on: stack, off: mode !== 'wide', onPick: () => chLay(true) },
          { key: 's1', sep: true },
          { key: 'v13', label: tr('zmbCollPane'), on: !hideC, off: mode !== 'wide', onPick: () => chPaneC(hideC) },
          { key: 'v14', label: tr('zmbItemPane'), on: !hideI, off: mode === 'narrow', onPick: () => chPaneI(hideI) },
          { key: 'v15', label: tr('zmbTagSel'), on: !hideT, onPick: () => chPaneT(hideT) }
        ]
      },
      {
        key: 'v2',
        ico: 'mbDensity', label: tr('zmbDensity'),
        sub: [
          { key: 'v21', label: tr('zmbCompact'), on: dens === 'compact', onPick: () => chDens('compact') },
          { key: 'v22', label: tr('zmbComfort'), on: dens === 'comfort', onPick: () => chDens('comfort') }
        ]
      },
      {
        key: 'v3',
        ico: 'mbFont', label: tr('zmbFont'),
        sub: [
          { key: 'v31', label: tr('zmbBigger'), off: fsi >= 6, onPick: () => chFs(fsi + 1) },
          { key: 'v32', label: tr('zmbSmaller'), off: fsi <= 0, onPick: () => chFs(fsi - 1) },
          { key: 's1', sep: true },
          { key: 'v33', label: tr('zmbReset'), off: fsi === 2, onPick: () => chFs(2) }
        ]
      },
      { key: 's1', sep: true },
      {
        key: 'v4',
        ico: 'mbCols', label: tr('zmbColumns'),
        sub: [
          { key: 'vc1', label: tr('citeTitle'), on: true, onPick: () => undefined },
          { key: 'vc2', label: tr('citeAuthor'), on: hidCols.indexOf('creator') < 0, onPick: () => setHidCols((h) => (h.indexOf('creator') >= 0 ? h.filter((x) => x !== 'creator') : h.concat('creator'))) },
          { key: 'vc3', label: tr('zrColYear'), on: hidCols.indexOf('year') < 0, onPick: () => setHidCols((h) => (h.indexOf('year') >= 0 ? h.filter((x) => x !== 'year') : h.concat('year'))) }
        ]
      },
      {
        key: 'v5',
        ico: 'mbSort', label: tr('zmbSort'),
        // MBAR-SORTBY: sama dengan menu Sort di samping pencarian
        sub: ((): CtxItem[] => {
          const c = (k: string, label: string): CtxItem => ({ key: 'vs' + k, label, on: sortS.col === k, onPick: () => applySort({ col: k, asc: sortS.col === k ? sortS.asc : true }) })
          return [
            c('title', tr('citeTitle')),
            c('creator', tr('citeAuthor')),
            c('year', tr('zrColYear')),
            c('added', tr('zrSrtAdded')),
            c('modified', tr('zrSrtMod')),
            c('itemType', tr('zrSrtType')),
            c('container', tr('zrSrtPub')),
            { key: 'vsp', sep: true },
            { key: 'vsa', label: tr('zrSrtAsc'), on: sortS.asc, onPick: () => applySort({ col: sortS.col, asc: true }) },
            { key: 'vsd', label: tr('zrSrtDesc'), on: !sortS.asc, onPick: () => applySort({ col: sortS.col, asc: false }) }
          ]
        })()
      },
      { key: 's2', sep: true },
      { key: 'v6', label: tr('zmbSubColl'), on: subColl, onPick: () => setSubColl((s) => !s) }
    ]
    const mbTools = (): CtxItem[] => [
      { key: 't1', ico: 'mbRtf', label: tr('zmbRtf'), onPick: () => setRtfOpen(true) },
      { key: 's1', sep: true },
      { key: 't2', ico: 'mbPlug', label: tr('zmbConn'), onPick: () => setZcOpen(true) }
    ]
    const mbHelp = (): CtxItem[] => [
      { key: 'h1', ico: 'mbDocs', label: tr('zmbDocs'), off: true },
      { key: 'h2', ico: 'mbInfo', label: tr('zmbAbout'), onPick: () => setAboutOpen(true) }
    ]
    if (ctx.k === 'mfile') return mbFile()
    if (ctx.k === 'medit') return mbEdit()
    if (ctx.k === 'mview') return mbView()
    if (ctx.k === 'mtools') return mbTools()
    if (ctx.k === 'mhelp') return mbHelp()
    if (ctx.k === 'mbar')
      return [
        { key: 'b1', label: tr('zmbFile'), sub: mbFile() },
        { key: 'b2', label: tr('zmbEdit'), sub: mbEdit() },
        { key: 'b3', label: tr('zmbView'), sub: mbView() },
        { key: 'b4', label: tr('zmbTools'), sub: mbTools() },
        { key: 'b5', label: tr('zmbHelp'), sub: mbHelp() }
      ]
    if (ctx.k === 'newitem') {
      const fav = ['book', 'bookSection', 'document', 'journalArticle', 'newspaperArticle']
      const mk = (t: string): CtxItem => ({ key: 'n' + t, label: zlabel('t', t, locale), ico: tyIco(t), onPick: () => newItemOf(t) })
      const rest = ZTYPES.map((t) => t.id)
        .filter((t) => fav.indexOf(t) < 0)
        .map(mk)
        .sort((a, b) => (a.label || '').localeCompare(b.label || '', locale))
      return [...fav.filter((t) => ZTYPES.some((q) => q.id === t)).map(mk), { key: 'sp', sep: true }, ...rest]
    }
    if (ctx.k === 'lib')
      return [
        { key: 'sy', label: tr('zrSync'), ico: 'sync', onPick: () => (getAccount() ? void doSync() : setZl('prompt')) },
        { key: 'st', label: tr('zlSettings'), ico: 'list', onPick: () => setZl('settings') },
        { key: 'nc', label: tr('zrNewColl'), ico: 'coll', onPick: () => newColl('') },
        { key: 'el', label: tr('zrExportLib'), ico: 'export', onPick: () => void expLib() }
      ]
    if (ctx.k === 'coll')
      return [
        { key: 'ps', ico: 'mbPaste', label: tr('zmbPaste'), off: !clipRef.current, onPick: () => mPaste(id) },
        { key: 'pss', sep: true },
        { key: 'ns', label: tr('zrNewSub'), ico: 'coll', onPick: () => newColl(id) },
        { key: 'rn', label: tr('zrRename'), ico: 'rename', onPick: () => renameColl(id) },
        { key: 'dl', label: tr('zrDeleteColl'), ico: 'trash', danger: true, onPick: () => delColl(id) }
      ]
    if (ctx.k === 'trashnode')
      return [{ key: 'et', label: tr('zrEmptyTrash'), ico: 'trash', danger: true, off: meta.trash.length === 0, onPick: emptyTrash }]
    if (ctx.k === 'trash')
      return [
        { key: 'rs', label: tr('zrRestore'), ico: 'restore', onPick: () => fromTrash(id) },
        { key: 'dp', label: tr('zrDelPerm'), ico: 'trash', danger: true, onPick: () => purge(id) },
        { key: 's1', sep: true },
        { key: 'et', label: tr('zrEmptyTrash'), ico: 'trash', danger: true, off: meta.trash.length === 0, onPick: emptyTrash }
      ]
    const it = items.find((x) => x.id === id)
    if (!it) return []
    const im = itemMeta(meta, id)
    const rows = walk(meta.collections, null)
    const addTo: CtxItem[] = [{ key: 'nc', label: tr('zrNewColl'), ico: 'coll', onPick: () => newCollFor(id) }]
    if (rows.length) addTo.push({ key: 's', sep: true })
    rows.forEach((n) =>
      addTo.push({ key: 'c' + n.c.id, label: '\u00a0\u00a0'.repeat(n.depth) + n.c.name, on: im.colls.indexOf(n.c.id) >= 0, onPick: () => toggleColl(id, n.c.id) })
    )
    const out: CtxItem[] = [
      { key: 'an', label: tr('zrAddNote'), ico: 'note', onPick: () => addNote(id) },
      {
        key: 'aa',
        label: tr('zrAddAttach'),
        ico: 'clip',
        sub: [
          { key: 'af', label: tr('zrAttFile'), ico: 'file', onPick: () => addFile(id) },
          { key: 'aw', label: tr('zrAttWeb'), ico: 'link', onPick: () => addWeb(id) }
        ]
      },
      { key: 's1', sep: true },
      { key: 'ac', label: tr('zrAddToColl'), ico: 'coll', sub: addTo }
    ]
    if (it.type === 'book') out.push({ key: 'bs', label: tr('zrMkSection'), ico: 'book', off: true })
    out.push(
      { key: 'zs', ico: 'mbSel', label: tr('zmsSelect'), onPick: () => mEnter(id) },
      { key: 'du', label: tr('zrDupItem'), ico: 'dup', onPick: () => dupItem(id) },
      { key: 'tr', label: tr('zrToTrash'), ico: 'trash', onPick: () => toTrash(id) },
      { key: 's2', sep: true },
      { key: 'ei', label: tr('zrExportItem'), ico: 'export', onPick: () => setExpIt(it) },
      { key: 'bi', label: tr('zrBibItem'), ico: 'list', onPick: () => setBibIt(it) },
      { key: 'ri', label: tr('zrReportItem'), ico: 'report', onPick: () => setRep(it) }
    )
    return out
  }

  const selColl = meta.collections.find((x) => 'c:' + x.id === view)

  const itemMenu =
    view === 'trash' ? (
      <ZrMenu
        icon={DOTS}
        label={tr('zrItemActions')}
        items={[
          { key: 'rs', label: tr('zrRestore'), off: !cur, onPick: () => (cur ? fromTrash(cur.id) : undefined) },
          { key: 'dp', label: tr('zrDelPerm'), off: !cur, danger: true, onPick: () => (cur ? purge(cur.id) : undefined) },
          { key: 'et', label: tr('zrEmptyTrash'), off: meta.trash.length === 0, danger: true, onPick: emptyTrash }
        ]}
      />
    ) : cur ? (
      <button
        type="button"
        className="zr-icon"
        aria-label={tr('zrItemActions')}
        aria-haspopup="menu"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          ctxOpen('item', cur.id, document.documentElement.dir === 'rtl' ? r.left : r.right - 240, r.bottom)
        }}
      >
        {DOTS}
      </button>
    ) : null

  function toggleFc() {
    if (fc === 'in') {
      setFc('out')
      setFq('')
      window.setTimeout(() => setFc((s) => (s === 'out' ? '' : s)), 200)
    } else {
      setFc('in')
      window.setTimeout(() => {
        if (fcRef.current) fcRef.current.focus()
      }, 40)
    }
  }

  const left = (
    <>
      <div className="zr-bar">
        <button type="button" className="zr-icon zc-coll" aria-label={tr('zrNewColl')} onClick={() => newColl(selColl ? selColl.id : '')}>
          {NEWC}
        </button>
        <button type="button" className={`zr-icon zc-find${fc === 'in' ? ' on' : ''}`} aria-label={tr('zrFilterColl')} aria-pressed={fc === 'in'} onClick={toggleFc}>
          {MAG}
        </button>
        {selColl && (
          <ZrMenu
            icon={DOTS}
            label={tr('zrCollActions')}
            align="start"
            items={[
              { key: 'r', ico: 'rename', label: tr('zrRename'), onPick: () => renameColl(selColl.id) },
              { key: 'd', ico: 'trash', label: tr('zrDeleteColl'), danger: true, onPick: () => delColl(selColl.id) }
            ]}
          />
        )}
      </div>
      {fc && (
        <div className={`zr-fc${fc === 'out' ? ' out' : ''}`}>
          <input
            ref={fcRef}
            className="zr-fi"
            dir="auto"
            value={fq}
            placeholder={tr('zrFilterColl')}
            aria-label={tr('zrFilterColl')}
            autoComplete="off"
            enterKeyHint="search"
            onChange={(e) => setFq(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') toggleFc()
            }}
          />
        </div>
      )}
      <div className="zr-tree">
        <ZrCollections
          view={view}
          onView={goView}
          cols={meta.collections}
          filter={fq}
          onCtx={(v, px, py) => {
            if (v === 'lib') ctxOpen('lib', '', px, py)
            else if (v === 'trash') ctxOpen('trashnode', '', px, py)
            else if (v.indexOf('c:') === 0) ctxOpen('coll', v.slice(2), px, py)
          }}
        />
      </div>
      <ZrTags
        tags={tagList}
        sel={tagEff}
        onToggle={(t) => setTagSel(tagEff.indexOf(t) >= 0 ? tagEff.filter((x) => x !== t) : tagEff.concat([t]))}
        onClear={() => setTagSel([])}
        auto={tagAuto}
        onAuto={(v) => {
          setTagAuto(v)
          saveFlag('auto', v)
        }}
        all={tagAll}
        onAll={(v) => {
          setTagAll(v)
          saveFlag('all', v)
        }}
        autoCount={tagAutoN}
        onDelAuto={tagDelAuto}
      />
    </>
  )

  // MBAR-1: menu bar di baris atas
  function mbOpen(k: string, el: HTMLElement) {
    const r = el.getBoundingClientRect()
    ctxOpen(k, '', document.documentElement.dir === 'rtl' ? r.right - 240 : r.left, r.bottom)
  }
  const mbBtn = (k: string, label: string) => (
    <button type="button" key={k} className={`zr-mb${ctx && ctx.k === k ? ' on' : ''}`} aria-haspopup="menu" onClick={(e) => mbOpen(k, e.currentTarget)}>
      {label}
    </button>
  )

  return (
    <div className={`zr zr-${mode}${dens === 'compact' ? ' zr-dn-compact' : ''}${hideC ? ' zr-hide-c' : ''}${hideI ? ' zr-hide-i' : ''}${hideT ? ' zr-hide-t' : ''}${stack ? ' zr-stack' : ''}${layT ? ' zr-lay-t' : ''}${paneT ? ' zr-pane-t' : ''}`} ref={root}>
      <div className="zr-tabs">
        <div className="zr-mbar" role="menubar">
          {mode === 'narrow' ? (
            <button type="button" className={`zr-mb${ctx && ctx.k === 'mbar' ? ' on' : ''}`} aria-label={tr('zmbMenu')} aria-haspopup="menu" onClick={(e) => mbOpen('mbar', e.currentTarget)}>
              {MBICO}
            </button>
          ) : (
            <>
              {mbBtn('mfile', tr('zmbFile'))}
              {mbBtn('medit', tr('zmbEdit'))}
              {mbBtn('mview', tr('zmbView'))}
              {mbBtn('mtools', tr('zmbTools'))}
              {mbBtn('mhelp', tr('zmbHelp'))}
            </>
          )}
        </div>
        <button type="button" className="zr-msync" aria-label={tr('zrSync')} onClick={() => (getAccount() ? void doSync() : setZl('prompt'))}>
          <svg className={sy && sy.busy ? 'zl-spin' : ''} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5" />
          </svg>
        </button>
        <button type="button" className="zr-btn" onClick={props.onLegacy}>
          {tr('layout')}
        </button>
      </div>
      {failM && <div className="zr-fail" role="alert">{tr('refSaveFail')}</div>}
      {sy && (
        <div className={`zr-fail zl-sy${sy.err ? '' : ' ok'}${sy.out ? ' out' : ''}`} role={sy.err ? 'alert' : 'status'}>
          {sy.busy && (
            <svg className="zl-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5" />
            </svg>
          )}
          <span>{sy.msg}</span>
        </div>
      )}
      <div className="zr-body">
        {mode === 'wide' && (
          <>
            <aside className="zr-left" style={{ width: sizes.left }}>{left}</aside>
            {splitter('left')}
          </>
        )}
        {mode === 'narrow' && sheet && cur ? (
          <main className="zr-mid zr-sheet">
            <div className="zr-bar">
              <button type="button" className="zr-icon zr-back" aria-label={tr('close')} onClick={() => setSheet(false)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
            </div>
            <ZrInfo key={cur.id} item={cur} onChange={change} fail={fail} {...infoProps(cur.id)} />
          </main>
        ) : (
        <main className="zr-mid">
          <div className="zr-bar">
            {mode !== 'wide' && (
              <button type="button" className="zr-icon" aria-label={tr('more')} aria-expanded={drawer} onClick={() => setDrawer(true)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            )}
            <button
              type="button"
              className="zr-icon zr-nb zc-new"
              aria-label={tr('zrNewItem')}
              aria-haspopup="menu"
              disabled={view === 'trash'}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                ctxOpen('newitem', '', document.documentElement.dir === 'rtl' ? r.right - 240 : r.left, r.bottom)
              }}
            >
              {NEWI}
            </button>
            <button type="button" className="zr-icon zr-nb zc-id" aria-label={tr('zidTip')} disabled={view === 'trash'} onClick={() => setIdOpen(true)}>
              <svg width="22" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 20L15 9M13 5l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 12l.7 1.3L21 14l-1.3.7L19 16l-.7-1.3L17 14l1.3-.7z" />
              </svg>
            </button>
            <button
              type="button"
              className="zr-icon zr-nb zc-att"
              aria-label={tr('zrAddAttach')}
              aria-haspopup="menu"
              disabled={view === 'trash'}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                ctxOpen('tbatt', '', document.documentElement.dir === 'rtl' ? r.right - 240 : r.left, r.bottom)
              }}
            >
              <svg width="22" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 5 5l-8.5 8.5a1.7 1.7 0 0 1-2.5-2.5L14 8" />
              </svg>
            </button>
            <button
              type="button"
              className="zr-icon zr-nb zc-note"
              aria-label={tr('zrAddNote')}
              aria-haspopup="menu"
              disabled={view === 'trash'}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                ctxOpen('newnote', '', document.documentElement.dir === 'rtl' ? r.right - 240 : r.left, r.bottom)
              }}
            >
              <svg width="22" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 3h14v12l-6 6H5zM13 21v-6h6" />
              </svg>
            </button>
            <div className="zr-sbox">
              <button
                type="button"
                className="zr-sm"
                aria-label={tr('zrSearchMode')}
                aria-haspopup="menu"
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect()
                  ctxOpen('smode', '', document.documentElement.dir === 'rtl' ? r.right - 240 : r.left, r.bottom)
                }}
              >
                {MAG}
                {CHV}
              </button>
              <input
                className="zr-si"
                dir="auto"
                value={q}
                placeholder={smLabel}
                aria-label={smLabel}
                autoComplete="off"
                enterKeyHint="search"
                inputMode="search"
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setQ('')
                }}
              />
              {q && (
                <button type="button" className="zr-sx" aria-label={tr('zrClearSearch')} onClick={() => setQ('')}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              )}
            </div>
            <button
              type="button"
              className="zr-icon zr-nb zc-sort"
              aria-label={tr('zrSrtBy')}
              aria-haspopup="menu"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                ctxOpen('sort', '', document.documentElement.dir === 'rtl' ? r.left : r.right - 240, r.bottom)
              }}
            >
              {SORTI}
            </button>
            {itemMenu}
          </div>
          <ZrItems qcDrag={qcMouse ? qcDrag : undefined} qcPrep={qcPrepFor} items={shown} notes={noteRows} onSelNote={pickNote} atts={attRows} onSelAtt={pickAtt} state={state} sel={sel} onSel={pick} multi={multi} barOut={barOut} onTog={mTog} onMAct={mAct} onCtx={(id, px, py) => ctxOpen(view === 'trash' ? 'trash' : 'item', id, px, py)} />
        </main>
        )}
        {mode !== 'narrow' && (
          <>
            {splitter('right')}
            <section className="zr-right" style={{ width: sizes.right }}>
              {cur ? (
                view === 'trash' ? <h3 className="zr-title" dir="auto">{cur.title}</h3> : <ZrInfo key={cur.id} item={cur} onChange={change} fail={fail} {...infoProps(cur.id)} />
              ) : (
                curAtt ? <NtAttInfo att={curAtt} onDelete={() => delAtt(curAtt.id)} onRename={() => renAtt(curAtt.id)} onOpen={curAtt.kind === 'file' && !!curAtt.path ? () => void openAtt(curAtt.id) : undefined} /> : curNote ? <NtEditor key={curNote.id} html={curNote.html} onSave={(h) => saveNote(curNote.id, h)} onDelete={() => delNote(curNote.id)} /> : <div className="zr-empty">{tr('nItems', { n: shown.length })}</div>
              )}
            </section>
          </>
        )}
        {mode !== 'wide' && (
          <div className={`zr-scrim${drawer ? ' on' : ''}`} onClick={() => setDrawer(false)}>
            <aside className="zr-left" onClick={(e) => e.stopPropagation()}>{left}</aside>
          </div>
        )}
      </div>
      {dlg && <ZrDialog key={dlg.title} d={dlg} onClose={() => setDlg(null)} />}
      {zl && <ZrLogin mode={zl} onClose={() => setZl('')} />}
      <ZcTutorial open={zcOpen} onClose={() => setZcOpen(false)} />
      {pickFor && (
        <ZrPick
          key={pickFor}
          opts={pickOpts}
          itemsOf={(v) => items.filter((x) => x.id !== pickFor && inView(v, x, metaRef.current))}
          skip={itemMeta(meta, pickFor).related}
          onOk={(ids) => tagCommit(relMeta(metaRef.current, pickFor, ids, true))}
          onClose={() => setPickFor('')}
        />
      )}
      {ctx && <ZrCtx key={ctx.k + ctx.id + ctx.x + ctx.y} x={ctx.x} y={ctx.y} items={ctxList()} label={ctx.k === 'sort' ? tr('zrSrtBy') : ctx.k.indexOf('m') === 0 && ctx.k !== 'smode' ? tr('zmbMenu') : ctx.k === 'smode' ? tr('zrSearchMode') : ctx.k === 'newitem' ? tr('zrNewItem') : ctx.k === 'tbatt' ? tr('zrAddAttach') : ctx.k === 'newnote' ? tr('zrAddNote') : ctx.k === 'newatt' ? tr('zrAddAttach') : ctx.k === 'item' || ctx.k === 'trash' ? tr('zrItemActions') : tr('zrCollActions')} scroll={ctx.k === 'newitem'} inline={mode === 'narrow'} onClose={() => setCtx(null)} />}
      {rep && <ZrReport item={rep} onClose={() => setRep(null)} />}
      {expIt && <ZrExport item={expIt} meta={meta} onClose={() => setExpIt(null)} />}
      {bibIt && <ZrBib item={bibIt} onClose={() => setBibIt(null)} />}
      {rtfOpen && <ZrRtfScan onClose={() => setRtfOpen(false)} />}
      {aboutOpen && <ZrAbout onClose={() => setAboutOpen(false)} />}
      {idOpen && <ZrIdent getItems={() => itemsRef.current} onAdd={addIdent} onClose={() => setIdOpen(false)} />}
      {impMode && <ZrImport clip={impMode === 'clip'} getItems={() => itemsRef.current} newId={newId} onAdd={addIdent} onClose={() => setImpMode('')} />}
    </div>
  )
}
