import * as React from 'react'

export type FormaKind = 'docx' | 'xlsx' | 'pptx' | 'pdf' | 'ref' | 'md'

export function FormaIcon({ kind, size = 24, style }: { kind: FormaKind; size?: number; style?: React.CSSProperties }) {
  const p = { viewBox: '0 0 100 100', width: size, height: size, style, 'aria-hidden': true as const }
  if (kind === 'docx')
    return (
      <svg {...p}>
        <rect x="27" y="12" width="52" height="70" rx="9" fill="#A9C7FF" />
        <path d="M37 29h32M37 39h32M37 49h24M37 59h29" stroke="#3477DB" strokeWidth="4" strokeLinecap="round" />
        <rect x="13" y="34" width="39" height="43" rx="9" fill="#2763C9" />
        <path d="M23 46l5 19 5-12 5 12 5-19" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="75" cy="75" r="9" fill="#5B94EC" />
      </svg>
    )
  if (kind === 'pptx')
    return (
      <svg {...p}>
        <rect x="15" y="19" width="70" height="55" rx="10" fill="#FFB58C" />
        <rect x="21" y="25" width="58" height="43" rx="6" fill="#E87945" />
        <path d="M31 56V39h14a8 8 0 010 16H31" fill="none" stroke="white" strokeWidth="4" strokeLinejoin="round" />
        <path d="M50 76h-8l8 12 8-12z" fill="#D45C2E" />
        <path d="M30 88h40" stroke="#D45C2E" strokeWidth="4" strokeLinecap="round" />
        <circle cx="73" cy="34" r="5" fill="#FFD6B8" />
      </svg>
    )
  if (kind === 'xlsx')
    return (
      <svg {...p}>
        <rect x="20" y="13" width="60" height="74" rx="9" fill="#A6E5C4" />
        <rect x="27" y="21" width="46" height="58" rx="5" fill="#268C62" />
        <path d="M27 39h46M27 57h46M42 21v58M58 21v58" stroke="#B9F0D2" strokeWidth="2.5" />
        <rect x="13" y="34" width="34" height="33" rx="8" fill="#126B49" />
        <path d="M23 44l14 13m0-13L23 57" stroke="white" strokeWidth="4" strokeLinecap="round" />
      </svg>
    )
  if (kind === 'md')
    return (
      <svg {...p}>
        <rect x="27" y="12" width="52" height="70" rx="9" fill="#D5C2FF" />
        <path d="M37 29h32M37 39h32M37 49h24M37 59h29" stroke="#8458E0" strokeWidth="4" strokeLinecap="round" />
        <rect x="13" y="34" width="39" height="43" rx="9" fill="#6D3FD1" />
        <path d="M25 66V49l7 9 7-9v17" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="75" cy="75" r="9" fill="#A77BF0" />
      </svg>
    )
  if (kind === 'ref')
    return (
      <svg {...p}>
        <rect x="27" y="12" width="52" height="70" rx="9" fill="#FFE58A" />
        <path d="M37 29h32M37 39h32M37 49h24M37 59h29" stroke="#C99700" strokeWidth="4" strokeLinecap="round" />
        <rect x="13" y="34" width="39" height="43" rx="9" fill="#D99A00" />
        <path d="M24 57c0-6 3-9 7-10M38 57c0-6 3-9 7-10" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" />
        <circle cx="24" cy="62" r="3.5" fill="white" />
        <circle cx="38" cy="62" r="3.5" fill="white" />
        <circle cx="75" cy="75" r="9" fill="#F2C230" />
      </svg>
    )
  return (
    <svg {...p}>
      <path d="M27 12h33l20 20v54a6 6 0 01-6 6H27a6 6 0 01-6-6V18a6 6 0 016-6" fill="#E76C6C" />
      <path d="M60 12v20h20" fill="#FFB4B4" />
      <path d="M34 45h15a9 9 0 010 18H34z" fill="none" stroke="white" strokeWidth="4" />
      <path d="M34 63v13m18-13v13m0-13h12m-12 6h10" stroke="white" strokeWidth="4" strokeLinecap="round" />
      <path d="M34 77h32" stroke="#FFC7C7" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function kindFromCls(cls: string): FormaKind {
  if (cls === 'cell') return 'xlsx'
  if (cls === 'slide') return 'pptx'
  if (cls === 'pdf') return 'pdf'
  if (cls === 'ref') return 'ref'
  if (cls === 'md') return 'md'
  return 'docx'
}

export function kindFromName(name: string): FormaKind {
  const ext = (name.split('.').pop() || '').toLowerCase()
  if (ext === 'xlsx' || ext === 'xls' || ext === 'ods' || ext === 'csv') return 'xlsx'
  if (ext === 'pptx' || ext === 'ppt' || ext === 'odp') return 'pptx'
  if (ext === 'pdf') return 'pdf'
  return 'docx'
}
