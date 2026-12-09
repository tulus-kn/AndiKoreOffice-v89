import type { MouseEvent as RM, PointerEvent as RP } from 'react'

// ZUI-11: tekan-lama (layar sentuh) dan klik kanan (mouse) untuk membuka menu konteks.
export interface Press {
  down: (e: RP, cb: (x: number, y: number) => void) => void
  move: (e: RP) => void
  end: () => void
  menu: (e: RM, cb: (x: number, y: number) => void) => void
  took: () => boolean
}

export function makePress(ms = 480): Press {
  let t = 0
  let sx = 0
  let sy = 0
  let fired = false
  const end = () => {
    if (t) {
      window.clearTimeout(t)
      t = 0
    }
  }
  return {
    end,
    down(e, cb) {
      end()
      fired = false
      if (e.pointerType === 'mouse' && e.button !== 0) return
      sx = e.clientX
      sy = e.clientY
      t = window.setTimeout(() => {
        t = 0
        fired = true
        cb(sx, sy)
      }, ms)
    },
    move(e) {
      if (t && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 12) end()
    },
    menu(e, cb) {
      e.preventDefault()
      end()
      if (!fired) {
        fired = true
        cb(e.clientX, e.clientY)
      }
    },
    took() {
      const f = fired
      fired = false
      return f
    }
  }
}
