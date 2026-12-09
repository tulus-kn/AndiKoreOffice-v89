import { useRef, useState } from 'react'
import { tr, useTx } from './tx'
import type { Collection } from './refMeta'
import { makePress } from './zrPress'

// ZUI-9: pohon koleksi. My Library, koleksi buatan pengguna (bertingkat), lalu Recently Read, Unfiled Items, Trash.
export interface TreeRow { c: Collection; depth: number; hasKids: boolean }

export function walk(cols: Collection[], open: Record<string, boolean> | null): TreeRow[] {
  const ids = new Set(cols.map((c) => c.id))
  const live = cols.filter((c) => !c.deleted)
  const kids = (p: string): Collection[] =>
    live
      .filter((c) => (p === '' ? !c.parent || !ids.has(c.parent) : c.parent === p))
      .sort((a, b) => a.name.localeCompare(b.name))
  const out: TreeRow[] = []
  const go = (p: string, d: number): void => {
    if (d > 12) return
    kids(p).forEach((c) => {
      const k = kids(c.id).length > 0
      out.push({ c, depth: d, hasKids: k })
      if (k && (!open || open[c.id] !== false)) go(c.id, d + 1)
    })
  }
  go('', 0)
  return out
}

const PATHS: Record<string, string> = {
  lib: 'M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6',
  coll: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  recent: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2',
  unfiled: 'M4 4h16v6H4zM6 10v10h12V10M10 14h4',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13'
}

function Ico(props: { k: string }) {
  return (
    <svg className={`zr-ni k-${props.k}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[props.k]} />
    </svg>
  )
}

export function ZrCollections(props: { view: string; onView: (v: string) => void; cols: Collection[]; filter?: string; onCtx?: (v: string, x: number, y: number) => void }) {
  useTx()
  const press = useRef(makePress()).current
  const [open, setOpen] = useState<Record<string, boolean>>({})
  // ZUI-14: Filter Collections. Pohon dibuka semua saat menyaring; koleksi cocok tampil beserta induknya.
  const f = (props.filter || '').trim().toLowerCase()
  const rows0 = walk(props.cols, f ? null : open)
  let rows = rows0
  if (f) {
    const byId: Record<string, Collection> = {}
    props.cols.forEach((c) => {
      byId[c.id] = c
    })
    const keep = new Set<string>()
    rows0.forEach((r) => {
      if (r.c.name.toLowerCase().indexOf(f) < 0) return
      let c: Collection | undefined = r.c
      let n = 0
      while (c && !keep.has(c.id) && n++ < 14) {
        keep.add(c.id)
        c = c.parent ? byId[c.parent] : undefined
      }
    })
    rows = rows0.filter((r) => keep.has(r.c.id))
  }
  const showV = (label: string): boolean => !f || label.toLowerCase().indexOf(f) >= 0

  function row(key: string, v: string, label: string, k: string, depth: number, hasKids: boolean, id?: string) {
    const on = props.view === v
    return (
      <div className={`zr-node${on ? ' sel' : ''}`} key={key} style={{ paddingInlineStart: 6 + depth * 16 }}>
        {hasKids && id ? (
          <button
            type="button"
            className={`zr-chev${!f && open[id] === false ? '' : ' open'}`}
            aria-label={label}
            aria-expanded={!!f || open[id] !== false}
            onClick={() => setOpen({ ...open, [id]: open[id] === false })}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        ) : (
          <span className="zr-chev" />
        )}
        <button
          type="button"
          className="zr-nl"
          role="treeitem"
          aria-selected={on}
          onPointerDown={(e) => press.down(e, (px, py) => (props.onCtx ? props.onCtx(v, px, py) : undefined))}
          onPointerMove={press.move}
          onPointerUp={press.end}
          onPointerCancel={press.end}
          onPointerLeave={press.end}
          onContextMenu={(e) => (props.onCtx ? press.menu(e, (px, py) => (props.onCtx ? props.onCtx(v, px, py) : undefined)) : undefined)}
          onClick={() => {
            if (press.took()) return
            props.onView(v)
          }}
        >
          <Ico k={k} />
          <span dir="auto">{label}</span>
        </button>
      </div>
    )
  }

  return (
    <div className="zr-ct" role="tree">
      {row('lib', 'lib', tr('zrMyLibrary'), 'lib', 0, false)}
      {rows.map((r) => row('c' + r.c.id, 'c:' + r.c.id, r.c.name, 'coll', r.depth + 1, r.hasKids, r.c.id))}
      {showV(tr('zrRecentlyRead')) && row('recent', 'recent', tr('zrRecentlyRead'), 'recent', 1, false)}
      {showV(tr('zrUnfiled')) && row('unfiled', 'unfiled', tr('zrUnfiled'), 'unfiled', 1, false)}
      {showV(tr('zrTrash')) && row('trash', 'trash', tr('zrTrash'), 'trash', 1, false)}
      {f && !rows.length && !showV(tr('zrRecentlyRead')) && !showV(tr('zrUnfiled')) && !showV(tr('zrTrash')) && <div className="zr-note">{tr('zrNoCollMatch')}</div>}
    </div>
  )
}
