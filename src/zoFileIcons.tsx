import * as React from 'react'

export type ZoKind = 'text' | 'code' | 'archive' | 'audio' | 'video' | 'apk' | 'ebook' | 'font' | 'other'
type Known = Exclude<ZoKind, 'other'>

const SETS: Record<Known, string> = {
  text: 'txt md markdown log rtf text rst tex nfo',
  code: 'sh bash zsh js mjs cjs ts tsx jsx py java kt c h cpp hpp cs go rs rb php swift lua json xml html htm css scss yml yaml toml ini conf cfg sql bat cmd ps1 gradle properties env',
  archive: 'zip rar 7z tar gz tgz bz2 xz zst iso jar',
  audio: 'mp3 wav flac m4a ogg opus aac wma amr mid',
  video: 'mp4 mkv avi mov webm 3gp flv wmv m4v',
  apk: 'apk xapk apks aab',
  ebook: 'epub mobi azw3 fb2',
  font: 'ttf otf woff woff2 ttc'
}

const MAP = new Map<string, ZoKind>()
for (const k of Object.keys(SETS) as Known[]) {
  for (const e of SETS[k].split(' ')) MAP.set(e, k)
}

export function zoKindOf(ext: string): ZoKind {
  return MAP.get((ext || '').toLowerCase()) || 'other'
}

const PAL: Record<ZoKind, { back: string; line: string; front: string; dot: string }> = {
  text: { back: '#D5DCEA', line: '#7C8BA8', front: '#5B6B86', dot: '#98A5BE' },
  code: { back: '#D3C4FF', line: '#8A68E0', front: '#6A43D6', dot: '#A98BFA' },
  archive: { back: '#F0D5B0', line: '#C18A45', front: '#A3702B', dot: '#DDAA66' },
  audio: { back: '#FFC2DE', line: '#E36AA0', front: '#D6407F', dot: '#F58BBB' },
  video: { back: '#AEE6F5', line: '#3AAFCB', front: '#1A8FAD', dot: '#63CBE3' },
  apk: { back: '#BFEBA6', line: '#5FAE3F', front: '#3E8E2A', dot: '#86CB68' },
  ebook: { back: '#FFD0C2', line: '#E88468', front: '#C95F42', dot: '#F2A18A' },
  font: { back: '#B7E8E0', line: '#3FA898', front: '#1F8576', dot: '#6CCBBC' },
  other: { back: '#DDE2EC', line: '#8E9AB3', front: '#6E7B96', dot: '#A9B3C8' }
}

export function ZoFileIcon({ ext, size = 24 }: { ext: string; size?: number }) {
  const kind = zoKindOf(ext)
  const c = PAL[kind]
  const W = { fill: 'none', stroke: 'white', strokeWidth: 4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  let g: React.ReactNode
  if (kind === 'text') g = <path d="M23 47h19M23 55h19M23 63h12" {...W} />
  else if (kind === 'code') g = <path d="M29 46l-9 10 9 10M37 46l9 10-9 10" {...W} />
  else if (kind === 'archive')
    g = (
      <>
        <path d="M32 42h4M28 48h4M32 54h4" {...W} />
        <rect x="26" y="60" width="13" height="10" rx="3" {...W} strokeWidth={3.5} />
      </>
    )
  else if (kind === 'audio')
    g = (
      <>
        <circle cx="26" cy="66" r="5" fill="white" />
        <circle cx="41" cy="62" r="5" fill="white" />
        <path d="M31 66V46l15-4v20" {...W} />
      </>
    )
  else if (kind === 'video') g = <path d="M28 45l15 10.5L28 66z" fill="white" stroke="white" strokeWidth={3} strokeLinejoin="round" />
  else if (kind === 'apk')
    g = (
      <>
        <path d="M22 63a10.5 10.5 0 0121 0z" fill="white" />
        <path d="M26 51l-3-4M39 51l3-4" {...W} strokeWidth={3} />
        <circle cx="28" cy="59" r="1.6" fill={c.front} />
        <circle cx="37" cy="59" r="1.6" fill={c.front} />
      </>
    )
  else if (kind === 'ebook')
    g = (
      <>
        <path d="M32.5 48c-4-3-9-3-12-2v19c3-1 8-1 12 2 4-3 9-3 12-2V46c-3-1-8-1-12 2z" {...W} strokeWidth={3.5} />
        <path d="M32.5 48v19" {...W} strokeWidth={3.5} />
      </>
    )
  else if (kind === 'font') g = <path d="M23 67l9.5-23 9.5 23M26.5 59h12" {...W} />
  else {
    const t = ((ext || '?').toUpperCase()).slice(0, 4)
    const fs = t.length <= 2 ? 19 : t.length === 3 ? 15 : 12
    g = (
      <text x="32.5" y={55.5 + fs * 0.36} textAnchor="middle" fill="white" fontWeight={700} fontSize={fs} fontFamily="system-ui, sans-serif">
        {t}
      </text>
    )
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <rect x="27" y="12" width="52" height="70" rx="9" fill={c.back} />
      <path d="M37 29h32M37 39h32M37 49h24M37 59h29" stroke={c.line} strokeWidth="4" strokeLinecap="round" />
      <rect x="13" y="34" width="39" height="43" rx="9" fill={c.front} />
      {g}
      <circle cx="75" cy="75" r="9" fill={c.dot} />
    </svg>
  )
}
