export type Theme =
  | 'system'
  | 'light'
  | 'classic-light'
  | 'dark'
  | 'contrast-dark'
  | 'gray'
  | 'modern-light'
  | 'modern-dark'

const KEY = 'app-theme'

export const THEMES: { value: Theme; label: string; id: string; dark: boolean }[] = [
  { value: 'system', label: 'Same as system', id: 'theme-system', dark: false },
  { value: 'light', label: 'Light', id: 'theme-light', dark: false },
  { value: 'classic-light', label: 'Classic Light', id: 'theme-classic-light', dark: false },
  { value: 'dark', label: 'Dark', id: 'theme-dark', dark: true },
  { value: 'contrast-dark', label: 'Contrast Dark', id: 'theme-contrast-dark', dark: true },
  { value: 'gray', label: 'Gray', id: 'theme-gray', dark: false },
  { value: 'modern-light', label: 'Modern Light', id: 'theme-white', dark: false },
  { value: 'modern-dark', label: 'Modern Dark', id: 'theme-night', dark: true }
]

function isDark(t: Theme): boolean {
  if (t === 'system') {
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    } catch {
      return false
    }
  }
  return THEMES.find((x) => x.value === t)?.dark ?? false
}

export function getInitialTheme(): Theme {
  try {
    const v = localStorage.getItem(KEY)
    if (THEMES.some((x) => x.value === v)) return v as Theme
  } catch {}
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(t: Theme) {
  const mode = isDark(t) ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', mode)
  document.documentElement.style.colorScheme = mode
  try { localStorage.setItem(KEY, t) } catch {}
}

export function editorThemeId(t: Theme) {
  return THEMES.find((x) => x.value === t)?.id ?? 'theme-light'
}
