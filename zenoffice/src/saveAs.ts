import { nativeFilesOk, savePath } from './nativeFiles'

function toB64(u8: Uint8Array): string {
  let s = ''
  const CH = 0x8000
  for (let i = 0; i < u8.length; i += CH) {
    s += String.fromCharCode.apply(null, Array.from(u8.subarray(i, i + CH)))
  }
  return btoa(s)
}

function hostToast(msg: string): void {
  const d = document.createElement('div')
  d.textContent = msg
  d.style.cssText =
    'position:fixed;left:50%;bottom:56px;transform:translateX(-50%);z-index:100000;background:#2b2b2b;color:#fff;padding:9px 16px;border-radius:8px;font:13px system-ui,sans-serif;max-width:80vw;box-shadow:0 6px 20px rgba(0,0,0,.3);opacity:0;transition:opacity .2s ease;pointer-events:none'
  document.body.appendChild(d)
  window.requestAnimationFrame(() => {
    d.style.opacity = '1'
  })
  window.setTimeout(() => {
    d.style.opacity = '0'
    window.setTimeout(() => d.remove(), 250)
  }, 2400)
}

export function installSaveAs(w: any): void {
  w.__ooSaveAs = (data: any, fileName: string, _mime?: string, fallback?: () => void): boolean => {
    if (!nativeFilesOk()) return false
    let copy: Uint8Array
    try {
      const u8 = ArrayBuffer.isView(data) ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : new Uint8Array(data)
      copy = u8.slice()
    } catch {
      return false
    }
    const name = String(fileName || 'document')
    const ext = name.indexOf('.') >= 0 ? String(name.split('.').pop()).toLowerCase() : ''
    import('./FilePicker')
      .then((m) =>
        m.showFilePicker(() => {}, {
          accept: ext ? '.' + ext : '',
          save: {
            name,
            ext,
            onSave: async (dir: string, n: string) => {
              const p = dir ? dir + '/' + n : n
              await savePath(p, toB64(copy))
              hostToast('Saved: ' + p)
            }
          },
          onSystem: () => {
            if (fallback) fallback()
          }
        })
      )
      .catch(() => {
        if (fallback) fallback()
      })
    return true
  }
}
