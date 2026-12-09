import { nativeFilesOk } from './nativeFiles'

// ZNP2: dipanggil native (onShowFileChooser) untuk input file yang tidak tertangkap fileIntercept,
// misalnya iframe plugin lintas origin. true = picker kita dibuka, hasilnya dikirim ke native lewat
// FileSave.zoPickResult dengan path relatif ke akar penyimpanan. '' = batal, 'system' = pemilih Android.
export function installNativePick(w: any): void {
  if (!w || w.__zoNativePick) return
  const send = (path: string): void => {
    try {
      const c = w.Capacitor
      if (c && typeof c.nativePromise === 'function') {
        void Promise.resolve(c.nativePromise('FileSave', 'zoPickResult', { path })).catch(() => {})
      }
    } catch {
      /* abaikan */
    }
  }
  w.__zoNativePick = (accept: string): boolean => {
    try {
      if (!nativeFilesOk()) return false
      const t = Number(w.__zoSysAt || 0)
      if (t && Date.now() - t < 4000) {
        w.__zoSysAt = 0
        return false
      }
      import('./FilePicker')
        .then((m) => {
          m.showFilePicker(() => {}, {
            accept: accept || '',
            onPick: (_f: File, p?: string) => send(p || ''),
            onSystem: () => send('system'),
            onCancel: () => send('')
          })
        })
        .catch(() => send('system'))
      return true
    } catch {
      return false
    }
  }
}
