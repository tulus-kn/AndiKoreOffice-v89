import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { tr } from './tx'
import type { PdfAnnot } from './pdfEditor'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export type PdfView = {
  pageCount: number
  getAnnots(): PdfAnnot[]
  destroy(): void
}

const STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3]
const ZMIN = STEPS[0]
const ZMAX = STEPS[STEPS.length - 1]
const MAX_PX = 4096
const U = 1.25 // skala UI ONLYOFFICE (pixel-ratio__1_25)
const px = (n: number) => Math.round(n * U * 100) / 100 + 'px'
const EASE = 'transform 220ms cubic-bezier(.2,.8,.2,1)'
const ACC = '#c8575a'
const LINE = 'var(--pv-line)'
const PAL: Record<string, Record<string, string>> = {
  light: { hdr: '#e9eaee', canvas: '#e9eaee', card: '#ffffff', text: '#1f2328', line: '#e3e5e8', press: '#e1e5ea', ctl: '#d5d8dd', menu: '#ffffff', shadow: 'rgba(0,0,0,.18)' },
  dark: { hdr: '#272727', canvas: '#272727', card: '#2c2c2c', text: '#e6e6e6', line: '#3a3a3a', press: '#444444', ctl: '#4a4a4a', menu: '#383838', shadow: 'rgba(0,0,0,.5)' }
}

const IC: Record<string, string> = {
  save: '<path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v5h8V3M7 21v-7h10v7"/>',
  print: '<path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  cut: '<circle cx="6" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>',
  paste: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9z"/>',
  selall: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M9 9h6v6H9z"/>',
  editpdf: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"/><path d="M14 3l5 5v2"/><path d="M8 12h6M8 16h3"/><path d="M21 14l-6 6-3 1 1-3 6-6z"/>',
  hand: '<path d="M8 13V6a1.5 1.5 0 0 1 3 0v5M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6.5 7-3 0-4.5-1.5-6-4l-1.5-3a1.5 1.5 0 0 1 2.5-1.5L8 14"/>',
  select: '<path d="M5 3l14 8-6 2-2 6z"/>',
  first: '<path d="M6 5v14M18 6l-8 6 8 6"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  last: '<path d="M18 5v14M6 6l8 6-8 6"/>',
  fitpage: '<path d="M5 9V6a1 1 0 0 1 1-1h3M15 5h3a1 1 0 0 1 1 1v3M19 15v3a1 1 0 0 1-1 1h-3M9 19H6a1 1 0 0 1-1-1v-3"/>',
  fitwidth: '<path d="M4 6v12M20 6v12M8 12h8M10 9l-3 3 3 3M14 9l3 3-3 3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
  textbox: '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M8 8h8M12 8v9"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  shape: '<circle cx="9" cy="9" r="5"/><rect x="11" y="11" width="9" height="9" rx="1"/>',
  inspage: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M12 11v6M9 14h6"/>',
  rotpage: '<path d="M20 12a8 8 0 1 1-2.5-5.8"/><path d="M20 4v5h-5"/>',
  delpage: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M9.5 12.5l5 5M14.5 12.5l-5 5"/>',
  highlight: '<path d="M9 15l7-7 3 3-7 7H9z"/><path d="M4 21h8"/>',
  underline: '<path d="M7 4v7a5 5 0 0 0 10 0V4M5 21h14"/>',
  strike: '<path d="M5 12h14M16 7a4 4 0 0 0-4-2c-2.5 0-4 1.2-4 3 0 4 8 2 8 6 0 1.8-1.6 3-4 3a4.5 4.5 0 0 1-4-2"/>',
  textfield: '<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 11v2"/>',
  checkbox: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12l3 3 5-6"/>',
  comment: '<path d="M4 5h16v11H9l-5 4z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
  heads: '<path d="M4 6h16M4 11h10M4 16h16M4 21h10"/>',
  thumbs: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>'
}
const ico = (k: string, s = 22) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${IC[k] || ''}</svg>`

type Mode = 'editing' | 'commenting' | 'viewing'
type TabId = 'file' | 'home' | 'insert' | 'forms' | 'comment' | 'view'
const TABS: Record<Mode, TabId[]> = {
  editing: ['file', 'home', 'insert', 'forms', 'comment', 'view'],
  commenting: ['file', 'home', 'comment', 'view'],
  viewing: ['file', 'home', 'view']
}
const TAB_KEY: Record<TabId, string> = { file: 'pvFile', home: 'pvHome', insert: 'pvInsert', forms: 'pvForms', comment: 'pvComment', view: 'pvView' }
const MODE_KEY: Record<Mode, string> = { editing: 'pvEditing', commenting: 'pvCommenting', viewing: 'pvViewing' }
const MODES: Mode[] = ['editing', 'commenting', 'viewing']

function mk<K extends keyof HTMLElementTagNameMap>(tag: K, style = '', html = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag)
  if (style) e.style.cssText = style
  if (html) e.innerHTML = html
  return e
}
const box = (style: string, kids: HTMLElement[]) => {
  const d = mk('div', style)
  for (const k of kids) d.appendChild(k)
  return d
}

type Item = { k: string; label?: string; on?: () => void; act?: boolean; big?: boolean }
function itemBtn(it: Item): HTMLButtonElement {
  const b = mk('button')
  b.type = 'button'
  const live = !!it.on || !!it.act
  b.style.cssText = `display:flex;flex-direction:${it.big ? 'column' : 'row'};align-items:center;justify-content:center;gap:${it.big ? px(2) : px(6)};min-width:${it.big ? px(54) : px(24)};height:${it.big ? px(52) : px(24)};padding:0 ${px(3)};border:0;border-radius:8px;background:${it.act ? 'var(--pv-press)' : 'transparent'};color:inherit;font:inherit;touch-action:manipulation;opacity:${live ? 1 : 0.38};pointer-events:${it.on ? 'auto' : 'none'};flex:none`
  b.innerHTML = ico(it.k, it.big ? 26 : 20) + (it.label ? `<span style="font-size:11px;line-height:1.1;text-align:center;white-space:nowrap">${it.label}</span>` : '')
  if (it.label) b.setAttribute('aria-label', it.label)
  if (it.on) {
    b.onclick = it.on
    b.onpointerdown = () => { b.animate([{ transform: 'scale(1)' }, { transform: 'scale(.9)' }, { transform: 'scale(1)' }], { duration: 160 }) }
  }
  return b
}

export async function mountPdfView(host: HTMLElement, buffer: ArrayBuffer, onSave?: () => Promise<void>, title?: string, onChange?: () => void): Promise<PdfView> {
  const res = new URL('pdfjs/', new URL(import.meta.env.BASE_URL || './', window.location.href)).href
  const task = pdfjs.getDocument({
    data: new Uint8Array(buffer.slice(0)),
    wasmUrl: res + 'wasm/',
    cMapUrl: res + 'cmaps/',
    cMapPacked: true,
    standardFontDataUrl: res + 'standard_fonts/'
  })
  const pdf = await task.promise
  const dpr0 = Math.min(window.devicePixelRatio || 1, 2)
  const baseW = Math.max(host.clientWidth - 24 - Math.round(32 * U), 200)

  const root = mk('div', 'position:relative;display:flex;flex-direction:column;height:100%;width:100%;background:var(--pv-canvas);color:var(--pv-text);font:13px system-ui,sans-serif;overflow:hidden')
  root.className = 'pdfv-root'
  const applyPal = () => {
    const p = PAL[document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light']
    for (const k of Object.keys(p)) root.style.setProperty('--pv-' + k, p[k])
  }
  applyPal()
  const mo = new MutationObserver(applyPal)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  const quick = mk('div', 'flex:none;display:flex;align-items:center;gap:2px;height:44px;padding:0 8px')
  const tabsRow = mk('div', 'flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;height:40px;padding:0 10px')
  const tabsL = mk('div', 'display:flex;align-items:center;gap:2px;overflow-x:auto;min-width:0')
  const tabsR = mk('div', 'display:flex;align-items:center;gap:4px;flex:none')
  const card = mk('div', 'flex:none;margin:4px 10px 6px;padding:6px 4px;border-radius:14px;background:var(--pv-card);display:flex;align-items:stretch;overflow-x:auto;min-height:84px;box-shadow:0 1px 6px var(--pv-shadow)')
  const wrap = mk('div', 'position:relative;flex:1 1 auto;min-height:0;overflow:auto;padding:12px 0 24px;box-sizing:border-box;touch-action:pan-x pan-y;overscroll-behavior:contain')
  wrap.className = 'pdfv-scroll'
  const inner = mk('div', 'display:flex;flex-direction:column;width:max-content;min-width:100%')
  inner.className = 'pdfv-inner'
  wrap.appendChild(inner)
  const status = mk('div', 'flex:none;display:flex;align-items:center;justify-content:space-between;height:40px;padding:0 12px;background:var(--pv-hdr);border-top:1px solid ' + LINE)
  const stPage = mk('span', 'min-width:96px;white-space:nowrap')
  const stZoom = mk('span', 'min-width:96px;text-align:center;white-space:nowrap')
  tabsRow.append(tabsL, tabsR)
  const side = mk('div', `flex:none;width:${px(32)};display:flex;flex-direction:column;align-items:center;gap:${px(6)};padding-top:${px(8)}`)
  side.className = 'pdfv-side'
  const sideSearch = itemBtn({ k: 'search', on: () => toggleSearch() })
  const sideThumbs = itemBtn({ k: 'thumbs', on: () => toggleThumbs() })
  for (const k of ['search', 'comment', 'chat', 'heads', 'thumbs', 'info']) side.appendChild(k === 'search' ? sideSearch : k === 'thumbs' ? sideThumbs : itemBtn({ k }))
  wrap.style.minWidth = '0'
  const mid = mk('div', 'position:relative;flex:1 1 auto;min-height:0;display:flex')
  mid.append(side, wrap)
  root.append(quick, tabsRow, card, mid, status)
  host.appendChild(root)
  root.style.fontSize = '11px'
  quick.style.height = px(24)
  quick.style.padding = '0 ' + px(6)
  tabsRow.style.height = px(24)
  tabsRow.style.padding = '0 ' + px(8)
  card.style.height = px(66)
  card.style.minHeight = px(66)
  card.style.padding = px(7) + ' 0'
  card.style.overflowY = 'hidden'
  status.style.height = '32px'
  status.style.padding = '0 ' + px(10)

  const first = await pdf.getPage(1)
  const fv = first.getViewport({ scale: 1 })
  let zoom = 1
  let gen = 0
  let dead = false
  let done = new Set<number>()
  let slots: HTMLDivElement[] = []
  let io: IntersectionObserver | null = null
  const canvases = new Map<number, HTMLCanvasElement>()
  let pageIn: HTMLInputElement | null = null
  let pageTot: HTMLElement | null = null
  let zoomTxt: HTMLElement | null = null
  let mode: Mode = 'commenting'
  let tab: TabId = 'home'
  let collapsed = false
  let slideDir = 0
  let swGen = 0
  let swAnim: Animation[] = []
  let thumbCur: ((c: number) => void) | null = null

  const showPct = (z: number) => {
    const t = Math.round(z * 100) + '%'
    if (zoomTxt) zoomTxt.textContent = t
    stZoom.textContent = tr('pvZoom') + ' ' + t
  }

  const render = async (slot: HTMLDivElement, g: number) => {
    const n = Number(slot.dataset.n)
    if (dead || g !== gen || done.has(n)) return
    done.add(n)
    try {
      const page = await pdf.getPage(n)
      if (dead || g !== gen) return
      const width = baseW * zoom
      const base = page.getViewport({ scale: 1 })
      const css = width / base.width
      const dpr = Math.min(dpr0, MAX_PX / width)
      const vp = page.getViewport({ scale: css * dpr })
      const canvas = document.createElement('canvas')
      canvas.width = Math.floor(vp.width)
      canvas.height = Math.floor(vp.height)
      canvas.style.width = '100%'
      canvas.style.height = '100%'
      canvas.style.display = 'block'
      await page.render({ canvas, viewport: vp }).promise
      if (dead || g !== gen) return
      slot.style.height = (width * base.height) / base.width + 'px'
      slot.replaceChildren(canvas)
      decorate(slot)
      canvases.set(n, canvas)
      try {
        const pt = await pageText(n)
        if (dead || g !== gen) return
        addText(slot, pt, width)
      } catch (e) {
        console.error('[pdfView] gagal lapisan teks', n, e)
      }
    } catch (e) {
      if (g === gen) done.delete(n)
      console.error('[pdfView] gagal render halaman', n, e)
    }
  }

  const build = () => {
    gen++
    const g = gen
    io?.disconnect()
    done = new Set()
    inner.replaceChildren()
    slots = []
    const width = baseW * zoom
    const h = (width / fv.width) * fv.height
    const gap = 12 * zoom
    wrap.style.paddingTop = gap + 'px'
    io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) if (en.isIntersecting) void render(en.target as HTMLDivElement, g)
      },
      { root: wrap, rootMargin: '600px 0px' }
    )
    for (let n = 1; n <= pdf.numPages; n++) {
      const slot = document.createElement('div')
      slot.dataset.n = String(n)
      slot.style.cssText = `position:relative;flex:none;width:${width}px;height:${h}px;margin:0 auto ${gap}px;background:#fff`
      const old = canvases.get(n)
      if (old) {
        old.style.width = '100%'
        old.style.height = '100%'
        old.style.display = 'block'
        slot.appendChild(old)
      }
      decorate(slot)
      inner.appendChild(slot)
      slots.push(slot)
      io.observe(slot)
    }
    showPct(zoom)
  }

  const curPage = () => {
    const y = wrap.scrollTop + wrap.clientHeight / 3
    let c = 1
    for (const s of slots) {
      if (s.offsetTop <= y) c = Number(s.dataset.n)
      else break
    }
    return c
  }
  const updPage = () => {
    const c = curPage()
    if (pageIn && document.activeElement !== pageIn) pageIn.value = String(c)
    if (pageTot) pageTot.textContent = '/ ' + pdf.numPages
    stPage.textContent = tr('pvPageOf', { n: c, m: pdf.numPages })
    if (thumbCur) thumbCur(c)
  }
  const goPage = (n: number) => {
    const k = Math.min(Math.max(Math.round(n) || 1, 1), pdf.numPages)
    const s = slots[k - 1]
    if (s) wrap.scrollTop = s.offsetTop - 12 * zoom
    updPage()
  }

  const setZoom = (z: number, f?: { x: number; y: number }) => {
    const r = z / zoom
    const ratio = wrap.scrollHeight ? wrap.scrollTop / wrap.scrollHeight : 0
    const sl = wrap.scrollLeft
    const st = wrap.scrollTop
    const x0 = slots[0] ? slots[0].offsetLeft : 0
    zoom = z
    build()
    if (f) {
      const x1 = slots[0] ? slots[0].offsetLeft : 0
      wrap.scrollLeft = (sl + f.x - x0) * r + x1 - f.x
      wrap.scrollTop = (st + f.y) * r - f.y
    } else {
      wrap.scrollTop = ratio * wrap.scrollHeight
    }
    updPage()
  }
  const zoomOut = () => { const p = STEPS.filter((s) => s < zoom - 0.001); if (p.length) setZoom(p[p.length - 1]) }
  const zoomIn = () => { const n = STEPS.find((s) => s > zoom + 0.001); if (n) setZoom(n) }
  const fitWidth = () => setZoom(1)
  const fitPage = () => {
    const ph = (baseW / fv.width) * fv.height
    setZoom(Math.min(1, Math.max((wrap.clientHeight - 24) / ph, ZMIN)))
  }

  let raf = 0
  const onScroll = () => {
    if (raf) return
    raf = requestAnimationFrame(() => { raf = 0; updPage() })
  }
  wrap.addEventListener('scroll', onScroll, { passive: true })

  // ---------- menu popup ----------
  let menuEl: HTMLDivElement | null = null
  let menuAnchor: HTMLElement | null = null
  const closeMenu = (instant = false) => {
    const m = menuEl
    menuEl = null
    menuAnchor = null
    if (!m) return
    if (instant) { m.remove(); return }
    m.style.pointerEvents = 'none'
    const a = m.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px) scale(.96)' }],
      { duration: 130, easing: 'ease-in', fill: 'forwards' }
    )
    a.onfinish = () => m.remove()
    a.oncancel = () => m.remove()
  }
  const openMenu = (a: HTMLElement, items: { label: string; on: () => void; sel?: boolean }[]) => {
    if (menuAnchor === a) { closeMenu(); return }
    closeMenu()
    const m = mk('div', 'position:absolute;z-index:5;min-width:120px;max-height:50vh;overflow:auto;padding:6px;border-radius:12px;background:var(--pv-menu);box-shadow:0 6px 24px var(--pv-shadow);display:flex;flex-direction:column')
    for (const it of items) {
      const b = mk('button', `display:flex;align-items:center;height:36px;padding:0 14px;border:0;border-radius:8px;background:${it.sel ? 'var(--pv-press)' : 'transparent'};color:inherit;font:inherit;text-align:left;white-space:nowrap;touch-action:manipulation`)
      b.type = 'button'
      b.textContent = it.label
      b.onclick = () => { closeMenu(); it.on() }
      m.appendChild(b)
    }
    const r = root.getBoundingClientRect()
    const ar = a.getBoundingClientRect()
    m.style.top = ar.bottom - r.top + 4 + 'px'
    if (ar.left - r.left > r.width / 2) m.style.right = r.right - ar.right + 'px'
    else m.style.left = ar.left - r.left + 'px'
    root.appendChild(m)
    m.animate([{ opacity: 0, transform: 'translateY(-6px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: 'ease-out' })
    menuEl = m
    menuAnchor = a
  }
  const onRootDown = (e: PointerEvent) => {
    const t = e.target as Node
    if (menuEl && !menuEl.contains(t) && !(menuAnchor && menuAnchor.contains(t))) closeMenu()
  }
  root.addEventListener('pointerdown', onRootDown)

  // ---------- anotasi: highlight, underline, strikeout ----------
  type Ann = PdfAnnot
  type Rc = { x: number; y: number; w: number; h: number }
  const anns: Ann[] = []
  const drawAnn = (slot: HTMLDivElement) => {
    slot.querySelector('.pdfv-an')?.remove()
    const n = Number(slot.dataset.n)
    const mine = anns.filter((a) => a.p === n)
    if (!mine.length) return
    const ov = mk('div', 'position:absolute;inset:0;pointer-events:none;z-index:1')
    ov.className = 'pdfv-an'
    for (const a of mine) {
      for (const q of a.q) {
        const pos = 'position:absolute;left:' + q.l * 100 + '%;width:' + q.w * 100 + '%;'
        if (a.k === 'hl') ov.appendChild(mk('div', pos + 'top:' + q.t * 100 + '%;height:' + q.h * 100 + '%;border-radius:2px;mix-blend-mode:multiply;background:rgba(255,230,0,.5)'))
        else if (a.k === 'ul') ov.appendChild(mk('div', pos + 'top:calc(' + (q.t + q.h) * 100 + '% - 2px);height:2px;background:#1a73e8'))
        else ov.appendChild(mk('div', pos + 'top:calc(' + (q.t + q.h / 2) * 100 + '% - 1px);height:2px;background:#d32f2f'))
      }
    }
    slot.appendChild(ov)
  }
  const redrawAnn = () => { for (const s of slots) drawAnn(s) }
  const selRects = () => {
    const out = new Map<number, { sw: number; sh: number; r: Rc[] }>()
    const sel = document.getSelection()
    if (!sel || !sel.rangeCount || sel.isCollapsed) return out
    const rg = sel.getRangeAt(0)
    for (const sp of Array.from(inner.querySelectorAll<HTMLElement>('.pdfv-tl span'))) {
      const tn = sp.firstChild
      if (!tn || !rg.intersectsNode(sp)) continue
      const t = tn.textContent || ''
      const a = rg.startContainer === tn ? rg.startOffset : 0
      const b = rg.endContainer === tn ? rg.endOffset : t.length
      if (b <= a) continue
      const slot = sp.closest<HTMLElement>('[data-n]')
      if (!slot) continue
      const rr = document.createRange()
      rr.setStart(tn, a)
      rr.setEnd(tn, b)
      const bb = rr.getBoundingClientRect()
      if (bb.width < 0.5 || bb.height < 0.5) continue
      const sr = slot.getBoundingClientRect()
      const n = Number(slot.dataset.n)
      let g = out.get(n)
      if (!g) {
        g = { sw: sr.width, sh: sr.height, r: [] }
        out.set(n, g)
      }
      g.r.push({ x: bb.left - sr.left, y: bb.top - sr.top, w: bb.width, h: bb.height })
    }
    return out
  }
  const addAnn = (k: Ann['k']) => {
    const got = selRects()
    if (!got.size) return
    for (const [p, g] of got) {
      const m: Rc[] = []
      for (const c of g.r) {
        const l = m[m.length - 1]
        if (l && Math.abs(c.y - l.y) < l.h * 0.5 && c.x <= l.x + l.w + l.h * 0.6) {
          const x2 = Math.max(l.x + l.w, c.x + c.w)
          const y1 = Math.min(l.y, c.y)
          const y2 = Math.max(l.y + l.h, c.y + c.h)
          l.w = x2 - l.x
          l.y = y1
          l.h = y2 - y1
        } else m.push({ ...c })
      }
      anns.push({ k, p, q: m.map((c) => ({ l: c.x / g.sw, t: c.y / g.sh, w: c.w / g.sw, h: c.h / g.sh })) })
    }
    document.getSelection()?.removeAllRanges()
    redrawAnn()
    onChange?.()
  }

  // ---------- panel kiri: cari teks ----------
  type Mark = { l: number; t: number; w: number; h: number; i: number }
  type PgTxt = { pw: number; ph: number; it: { s: string; l: number; t: number; w: number; h: number; f: string }[] }
  type Hit = { p: number; y: number; pre: string; mid: string; post: string }
  const MAXH = 500
  const mul = (a: number[], b: number[]) => [
    a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]
  ]
  const txt = new Map<number, PgTxt>()
  const marks = new Map<number, Mark[]>()
  let hits: Hit[] = []
  let rows: HTMLButtonElement[] = []
  let cur = -1
  let sgen = 0
  let lastQ = ''
  let infoEl: HTMLElement | null = null
  let pane: HTMLDivElement | null = null
  let paneKind = ''
  let paneEnd: (() => void) | null = null

  const decorate = (slot: HTMLDivElement) => {
    slot.querySelector('.pdfv-hl')?.remove()
    drawAnn(slot)
    const ms = marks.get(Number(slot.dataset.n))
    if (!ms || !ms.length) return
    const ov = mk('div', 'position:absolute;inset:0;pointer-events:none;z-index:1')
    ov.className = 'pdfv-hl'
    for (const m of ms) {
      ov.appendChild(mk('div', `position:absolute;left:${m.l}%;top:${m.t}%;width:${m.w}%;height:${m.h}%;border-radius:2px;mix-blend-mode:multiply;background:${m.i === cur ? 'rgba(255,140,0,.55)' : 'rgba(255,230,0,.4)'}`))
    }
    slot.appendChild(ov)
  }
  const redraw = () => { for (const s of slots) decorate(s) }

  const needSp = (p: PgTxt['it'][number], c: PgTxt['it'][number]): boolean => {
    if (/\s$/.test(p.s) || /^\s/.test(c.s)) return false
    if (Math.abs(c.t - p.t) > p.h * 0.5) return true
    const gap = Math.min(Math.abs(c.l - (p.l + p.w)), Math.abs(p.l - (c.l + c.w)))
    return gap > p.h * 0.15
  }

  const mctx = document.createElement('canvas').getContext('2d')
  const rtlRe = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/
  const span = (x: PgTxt['it'][number], s0: number, e0: number, L: number): [number, number] => {
    const lin: [number, number] = [(s0 / L) * x.w, ((e0 - s0) / L) * x.w]
    if (!mctx || x.s.length !== L || rtlRe.test(x.s)) return lin
    mctx.font = x.f
    const tot = mctx.measureText(x.s).width
    if (!(tot > 0)) return lin
    const k = x.w / tot
    const a = mctx.measureText(x.s.slice(0, s0)).width * k
    const b = mctx.measureText(x.s.slice(0, e0)).width * k
    return [a, b - a]
  }

  const tlSty = document.createElement('style')
  tlSty.textContent = '.pdfv-tl{direction:ltr;user-select:text;-webkit-user-select:text}.pdfv-tl span{position:absolute;color:transparent;white-space:pre;transform-origin:0 0;cursor:text}.pdfv-tl ::selection{background:rgba(0,100,255,.3)}'
  root.appendChild(tlSty)
  const addText = (slot: HTMLDivElement, pt: PgTxt, width: number) => {
    slot.querySelector('.pdfv-tl')?.remove()
    if (!pt.it.length) return
    const k = width / pt.pw
    const L = mk('div', 'position:absolute;inset:0;overflow:hidden;z-index:2')
    L.className = 'pdfv-tl'
    type It = PgTxt['it'][number]
    const its = pt.it.filter((x) => x.h * k >= 1)
    const sameRow = (a: It, b: It) => Math.abs(a.t - b.t) <= a.h * 0.5
    const frag = document.createDocumentFragment()
    for (let n = 0; n < its.length; n++) {
      const x = its[n]
      const pv = its[n - 1]
      const nx = its[n + 1]
      const fs = x.h * k
      let sx = 1
      if (mctx) {
        mctx.font = x.f
        const tot = mctx.measureText(x.s).width
        if (tot > 0) sx = Math.min(Math.max(x.w / tot, 0.2), 5)
      }
      const padX = 0.15 * fs
      const lead = !pv || !sameRow(x, pv) ? Math.min(x.l * k, 3 * fs) : padX
      const trail = !nx || !sameRow(x, nx) ? Math.min(Math.max(width - (x.l + x.w) * k, 0), 3 * fs) : padX
      let down = 0
      for (let m = n + 1; m < its.length; m++) {
        if (!sameRow(x, its[m])) { down = (its[m].t - (x.t + x.h)) * k; break }
      }
      down = Math.min(Math.max(down, 0), 2 * fs)
      const fam = x.f.slice(x.f.indexOf('px ') + 3)
      const sp = document.createElement('span')
      sp.textContent = x.s
      sp.dataset.g = !nx || !sameRow(x, nx) ? '\n' : needSp(x, nx) ? ' ' : ''
      sp.style.cssText = 'left:' + (x.l * k - lead) + 'px;top:' + x.t * k + 'px;font:' + fs + 'px ' + fam + ';line-height:1;padding:0 ' + trail / sx + 'px ' + down + 'px ' + lead / sx + 'px;transform:scaleX(' + sx + ')'
      frag.appendChild(sp)
    }
    L.appendChild(frag)
    slot.appendChild(L)
  }

  const pageText = async (n: number): Promise<PgTxt> => {
    const c = txt.get(n)
    if (c) return c
    const page = await pdf.getPage(n)
    const vp = page.getViewport({ scale: 1 })
    const tc = await page.getTextContent()
    const it: PgTxt['it'] = []
    for (const x of tc.items) {
      if (!('str' in x) || !x.str) continue
      const m = mul(vp.transform as number[], x.transform as number[])
      const fh = Math.hypot(m[2], m[3])
      const fam = (tc.styles as Record<string, { fontFamily?: string }>)[x.fontName]?.fontFamily
      it.push({ s: x.str, l: m[4], t: m[5] - fh, w: x.width, h: fh, f: Math.max(fh, 1) + 'px ' + (fam || 'sans-serif') })
    }
    const r: PgTxt = { pw: vp.width, ph: vp.height, it }
    txt.set(n, r)
    return r
  }

  const selectHit = (k: number) => {
    if (!hits.length) return
    cur = ((k % hits.length) + hits.length) % hits.length
    const h = hits[cur]
    redraw()
    const s = slots[h.p - 1]
    if (s) wrap.scrollTop = Math.max(0, s.offsetTop + (h.y / 100) * s.offsetHeight - wrap.clientHeight / 3)
    rows.forEach((r, i) => { r.style.background = i === cur ? 'var(--pv-press)' : 'transparent' })
    const r = rows[cur]
    const L = r ? r.parentElement : null
    if (r && L) {
      if (r.offsetTop < L.scrollTop) L.scrollTop = r.offsetTop
      else if (r.offsetTop + r.offsetHeight > L.scrollTop + L.clientHeight) L.scrollTop = r.offsetTop + r.offsetHeight - L.clientHeight
    }
    if (infoEl) infoEl.textContent = tr('pvSearchOf', { i: cur + 1, n: hits.length })
  }

  const addRow = (h: Hit, k: number, list: HTMLElement) => {
    const b = mk('button', `display:block;width:100%;text-align:start;padding:${px(6)} ${px(10)};border:0;border-bottom:1px solid var(--pv-line);background:transparent;color:inherit;font:inherit;touch-action:manipulation`)
    b.type = 'button'
    const t = mk('div', 'opacity:.7;font-size:11px;margin-bottom:2px')
    t.textContent = tr('pvPageN', { n: h.p })
    const m = mk('span', 'background:rgba(255,200,0,.45);border-radius:2px')
    m.textContent = h.mid
    const s = mk('div', 'overflow-wrap:anywhere')
    s.append(document.createTextNode(h.pre), m, document.createTextNode(h.post))
    b.append(t, s)
    b.onclick = () => selectHit(k)
    list.appendChild(b)
    rows.push(b)
  }

  const runSearch = async (raw: string, list: HTMLElement) => {
    const g = ++sgen
    hits = []
    rows = []
    cur = -1
    marks.clear()
    redraw()
    list.replaceChildren()
    const nq = raw.trim().toLowerCase()
    lastQ = nq
    if (!nq) { if (infoEl) infoEl.textContent = ''; return }
    if (infoEl) infoEl.textContent = tr('pvSearching')
    for (let n = 1; n <= pdf.numPages && hits.length < MAXH; n++) {
      let pt: PgTxt
      try { pt = await pageText(n) } catch { continue }
      if (dead || g !== sgen) return
      const lows = pt.it.map((x) => x.s.toLowerCase())
      const starts: number[] = []
      let full = ''
      let orig = ''
      for (let a = 0; a < pt.it.length; a++) {
        if (a > 0 && needSp(pt.it[a - 1], pt.it[a])) { full += ' '; orig += ' ' }
        starts.push(full.length)
        full += lows[a]
        orig += pt.it[a].s
      }
      const src = orig.length === full.length ? orig : full
      let pos = full.indexOf(nq)
      let j = 0
      const pm: Mark[] = []
      while (pos >= 0 && hits.length < MAXH) {
        const end = pos + nq.length
        while (j < pt.it.length - 1 && starts[j + 1] <= pos) j++
        const k = hits.length
        let y = 0
        for (let a = j; a < pt.it.length && starts[a] < end; a++) {
          const x = pt.it[a]
          const L = Math.max(lows[a].length, 1)
          const s0 = Math.max(pos, starts[a]) - starts[a]
          const e0 = Math.min(end, starts[a] + L) - starts[a]
          const t = (x.t / pt.ph) * 100
          if (a === j) y = t
          const [ox, ow] = span(x, s0, e0, L)
          pm.push({ l: ((x.l + ox) / pt.pw) * 100, t, w: (ow / pt.pw) * 100, h: (x.h / pt.ph) * 100, i: k })
        }
        hits.push({ p: n, y, pre: src.slice(Math.max(0, pos - 24), pos), mid: src.slice(pos, end), post: src.slice(end, end + 36) })
        addRow(hits[k], k, list)
        pos = full.indexOf(nq, end)
      }
      if (pm.length) {
        marks.set(n, pm)
        const sl = slots[n - 1]
        if (sl) decorate(sl)
      }
      if (hits.length && cur < 0) selectHit(0)
      else if (infoEl && hits.length) infoEl.textContent = tr('pvSearchOf', { i: cur + 1, n: hits.length })
    }
    if (dead || g !== sgen) return
    if (infoEl) infoEl.textContent = hits.length ? tr('pvSearchOf', { i: cur + 1, n: hits.length }) : tr('pvSearchNone')
  }

  const shiftX = () => (document.documentElement.dir === 'rtl' ? 16 : -16)
  const closePane = (instant = false) => {
    const p = pane
    if (!p) return
    pane = null
    paneKind = ''
    const end = paneEnd
    paneEnd = null
    if (end) end()
    sideSearch.style.background = 'transparent'
    sideThumbs.style.background = 'transparent'
    if (instant) { p.remove(); return }
    p.style.pointerEvents = 'none'
    const a = p.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${shiftX()}px)` }],
      { duration: 170, easing: 'ease-in', fill: 'forwards' }
    )
    a.onfinish = () => p.remove()
    a.oncancel = () => p.remove()
  }
  const openPane = (kind: string, el: HTMLDivElement, end: () => void) => {
    closePane()
    pane = el
    paneKind = kind
    paneEnd = end
    mid.appendChild(el)
    el.animate(
      [{ opacity: 0, transform: `translateX(${shiftX()}px)` }, { opacity: 1, transform: 'none' }],
      { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' }
    )
  }

  const buildSearch = (): HTMLDivElement => {
    const p = mk('div', paneCss())
    const head = mk('div', `flex:none;display:flex;align-items:center;gap:${px(2)};padding:${px(6)};border-bottom:1px solid var(--pv-line)`)
    const inp = mk('input', `flex:1;min-width:0;height:${px(22)};padding:0 ${px(6)};border:1px solid var(--pv-ctl);border-radius:4px;background:transparent;color:inherit;font:inherit;outline:none`)
    inp.type = 'text'
    inp.placeholder = tr('pvSearchHint')
    inp.setAttribute('aria-label', tr('pvSearch'))
    inp.enterKeyHint = 'search'
    const info = mk('div', `flex:none;padding:${px(4)} ${px(10)};opacity:.75;font-size:11px;min-height:${px(14)}`)
    const list = mk('div', 'position:relative;flex:1 1 auto;min-height:0;overflow:auto')
    infoEl = info
    let tm: ReturnType<typeof setTimeout> | undefined
    inp.oninput = () => {
      clearTimeout(tm)
      tm = setTimeout(() => { void runSearch(inp.value, list) }, 250)
    }
    inp.onkeydown = (e) => {
      if (e.key !== 'Enter') return
      clearTimeout(tm)
      if (hits.length && inp.value.trim().toLowerCase() === lastQ) selectHit(cur + 1)
      else void runSearch(inp.value, list)
    }
    const bClose = itemBtn({ k: 'close', on: () => closePane() })
    bClose.setAttribute('aria-label', tr('pvClose'))
    head.append(inp, itemBtn({ k: 'prev', on: () => selectHit(cur - 1) }), itemBtn({ k: 'next', on: () => selectHit(cur + 1) }), bClose)
    p.append(head, info, list)
    return p
  }
  const paneCss = () => `position:absolute;top:6px;bottom:6px;inset-inline-start:${side.offsetWidth + 4}px;width:min(${px(240)},80%);z-index:3;display:flex;flex-direction:column;overflow:hidden;border-radius:14px;background:var(--pv-card);border:1px solid var(--pv-line);box-shadow:0 2px 12px var(--pv-shadow)`

  // ---------- panel kiri: thumbnail ----------
  let tg = 0
  const buildThumbs = (): { el: HTMLDivElement; end: () => void } => {
    const g = ++tg
    const p = mk('div', paneCss())
    const head = mk('div', `flex:none;display:flex;align-items:center;justify-content:space-between;padding:${px(6)} ${px(6)} ${px(6)} ${px(12)};border-bottom:1px solid var(--pv-line)`)
    const title = mk('span', 'font-size:12px')
    title.textContent = tr('pvThumbs')
    const bClose = itemBtn({ k: 'close', on: () => closePane() })
    bClose.setAttribute('aria-label', tr('pvClose'))
    const bOut = itemBtn({ k: 'minus', on: () => zoomBy(1 / 1.25) })
    const bIn = itemBtn({ k: 'plus', on: () => zoomBy(1.25) })
    const grp = mk('div', 'display:flex;align-items:center')
    grp.append(bOut, bIn, bClose)
    head.append(title, grp)
    const list = mk('div', `position:relative;flex:1 1 auto;min-height:0;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:${px(10)};padding:${px(10)} 0;touch-action:pan-x pan-y;overscroll-behavior:contain`)
    p.append(head, list)
    const TMIN = Math.round(70 * U)
    const TMAX = Math.round(360 * U)
    let tw = Math.round(130 * U)
    try {
      const sv = Number(localStorage.getItem('oo-web-local-pdfthumb'))
      if (sv >= TMIN && sv <= TMAX) tw = sv
    } catch {}
    let zg = 0
    const paneW = () => `min(${Math.max(Math.round(240 * U), tw + 32)}px,85%)`
    p.style.width = paneW()
    p.style.transition = 'width .16s ease-out'
    const cells: HTMLDivElement[] = []
    const thumbs: HTMLDivElement[] = []
    const vis = new Set<HTMLDivElement>()
    const done = new Set<number>()
    const q: HTMLDivElement[] = []
    let busy = false
    const pump = async () => {
      if (busy) return
      busy = true
      while (q.length) {
        if (dead || g !== tg) break
        const s = q.shift() as HTMLDivElement
        if (!vis.has(s)) continue
        const n = Number(s.dataset.n)
        try {
          const z = zg
          const page = await pdf.getPage(n)
          if (dead || g !== tg) break
          const b = page.getViewport({ scale: 1 })
          const dpr = Math.min(dpr0, 2)
          const vp = page.getViewport({ scale: (tw / b.width) * dpr })
          const c = document.createElement('canvas')
          c.width = Math.floor(vp.width)
          c.height = Math.floor(vp.height)
          c.style.cssText = 'width:100%;height:100%;display:block'
          await page.render({ canvas: c, viewport: vp }).promise
          if (dead || g !== tg) break
          if (z !== zg) continue
          s.style.aspectRatio = b.width + ' / ' + b.height
          s.replaceChildren(c)
          done.add(n)
        } catch (e) {
          console.error('[pdfView] gagal render thumbnail', n, e)
        }
      }
      busy = false
    }
    const io2 = new IntersectionObserver((es) => {
      for (const e of es) {
        const s = e.target as HTMLDivElement
        if (e.isIntersecting) {
          vis.add(s)
          if (!done.has(Number(s.dataset.n)) && !q.includes(s)) q.push(s)
        } else vis.delete(s)
      }
      void pump()
    }, { root: list, rootMargin: '200px 0px' })
    for (let n = 1; n <= pdf.numPages; n++) {
      const cell = mk('div', 'flex:none;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;touch-action:manipulation')
      const t = mk('div', `flex:none;width:${tw}px;aspect-ratio:${fv.width} / ${fv.height};background:#fff;border-radius:4px;overflow:hidden`)
      t.dataset.n = String(n)
      const lb = mk('span', 'font-size:11px;opacity:.8')
      lb.textContent = String(n)
      cell.append(t, lb)
      cell.onclick = () => goPage(n)
      list.appendChild(cell)
      cells.push(cell)
      thumbs.push(t)
      io2.observe(t)
    }
    thumbCur = (c: number) => {
      thumbs.forEach((t, i) => { t.style.boxShadow = i === c - 1 ? `0 0 0 2px ${ACC}` : 'none' })
      const cell = cells[c - 1]
      if (cell && (cell.offsetTop < list.scrollTop || cell.offsetTop + cell.offsetHeight > list.scrollTop + list.clientHeight)) {
        list.scrollTop = Math.max(0, cell.offsetTop - (list.clientHeight - cell.offsetHeight) / 2)
      }
    }
    const setTw = (nw: number, final: boolean) => {
      const ratio = list.scrollHeight ? list.scrollTop / list.scrollHeight : 0
      tw = Math.min(Math.max(Math.round(nw), TMIN), TMAX)
      for (const t of thumbs) t.style.width = tw + 'px'
      p.style.width = paneW()
      list.scrollTop = ratio * list.scrollHeight
      bOut.style.opacity = tw <= TMIN ? '.38' : '1'
      bIn.style.opacity = tw >= TMAX ? '.38' : '1'
      if (!final) return
      try { localStorage.setItem('oo-web-local-pdfthumb', String(tw)) } catch {}
      zg++
      q.length = 0
      done.clear()
      vis.forEach((sl) => { q.push(sl) })
      void pump()
    }
    const zoomBy = (f: number) => setTw(tw * f, true)
    setTw(tw, false)
    let pd = 0
    let pw = 0
    const pdist = (e: TouchEvent) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY)
    list.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        pd = pdist(e)
        pw = tw
        p.style.transition = 'none'
      }
    }, { passive: true })
    list.addEventListener('touchmove', (e) => {
      if (pd > 0 && e.touches.length === 2) {
        if (e.cancelable) e.preventDefault()
        setTw(pw * (pdist(e) / pd), false)
      }
    }, { passive: false })
    const pEnd = (e: TouchEvent) => {
      if (pd > 0 && e.touches.length < 2) {
        pd = 0
        p.style.transition = 'width .16s ease-out'
        setTw(tw, true)
      }
    }
    list.addEventListener('touchend', pEnd, { passive: true })
    list.addEventListener('touchcancel', pEnd, { passive: true })
    return {
      el: p,
      end: () => {
        tg++
        io2.disconnect()
        q.length = 0
        thumbCur = null
      }
    }
  }
  const toggleThumbs = () => {
    if (paneKind === 'thumbs') { closePane(); return }
    const b = buildThumbs()
    openPane('thumbs', b.el, b.end)
    sideThumbs.style.background = 'var(--pv-press)'
    if (thumbCur) thumbCur(curPage())
  }

  const toggleSearch = () => {
    if (paneKind === 'search') { closePane(); return }
    const el = buildSearch()
    openPane('search', el, () => {
      sgen++
      hits = []
      rows = []
      cur = -1
      infoEl = null
      marks.clear()
      redraw()
    })
    sideSearch.style.background = 'var(--pv-press)'
    const inp = el.querySelector('input')
    if (inp) inp.focus()
  }

  // ---------- salin, pilih semua, tangan ----------
  type Tool = 'select' | 'hand'
  type It2 = PgTxt['it'][number]
  let tool: Tool = 'select'
  let allSel = false
  let allRange: Range | null = null
  let selBusy = false
  const toolBtn: { hand?: HTMLButtonElement; select?: HTMLButtonElement } = {}
  const handSty = document.createElement('style')
  handSty.textContent = '.pdfv-hand .pdfv-tl{pointer-events:none;-webkit-user-select:none;user-select:none}'
  root.appendChild(handSty)
  const paintTool = () => {
    if (toolBtn.hand) toolBtn.hand.style.background = tool === 'hand' ? 'var(--pv-press)' : 'transparent'
    if (toolBtn.select) toolBtn.select.style.background = tool === 'select' ? 'var(--pv-press)' : 'transparent'
  }
  const setTool = (t: Tool) => {
    if (tool === t) return
    tool = t
    root.classList.toggle('pdfv-hand', t === 'hand')
    wrap.style.cursor = t === 'hand' ? 'grab' : ''
    if (t === 'hand') {
      document.getSelection()?.removeAllRanges()
      allSel = false
    }
    paintTool()
  }

  const sepAfter = (x: It2, nx: It2 | undefined) => (!nx || Math.abs(nx.t - x.t) > x.h * 0.5 ? '\n' : needSp(x, nx) ? ' ' : '')
  const selText = (): string => {
    const sel = document.getSelection()
    if (!sel || !sel.rangeCount || sel.isCollapsed) return ''
    const r = sel.getRangeAt(0)
    let out = ''
    let sep = ''
    for (const sp of Array.from(inner.querySelectorAll<HTMLElement>('.pdfv-tl span'))) {
      const tn = sp.firstChild
      if (!tn || !r.intersectsNode(sp)) continue
      const t = tn.textContent || ''
      const a = r.startContainer === tn ? r.startOffset : 0
      const b = r.endContainer === tn ? r.endOffset : t.length
      if (b <= a) continue
      out += sep + t.slice(a, b)
      sep = b === t.length ? sp.dataset.g || '' : ''
    }
    return out.replace(/\s+$/, '')
  }
  const allTextSync = (): string => {
    const parts: string[] = []
    for (let n = 1; n <= pdf.numPages; n++) {
      const pt = txt.get(n)
      if (!pt) continue
      let t = ''
      for (let i = 0; i < pt.it.length; i++) t += pt.it[i].s + sepAfter(pt.it[i], pt.it[i + 1])
      parts.push(t.replace(/\s+$/, ''))
    }
    return parts.join('\n\n')
  }
  const writeClip = async (t: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(t)
      return true
    } catch { /* lanjut ke cadangan */ }
    const sel = document.getSelection()
    const keep = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null
    const ta = document.createElement('textarea')
    ta.value = t
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'
    root.appendChild(ta)
    ta.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch { ok = false }
    ta.remove()
    if (keep && sel) {
      sel.removeAllRanges()
      sel.addRange(keep)
    }
    return ok
  }
  const doCopy = async () => {
    const t = allSel ? allTextSync() : selText()
    if (!t) return
    if (!(await writeClip(t))) console.error('[pdfView] gagal menyalin ke papan klip')
  }
  const selectAll = async () => {
    if (selBusy) return
    selBusy = true
    try {
      if (tool === 'hand') setTool('select')
      for (let n = 1; n <= pdf.numPages; n++) {
        if (dead) return
        try { await pageText(n) } catch { /* lewati halaman bermasalah */ }
      }
      if (dead) return
      const spans = Array.from(inner.querySelectorAll<HTMLElement>('.pdfv-tl span'))
      const sel = document.getSelection()
      if (!spans.length || !sel) return
      const r = document.createRange()
      r.setStartBefore(spans[0])
      r.setEndAfter(spans[spans.length - 1])
      sel.removeAllRanges()
      sel.addRange(r)
      allRange = r
      allSel = true
    } finally {
      selBusy = false
    }
  }
  const onSelCh = () => {
    if (!allSel) return
    const sel = document.getSelection()
    const r = sel && sel.rangeCount ? sel.getRangeAt(0) : null
    if (!r || !allRange || r.compareBoundaryPoints(Range.START_TO_START, allRange) !== 0 || r.compareBoundaryPoints(Range.END_TO_END, allRange) !== 0) allSel = false
  }
  document.addEventListener('selectionchange', onSelCh)
  root.addEventListener('focusin', () => { allSel = false })
  root.addEventListener('copy', (e) => {
    const a = document.activeElement
    if (a instanceof HTMLInputElement || a instanceof HTMLTextAreaElement) return
    const t = allSel ? allTextSync() : selText()
    if (!t || !e.clipboardData) return
    e.clipboardData.setData('text/plain', t)
    e.preventDefault()
  })

  let drag: { id: number; x: number; y: number; l: number; t: number } | null = null
  wrap.addEventListener('pointerdown', (e) => {
    allSel = false
    if (tool !== 'hand' || e.pointerType !== 'mouse' || e.button !== 0) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, l: wrap.scrollLeft, t: wrap.scrollTop }
    wrap.setPointerCapture(e.pointerId)
    wrap.style.cursor = 'grabbing'
  })
  wrap.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return
    wrap.scrollLeft = drag.l - (e.clientX - drag.x)
    wrap.scrollTop = drag.t - (e.clientY - drag.y)
  })
  const endDrag = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    drag = null
    wrap.style.cursor = tool === 'hand' ? 'grab' : ''
  }
  wrap.addEventListener('pointerup', endDrag)
  wrap.addEventListener('pointercancel', endDrag)

  // ---------- simpan ----------
  const saveBtn = itemBtn({ k: 'save', on: onSave ? () => { void doSave() } : undefined })
  saveBtn.className = 'pdfv-save'
  let saving = false
  async function doSave() {
    if (!onSave || saving) return
    saving = true
    const pulse = saveBtn.animate([{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 700, iterations: Infinity })
    try {
      await onSave()
    } finally {
      pulse.cancel()
      saving = false
    }
  }
  const ttl = mk('span', 'flex:1;min-width:0;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;opacity:.9;padding:0 8px')
  ttl.textContent = title || ''
  quick.append(saveBtn, itemBtn({ k: 'print' }), itemBtn({ k: 'undo' }), itemBtn({ k: 'redo' }), ttl)

  // ---------- ribbon ----------
  const navGroup = () => {
    const pb = mk('div', 'display:flex;align-items:center;gap:4px;height:32px;padding:0 12px;border-radius:8px;border:1px solid var(--pv-ctl);align-self:flex-start')
    const inp = mk('input', 'width:36px;background:transparent;border:0;outline:none;color:inherit;font:inherit;text-align:right;padding:0')
    inp.inputMode = 'numeric'
    const tot = mk('span', 'opacity:.8')
    inp.onfocus = () => inp.select()
    inp.onchange = () => goPage(Number(inp.value))
    inp.onkeydown = (e) => { if (e.key === 'Enter') inp.blur() }
    pb.append(inp, tot)
    pageIn = inp
    pageTot = tot
    const navs: [string, () => void][] = [
      ['first', () => goPage(1)],
      ['prev', () => goPage(curPage() - 1)],
      ['next', () => goPage(curPage() + 1)],
      ['last', () => goPage(pdf.numPages)]
    ]
    const row = box('display:flex', navs.map(([k, on]) => itemBtn({ k, on })))
    return box('display:flex;flex-direction:column;justify-content:space-between;padding:2px 10px;gap:4px', [pb, row])
  }
  const zoomGroup = () => {
    const zb = mk('button', 'display:flex;align-items:center;justify-content:space-between;gap:6px;width:88px;height:32px;padding:0 10px;border-radius:8px;border:1px solid var(--pv-ctl);background:transparent;color:inherit;font:inherit;touch-action:manipulation')
    zb.type = 'button'
    const zt = mk('span')
    zb.appendChild(zt)
    zb.insertAdjacentHTML('beforeend', ico('chev', 14))
    zoomTxt = zt
    zb.onclick = () => openMenu(zb, STEPS.map((s) => ({ label: Math.round(s * 100) + '%', sel: Math.abs(s - zoom) < 0.001, on: () => setZoom(s) })))
    const zl = mk('span', 'opacity:.85;text-align:center;font-size:12.5px')
    zl.textContent = tr('pvZoom')
    const a = box('display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:2px 8px;gap:4px', [zb, zl])
    const b = box('display:flex;flex-direction:column;justify-content:center;padding:0 8px', [
      itemBtn({ k: 'fitpage', label: tr('pvFitPage'), on: fitPage }),
      itemBtn({ k: 'fitwidth', label: tr('pvFitWidth'), on: fitWidth })
    ])
    return box('display:flex;align-items:stretch', [a, b])
  }
  const fontGroup = () => {
    const dimBox = (w: number) => mk('div', `width:${w}px;height:30px;border-radius:8px;border:1px solid var(--pv-ctl);opacity:.38;flex:none`)
    const row1 = box('display:flex;gap:6px;align-items:center', [dimBox(150), dimBox(56)])
    const row2 = box('display:flex;gap:2px', ['B', 'I', 'U', 'S'].map((ch) => {
      const s = mk('span', `width:32px;height:30px;display:flex;align-items:center;justify-content:center;opacity:.38;font-size:15px;font-weight:${ch === 'B' ? 700 : 400};font-style:${ch === 'I' ? 'italic' : 'normal'};text-decoration:${ch === 'U' ? 'underline' : ch === 'S' ? 'line-through' : 'none'}`)
      s.textContent = ch
      return s
    }))
    return box('display:flex;flex-direction:column;justify-content:center;gap:8px;padding:0 10px', [row1, row2])
  }
  const insertItems = () => [
    itemBtn({ k: 'inspage', label: tr('pvInsertPage'), big: true }),
    itemBtn({ k: 'rotpage', label: tr('pvRotatePage'), big: true }),
    itemBtn({ k: 'delpage', label: tr('pvDeletePage'), big: true }),
    itemBtn({ k: 'textbox', label: tr('pvTextBox'), big: true }),
    itemBtn({ k: 'image', label: tr('pvImage'), big: true }),
    itemBtn({ k: 'shape', label: tr('pvShape'), big: true })
  ]

  const renderRibbon = () => {
    swGen++
    swAnim.forEach((o) => o.cancel())
    swAnim = []
    card.replaceChildren()
    pageIn = null
    pageTot = null
    zoomTxt = null
    card.style.display = collapsed ? 'none' : 'flex'
    if (collapsed) return
    const g: HTMLElement[] = []
    const dis = (k: string, label: string, extra: Partial<Item> = {}) => itemBtn({ k, label, big: true, ...extra })
    if (tab === 'file') {
      g.push(box('display:flex', [itemBtn({ k: 'save', label: tr('save'), big: true, on: onSave ? () => { void doSave() } : undefined })]))
    } else if (tab === 'home') {
      g.push(box('display:grid;grid-template-columns:repeat(2,auto);align-content:center;padding:0 6px', ['copy', 'cut', 'paste', 'selall'].map((k) => itemBtn({ k, on: k === 'copy' ? () => { void doCopy() } : k === 'selall' ? () => { void selectAll() } : undefined }))))
      g.push(box('display:flex;align-items:center;padding:0 4px', [
        dis('editpdf', tr('pvEditPdf'), { act: mode === 'editing' }),
        (toolBtn.hand = dis('hand', tr('pvHand'), { act: tool === 'hand', on: () => setTool('hand') })),
        (toolBtn.select = dis('select', tr('pvSelect'), { act: tool === 'select', on: () => setTool('select') }))
      ]))
      if (mode === 'editing') {
        g.push(fontGroup())
        g.push(box('display:flex;align-items:center', [dis('editpdf', tr('pvEditText')), ...insertItems()]))
      } else {
        g.push(navGroup(), zoomGroup())
      }
    } else if (tab === 'insert') {
      g.push(box('display:flex;align-items:center', insertItems()))
    } else if (tab === 'forms') {
      g.push(box('display:flex;align-items:center', [dis('textfield', tr('pvTextField')), dis('checkbox', tr('pvCheckbox'))]))
    } else if (tab === 'comment') {
      g.push(box('display:flex;align-items:center', [dis('comment', tr('pvComment')), dis('highlight', tr('pvHighlight'), { on: () => addAnn('hl') }), dis('underline', tr('pvUnderline'), { on: () => addAnn('ul') }), dis('strike', tr('pvStrike'), { on: () => addAnn('st') })]))
    } else {
      g.push(navGroup(), zoomGroup())
    }
    g.forEach((el, i) => {
      el.style.flex = 'none'
      if (i > 0) el.style.borderLeft = '1px solid ' + LINE
      card.appendChild(el)
    })
    Array.from(card.children).forEach((el) => {
      el.animate(
        slideDir
          ? [{ opacity: 0, transform: `translateX(${slideDir * 28}px)` }, { opacity: 1, transform: 'none' }]
          : [{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }],
        { duration: slideDir ? 200 : 180, easing: slideDir ? 'cubic-bezier(.2,.8,.2,1)' : 'ease-out' }
      )
    })
    showPct(zoom)
    updPage()
  }

  const modeTxt = mk('span')
  const modeBtn = mk('button', `display:flex;align-items:center;gap:6px;height:34px;padding:0 12px;border:0;border-radius:17px;background:transparent;color:inherit;font:inherit;touch-action:manipulation`)
  modeBtn.type = 'button'
  modeBtn.append(modeTxt)
  modeBtn.insertAdjacentHTML('beforeend', ico('chev', 14))
  modeBtn.onclick = () => openMenu(modeBtn, MODES.map((m) => ({
    label: tr(MODE_KEY[m]),
    sel: m === mode,
    on: () => { mode = m; collapsed = false; renderTabs(); renderRibbon() }
  })))
  const zoShBtn = mk('button', 'display:flex;align-items:center;gap:6px;height:26px;padding:0 11px;margin-inline-start:6px;margin-inline-end:8px;border:0;border-radius:6px;background:#c9484a;color:#fff;font-size:12px;font-weight:600;cursor:pointer;box-shadow:0 1px 3px rgba(201,72,74,.45)', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4l6 6-6 6"/><path d="M21 10H9a5 5 0 0 0-5 5v4"/></svg>' + `<span>${tr('zoShare')}</span>`)
  zoShBtn.type = 'button'
  zoShBtn.setAttribute('aria-label', tr('zoShare'))
  zoShBtn.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 240, easing: 'ease-out' })
  zoShBtn.onpointerenter = () => { zoShBtn.style.filter = 'brightness(1.1)' }
  zoShBtn.onpointerleave = () => { zoShBtn.style.filter = '' }
  zoShBtn.onpointerdown = () => { zoShBtn.animate([{ transform: 'scale(1)' }, { transform: 'scale(.92)' }, { transform: 'scale(1)' }], { duration: 160 }) }
  zoShBtn.onclick = () => {
    if (zoShBtn.dataset.busy) return
    zoShBtn.dataset.busy = '1'
    zoShBtn.style.opacity = '.7'
    const sp = zoShBtn.querySelector('svg')?.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 800, iterations: Infinity })
    let tm = 0
    const done = () => { clearTimeout(tm); delete zoShBtn.dataset.busy; zoShBtn.style.opacity = ''; sp?.cancel() }
    tm = window.setTimeout(done, 60000)
    zoShBtn.dispatchEvent(new CustomEvent('zo-share', { bubbles: true, detail: { done } }))
  }
  tabsR.append(modeBtn, zoShBtn, itemBtn({ k: 'search', on: () => toggleSearch() }))

  const collapseRibbon = () => {
    const g = ++swGen
    swAnim.forEach((o) => o.cancel())
    swAnim = []
    collapsed = true
    renderTabs()
    const kids = Array.from(card.children)
    if (!kids.length) { renderRibbon(); return }
    swAnim = kids.map((el) => el.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-4px)' }],
      { duration: 130, easing: 'ease-in', fill: 'forwards' }
    ))
    swAnim[0].onfinish = () => {
      if (g !== swGen) return
      renderRibbon()
    }
  }
  const switchTab = (t: TabId) => {
    const list = TABS[mode]
    const dir = list.indexOf(t) >= list.indexOf(tab) ? 1 : -1
    const g = ++swGen
    swAnim.forEach((o) => o.cancel())
    swAnim = []
    const hadCard = !collapsed && card.style.display !== 'none' && card.children.length > 0
    tab = t
    collapsed = false
    renderTabs()
    const go = () => { slideDir = dir; renderRibbon(); slideDir = 0 }
    if (!hadCard) { go(); return }
    swAnim = Array.from(card.children).map((el) => el.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 28}px)` }],
      { duration: 120, easing: 'ease-in', fill: 'forwards' }
    ))
    const a = swAnim[0]
    if (!a) { go(); return }
    a.onfinish = () => {
      if (g !== swGen) return
      go()
    }
  }

  function renderTabs() {
    tabsL.replaceChildren()
    const list = TABS[mode]
    if (!list.includes(tab)) tab = 'home'
    for (const t of list) {
      const b = mk('button', `height:${px(22)};padding:0 ${px(12)};border:0;border-bottom:2px solid ${t === tab && !collapsed ? ACC : 'transparent'};background:transparent;color:inherit;font:inherit;font-size:12px;opacity:${t === tab ? 1 : 0.8};touch-action:manipulation;white-space:nowrap`)
      b.type = 'button'
      b.textContent = tr(TAB_KEY[t])
      b.onclick = () => {
        if (t !== tab) switchTab(t)
        else if (collapsed) { collapsed = false; renderTabs(); renderRibbon() }
        else collapseRibbon()
      }
      tabsL.appendChild(b)
    }
    modeTxt.textContent = tr(MODE_KEY[mode])
  }

  // ---------- status bar ----------
  status.append(
    box('display:flex;align-items:center;gap:2px', [
      stPage,
      itemBtn({ k: 'prev', on: () => goPage(curPage() - 1) }),
      itemBtn({ k: 'next', on: () => goPage(curPage() + 1) })
    ]),
    box('display:flex;align-items:center;gap:2px', [
      itemBtn({ k: 'fitpage', on: fitPage }),
      itemBtn({ k: 'fitwidth', on: fitWidth }),
      itemBtn({ k: 'minus', on: zoomOut }),
      stZoom,
      itemBtn({ k: 'plus', on: zoomIn })
    ])
  )

  // ---------- gestur ----------
  const clamp = (z: number) => Math.min(Math.max(z, ZMIN), ZMAX)
  const setOrigin = (fx: number, fy: number) => {
    inner.style.transformOrigin = `${wrap.scrollLeft + fx - inner.offsetLeft}px ${wrap.scrollTop + fy - inner.offsetTop}px`
  }
  const clearFx = () => {
    inner.style.transition = ''
    inner.style.transform = ''
    inner.style.transformOrigin = ''
    inner.style.willChange = ''
    wrap.style.overflow = 'auto'
  }

  let pin: { d0: number; s: number; fx: number; fy: number } | null = null
  let pinRaf = 0
  let multi = false
  let moved = false
  let t0 = 0
  let sx = 0
  let sy = 0
  let lastT = 0
  let lastX = 0
  let lastY = 0
  let anim = false
  let animTimer: ReturnType<typeof setTimeout> | 0 = 0

  const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY)

  const finishPinch = () => {
    const p = pin
    pin = null
    if (pinRaf) { cancelAnimationFrame(pinRaf); pinRaf = 0 }
    clearFx()
    if (!p) return
    const nz = clamp(zoom * p.s)
    if (Math.abs(nz - zoom) > 0.02) setZoom(nz, { x: p.fx, y: p.fy })
    else showPct(zoom)
  }

  const doubleTap = (cx: number, cy: number) => {
    const r = wrap.getBoundingClientRect()
    const fx = cx - r.left
    const fy = cy - r.top
    const nz = zoom < 1.4 ? 2 : 1
    anim = true
    wrap.style.overflow = 'hidden'
    inner.style.willChange = 'transform'
    inner.style.transition = 'none'
    setOrigin(fx, fy)
    void inner.offsetWidth
    inner.style.transition = EASE
    inner.style.transform = `scale(${nz / zoom})`
    showPct(nz)
    animTimer = setTimeout(() => {
      animTimer = 0
      if (dead) return
      clearFx()
      anim = false
      setZoom(nz, { x: fx, y: fy })
    }, 240)
  }

  const onTouchStart = (e: TouchEvent) => {
    if (anim) return
    if (e.touches.length === 1) {
      t0 = Date.now()
      sx = e.touches[0].clientX
      sy = e.touches[0].clientY
      moved = false
    } else if (e.touches.length >= 2) {
      multi = true
      lastT = 0
      if (e.touches.length === 2 && !pin) {
        const d0 = dist(e.touches)
        if (d0 >= 10) {
          pin = { d0, s: 1, fx: wrap.clientWidth / 2, fy: 0 }
          inner.style.transition = 'none'
          inner.style.willChange = 'transform'
          setOrigin(pin.fx, pin.fy)
          wrap.style.overflow = 'hidden'
        }
      }
    }
  }
  const onTouchMove = (e: TouchEvent) => {
    if (pin && e.touches.length >= 2) {
      if (e.cancelable) e.preventDefault()
      pin.s = Math.min(Math.max(dist(e.touches) / pin.d0, ZMIN / zoom), ZMAX / zoom)
      if (!pinRaf) {
        pinRaf = requestAnimationFrame(() => {
          pinRaf = 0
          const p = pin
          if (!p) return
          inner.style.transform = `scale(${p.s})`
          showPct(zoom * p.s)
        })
      }
      return
    }
    if (e.touches.length === 1 && Math.hypot(e.touches[0].clientX - sx, e.touches[0].clientY - sy) > 10) moved = true
  }
  const onTouchEnd = (e: TouchEvent) => {
    if (pin) {
      if (e.touches.length >= 2) return
      finishPinch()
      if (e.touches.length === 0) multi = false
      return
    }
    if (e.touches.length > 0) return
    const t = e.changedTouches[0]
    const now = Date.now()
    if (!multi && !moved && !anim && t && now - t0 < 250) {
      if (now - lastT < 300 && Math.hypot(t.clientX - lastX, t.clientY - lastY) < 40) {
        lastT = 0
        doubleTap(t.clientX, t.clientY)
      } else {
        lastT = now
        lastX = t.clientX
        lastY = t.clientY
      }
    }
    multi = false
  }
  const onTouchCancel = () => {
    if (pin) finishPinch()
    multi = false
    lastT = 0
  }
  wrap.addEventListener('touchstart', onTouchStart, { passive: true })
  wrap.addEventListener('touchmove', onTouchMove, { passive: false })
  wrap.addEventListener('touchend', onTouchEnd, { passive: true })
  wrap.addEventListener('touchcancel', onTouchCancel, { passive: true })

  renderTabs()
  renderRibbon()
  build()
  updPage()

  return {
    pageCount: pdf.numPages,
    getAnnots: () => anns.map((a) => ({ k: a.k, p: a.p, q: a.q.map((x) => ({ ...x })) })),
    destroy() {
      dead = true
      gen++
      io?.disconnect()
      closeMenu(true)
      closePane(true)
      txt.clear()
      document.removeEventListener('selectionchange', onSelCh)
      root.removeEventListener('pointerdown', onRootDown)
      mo.disconnect()
      wrap.removeEventListener('scroll', onScroll)
      wrap.removeEventListener('touchstart', onTouchStart)
      wrap.removeEventListener('touchmove', onTouchMove)
      wrap.removeEventListener('touchend', onTouchEnd)
      wrap.removeEventListener('touchcancel', onTouchCancel)
      if (raf) cancelAnimationFrame(raf)
      if (pinRaf) cancelAnimationFrame(pinRaf)
      if (animTimer) clearTimeout(animTimer)
      canvases.clear()
      root.remove()
      void task.destroy()
    }
  }
}
