import { openFileObject } from './newDoc'

// ZO-INCOMING: ambil file yang dikirim Android (Buka dengan / Share) lalu buka sebagai tab
const OK = ['docx', 'xlsx', 'pptx', 'pdf']
let busy = false

async function check(navigate: (to: string) => void) {
  if (busy) return
  const c = (window as any).Capacitor
  if (!c || typeof c.nativePromise !== 'function') return
  busy = true
  try {
    const r = await c.nativePromise('FileSave', 'getIncoming', {})
    if (!r || !r.has) return
    const name = String(r.name || 'file')
    const ext = (name.split('.').pop() || '').toLowerCase()
    if (OK.indexOf(ext) < 0) return
    const bin = atob(String(r.data || ''))
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    await openFileObject(new File([bytes], name), navigate)
  } catch (e) {
    console.error('zoIncoming', e)
  } finally {
    busy = false
  }
}

export function zoWatchIncoming(navigate: (to: string) => void): () => void {
  const run = () => { void check(navigate) }
  const onVis = () => { if (document.visibilityState === 'visible') run() }
  run()
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('focus', run)
  return () => {
    document.removeEventListener('visibilitychange', onVis)
    window.removeEventListener('focus', run)
  }
}
