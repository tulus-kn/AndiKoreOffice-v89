import { tr } from './txdata'
export type Theme =
  | 'system'
  | 'light'
  | 'classic-light'
  | 'dark'
  | 'contrast-dark'
  | 'gray'
  | 'modern-light'
  | 'modern-dark'
  | 'zen-light'
  | 'zen-dark'

const KEY = 'app-theme'

export const THEMES: { value: Theme; label: string; id: string; dark: boolean }[] = [
  { value: 'system', get label() { return tr('th_system') }, id: 'theme-system', dark: false },
  { value: 'light', get label() { return tr('th_light') }, id: 'theme-light', dark: false },
  { value: 'classic-light', get label() { return tr('th_classicLight') }, id: 'theme-classic-light', dark: false },
  { value: 'dark', get label() { return tr('th_dark') }, id: 'theme-dark', dark: true },
  { value: 'contrast-dark', get label() { return tr('th_contrastDark') }, id: 'theme-contrast-dark', dark: true },
  { value: 'gray', get label() { return tr('th_gray') }, id: 'theme-gray', dark: false },
  { value: 'modern-light', get label() { return tr('th_modernLight') }, id: 'theme-white', dark: false },
  { value: 'modern-dark', get label() { return tr('th_modernDark') }, id: 'theme-night', dark: true },
  { value: 'zen-light', get label() { return tr('th_zenLight') }, id: 'theme-white', dark: false },
  { value: 'zen-dark', get label() { return tr('th_zenDark') }, id: 'theme-night', dark: true }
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
  // ZS52: Same as system mengikuti Zen
  if (t === 'system') {
    let dk = false
    try { dk = window.matchMedia('(prefers-color-scheme: dark)').matches } catch {}
    t = dk ? 'zen-dark' : 'zen-light'
  }
  return THEMES.find((x) => x.value === t)?.id ?? 'theme-light'
}
