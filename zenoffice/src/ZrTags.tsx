import { useEffect, useRef, useState } from 'react'
import { tr, useTx } from './tx'
import { itemMeta, type Meta, type Tag } from './refMeta'
import type { RefItem } from './refStore'

// ZUI-17: panel tag di bawah pohon koleksi. Chip tag, kolom Filter Tags, menu corong.
const FK = 'oo-web-local-zr-tag-'

export function readFlag(k: string, def: boolean): boolean {
  try {
    const v = window.localStorage.getItem(FK + k)
    return v === null ? def : v === '1'
  } catch {
    return def
  }
}

export function saveFlag(k: string, v: boolean): void {
  try {
    window.localStorage.setItem(FK + k, v ? '1' : '0')
  } catch {
    /* abaikan */
  }
}

// Tag unik dari daftar item. Satu tag dianggap otomatis hanya kalau semua kemunculannya otomatis.
export function tagPool(list: RefItem[], m: Meta, auto: boolean): Tag[] {
  const isAuto: Record<string, boolean> = Object.create(null)
  const order: string[] = []
  list.forEach((x) => {
    itemMeta(m, x.id).tags.forEach((g) => {
      if (!(g.t in isAuto)) {
        isAuto[g.t] = g.auto
        order.push(g.t)
      } else if (!g.auto) {
        isAuto[g.t] = false
      }
    })
  })
  return order
    .filter((t) => auto || !isAuto[t])
    .map((t) => ({ t, auto: isAuto[t] }))
    .sort((a, b) => a.t.localeCompare(b.t))
}

const FUNNEL = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 5h16l-6 7v6l-4 2v-8z" />
  </svg>
)

const CHV = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
)

const CK = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12l5 5 9-10" />
  </svg>
)

export function ZrTags(props: {
  tags: Tag[]
  sel: string[]
  onToggle: (t: string) => void
  onClear: () => void
  auto: boolean
  onAuto: (v: boolean) => void
  all: boolean
  onAll: (v: boolean) => void
  autoCount: number
  onDelAuto: () => void
}) {
  useTx()
  const [fq, setFq] = useState('')
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const closing = useRef(false)

  function shut() {
    const el = menu.current
    if (!el || !el.animate) {
      setOpen(false)
      return
    }
    if (closing.current) return
    closing.current = true
    const a = el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(6px)' }], { duration: 140, easing: 'ease-in' })
    a.onfinish = () => {
      closing.current = false
      setOpen(false)
    }
  }

  useEffect(() => {
    if (!open) return
    const el = menu.current
    if (el && el.animate) el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.9,.25,1)' })
    const down = (e: PointerEvent) => {
      const t = e.target as Node
      if (menu.current && menu.current.contains(t)) return
      if (btn.current && btn.current.contains(t)) return
      shut()
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') shut()
    }
    document.addEventListener('pointerdown', down, true)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', down, true)
      document.removeEventListener('keydown', key)
    }
  }, [open])

  const f = fq.trim().toLowerCase()
  const list = f ? props.tags.filter((g) => g.t.toLowerCase().indexOf(f) >= 0) : props.tags

  function item(label: string, on: boolean, off: boolean, run: () => void, chk?: boolean) {
    return (
      <button
        type="button"
        className="zr-tg-mi"
        role={chk ? 'menuitemcheckbox' : 'menuitem'}
        aria-checked={chk ? on : undefined}
        disabled={off}
        onClick={() => {
          shut()
          run()
        }}
      >
        <span className="zr-tg-ck">{on ? CK : null}</span>
        <span dir="auto">{label}</span>
      </button>
    )
  }

  return (
    <div className="zr-tg">
      <div className="zr-tg-list">
        {!list.length && <div className="zr-tg-none">{tr('zrNoTags')}</div>}
        {list.map((g) => {
          const on = props.sel.indexOf(g.t) >= 0
          return (
            <button type="button" key={g.t} className={`zr-tag${on ? ' sel' : ''}${g.auto ? ' auto' : ''}`} aria-pressed={on} onClick={() => props.onToggle(g.t)}>
              <span dir="auto">{g.t}</span>
            </button>
          )
        })}
      </div>
      <div className="zr-tg-bar">
        <input
          className="zr-fi"
          dir="auto"
          value={fq}
          placeholder={tr('zrFilterTags')}
          aria-label={tr('zrFilterTags')}
          autoComplete="off"
          enterKeyHint="search"
          onChange={(e) => setFq(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setFq('')
          }}
        />
        <button
          type="button"
          ref={btn}
          className={`zr-tg-fb${open ? ' on' : ''}`}
          aria-label={tr('zrTagMenu')}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => (open ? shut() : setOpen(true))}
        >
          {FUNNEL}
          {CHV}
        </button>
        {open && (
          <div className="zr-tg-menu" ref={menu} role="menu">
            <div className="zr-tg-hd">{tr('zrTagsSelN').replace('{n}', String(props.sel.length))}</div>
            {item(tr('zrDeselAll'), false, props.sel.length === 0, () => props.onClear())}
            <div className="zr-tg-sep" role="separator" />
            {item(tr('zrShowAuto'), props.auto, false, () => props.onAuto(!props.auto), true)}
            {item(tr('zrDispAllTags'), props.all, false, () => props.onAll(!props.all), true)}
            <div className="zr-tg-sep" role="separator" />
            {item(tr('zrDelAutoTags'), false, props.autoCount === 0, () => props.onDelAuto())}
          </div>
        )}
      </div>
    </div>
  )
}
