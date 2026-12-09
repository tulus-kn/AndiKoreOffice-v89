import { tr } from './tx'
// ZO-SHARE: kirim berkas ke aplikasi lain lewat daftar Share Android
export async function zoShareFile(name: string, buffer: ArrayBuffer): Promise<void> {
  const c = (window as any).Capacitor
  if (!c || typeof c.nativePromise !== 'function') throw new Error('Native tidak tersedia')
  const bytes = new Uint8Array(buffer)
  let s = ''
  const CH = 0x8000
  for (let i = 0; i < bytes.length; i += CH) {
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH) as unknown as number[])
  }
  await c.nativePromise('FileSave', 'share', { name, data: btoa(s) })
}

// ZO-SHD3: dialog Share mengikuti tema dan skala editor (kompak, ganti nama, chip format)
const ZO_X = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
const ZO_SEARCH = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>'
const ZO_PEN = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>'
const ZO_ACC: Record<string, string> = {
  docx: '#3b82f6', dotx: '#3b82f6', odt: '#3b82f6', ott: '#3b82f6', rtf: '#3b82f6',
  txt: '#64748b', html: '#64748b',
  xlsx: '#16a34a', xltx: '#16a34a', ods: '#16a34a', ots: '#16a34a', csv: '#16a34a',
  pptx: '#f97316', potx: '#f97316', odp: '#f97316', otp: '#f97316',
  pdf: '#e5484d',
}
const ZO_RK = 'oo-web-local-share-recent'

function zoAcc(e: string): string {
  return ZO_ACC[e] || '#3b82f6'
}
function zoRgb(h: string): string {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)].join(',')
}
function zoRecentGet(): string[] {
  try {
    const a = JSON.parse(localStorage.getItem(ZO_RK) || '[]')
    return Array.isArray(a) ? a.filter((x) => typeof x === 'string').slice(0, 4) : []
  } catch { return [] }
}
function zoRecentPut(pkg: string): void {
  try {
    const a = [pkg, ...zoRecentGet().filter((x) => x !== pkg)].slice(0, 4)
    localStorage.setItem(ZO_RK, JSON.stringify(a))
  } catch {}
}
function zoCleanName(s: string, exts: string[]): string {
  let n = s.replace(/[\\\/:*?"<>|\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim()
  const m = /\.([A-Za-z0-9]+)$/.exec(n)
  if (m && exts.indexOf(m[1].toLowerCase()) >= 0) n = n.slice(0, m.index).trim()
  return n.replace(/^\.+/, '').slice(0, 120).trim()
}

export function zoShareDialog(o: {
  name: string
  ext: string
  types: { ext: string; label: string }[]
  getBuffer: (fmt: string) => Promise<ArrayBuffer>
}): void {
  if (document.querySelector('.zo-shd')) return
  const types = o.types.length ? o.types : [{ ext: o.ext, label: o.ext.toUpperCase() }]
  const exts = types.map((t) => t.ext)
  const m = /\.([A-Za-z0-9]+)$/.exec(o.name)
  let base = m && exts.indexOf(m[1].toLowerCase()) >= 0 ? o.name.slice(0, m.index) : o.name
  if (!base.trim()) base = 'Document'
  let sel = exts.indexOf(o.ext) >= 0 ? o.ext : types[0].ext
  let busy = false
  let closed = false
  let items: ZoTarget[] = []
  let query = ''
  let seq = 0
  let editing: HTMLInputElement | null = null
  const cache = new Map<string, ZoTarget[]>()
  const el = (tag: string, cls: string, html?: string): HTMLElement => {
    const e = document.createElement(tag)
    e.className = cls
    if (html) e.innerHTML = html
    return e
  }
  const buzz = (n: number) => { try { navigator.vibrate(n) } catch {} }
  const nameOf = () => base + '.' + sel

  const root = el('div', 'zo-shd')
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-modal', 'true')
  const card = el('div', 'zo-shd-card')

  const head = el('div', 'zo-shd-head')
  const title = el('h2', 'zo-shd-title')
  title.textContent = tr('zoShare')
  const x = el('button', 'zo-shd-x', ZO_X) as HTMLButtonElement
  x.type = 'button'
  x.setAttribute('aria-label', tr('zoShareClose'))
  head.append(title, x)

  const body = el('div', 'zo-shd-body')
  const file = el('div', 'zo-shd-file')
  const badge = el('div', 'zo-shd-badge')
  const meta = el('div', 'zo-shd-meta')
  const fn = el('div', 'zo-shd-fn')
  const fl = el('div', 'zo-shd-fl')
  meta.append(fn, fl)
  const pen = el('button', 'zo-shd-pen', ZO_PEN) as HTMLButtonElement
  pen.type = 'button'
  pen.title = tr('zoShareRename')
  pen.setAttribute('aria-label', tr('zoShareRename'))
  file.append(badge, meta, pen)

  const lab = el('div', 'zo-shd-lab')
  lab.textContent = tr('zoShareFormat')
  const chips = el('div', 'zo-shd-chips')
  chips.setAttribute('role', 'listbox')

  const sw = el('label', 'zo-shd-search')
  const sico = el('span', 'zo-shd-sico', ZO_SEARCH)
  const inp = document.createElement('input')
  inp.type = 'search'
  inp.className = 'zo-shd-inp'
  inp.placeholder = tr('zoShareSearch')
  inp.setAttribute('aria-label', tr('zoShareSearch'))
  inp.autocomplete = 'off'
  sw.append(sico, inp)

  const apps = el('div', 'zo-shd-apps')
  const err = el('div', 'zo-shd-err')
  body.append(file, lab, chips, sw, apps, err)
  card.append(head, body)
  root.appendChild(card)

  const cur = () => types.find((t) => t.ext === sel) || types[0]
  const refresh = () => {
    const acc = zoAcc(sel)
    card.style.setProperty('--acc', acc)
    card.style.setProperty('--rgb', zoRgb(acc))
    badge.textContent = sel.toUpperCase()
    if (!editing) fn.textContent = nameOf()
    fl.textContent = cur().label
    chips.querySelectorAll('.zo-shd-chip').forEach((n) => n.classList.toggle('sel', (n as HTMLElement).dataset.ext === sel))
  }

  function endEdit(save: boolean) {
    const i = editing
    if (!i) return
    editing = null
    i.onblur = null
    if (save) {
      const n = zoCleanName(i.value, exts)
      if (n) base = n
    }
    fn.classList.remove('editing')
    refresh()
  }
  function startEdit() {
    if (busy || editing) return
    const i = document.createElement('input')
    i.type = 'text'
    i.className = 'zo-shd-rn'
    i.value = base
    i.maxLength = 120
    i.enterKeyHint = 'done'
    i.autocomplete = 'off'
    i.spellcheck = false
    i.setAttribute('aria-label', tr('zoShareRename'))
    editing = i
    fn.textContent = ''
    const sx = el('span', 'zo-shd-ext')
    sx.textContent = '.' + sel
    fn.append(i, sx)
    fn.classList.add('editing')
    i.onkeydown = (e) => {
      if (e.key === 'Enter') { e.preventDefault(); endEdit(true) }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); endEdit(false) }
    }
    i.onblur = () => endEdit(true)
    i.focus()
    i.select()
  }
  meta.onclick = startEdit
  pen.onclick = startEdit

  types.forEach((t) => {
    const c = el('button', 'zo-shd-chip') as HTMLButtonElement
    c.type = 'button'
    c.dataset.ext = t.ext
    c.textContent = t.ext.toUpperCase()
    c.title = t.label
    c.setAttribute('role', 'option')
    c.onclick = () => {
      if (busy || sel === t.ext) return
      sel = t.ext
      buzz(8)
      refresh()
      try { badge.animate([{ transform: 'scale(.85) rotate(-6deg)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.9,.3,1.3)' }) } catch {}
      void loadApps()
    }
    chips.appendChild(c)
  })

  const sec = (s: string): HTMLElement => {
    const e = el('div', 'zo-shd-sec')
    e.textContent = s
    return e
  }

  function tile(t: ZoTarget, n: number): HTMLElement {
    const b = el('button', 'zo-shd-app') as HTMLButtonElement
    b.type = 'button'
    b.style.animationDelay = Math.min(n, 14) * 16 + 'ms'
    const ic = el('span', 'zo-shd-aico')
    if (t.icon) {
      const img = document.createElement('img')
      img.src = 'data:image/png;base64,' + t.icon
      img.alt = ''
      ic.appendChild(img)
    } else {
      ic.textContent = (t.label || '?').slice(0, 1).toUpperCase()
      ic.classList.add('zo-shd-noic')
    }
    ic.appendChild(el('span', 'zo-shd-spin'))
    const lb = el('span', 'zo-shd-alab')
    lb.textContent = t.label
    b.append(ic, lb)
    b.onclick = () => { void sendTo(t, b) }
    return b
  }

  function skeleton() {
    apps.innerHTML = ''
    const g = el('div', 'zo-shd-grid')
    for (let n = 0; n < 12; n++) g.appendChild(el('div', 'zo-shd-sk'))
    apps.appendChild(g)
  }

  function render() {
    apps.innerHTML = ''
    err.textContent = ''
    const q = query.trim().toLowerCase()
    const list = q ? items.filter((t) => t.label.toLowerCase().indexOf(q) >= 0) : items
    if (!list.length) {
      const e = el('div', 'zo-shd-empty')
      e.textContent = tr('zoShareNoApps')
      apps.appendChild(e)
      return
    }
    let k = 0
    if (!q) {
      const rec = zoRecentGet().map((p) => list.find((t) => t.pkg === p)).filter((t): t is ZoTarget => !!t)
      if (rec.length) {
        apps.appendChild(sec(tr('zoShareRecent')))
        const g = el('div', 'zo-shd-grid')
        rec.forEach((t) => g.appendChild(tile(t, k++)))
        apps.appendChild(g)
        apps.appendChild(sec(tr('zoShareAll')))
      }
    }
    const g = el('div', 'zo-shd-grid')
    list.forEach((t) => g.appendChild(tile(t, k++)))
    apps.appendChild(g)
  }

  async function loadApps() {
    const my = ++seq
    const hit = cache.get(sel)
    if (hit) { items = hit; render(); return }
    skeleton()
    try {
      const r = await zoShareTargets(sel)
      if (my !== seq || closed) return
      cache.set(sel, r)
      items = r
      render()
    } catch (e) {
      if (my !== seq || closed) return
      apps.innerHTML = ''
      err.textContent = String((e as Error)?.message || e)
    }
  }

  async function sendTo(t: ZoTarget, b: HTMLButtonElement) {
    if (busy) return
    endEdit(true)
    busy = true
    card.classList.add('zo-busy')
    b.classList.add('zo-sending')
    err.textContent = ''
    buzz(12)
    try {
      const buf = await o.getBuffer(sel)
      await zoShareTo(nameOf(), buf, t.pkg, t.cls)
      zoRecentPut(t.pkg)
      close()
    } catch (e) {
      err.textContent = String((e as Error)?.message || e)
      try { card.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 260 }) } catch {}
    } finally {
      busy = false
      card.classList.remove('zo-busy')
      b.classList.remove('zo-sending')
    }
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape' && !editing) close()
  }
  function close() {
    if (closed) return
    closed = true
    document.removeEventListener('keydown', onKey)
    root.classList.remove('in')
    setTimeout(() => root.remove(), 320)
  }

  inp.oninput = () => { query = inp.value; render() }
  x.onclick = close
  root.onclick = (e) => { if (e.target === root) close() }

  document.body.appendChild(root)
  refresh()
  document.addEventListener('keydown', onKey)
  void root.offsetWidth
  root.classList.add('in')
  void loadApps()
}

export interface ZoTarget { label: string; pkg: string; cls: string; icon: string }

function zoB64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let s = ''
  const CH = 0x8000
  for (let i = 0; i < bytes.length; i += CH) {
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH) as unknown as number[])
  }
  return btoa(s)
}

function zoNative(): any {
  const c = (window as any).Capacitor
  if (!c || typeof c.nativePromise !== 'function') throw new Error('Native tidak tersedia')
  return c
}

export async function zoShareTargets(ext: string): Promise<ZoTarget[]> {
  const r = await zoNative().nativePromise('FileSave', 'shareTargets', { ext })
  return (r && r.items) || []
}

export async function zoShareTo(name: string, buffer: ArrayBuffer, pkg: string, cls: string): Promise<void> {
  await zoNative().nativePromise('FileSave', 'shareTo', { name, data: zoB64(buffer), pkg, cls })
}
