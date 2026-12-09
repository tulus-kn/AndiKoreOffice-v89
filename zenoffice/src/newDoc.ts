import { setPendingDoc } from './pendingDoc'
import { nativeFilesOk, NATIVE_DIR } from './nativeFiles'
import { touchRecent } from './recentLog'
import { touchRecentPath } from './recentPath'

export type Ext = 'docx' | 'xlsx' | 'pptx' | 'pdf'

export function startNew(ext: Ext, title: string, navigate: (to: string) => void) {
  setPendingDoc({ title: `${title}.${ext}`, fileType: ext, buffer: null, ephemeral: true })
  navigate(`/editor?new=${ext}`)
}

export async function openFileObject(file: File, navigate: (to: string) => void, path?: string) {
  const fileType = file.name.split('.').pop()?.toLowerCase() || 'docx'
  const buffer = await file.arrayBuffer()
  let nativeName: string | undefined
  let p = path
  if (p && p.startsWith(NATIVE_DIR + '/') && p.indexOf('/', NATIVE_DIR.length + 1) < 0) {
    nativeName = p.slice(NATIVE_DIR.length + 1)
    p = undefined
    touchRecent(nativeName)
  } else if (p) {
    touchRecentPath(p, buffer.byteLength)
  }
  setPendingDoc({ title: file.name, fileType, buffer, ephemeral: true, nativeName, path: p })
  navigate(`/editor?open=${fileType}`)
}

export function pickLocalFileSystem(navigate: (to: string) => void) {
  const inp = document.createElement('input')
  inp.type = 'file'
  inp.accept = '.docx,.xlsx,.pptx,.pdf,.doc,.xls,.ppt,.odt,.ods,.odp'
  inp.onchange = () => {
    const f = inp.files?.[0]
    if (f) void openFileObject(f, navigate)
  }
  (inp as any).__ooBypass = true
  ;(window as any).__zoSysAt = Date.now()
  inp.click()
}

export function pickLocalFile(navigate: (to: string) => void) {
  if (nativeFilesOk()) {
    import('./FilePicker')
      .then((mod) => mod.showFilePicker(navigate))
      .catch(() => pickLocalFileSystem(navigate))
    return
  }
  pickLocalFileSystem(navigate)
}
