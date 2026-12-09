import { newId } from './refStore'
import type { Attachment, Note } from './refMeta'

// NT-1: pembantu catatan. HTML catatan dibersihkan: hanya tag aman, tautan hanya http(s) dan mailto.
const DROP = ['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'TEMPLATE', 'HEAD', 'NOSCRIPT']
const KEEP = ['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'H1', 'H2', 'H3', 'UL', 'OL', 'LI', 'A', 'BLOCKQUOTE']

export function ntClean(html: string): string {
  if (!html) return ''
  const src = new DOMParser().parseFromString(html, 'text/html').body
  const out = document.createElement('div')
  const walk = (from: Node, to: Node): void => {
    from.childNodes.forEach((c) => {
      if (c.nodeType === 3) {
        to.appendChild(document.createTextNode(c.nodeValue || ''))
        return
      }
      if (c.nodeType !== 1) return
      const el = c as Element
      const t = el.tagName.toUpperCase()
      if (DROP.indexOf(t) >= 0) return
      if (t !== 'DIV' && KEEP.indexOf(t) < 0) {
        walk(el, to)
        return
      }
      if (t === 'A') {
        const h = el.getAttribute('href') || ''
        if (!/^(https?:|mailto:)/i.test(h)) {
          walk(el, to)
          return
        }
        const a = document.createElement('a')
        a.setAttribute('href', h)
        walk(el, a)
        to.appendChild(a)
        return
      }
      const n = document.createElement(t === 'DIV' ? 'p' : t.toLowerCase())
      walk(el, n)
      to.appendChild(n)
    })
  }
  walk(src, out)
  const has = (out.textContent || '').trim() !== '' || !!out.querySelector('li')
  return has ? out.innerHTML : ''
}

export function ntText(html: string): string {
  const s = html.replace(/<\/(p|div|h[1-6]|li|blockquote)>|<br\s*\/?>/gi, '\n')
  return new DOMParser().parseFromString(s, 'text/html').body.textContent || ''
}

export function ntTitle(html: string): string {
  const l = ntText(html).split('\n').map((x) => x.trim()).filter(Boolean)[0] || ''
  return l.length > 200 ? l.slice(0, 200) : l
}

export function ntMatch(n: Note, q: string): boolean {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
  if (!terms.length) return true
  const hay = ntText(n.html).toLowerCase()
  return terms.every((t) => hay.indexOf(t) >= 0)
}

export function ntNew(parent: string): Note {
  const now = Date.now()
  return { id: newId(), parent, html: '', added: now, modified: now, deleted: 0 }
}

export function ntNewAtt(parent: string, url: string, title: string): Attachment {
  return { id: newId(), parent, kind: 'web', title: title || url, path: '', url, mime: '', size: 0, added: Date.now(), deleted: 0 }
}
