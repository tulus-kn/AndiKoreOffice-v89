import { useEffect, useRef, useState, type ClipboardEvent as RClip, type ReactNode } from 'react'
import { tr, useTx } from './tx'
import { ntClean } from './ntNotes'

// NT-1: editor catatan sederhana (contentEditable). Simpan otomatis saat berhenti mengetik, keluar dari kolom, atau pindah item.
const P_LINK = 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'
const P_TRASH = 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13'

function qs(c: string): boolean {
  try {
    return document.queryCommandState(c)
  } catch {
    return false
  }
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function NtEditor(props: { html: string; onSave: (html: string) => void; onDelete: () => void }) {
  useTx()
  const ref = useRef<HTMLDivElement>(null)
  const [init] = useState(() => ntClean(props.html))
  const last = useRef(init)
  const cur = useRef(init)
  const dirty = useRef(false)
  const tm = useRef(0)
  const save = useRef(props.onSave)
  save.current = props.onSave
  const [fmt, setFmt] = useState<Record<string, boolean>>({})

  function flush() {
    window.clearTimeout(tm.current)
    if (!dirty.current) return
    dirty.current = false
    const h = ntClean(cur.current)
    if (h === last.current) return
    last.current = h
    save.current(h)
  }

  useEffect(() => {
    try {
      document.execCommand('defaultParagraphSeparator', false, 'p')
    } catch {
      /* abaikan */
    }
    if (!init && ref.current) ref.current.focus()
    return () => flush()
  }, [])

  useEffect(() => {
    const f = () => {
      const el = ref.current
      const s = document.getSelection()
      if (!el || !s || !s.anchorNode || !el.contains(s.anchorNode)) return
      let blk = ''
      try {
        blk = String(document.queryCommandValue('formatBlock') || '').toLowerCase().replace(/[<>]/g, '')
      } catch {
        /* abaikan */
      }
      setFmt({ b: qs('bold'), i: qs('italic'), u: qs('underline'), ul: qs('insertUnorderedList'), ol: qs('insertOrderedList'), h1: blk === 'h1', h2: blk === 'h2' })
    }
    document.addEventListener('selectionchange', f)
    return () => document.removeEventListener('selectionchange', f)
  }, [])

  function run(cmd: string, val?: string) {
    const el = ref.current
    if (!el) return
    el.focus()
    document.execCommand(cmd, false, val)
  }

  function link() {
    const el = ref.current
    if (!el) return
    const s = document.getSelection()
    const r = s && s.rangeCount ? s.getRangeAt(0).cloneRange() : null
    const u = (window.prompt(tr('ntLinkAsk'), 'https://') || '').trim()
    el.focus()
    if (r && s) {
      s.removeAllRanges()
      s.addRange(r)
    }
    if (!u || u === 'https://') return
    const href = /^[a-z]+:/i.test(u) ? u : 'https://' + u
    if (r && !r.collapsed) document.execCommand('createLink', false, href)
    else document.execCommand('insertHTML', false, '<a href="' + esc(href) + '">' + esc(u) + '</a>')
  }

  function paste(e: RClip<HTMLDivElement>) {
    e.preventDefault()
    const h = e.clipboardData.getData('text/html')
    const t = e.clipboardData.getData('text/plain')
    if (h) document.execCommand('insertHTML', false, ntClean(h))
    else document.execCommand('insertText', false, t)
  }

  const btn = (k: string, label: ReactNode, aria: string, on: boolean | undefined, fn: () => void) => (
    <button type="button" key={k} className={`nt-b${on ? ' on' : ''}`} aria-label={aria} aria-pressed={!!on} onMouseDown={(e) => e.preventDefault()} onClick={fn}>
      {label}
    </button>
  )

  return (
    <div className="nt-ed">
      <div className="nt-bar" role="toolbar" aria-label={tr('ntNote')}>
        {btn('b', <b>B</b>, tr('ntBold'), fmt.b, () => run('bold'))}
        {btn('i', <i>I</i>, tr('ntItalic'), fmt.i, () => run('italic'))}
        {btn('u', <u>U</u>, tr('ntUnderline'), fmt.u, () => run('underline'))}
        {btn('h1', 'H1', tr('ntH1'), fmt.h1, () => run('formatBlock', fmt.h1 ? 'p' : 'h1'))}
        {btn('h2', 'H2', tr('ntH2'), fmt.h2, () => run('formatBlock', fmt.h2 ? 'p' : 'h2'))}
        {btn('ul', '•', tr('ntBullets'), fmt.ul, () => run('insertUnorderedList'))}
        {btn('ol', '1.', tr('ntNumbered'), fmt.ol, () => run('insertOrderedList'))}
        {btn(
          'lk',
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={P_LINK} />
          </svg>,
          tr('ntLink'),
          false,
          link
        )}
        <span className="nt-gap" />
        {btn(
          'dl',
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={P_TRASH} />
          </svg>,
          tr('ntDelNote'),
          false,
          props.onDelete
        )}
      </div>
      <div
        ref={ref}
        className="nt-body"
        dir="auto"
        role="textbox"
        aria-multiline="true"
        aria-label={tr('ntNote')}
        contentEditable
        suppressContentEditableWarning
        spellCheck
        onInput={(e) => {
          cur.current = e.currentTarget.innerHTML
          dirty.current = true
          window.clearTimeout(tm.current)
          tm.current = window.setTimeout(flush, 700)
        }}
        onBlur={flush}
        onPaste={paste}
        dangerouslySetInnerHTML={{ __html: init }}
      />
    </div>
  )
}
