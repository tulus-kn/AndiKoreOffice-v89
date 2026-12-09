import { useEffect, useRef, useState } from 'react'
import { addFonts, prepareCustomFonts } from './customFonts'

type Toast = { added: string[]; skipped: string[] } | null

export function AddFontButton() {
  const ref = useRef<HTMLInputElement>(null)
  const [toast, setToast] = useState<Toast>(null)

  useEffect(() => {
    ;(window as unknown as { __ooAddFont?: () => void }).__ooAddFont = () => ref.current?.click()
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), toast.skipped.length ? 6000 : 3500)
    return () => clearTimeout(t)
  }, [toast])

  async function onPick(files: FileList | null) {
    if (!files?.length) return
    const r = await addFonts(Array.from(files))
    await prepareCustomFonts().catch(() => {})
    setToast({ added: r.added, skipped: r.skipped })
  }

  return (
    <>
      <input
        ref={ref}
        type="file"
        hidden
        multiple
        accept=".ttf,.otf"
        onChange={(e) => {
          void onPick(e.target.files)
          e.target.value = ''
        }}
      />
      {toast && (
        <div
          onClick={() => setToast(null)}
          style={{
            position: 'fixed',
            left: '50%',
            bottom: 'calc(14px + env(safe-area-inset-bottom, 0px))',
            transform: 'translateX(-50%)',
            maxWidth: 'min(86vw, 320px)',
            padding: '5px 11px',
            borderRadius: 8,
            background: 'rgba(32,33,36,0.96)',
            color: '#fff',
            fontSize: 12,
            lineHeight: 1.3,
            boxShadow: '0 2px 10px rgba(0,0,0,0.25)',
            zIndex: 99999,
            textAlign: 'center',
          }}
        >
          {toast.added.length > 0 && (
            <div>
              <span style={{ color: '#7bd88f' }}>✓</span> {toast.added.join(', ')} added
            </div>
          )}
          {toast.skipped.length > 0 && (
            <div style={{ color: '#ffb4a8', marginTop: toast.added.length ? 6 : 0 }}>
              Skipped (only .ttf/.otf): {toast.skipped.join(', ')}
            </div>
          )}
        </div>
      )}
    </>
  )
}
