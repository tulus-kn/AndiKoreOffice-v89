// ZS46: UI scale dinonaktifkan, selalu 100%
const KEY = 'oo-web-local-ui-scale'
export const SCALES = [1]

export function getScale(): number {
  try {
    localStorage.removeItem(KEY)
  } catch {}
  return 1
}

export function applyScale(_v?: number) {
  document.documentElement.style.setProperty('--ui-scale', '1')
}

export function setScale(_v?: number) {
  applyScale(1)
}
