// ZO-NOKBD: keyboard virtual tidak muncul otomatis; baru muncul setelah kolom diketuk
const TXT = new Set(['text', 'search', 'email', 'url', 'tel', 'number', 'password', ''])

export function installNoAutoKbd(win: Window) {
  const w = win as any
  if (w.__zoNoKbd) return
  w.__zoNoKbd = true
  const doc = win.document
  let lastT: HTMLElement | null = null
  let lastAt = 0

  const isText = (el: any): boolean => {
    if (!el || !el.tagName) return false
    if (el.tagName === 'TEXTAREA') return true
    return el.tagName === 'INPUT' && TXT.has((el.getAttribute('type') || '').toLowerCase())
  }
  const restore = (el: HTMLElement) => {
    const o = el.getAttribute('data-zo-nk')
    if (o === null) return
    if (o === '') el.removeAttribute('inputmode')
    else el.setAttribute('inputmode', o)
    el.removeAttribute('data-zo-nk')
  }
  const onUser = (e: Event) => {
    const t = e.target as HTMLElement | null
    lastT = t
    lastAt = Date.now()
    const el = t && t.closest ? (t.closest('[data-zo-nk]') as HTMLElement | null) : null
    if (el) restore(el)
  }
  ;['pointerdown', 'touchstart', 'mousedown', 'keydown'].forEach((n) =>
    doc.addEventListener(n, onUser, true)
  )
  doc.addEventListener(
    'focusin',
    (e) => {
      const el = e.target as HTMLElement
      if (!isText(el)) return
      const t = lastT
      const fresh = Date.now() - lastAt < 600
      const lab = t && t.closest ? (t.closest('label') as HTMLLabelElement | null) : null
      const own = !!t && fresh && (t === el || el.contains(t) || (!!lab && lab.control === el))
      if (own) return
      if (el.getAttribute('data-zo-nk') === null) {
        el.setAttribute('data-zo-nk', el.getAttribute('inputmode') || '')
        el.setAttribute('inputmode', 'none')
      }
    },
    true
  )
  doc.addEventListener(
    'focusout',
    (e) => {
      const el = e.target as HTMLElement
      if (el && el.getAttribute && el.getAttribute('data-zo-nk') !== null) restore(el)
    },
    true
  )
}
