const KEY = 'oo-web-local-ui-scale'
export const SCALES = [0.75, 0.9, 1, 1.25, 1.5, 1.75, 2]

export function getScale(): number {
  try {
    const v = parseFloat(localStorage.getItem(KEY) || '')
    return SCALES.includes(v) ? v : 1
  } catch {
    return 1
  }
}

export function applyScale(v: number) {
  document.documentElement.style.setProperty('--ui-scale', String(v))
}

export function setScale(v: number) {
  try {
    localStorage.setItem(KEY, String(v))
  } catch {}
  applyScale(v)
}
