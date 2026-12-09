// TX57
import L_en from './tl/en'
import L_id from './tl/id'
import L_zh_CN from './tl/zh-CN'
import L_zh_TW from './tl/zh-TW'
import L_ms from './tl/ms'
import L_ar from './tl/ar'
import L_es from './tl/es'
import L_fr from './tl/fr'
import L_de from './tl/de'
import L_pt from './tl/pt'
import L_ru from './tl/ru'
import L_ja from './tl/ja'
import L_ko from './tl/ko'
import L_tr from './tl/tr'

const P: Record<string, Record<string, string>> = { 'en': L_en, 'id': L_id, 'zh-CN': L_zh_CN, 'zh-TW': L_zh_TW, 'ms': L_ms, 'ar': L_ar, 'es': L_es, 'fr': L_fr, 'de': L_de, 'pt': L_pt, 'ru': L_ru, 'ja': L_ja, 'ko': L_ko, 'tr': L_tr }

let cur = 'en'

export function setCur(l: string): void {
  cur = l
}

export function lookup(loc: string, key: string): string | undefined {
  const a = P[loc]
  if (a && a[key] !== undefined) return a[key]
  return P.en[key]
}

export function tr(key: string, vars?: Record<string, string | number>): string {
  let s = lookup(cur, key)
  if (s === undefined) s = key
  if (vars) for (const k of Object.keys(vars)) s = s.split('{' + k + '}').join(String(vars[k]))
  return s
}

// ZS-CITE: dipakai skrip editor (ooc-cite.js) lewat window.parent
if (typeof window !== 'undefined') (window as any).__ooTr = (key: string, vars?: Record<string, string | number>) => tr(key, vars)
