const KEY = 'zs-profile'
export type Profile = { name: string; color: string; photo?: string }
export const PROFILE_COLORS = ['#3559d8', '#18876b', '#d77a39', '#d75c69', '#7c5cd6', '#0f8fa8']
const DEF: Profile = { name: 'Local user', color: PROFILE_COLORS[0] }

export function getProfile(): Profile {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}')
    return {
      name: typeof v.name === 'string' && v.name.trim() ? v.name.trim().slice(0, 40) : DEF.name,
      color: PROFILE_COLORS.includes(v.color) ? v.color : DEF.color,
      photo: typeof v.photo === 'string' && v.photo.startsWith('data:image/') ? v.photo : undefined
    }
  } catch {
    return DEF
  }
}

export function setProfile(p: Partial<Profile>) {
  const next = { ...getProfile(), ...p }
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  window.dispatchEvent(new Event('zs-profile-changed'))
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  const a = Array.from(parts[0])[0] || ''
  const b = parts.length > 1 ? Array.from(parts[parts.length - 1])[0] || '' : ''
  return (a + b).toUpperCase()
}

export function photoFromFile(file: File, size = 128): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const s = Math.min(img.width, img.height)
      const c = document.createElement('canvas')
      c.width = size
      c.height = size
      const g = c.getContext('2d')
      if (!g) { URL.revokeObjectURL(url); reject(new Error('canvas')); return }
      g.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('img')) }
    img.src = url
  })
}
