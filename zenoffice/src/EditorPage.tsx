import { tr } from './tx'
import { getProfile } from './profile'
import { addRecent } from './recents'
import { touchRecent } from './recentLog'
import { touchRecentPath, bufToB64 } from './recentPath'
import { savePath as zsSavePath, nativeFilesOk, NATIVE_DIR } from './nativeFiles'
import { zoSavedToast } from './zoToast'
import { applyZen } from './zenTheme'
import { saveNative } from './nativeSave'
import { zoShareDialog } from './zoShare'
import { recPut, recDel, recStat, recHash } from './recovery'
import { useEffect, useRef } from 'react'
import { bufferToBlobUrl, createEditor, type OfficeEditor } from 'oo-offline'
import { useLocale } from './i18n'
import { prepareCustomFonts } from './customFonts'
import { writeFileBuffer } from './fs/workspace'
import type { PendingDoc } from './pendingDoc'
import { editorThemeId, type Theme } from './theme'
import { createPdfEditor } from './pdfEditor'
import { blankPdf } from './pdfBlank'
import { mountPdfView, type PdfView } from './pdfView'

const BASE_URL = new URL(import.meta.env.BASE_URL || './', window.location.href).href

export type EditorHandle = { save: () => Promise<void>; setTheme: (t: Theme) => void }

type Props = {
  id: string
  doc: PendingDoc
  theme: Theme
  error: string
  register: (id: string, h: EditorHandle | null) => void
  onStatus: (id: string, s: string) => void
  onModified: (id: string, m: boolean) => void
  onError: (id: string, m: string) => void
  onClose: (id: string) => void
}

function zsTypes(ext: string): { ext: string; label: string }[] | undefined {
  const L: Record<string, [string, string][]> = {
    docx: [['docx', 'Word Document (*.docx)'], ['pdf', 'PDF (*.pdf)'], ['odt', 'OpenDocument Text (*.odt)'], ['rtf', 'Rich Text Format (*.rtf)'], ['txt', 'Plain Text (*.txt)'], ['html', 'HTML (*.html)'], ['dotx', 'Word Template (*.dotx)'], ['ott', 'OpenDocument Template (*.ott)']],
    xlsx: [['xlsx', 'Excel Workbook (*.xlsx)'], ['pdf', 'PDF (*.pdf)'], ['ods', 'OpenDocument Spreadsheet (*.ods)'], ['csv', 'CSV (*.csv)'], ['xltx', 'Excel Template (*.xltx)'], ['ots', 'OpenDocument Template (*.ots)']],
    pptx: [['pptx', 'PowerPoint Presentation (*.pptx)'], ['pdf', 'PDF (*.pdf)'], ['odp', 'OpenDocument Presentation (*.odp)'], ['potx', 'PowerPoint Template (*.potx)'], ['otp', 'OpenDocument Template (*.otp)']]
  }
  const l = L[ext]
  return l ? l.map(([e, label]) => ({ ext: e, label })) : undefined
}

function pdfNoPages(buf: ArrayBuffer): boolean {
  const s = new TextDecoder('latin1').decode(new Uint8Array(buf))
  return /\/Count 0\b/.test(s) && !/\/Type\s*\/Page\b/.test(s)
}

async function openNativePdf(host: HTMLElement, buf: ArrayBuffer, title: string, onSave: () => Promise<void>, onChange?: () => void): Promise<OfficeEditor> {
  const hold: { v?: PdfView } = {}
  const ed = await createPdfEditor({ buffer: buf, title, annots: () => hold.v?.getAnnots() ?? [] })
  const view = await mountPdfView(host, buf, onSave, title, onChange)
  hold.v = view
  return {
    save: (f) => ed.save(f),
    destroy() { view.destroy(); ed.destroy() },
    getDocEditor: () => null
  }
}

export function EditorPage(props: Props) {
  const { t, editorLang } = useLocale()
  const tRef = useRef(t)
  tRef.current = t
  const langRef = useRef(editorLang)
  langRef.current = editorLang
  const propsRef = useRef(props)
  propsRef.current = props
  const mountRef = useRef<HTMLDivElement>(null)
  const editorRef = useRef<OfficeEditor | null>(null)
  const blobUrlRef = useRef<string | null>(null)

  function pushTheme(theme: Theme) {
    const tid = editorThemeId(theme)
    try { localStorage.setItem('ui-theme-id', tid) } catch {}
    const frame = mountRef.current?.querySelector('iframe') as HTMLIFrameElement | null
    try { const cw = frame?.contentWindow as any; if (cw) cw.__zenPush = 1; try { cw?.Common?.UI?.Themes?.setTheme?.(tid) } finally { if (cw) cw.__zenPush = 0 } } catch {}
    try { applyZen(frame, theme) } catch {}
  }

  const savingRef = useRef(false)
  const savedNameRef = useRef<string | null>(propsRef.current.doc.nativeName ?? null)
  const savedPathRef = useRef<string | null>(null)
  const pickedRef = useRef(false)
  const nativePdfRef = useRef(false)

  const recKey = useRef(propsRef.current.doc.recKey || 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6))
  const recMod = useRef(false)
  const recTimer = useRef<number | null>(null)
  const recBusy = useRef(false)
  const recBase = useRef<string | null>(null)

  function recClear(buf: ArrayBuffer) {
    recBase.current = recHash(buf)
    recMod.current = false
    if (recTimer.current !== null) {
      window.clearInterval(recTimer.current)
      recTimer.current = null
    }
    recDel(recKey.current).catch((e) => { recStat.error = String((e as Error)?.message || e) })
  }

  async function recSnap() {
    const ed = editorRef.current
    if (!ed || recTimer.current === null || recBusy.current) return
    recBusy.current = true
    try {
      const d = propsRef.current.doc
      const r = await ed.save(d.fileType)
      if (d.fileType === 'pdf' && pdfNoPages(r.buffer)) return
      if (recTimer.current === null) return
      if (recBase.current !== null && recHash(r.buffer) === recBase.current) return
      await recPut({
        key: recKey.current,
        title: d.title,
        fileType: d.fileType,
        path: d.path || savedPathRef.current || '',
        nativeName: savedNameRef.current || d.nativeName || '',
        buffer: r.buffer,
        t: Date.now()
      })
    } catch (e) {
      recStat.error = String((e as Error)?.message || e)
    } finally {
      recBusy.current = false
    }
  }

  function recArm() {
    recMod.current = true
    if (recTimer.current === null) {
      recTimer.current = window.setInterval(() => { void recSnap() }, 30000)
      window.setTimeout(() => { void recSnap() }, 5000)
    }
  }

  useEffect(() => {
    const act = () => recArm()
    const id = window.setInterval(() => {
      const fr = mountRef.current?.querySelector('iframe') as HTMLIFrameElement | null
      let d: any = null
      try { d = fr?.contentDocument } catch {}
      if (!d || d.__ooRecAct) return
      d.__ooRecAct = true
      for (const ev of ['keydown', 'paste', 'cut']) d.addEventListener(ev, act, true)
    }, 2000)
    return () => window.clearInterval(id)
  }, [])

  function recOnState(m: boolean) {
    recMod.current = m
    if (m) {
      if (recTimer.current === null) {
        recTimer.current = window.setInterval(() => { void recSnap() }, 30000)
        window.setTimeout(() => { void recSnap() }, 5000)
      }
    } else {
      recDel(recKey.current).catch((e) => { recStat.error = String((e as Error)?.message || e) })
    }
  }

  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') void recSnap() }
    const onPageHide = () => { void recSnap() }
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', onPageHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', onPageHide)
      if (recTimer.current !== null) {
        window.clearInterval(recTimer.current)
        recTimer.current = null
      }
      recDel(recKey.current).catch(() => {}) // recDead
    }
  }, [])
  useEffect(() => {
    const hostEl = mountRef.current
    if (!hostEl) return
    const onMsg = (e: Event) => {
      const d = { type: e.type, ...((e as CustomEvent).detail || {}) } as { type: string; how?: string; from?: string }
      if (d.type === 'oo-native-save-hooked') {
        /* nativeLinked: info debug, tidak ditampilkan */
        return
      }
      propsRef.current.onStatus(propsRef.current.id, tr('saveRequested') + (d.from ? ' (' + d.from + ')' : ''))
      if (savingRef.current) return
      savingRef.current = true
      void onSave().finally(() => {
        setTimeout(() => {
          savingRef.current = false
        }, 1500)
      })
    }
    hostEl.addEventListener('oo-native-save', onMsg)
    hostEl.addEventListener('oo-native-save-hooked', onMsg)
    return () => {
      hostEl.removeEventListener('oo-native-save', onMsg)
      hostEl.removeEventListener('oo-native-save-hooked', onMsg)
    }
  }, [])

  async function zsExportTo(dir: string, n: string, fmt: string) {
    const { id } = propsRef.current
    const editor = editorRef.current
    if (!editor) throw new Error(tr('editorNotReady'))
    const r = await editor.save(fmt)
    const p = dir ? dir + '/' + n : n
    await zsSavePath(p, bufToB64(r.buffer))
    if (p.startsWith(NATIVE_DIR + '/') && p.indexOf('/', NATIVE_DIR.length + 1) < 0) {
      touchRecent(p.slice(NATIVE_DIR.length + 1))
      window.dispatchEvent(new Event('oo-recents-changed'))
    } else {
      touchRecentPath(p, r.buffer.byteLength)
    }
    propsRef.current.onStatus(id, tr('exportedTo', { p: String(p) }))
  }

  function askSaveLocation(buf: ArrayBuffer) {
    const { id, doc, onStatus } = propsRef.current
    if (document.querySelector('.fp[role="dialog"]')) return
    const ext = String(doc.fileType || 'docx').toLowerCase()
    onStatus(id, tr('chooseSave'))
    import('./FilePicker')
      .then((m) =>
        m.showFilePicker(() => {}, {
          accept: '.' + ext,
          save: {
            name: doc.title,
            ext,
            types: zsTypes(ext),
            onSave: async (dir: string, n: string, fmt?: string) => {
              if (fmt && fmt !== ext) {
                await zsExportTo(dir, n, fmt)
                return
              }
              const p = dir ? dir + '/' + n : n
              let shown = p
              let title = n
              if (p.startsWith(NATIVE_DIR + '/') && p.indexOf('/', NATIVE_DIR.length + 1) < 0) {
                const r = await saveNative(n, buf, true)
                if (!r) throw new Error(tr('saveFailedShort'))
                savedNameRef.current = r.name
                savedPathRef.current = null
                shown = r.path
                title = r.name
                touchRecent(r.name)
                window.dispatchEvent(new Event('oo-recents-changed'))
              } else {
                await zsSavePath(p, bufToB64(buf))
                savedPathRef.current = p
                touchRecentPath(p, buf.byteLength)
              }
              pickedRef.current = true
              window.dispatchEvent(new CustomEvent('zs-tab-rename', { detail: { id, title } }))
              propsRef.current.onStatus(id, tr('savedTo', { p: String(shown) })); zoSavedToast(String(shown))
              propsRef.current.onModified(id, false); recClear(buf)
            }
          }
        })
      )
      .catch(() => propsRef.current.onError(id, tr('saveDialogFail')))
  }

  async function onSave() {
    const editor = editorRef.current
    const { id, doc: asal, onStatus, onModified, onError } = propsRef.current
    const doc = pickedRef.current ? { ...asal, path: undefined, handle: undefined } : asal
    if (!editor) return
    onError(id, '')
    try {
      const result = await editor.save(doc.fileType)
      if (doc.fileType === 'pdf' && pdfNoPages(result.buffer)) {
        onError(id, 'Simpan dibatalkan: hasil PDF kosong (0 halaman)')
        return
      }
      if (nativePdfRef.current && !pickedRef.current && nativeFilesOk()) {
        askSaveLocation(result.buffer)
        return
      }
      if (nativeFilesOk() && !doc.handle) {
        const known = doc.path || savedPathRef.current
        if (known) {
          await zsSavePath(known, bufToB64(result.buffer))
          onStatus(id, tr('savedTo', { p: String(known) })); zoSavedToast(String(known))
          onModified(id, false); recClear(result.buffer)
          touchRecentPath(known, result.buffer.byteLength)
          return
        }
        if (!savedNameRef.current) {
          askSaveLocation(result.buffer)
          return
        }
      }
      const nativeRes = doc.handle || doc.path
        ? null
        : await saveNative(savedNameRef.current || doc.title, result.buffer, !!savedNameRef.current)
      if (nativeRes) savedNameRef.current = nativeRes.name
      if (doc.handle) {
        await writeFileBuffer(doc.handle, result.buffer)
        onStatus(id, `${tRef.current('savedLocal')}${doc.title}`)
      } else if (doc.path) {
        await zsSavePath(doc.path, bufToB64(result.buffer))
        onStatus(id, tr('savedTo', { p: String(doc.path) })); zoSavedToast(String(doc.path))
      } else if (nativeRes) {
        onStatus(id, tr('savedTo', { p: String(nativeRes.path) })); zoSavedToast(String(nativeRes.path))
      } else {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(new Blob([result.buffer]))
        a.download = doc.title
        a.click()
        URL.revokeObjectURL(a.href)
        onStatus(id, `${tRef.current('downloaded')}${doc.title}`)
      }
      onModified(id, false); recClear(result.buffer)
      if (nativeRes) {
        touchRecent(nativeRes.name)
        window.dispatchEvent(new Event('oo-recents-changed'))
      } else {
        if (doc.path) {
          touchRecentPath(doc.path, result.buffer.byteLength)
        } else {
          void addRecent({ name: doc.title, fileType: doc.fileType, buffer: result.buffer.slice(0) })
        }
      }
    } catch (e) {
      onError(id, `${tRef.current('saveFailed')}${(e as Error)?.message || e}`)
    }
  }

  useEffect(() => {
    const { id, doc } = propsRef.current
    const mount = mountRef.current
    if (!mount) return
    let cancelled = false
    propsRef.current.register(id, { save: onSave, setTheme: pushTheme })
    propsRef.current.onStatus(id, tRef.current('loadingEditor'))
    try { localStorage.setItem('ui-theme-id', editorThemeId(propsRef.current.theme)) } catch {}

    ;(async () => {
      try {
        let url: string | undefined
        if (doc.buffer && doc.buffer.byteLength > 0) {
          url = bufferToBlobUrl(doc.buffer, doc.fileType)
          blobUrlRef.current = url
        } else if (doc.fileType === 'docx') {
          try {
            const r = await fetch(import.meta.env.BASE_URL + 'assets/blank.docx')
            if (r.ok) {
              url = bufferToBlobUrl(await r.arrayBuffer(), 'docx')
              blobUrlRef.current = url
            }
          } catch {}
        }
        await prepareCustomFonts().catch(() => {})
        let nativeOn = false
        try { nativeOn = localStorage.getItem('oo-web-local-pdfnative') !== '0' } catch { nativeOn = true }
        let pdfBuf: ArrayBuffer | null | undefined = doc.buffer
        if (nativeOn && doc.fileType === 'pdf' && !(pdfBuf && pdfBuf.byteLength > 0)) pdfBuf = await blankPdf()
        const useNative = nativeOn && doc.fileType === 'pdf' && !!pdfBuf && pdfBuf.byteLength > 0
        nativePdfRef.current = useNative
        const editor: OfficeEditor = useNative ? await openNativePdf(mount, pdfBuf as ArrayBuffer, doc.title, onSave, () => { propsRef.current.onModified(propsRef.current.id, true); recArm() }) : await createEditor({
          container: mount,
          baseUrl: BASE_URL,
          document: {
            url,
            fileType: doc.fileType,
            title: doc.title,
            key: `${id}-${Date.now()}`,
            isForm: doc.fileType === 'pdf' ? false : undefined
          },
          lang: langRef.current,
          user: { id: 'local-user', name: getProfile().name, ...(getProfile().photo ? { image: getProfile().photo } : {}) }, // ZS44
          onReady: () => { propsRef.current.onStatus(id, tRef.current('editorReady')); try { applyZen(mountRef.current?.querySelector('iframe') as HTMLIFrameElement | null, propsRef.current.theme) } catch {} },
          onDocumentReady: () => { propsRef.current.onStatus(id, tRef.current('docOpened')); try { applyZen(mountRef.current?.querySelector('iframe') as HTMLIFrameElement | null, propsRef.current.theme) } catch {} },
          onStateChange: (m) => { propsRef.current.onModified(id, m); recOnState(m) },
          onError: (err) => propsRef.current.onError(id, err.message),
          onRequestClose: () => propsRef.current.onClose(id)
        })
        if (cancelled) {
          editor.destroy()
          return
        }
        editorRef.current = editor
        if (useNative) propsRef.current.onStatus(id, tRef.current('docOpened'))
      } catch (e) {
        if (!cancelled) propsRef.current.onError(id, String((e as Error)?.message || e))
      }
    })()

    return () => {
      cancelled = true
      propsRef.current.register(id, null)
      editorRef.current?.destroy()
      editorRef.current = null
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current)
        blobUrlRef.current = null
      }
    }
  }, [])

  // ZO-SHARE2: Share dari header editor (iframe) dan dari PDF buatan sendiri (event zo-share)
  useEffect(() => {
    let sharing = false
    const run = async (done: () => void) => {
      if (sharing) { done(); return }
      sharing = true
      try {
        const editor = editorRef.current
        const { id, doc, onError } = propsRef.current
        if (!editor) return
        try {
          const ft = String(doc.fileType || 'docx').toLowerCase()
          zoShareDialog({
            name: String(savedNameRef.current || doc.title || 'Document'),
            ext: ft,
            types: zsTypes(ft) || [{ ext: ft, label: ft.toUpperCase() }],
            getBuffer: async (fmt) => (await editor.save(fmt)).buffer,
          })
        } catch (err) {
          onError(id, String((err as Error)?.message || err))
        }
      } finally {
        sharing = false
        done()
      }
    }
    const onMsg = (e: MessageEvent) => {
      const d: any = e.data
      if (!d || d.zoShare !== 1) return
      const fr = mountRef.current?.querySelector('iframe') as HTMLIFrameElement | null
      if (!fr || e.source !== fr.contentWindow) return
      const src = e.source as Window
      void run(() => { try { src.postMessage({ zoShareDone: 1 }, '*') } catch {} })
    }
    const host = mountRef.current
    const onEv = (e: Event) => {
      const det: any = (e as CustomEvent).detail
      void run(() => { try { det?.done?.() } catch {} })
    }
    window.addEventListener('message', onMsg)
    host?.addEventListener('zo-share', onEv)
    return () => {
      window.removeEventListener('message', onMsg)
      host?.removeEventListener('zo-share', onEv)
    }
  }, [])

  return (
    <div className="tab-editor">
      {props.error && <div className="banner warn editor-err">{props.error}</div>}
      <div className="tab-mount" ref={mountRef} />
    </div>
  )
}
