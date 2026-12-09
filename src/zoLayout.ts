import { tr } from './tx'

export const ZO_LAYOUT_KEY = 'oo-web-local-home-layout'
export const ZO_OPTS_KEY = 'oo-web-local-home-layout-opts'
export const ZO_LAYOUTS: { value: string; label: string }[] = [
  { value: 'classic', get label() { return tr('layoutClassic') } },
  { value: 'rail', get label() { return tr('layoutRail') } },
  { value: 'start', get label() { return tr('layoutStart') } },
  { value: 'split', get label() { return tr('layoutSplit') } },
  { value: 'bento', get label() { return tr('layoutBento') } },
  { value: 'desktop', get label() { return tr('layoutDesktop') } }
]

export type ZoOpt = 'ov' | 'tools'
type ZoOptMap = Record<string, Partial<Record<ZoOpt, boolean>>>
const ZO_OPT_DEF: ZoOptMap = { desktop: { ov: false, tools: false } }

function readOpts(): ZoOptMap {
  try {
    const o = JSON.parse(localStorage.getItem(ZO_OPTS_KEY) || '{}')
    if (o && typeof o === 'object') return o
  } catch {}
  return {}
}

export function getZoOpt(layout: string, k: ZoOpt): boolean {
  const v = readOpts()[layout]?.[k]
  if (typeof v === 'boolean') return v
  const d = ZO_OPT_DEF[layout]?.[k]
  return d === undefined ? true : d
}

export function zoApplyOpts(layout: string) {
  const el = document.documentElement
  const ks: ZoOpt[] = ['ov', 'tools']
  ks.forEach((k) => {
    if (getZoOpt(layout, k)) el.removeAttribute('data-zo-' + k)
    else el.setAttribute('data-zo-' + k, 'off')
  })
}

export function setZoOpt(layout: string, k: ZoOpt, on: boolean) {
  const all = readOpts()
  all[layout] = { ...(all[layout] || {}), [k]: on }
  try { localStorage.setItem(ZO_OPTS_KEY, JSON.stringify(all)) } catch {}
  zoApplyOpts(layout)
}

export function getZoLayout(): string {
  try {
    const v = localStorage.getItem(ZO_LAYOUT_KEY) || ''
    if (ZO_LAYOUTS.some((x) => x.value === v)) return v
  } catch {}
  return 'classic'
}

export function applyZoLayout(v: string) {
  document.documentElement.setAttribute('data-zo-layout', v)
  try { localStorage.setItem(ZO_LAYOUT_KEY, v) } catch {}
  zoApplyOpts(v)
}

document.documentElement.setAttribute('data-zo-layout', getZoLayout())
zoApplyOpts(getZoLayout())
