import type { Theme } from './theme'

const RADIUS = '14px' // radius kartu ribbon, ubah di sini

const light: Record<string, string> = {
  'toolbar-header-document': '#e9eaee', 'toolbar-header-spreadsheet': '#e9eaee',
  'toolbar-header-presentation': '#e9eaee', 'toolbar-header-pdf': '#e9eaee', 'toolbar-header-visio': '#e9eaee',
  'text-toolbar-header': '#1f2328',
  'background-toolbar-tab': '#e9eaee',
  'background-toolbar': '#ffffff', 'background-toolbar-additional': '#ffffff',
  'background-normal': '#ffffff', 'background-pane': '#ffffff',
  'background-primary-dialog-button': '#1f70e5', 'background-accent-button': '#1f70e5',
  'highlight-primary-dialog-button-hover': '#3b82ee', 'highlight-primary-dialog-button-pressed': '#1a5fc4',
  'highlight-button-hover': '#eef0f3', 'highlight-button-pressed': '#e1e5ea',
  'highlight-header-button-hover': '#dcdfe4', 'highlight-header-button-pressed': '#cfd3da',
  'border-toolbar': '#e3e5e8', 'border-divider': '#e3e5e8', 'border-regular-control': '#d5d8dd',
  'border-control-focus': '#1f70e5',
  'text-normal': '#1f2328', 'text-secondary': '#6b7280',
  'canvas-background': '#e9eaee', 'canvas-content-background': '#ffffff'
}

const dark: Record<string, string> = {
  'toolbar-header-document': '#272727', 'toolbar-header-spreadsheet': '#272727',
  'toolbar-header-presentation': '#272727', 'toolbar-header-pdf': '#272727', 'toolbar-header-visio': '#272727',
  'text-toolbar-header': '#e6e6e6',
  'background-toolbar-tab': '#272727',
  'background-toolbar': '#2c2c2c', 'background-toolbar-additional': '#2c2c2c',
  'background-normal': '#2c2c2c', 'background-pane': '#2c2c2c',
  'background-primary-dialog-button': '#4a9eff', 'background-accent-button': '#4a9eff',
  'highlight-primary-dialog-button-hover': '#6ab0ff', 'highlight-primary-dialog-button-pressed': '#3a86e0',
  'highlight-button-hover': '#383838', 'highlight-button-pressed': '#444444',
  'highlight-header-button-hover': '#34363c', 'highlight-header-button-pressed': '#3f4248',
  'border-toolbar': '#3a3a3a', 'border-divider': '#3a3a3a', 'border-regular-control': '#4a4a4a',
  'border-control-focus': '#4a9eff',
  'text-normal': '#e6e6e6', 'text-secondary': '#9a9a9a',
  'canvas-background': '#272727', 'canvas-content-background': '#ffffff'
}

function build(v: Record<string, string>, shadow: string): string {
  const decl = Object.entries(v).map(([k, x]) => `--${k}:${x} !important;`).join('')
  return `html,html body,body{${decl}background-color:${v['canvas-background']} !important;}` +
    `.toolbar .box-controls{border-radius:${RADIUS} !important;box-shadow:${shadow} !important;position:relative !important;z-index:10 !important;}` +
    `.toolbar .box-tabs{z-index:auto !important;}` +
    `.dropdown-menu{border-radius:12px !important;}` +
    `.tooltip{z-index:100001 !important;}` +
    `@keyframes zenTabIn{from{opacity:0;transform:translateX(var(--zen-from,-18px))}to{opacity:1;transform:none}}` +
    `.toolbar .box-controls .panel.active,.toolbar .box-controls > .active{animation:zenTabIn .24s cubic-bezier(.2,.8,.2,1) backwards;}` +
    `@media (prefers-reduced-motion:reduce){.toolbar .box-controls .panel.active,.toolbar .box-controls > .active{animation:none;}}`
}

export function applyZen(frame: HTMLIFrameElement | null, theme: Theme) {
  if (theme === 'system') {
    try { theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'zen-dark' : 'zen-light' } catch { theme = 'zen-light' }
  }
  const doc = frame?.contentDocument
  if (!doc || !doc.head) return
  const had = !!doc.getElementById('zen-theme')
  clearGap(doc)
  unwatchTabs(doc)
  doc.getElementById('zen-theme')?.remove()
  ensureAnim(doc)
  const refresh = () => { try { (frame!.contentWindow as any)?.Common?.UI?.Themes?.refreshTheme?.(true) } catch {} }
  const css = theme === 'zen-light' ? build(light, '0 1px 4px rgba(0,0,0,.08), 0 0 18px rgba(0,0,0,.12)') : theme === 'zen-dark' ? build(dark, '0 1px 4px rgba(0,0,0,.40), 0 0 18px rgba(0,0,0,.40)') : ''
  if (!css) { if (had) refresh(); scheduleWatch(doc); return }
  const st = doc.createElement('style')
  st.id = 'zen-theme'
  st.textContent = css
  doc.head.appendChild(st)
  refresh()
  setTimeout(() => fixGap(doc), 200)
  setTimeout(() => fixCard(doc), 250)
  setTimeout(() => fixGap(doc), 900)
  setTimeout(() => fixCard(doc), 1000)
}

const ANIM_CSS =
  `.tooltip{z-index:100001 !important;}` +
  `@keyframes zenTabIn{from{opacity:0;transform:translateX(var(--zen-from,-18px))}to{opacity:1;transform:none}}` +
  `.toolbar .box-controls .panel.active,.toolbar .box-controls > .active{animation:zenTabIn .24s cubic-bezier(.2,.8,.2,1) backwards;}` +
  `@media (prefers-reduced-motion:reduce){.toolbar .box-controls .panel.active,.toolbar .box-controls > .active{animation:none;}}`

function ensureAnim(doc: Document) {
  if (doc.getElementById('zen-anim')) return
  const st = doc.createElement('style')
  st.id = 'zen-anim'
  st.textContent = ANIM_CSS
  doc.head.appendChild(st)
}

function scheduleWatch(doc: Document) {
  const go = () => {
    const card = doc.querySelector('.toolbar .box-controls') as HTMLElement | null
    if (card) watchTabs(doc, card)
  }
  setTimeout(go, 250)
  setTimeout(go, 1000)
}

function clearGap(doc: Document) {
  clearLift(doc)
  doc.querySelectorAll('[data-zen-gap],[data-zen-card]').forEach((e) => {
    const st = (e as HTMLElement).style
    st.removeProperty('background-color')
    if (e.hasAttribute('data-zen-card')) { st.removeProperty('box-shadow'); st.removeProperty('border-radius') }
    e.removeAttribute('data-zen-gap')
    e.removeAttribute('data-zen-card')
  })
}

function fixGap(doc: Document) {
  if (!doc.getElementById('zen-theme')) return
  const card = doc.querySelector('.toolbar .box-controls') as HTMLElement | null
  if (!card) return
  const cr = card.getBoundingClientRect()
  const w = doc.documentElement.clientWidth
  const pts: [number, number][] = [[w / 2, cr.bottom + 4], [w / 2, cr.bottom + 8], [40, cr.bottom + 5], [w - 40, cr.bottom + 5]]
  for (const [x, y] of pts) {
    for (const el of Array.from(doc.elementsFromPoint(x, y)) as HTMLElement[]) {
      if (el === card || card.contains(el)) continue
      if (['HTML', 'BODY', 'CANVAS'].includes(el.tagName)) continue
      const bg = getComputedStyle(el).backgroundColor
      if (!bg || bg === 'transparent' || /rgba\(0, 0, 0, 0\)/.test(bg)) continue
      el.style.setProperty('background-color', 'var(--background-toolbar-tab)', 'important')
      el.setAttribute('data-zen-gap', '1')
      break
    }
  }
}

function fixCard(doc: Document) {
  if (!doc.getElementById('zen-theme')) return
  const card = doc.querySelector('.toolbar .box-controls') as HTMLElement | null
  if (!card) return
  liftCard(card)
  watchTabs(doc, card)
  const cr = card.getBoundingClientRect()
  const pts: [number, number][] = [[cr.left + 2, cr.top + 2], [cr.right - 3, cr.top + 2], [cr.left + 2, cr.bottom - 3], [cr.right - 3, cr.bottom - 3]]
  for (const [x, y] of pts) {
    for (const el of Array.from(doc.elementsFromPoint(x, y)) as HTMLElement[]) {
      if (el === card || card.contains(el)) continue
      if (['HTML', 'BODY'].includes(el.tagName)) break
      const r = el.getBoundingClientRect()
      if (r.height > cr.height * 2.2 || r.width > cr.width * 1.1) continue
      const cs = getComputedStyle(el)
      const bg = cs.backgroundColor
      const hasBg = !!bg && bg !== 'transparent' && !/rgba\(0, 0, 0, 0\)/.test(bg)
      if (!hasBg && cs.boxShadow === 'none' && !(parseFloat(cs.borderTopLeftRadius) > 0)) continue
      el.style.setProperty('background-color', 'transparent', 'important')
      el.style.setProperty('box-shadow', 'none', 'important')
      el.style.setProperty('border-radius', RADIUS, 'important')
      el.setAttribute('data-zen-card', '1')
    }
  }
}

function guardFile(card: HTMLElement) {
  const doc = card.ownerDocument as any
  if (doc.__zenFile) return
  const t = doc.getElementById('toolbar') as HTMLElement | null
  const p = doc.getElementById('file-menu-panel') as HTMLElement | null
  if (!t || !p) return
  doc.__zenFile = 1
  const cs = doc.defaultView.getComputedStyle.bind(doc.defaultView)
  const FILE_BG = '#ffffff' // ganti 'rgb(233, 234, 238)' kalau mau abu
  p.style.setProperty('background', FILE_BG, 'important')
  let was = cs(p).display !== 'none'
  const u = () => {
    const open = cs(p).display !== 'none'
    const mm = doc.querySelector('.modals-mask') as HTMLElement | null
    const modal = !!mm && cs(mm).display !== 'none' && cs(mm).visibility !== 'hidden'
    const z = open || modal ? '5' : '99999'
    if (t.style.getPropertyValue('z-index') !== z) t.style.setProperty('z-index', z, 'important')
    const ah = doc.getElementById('app-title') as HTMLElement | null
    if (ah) { if (open || modal) ah.style.removeProperty('z-index'); else ah.style.setProperty('z-index', '100000', 'important') }
    if (open && !was) {
      p.animate(
        [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }],
        { duration: 220, easing: 'ease-out' }
      )
    }
    was = open
  }
  new MutationObserver(u).observe(doc.documentElement, { attributes: true, subtree: true, attributeFilter: ['style', 'class'] })
  u()
}

function liftCard(card: HTMLElement) {
  guardFile(card)
  const item = card.closest('.layout-item') as HTMLElement | null
  if (!item) return
  let el: HTMLElement | null = card.parentElement
  while (el) {
    if (!el.hasAttribute('data-zen-lift')) {
      el.setAttribute('data-zen-lift', '1')
      el.dataset.zenOv = el.style.getPropertyValue('overflow')
      el.style.setProperty('overflow', 'visible', 'important')
      if (el === item) {
        el.dataset.zenZ = el.style.getPropertyValue('z-index')
        el.dataset.zenPos = el.style.getPropertyValue('position')
        if (getComputedStyle(el).position === 'static') el.style.setProperty('position', 'relative', 'important')
        el.style.setProperty('z-index', '99999', 'important')
      }
    }
    if (el === item) break
    el = el.parentElement
  }
}

function clearLift(doc: Document) {
  doc.querySelectorAll('[data-zen-lift]').forEach((e) => {
    const h = e as HTMLElement
    const put = (prop: string, v?: string) => { if (v) h.style.setProperty(prop, v); else h.style.removeProperty(prop) }
    put('overflow', h.dataset.zenOv)
    if (h.dataset.zenZ !== undefined) { put('z-index', h.dataset.zenZ); put('position', h.dataset.zenPos) }
    h.removeAttribute('data-zen-lift')
    delete h.dataset.zenOv
    delete h.dataset.zenZ
    delete h.dataset.zenPos
  })
}

const SLIDE = 18 // jarak geser (px). Ubah jadi -18 kalau arahnya terbalik

function watchTabs(doc: Document, box: HTMLElement) {
  const d = doc as any
  const toolbar = (box.closest('.toolbar') as HTMLElement | null) || box
  if (d.__zenTabs && d.__zenTabs.toolbar === toolbar) return
  d.__zenTabs?.stop?.()
  const tabs = () => Array.from(toolbar.querySelectorAll('.box-tabs .ribtab')) as HTMLElement[]
  const holder = () => (box.querySelector('.box-panels') as HTMLElement | null) || box
  const activeIdx = () => tabs().findIndex((t) => t.classList.contains('active'))
  let last = activeIdx()
  const setDir = (to: number, from: number) => {
    if (to < 0 || from < 0 || to === from) return
    holder().style.setProperty('--zen-from', `${(to > from ? -1 : 1) * SLIDE}px`)
  }
  const onDown = (e: Event) => {
    const li = (e.target as HTMLElement | null)?.closest?.('.ribtab') as HTMLElement | null
    if (!li) return
    setDir(tabs().indexOf(li), activeIdx())
  }
  const obs = new MutationObserver(() => {
    const idx = activeIdx()
    if (idx >= 0 && idx !== last) { setDir(idx, last); last = idx }
  })
  obs.observe(toolbar, { attributes: true, subtree: true, attributeFilter: ['class'] })
  toolbar.addEventListener('pointerdown', onDown, true)
  d.__zenTabs = { toolbar, stop: () => { obs.disconnect(); toolbar.removeEventListener('pointerdown', onDown, true) } }
}

function unwatchTabs(doc: Document) {
  const d = doc as any
  d.__zenTabs?.stop?.()
  d.__zenTabs = null
}
