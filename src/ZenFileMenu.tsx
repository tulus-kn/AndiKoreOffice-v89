import { tr } from './tx'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { NATIVE_DIR, hasAllFiles, readNativeFile, renamePath, savePath } from './nativeFiles'
import { moveToTrash } from './zoTrash'
import { useMountTransition } from './useMountTransition'

export type MenuTarget = { name: string; x: number; y: number; bg: string; fg: string }
type Dlg = { kind: 'rename' | 'delete'; name: string; bg: string; fg: string }

export function menuColors(el: Element): { bg: string; fg: string } {
  const row = el.closest('.zs-file')
  const probe = (row && row.querySelector('strong')) || el
  const nums = (getComputedStyle(probe).color.match(/\d+(\.\d+)?/g) || ['0', '0', '0']).slice(0, 3).map(Number)
  const lum = 0.299 * nums[0] + 0.587 * nums[1] + 0.114 * nums[2]
  return lum > 140 ? { bg: '#23242a', fg: '#ececf1' } : { bg: '#ffffff', fg: '#1b1c20' }
}

function splitName(name: string): { base: string; ext: string } {
  const i = name.lastIndexOf('.')
  return i > 0 ? { base: name.slice(0, i), ext: name.slice(i) } : { base: name, ext: '' }
}

function copyName(name: string, taken: Set<string>): string {
  const { base, ext } = splitName(name)
  for (let n = 1; n < 1000; n++) {
    const c = `${base} (copy${n > 1 ? ' ' + n : ''})${ext}`
    if (!taken.has(c.toLowerCase())) return c
  }
  return `${base} (copy ${Date.now()})${ext}`
}

function toB64(buf: ArrayBuffer): string {
  const u = new Uint8Array(buf)
  let s = ''
  for (let i = 0; i < u.length; i += 0x8000) {
    s += String.fromCharCode.apply(null, Array.from(u.subarray(i, i + 0x8000)))
  }
  return btoa(s)
}

const ILLEGAL = /[\\/:*?"<>|]/g
const MAX_COPY = 20 * 1024 * 1024

async function why(e: unknown): Promise<string> {
  const m = String((e as Error)?.message || e)
  let ok = true
  try {
    ok = await hasAllFiles()
  } catch {}
  return ok ? m : m + ' (All files access is not granted)'
}

export function ZenFileMenu(props: {
  target: MenuTarget | null
  names: string[]
  canForget?: boolean
  pathNames?: string[]
  starredNames?: string[]
  onClose: () => void
  onDone: (kind: 'rename' | 'delete' | 'copy' | 'forget' | 'open' | 'pin' | 'openCopy', name: string, to?: string, size?: number) => void
}) {
  const { target, names, canForget, pathNames, starredNames, onClose, onDone } = props
  const [dlg, setDlg] = useState<Dlg | null>(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [toast, setToast] = useState('')
  const timer = useRef<number | undefined>(undefined)
  const lastT = useRef<MenuTarget | null>(target)
  const lastD = useRef<Dlg | null>(dlg)
  if (target) lastT.current = target
  if (dlg) lastD.current = dlg
  const tg = target ?? lastT.current
  const dg = dlg ?? lastD.current
  const mm = useMountTransition(!!target, 160)
  const dm = useMountTransition(!!dlg, 200)

  const say = (m: string) => {
    setToast(m)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(''), 2600)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  useEffect(() => {
    if (!target && !dlg) return
    const f = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (dlg) {
        if (!busy) setDlg(null)
      } else onClose()
    }
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [target, dlg, busy, onClose])

  async function duplicate(name: string) {
    const to = copyName(name, new Set(names.map((n) => n.toLowerCase())))
    say(tr('duplicating'))
    try {
      const buf = await readNativeFile(name)
      if (buf.byteLength > MAX_COPY) throw new Error(tr('tooLarge'))
      await savePath(NATIVE_DIR + '/' + to, toB64(buf))
      onDone('copy', name, to, buf.byteLength)
      say(tr('duplicated', { n: String(to) }))
    } catch (e) {
      say(await why(e))
    }
  }

  function pick(kind: 'rename' | 'delete' | 'copy' | 'forget' | 'open' | 'pin' | 'openCopy') {
    if (!target) return
    const { name, bg, fg } = target
    onClose()
    if (kind === 'open' || kind === 'pin' || kind === 'openCopy') {
      onDone(kind, name)
      return
    }
    if (pathNames && pathNames.includes(name) && kind !== 'forget') return
    if (kind === 'forget') {
      onDone('forget', name)
      return
    }
    if (kind === 'copy') {
      void duplicate(name)
      return
    }
    setErr('')
    setBusy(false)
    setText(kind === 'rename' ? splitName(name).base : '')
    setDlg({ kind, name, bg, fg })
  }

  async function submit() {
    if (!dlg || busy) return
    setBusy(true)
    setErr('')
    try {
      if (dlg.kind === 'delete') {
        await moveToTrash(NATIVE_DIR + '/' + dlg.name)
        onDone('delete', dlg.name)
        say(tr('trashMoved'))
      } else {
        const base = text.trim().replace(ILLEGAL, '_')
        if (!base) {
          setErr(tr('nameEmpty'))
          setBusy(false)
          return
        }
        const to = base + splitName(dlg.name).ext
        if (to === dlg.name) {
          setDlg(null)
          setBusy(false)
          return
        }
        await renamePath(NATIVE_DIR + '/' + dlg.name, to)
        onDone('rename', dlg.name, to)
        say(tr('renamed'))
      }
      setDlg(null)
    } catch (e) {
      setErr(await why(e))
    }
    setBusy(false)
  }

  // zs-fm-autoclose: menu tertutup saat scroll, ketukan di luar menu juga menutup
  useEffect(() => {
    if (!target) return
    const close = () => onClose()
    const down = (e: Event) => {
      const el = e.target as HTMLElement | null
      if (el && el.closest && el.closest('.zs-fm')) return
      onClose()
    }
    window.addEventListener('scroll', close, true)
    window.addEventListener('wheel', close, { passive: true, capture: true })
    window.addEventListener('touchmove', close, { passive: true, capture: true })
    window.addEventListener('pointerdown', down, true)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('wheel', close, true)
      window.removeEventListener('touchmove', close, true)
      window.removeEventListener('pointerdown', down, true)
    }
  }, [target])
  const pathOnly = !!(tg && pathNames && pathNames.includes(tg.name))
  const isStar = !!(tg && starredNames && starredNames.includes(tg.name))
  const idx = (i: number) => ({ '--i': i }) as CSSProperties

  return (
    <>
      {mm.mounted &&
        tg &&
        createPortal(
          <>
            <div className="zs-fm-bg" style={{ pointerEvents: 'none' }} onClick={onClose} />
            <div className={`zs-fm${mm.visible ? ' in' : ''}`} role="menu" style={{ left: tg.x, top: tg.y, background: tg.bg, color: tg.fg }}>
              {canForget || pathOnly ? (
                <>
                  <button type="button" style={idx(0)} onClick={() => pick('open')}>
                    {tr('open')}
                  </button>
                  <button type="button" style={idx(1)} onClick={() => pick('pin')}>
                    {isStar ? (canForget ? tr('unpin') : tr('removeStar')) : canForget ? tr('pin') : tr('star')}
                  </button>
                  <button type="button" style={idx(2)} onClick={() => pick('openCopy')}>
                    {tr('openCopy')}
                  </button>
                  {canForget && (
                    <button type="button" style={idx(3)} onClick={() => pick('forget')}>
                      {tr('removeFromList')}
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button type="button" style={idx(0)} onClick={() => pick('rename')}>
                    {tr('rename')}
                  </button>
                  <button type="button" style={idx(1)} onClick={() => pick('copy')}>
                    {tr('duplicate')}
                  </button>
                  <button type="button" style={idx(2)} className="danger" onClick={() => pick('delete')}>
                    {tr('delete')}
                  </button>
                </>
              )}
            </div>
          </>,
          document.body
        )}
      {dm.mounted &&
        dg &&
        createPortal(
          <div className={`zs-fd-bg${dm.visible ? ' in' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && !busy && setDlg(null)}>
            <div className="zs-fd" role="dialog" style={{ background: dg.bg, color: dg.fg }}>
              <h4>{dg.kind === 'rename' ? tr('renameFile') : tr('deleteFileQ')}</h4>
              {dg.kind === 'rename' ? (
                <div className="zs-fd-row">
                  <input autoFocus value={text} maxLength={120} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void submit()} />
                  <span>{splitName(dg.name).ext}</span>
                </div>
              ) : (
                <p>{tr('trashAskMove', { n: String(dg.name) })}</p>
              )}
              {err && (
                <p className="zs-fd-err" key={err}>
                  {err}
                </p>
              )}
              <div className="zs-fd-actions">
                <button type="button" disabled={busy} onClick={() => setDlg(null)}>
                  {tr('cancel')}
                </button>
                <button type="button" className={dg.kind === 'delete' ? 'danger' : 'ok'} disabled={busy} onClick={() => void submit()}>
                  {busy ? '…' : dg.kind === 'rename' ? tr('rename') : tr('trashMoveBtn')}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
      {toast &&
        createPortal(
          <div className="zs-toast" key={toast}>
            {toast}
          </div>,
          document.body
        )}
    </>
  )
}
