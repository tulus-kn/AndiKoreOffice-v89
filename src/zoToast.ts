import { NATIVE_DIR } from './nativeFiles'
import { tr } from './tx'

export function zoSavedToast(p: string): void {
  if (!p || p.startsWith(NATIVE_DIR + '/')) return
  document.querySelectorAll('.zo-nt').forEach((x) => x.remove())
  const el = document.createElement('div')
  el.className = 'zs-toast zo-nt'
  el.textContent = tr('savedTo', { p })
  document.body.appendChild(el)
  window.setTimeout(() => el.remove(), 2700)
}
