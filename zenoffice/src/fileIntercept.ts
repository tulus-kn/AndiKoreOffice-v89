import { nativeFilesOk } from './nativeFiles'

export function installFileIntercept(w: any): void {
  try {
    if (!w || w.__ooFI || !w.HTMLInputElement || !w.document) return
    w.__ooFI = true
    const orig = w.HTMLInputElement.prototype.click
    const viaSystem = (inp: any): void => {
      inp.__ooBypass = true
      try {
        ;(window as any).__zoSysAt = Date.now()
        orig.call(inp)
      } finally {
        inp.__ooBypass = false
      }
    }
    const handle = (inp: any): boolean => {
      if (!inp || inp.type !== 'file' || inp.__ooBypass || !nativeFilesOk()) return false
      import('./FilePicker')
        .then((m) => {
          m.showFilePicker(() => {}, {
            accept: inp.accept || '',
            onPick: (f: File) => {
              try {
                const nf = new w.File([f], f.name, { type: f.type })
                const dt = new w.DataTransfer()
                dt.items.add(nf)
                inp.files = dt.files
                // FP4: set flag active milik editor (listener click) tanpa membuka picker
                inp.__ooBypass = true
                try {
                  inp.dispatchEvent(new w.Event('click'))
                } finally {
                  inp.__ooBypass = false
                }
                inp.dispatchEvent(new w.Event('input', { bubbles: true }))
                inp.dispatchEvent(new w.Event('change', { bubbles: true }))
              } catch {
                /* abaikan */
              }
            },
            onSystem: () => viaSystem(inp)
          })
        })
        .catch(() => viaSystem(inp))
      return true
    }
    w.HTMLInputElement.prototype.click = function (this: any) {
      if (handle(this)) return
      return orig.call(this)
    }
    w.document.addEventListener(
      'click',
      (e: any) => {
        const t = e.target
        if (t && t.tagName === 'INPUT' && t.type === 'file' && handle(t)) {
          e.preventDefault()
          e.stopPropagation()
        }
      },
      true
    )
  } catch {
    /* frame lintas origin diabaikan */
  }
}

;(window as any).__ooInstallFI = installFileIntercept
