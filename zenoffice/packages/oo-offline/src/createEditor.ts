import { loadApi, normalizeBaseUrl } from './loadApi'
import { buildDocsConfig } from './normalize'
import { beginFileStreamCapture, prepareSaveStream, waitForFileStream } from './saveStream'
import type { CreateEditorOptions, OfficeEditor, SaveResult } from './types'

let editorSeq = 0

function installMailMergeShim(host: HTMLElement): void {
  const hook = (w: any, depth: number): void => {
    try {
      if (!w || depth > 4) return
      const ed = w.Asc && w.Asc.editor
      if (ed && !ed.__ooMM && typeof ed.downloadAs === 'function' && typeof ed.asc_StartMailMergeByList === 'function') {
        ed.__ooMM = true
        const orig = ed.downloadAs
        ed.downloadAs = function (this: any, ...a: any[]) {
          const d = this.mailMergeFileData
          if (d && (d.data || d.url)) {
            this.mailMergeFileData = null
            const self = this
            ;(async () => {
              try {
                const M: any = await import('xlsx')
                const X: any = M.read ? M : M.default
                let src: Uint8Array = d.data
                if (!src && d.url) {
                  const rr = await fetch(d.url)
                  src = new Uint8Array(await rr.arrayBuffer())
                }
                const buf = src.buffer.slice(src.byteOffset, src.byteOffset + src.byteLength)
                const wb = X.read(new Uint8Array(buf), { type: 'array' })
                const ws = wb.Sheets[wb.SheetNames[0]]
                const rows: any[][] = X.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' })
                let out: string[][] = rows.map((r) => r.map((c) => (c == null ? '' : String(c))))
                out = out.filter((r) => r.some((c) => c !== ''))
                if (!out.length) throw new Error('kosong')
                const w0 = Math.max(...out.map((r) => r.length))
                out = out.map((r) => { while (r.length < w0) r.push(''); return r })
                self.asc_StartMailMergeByList(w.JSON.parse(JSON.stringify(out)))
              } catch (err) {
                console.error('[mm]', err)
                self.sendEvent('asc_onError', w.Asc.c_oAscError.ID.MailMergeLoadFile, w.Asc.c_oAscError.Level.NoCritical)
              }
            })()
            return
          }
          return orig.apply(this, a)
        }
      }
      for (let i = 0; i < w.frames.length; i++) hook(w.frames[i], depth + 1)
    } catch {
      /* frame lintas origin diabaikan */
    }
  }
  const f = host.querySelector('iframe') as HTMLIFrameElement | null
  if (f && f.contentWindow) hook(f.contentWindow, 0)
}

function installConvertDocsShim(host: HTMLElement): void {
  const hook = (w: any, depth: number): void => {
    try {
      if (!w || depth > 4) return
      const ed = w.Asc && w.Asc.editor
      if (ed && !ed.__ooCD && typeof ed._ConvertDocuments === 'function') {
        ed.__ooCD = true
        // ooCDpdf: dialog Text from file menerima PDF
        try {
          const AC: any = w.AscCommon
          if (AC && typeof AC.ShowDocumentFileDialog === 'function' && !AC.__ooCDdlg) {
            AC.__ooCDdlg = true
            AC.ShowDocumentFileDialog = function (cb: any, multi: boolean) {
              const doc = w.document
              const inp = doc.createElement('input')
              inp.type = 'file'
              inp.accept = '.docx,.doc,.docm,.dot,.dotm,.dotx,.epub,.fodt,.odt,.ott,.rtf,.wps,.pdf'
              inp.multiple = !!multi
              inp.style.display = 'none'
              inp.addEventListener('change', () => {
                const fl = Array.prototype.slice.call(inp.files || [])
                inp.remove()
                if (fl.length) cb(w.Asc.c_oAscError.ID.No, fl)
              })
              doc.body.appendChild(inp)
              inp.click()
            }
          }
        } catch {
          /* dialog bawaan tetap dipakai */
        }
        ed._ConvertDocuments = function (this: any, docs: any[], useDirect: boolean, fEach: any, fEnd: any) {
          const self = this
          const E = w.Asc.c_oAscError
          const done = fEnd || function () {}
          self.insertDocumentUrlsData = { imageMap: null, documents: [], convertCallback: function () {}, endCallback: done }
          ;(async () => {
            try {
              const x2t = w.AscCommon && w.AscCommon.x2t
              if (!x2t || typeof x2t.convertToBin !== 'function') throw new Error('x2t belum siap')
              for (const d of docs) {
                let src: Uint8Array | null = d.data || null
                if (!src && d.url) {
                  // ooCDhttp: CapacitorHttp (native) menghindari CORS WebView
                  const cap: any = (window as any).Capacitor
                  const http: any = cap && cap.Plugins && cap.Plugins.CapacitorHttp
                  if (http && typeof http.request === 'function') {
                    const hr = await http.request({ url: d.url, method: 'GET', responseType: 'arraybuffer' })
                    if (!hr || hr.status < 200 || hr.status >= 300) throw new Error('http ' + (hr && hr.status))
                    const bin = atob(String(hr.data))
                    const u8 = new Uint8Array(bin.length)
                    for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k)
                    src = u8
                  } else {
                    const rr = await fetch(d.url)
                    if (!rr.ok) throw new Error('http ' + rr.status)
                    src = new Uint8Array(await rr.arrayBuffer())
                  }
                }
                if (!src) throw new Error('kosong')
                src = new w.Uint8Array(src) // ooCDrealm: X2T memeriksa instanceof di realm iframe
                let fmt = String(d.format || 'docx').toLowerCase().replace(/^\./, '')
                const sb: any = src // ooCDpdf
                const magicPdf = sb[0] === 0x25 && sb[1] === 0x50 && sb[2] === 0x44 && sb[3] === 0x46
                if (fmt === 'pdf' || magicPdf) {
                  const rp = await x2t._convertDocument({ binary: src, fileName: 'insert', fileExt: 'pdf', targetExt: 'docx' })
                  if (!rp || !rp.binary) throw new Error('pdf gagal')
                  src = new w.Uint8Array(rp.binary)
                  fmt = 'docx'
                }
                const r = await x2t.convertToBin(src, 'insert', fmt)
                if (!r || !r.binary) throw new Error('x2t tanpa hasil')
                fEach(r.binary, r.media || {})
              }
            } catch (err) {
              console.error('[cd]', err)
              try { self.endInsertDocumentUrls() } catch (e2) { /* ooCDclean */ }
              self.insertDocumentUrlsData = null
              self.sendEvent('asc_onError', useDirect ? E.ID.DirectUrl : E.ID.Unknown, E.Level.NoCritical)
            }
            done(self)
          })()
        }
      }
      for (let i = 0; i < w.frames.length; i++) hook(w.frames[i], depth + 1)
    } catch {
      /* frame lintas origin diabaikan */
    }
  }
  const f = host.querySelector('iframe') as HTMLIFrameElement | null
  if (f && f.contentWindow) hook(f.contentWindow, 0)
}

function installFileInterceptHost(host: HTMLElement): void {
  const inst = (window as any).__ooInstallFI
  if (typeof inst !== 'function') return
  const walk = (w: any, d: number): void => {
    try {
      if (!w || d > 4) return
      inst(w)
      for (let i = 0; i < w.frames.length; i++) walk(w.frames[i], d + 1)
    } catch {
      /* frame lintas origin diabaikan */
    }
  }
  const f = host.querySelector('iframe') as HTMLIFrameElement | null
  if (f && f.contentWindow) walk(f.contentWindow, 0)
}

function installUploadShim(host: HTMLElement): void {
  installMailMergeShim(host)
  installConvertDocsShim(host)
  installFileInterceptHost(host)
  const patch = (w: any, depth: number): void => {
    try {
      if (!w || depth > 4) return
      if (!w.__ooUpShim && w.XMLHttpRequest) {
        w.__ooUpShim = true
        const P = w.XMLHttpRequest.prototype
        const open = P.open
        const setH = P.setRequestHeader
        const send = P.send
        P.open = function (this: any, ...a: any[]) {
          this.__ooUp = /\/upload\//.test(String(a[1]))
          this.__ooType = ''
          return open.apply(this, a as any)
        }
        P.setRequestHeader = function (this: any, ...a: any[]) {
          if (this.__ooUp && String(a[0]).toLowerCase() === 'content-type') this.__ooType = String(a[1])
          return setH.apply(this, a as any)
        }
        P.send = function (this: any, ...a: any[]) {
          if (!this.__ooUp) return send.apply(this, a as any)
          const xhr: any = this
          const body: any = a[0]
          const finish = (status: number, text: string): void => {
            const def = (k: string, v: unknown): void => {
              Object.defineProperty(xhr, k, { configurable: true, value: v })
            }
            def('readyState', 4)
            def('status', status)
            def('responseText', text)
            def('response', text)
            if (typeof xhr.onreadystatechange === 'function') xhr.onreadystatechange.call(xhr)
          }
          try {
            const isBlob = body && typeof body.size === 'number' && typeof body.slice === 'function'
            const blob: any = isBlob ? body : new w.Blob([body || ''], { type: xhr.__ooType })
            const type: string = blob.type || xhr.__ooType || 'image/png'
            const fr = new w.FileReader()
            fr.onload = () => {
              const raw = (type.split('/')[1] || 'png').replace('svg+xml', 'svg').replace('jpeg', 'jpg')
              const ext = raw.replace(/[^a-z0-9]/gi, '') || 'png'
              const out: Record<string, string> = {}
              out['media/image' + Date.now() + '.' + ext] = String(fr.result)
              finish(200, JSON.stringify(out))
            }
            fr.onerror = () => finish(500, '{}')
            fr.readAsDataURL(blob)
          } catch {
            finish(500, '{}')
          }
        }
      }
      for (let i = 0; i < w.frames.length; i++) patch(w.frames[i], depth + 1)
    } catch {
      /* frame lintas origin diabaikan */
    }
  }
  const f = host.querySelector('iframe') as HTMLIFrameElement | null
  if (f && f.contentWindow) patch(f.contentWindow, 0)
}



function resolveContainer(container: HTMLElement | string): HTMLElement {
  if (typeof container === 'string') {
    const el = document.getElementById(container)
    if (!el) throw new Error(`找不到容器 #${container}`)
    return el
  }
  return container
}

/**
 * 在任意 DOM 容器内直挂 DocsAPI（仅 api.js 内部编辑器 iframe，无 onlyoffice.html 外壳）。
 */
export async function createEditor(options: CreateEditorOptions): Promise<OfficeEditor> {
  const baseUrl = normalizeBaseUrl(options.baseUrl)
  await loadApi(baseUrl)

  if (!window.DocsAPI) {
    throw new Error('DocsAPI 不可用')
  }

  const host = resolveContainer(options.container)
  host.innerHTML = ''
  host.style.position = host.style.position || 'relative'

  const mountId = `oo-editor-${++editorSeq}`
  const mount = document.createElement('div')
  mount.id = mountId
  mount.style.width = '100%'
  mount.style.height = '100%'
  host.appendChild(mount)

  let docEditor: InstanceType<NonNullable<Window['DocsAPI']>['DocEditor']> | null = null
  let stopPrepare: (() => void) | null = null
  let saveChain: Promise<unknown> = Promise.resolve()
  const ownedBlobUrls: string[] = []

  const config = buildDocsConfig({
    document: options.document,
    lang: options.lang,
    mode: options.mode,
    user: options.user,
    width: options.width,
    height: options.height,
    events: {
      onAppReady: () => {
        installUploadShim(host)
        options.onReady?.()
      },
      onDocumentReady: () => {
        installUploadShim(host)
        stopPrepare = prepareSaveStream(host)
        options.onDocumentReady?.()
      },
      onError: (event: { data?: unknown }) => {
        options.onError?.(new Error(`编辑器错误: ${JSON.stringify(event && event.data)}`))
      },
      onDocumentStateChange: (event: { data?: boolean }) => {
        options.onStateChange?.(!!(event && event.data))
      },
      onRequestClose: () => {
        options.onRequestClose?.()
      },
      onMetaChange: (event: { data?: { title?: string } }) => {
        const title = event && event.data && event.data.title
        if (title) options.onMetaChange?.(title)
      },
      onDownloadAs: () => {
        /* 离线保存走 file-stream hook，忽略默认 URL 回调 */
      }
    }
  })

  docEditor = new window.DocsAPI.DocEditor(mountId, config as unknown as Record<string, unknown>)

  const editor: OfficeEditor = {
    getDocEditor() {
      return docEditor
    },
    async save(format?: string): Promise<SaveResult> {
      if (!docEditor) throw new Error('编辑器未就绪')
      const run = async (): Promise<SaveResult> => {
        const endCapture = beginFileStreamCapture(host)
        const pending = waitForFileStream(`save-${Date.now()}`)
        try {
          if (format) docEditor!.downloadAs(format)
          else docEditor!.downloadAs()
          return await pending
        } catch (err) {
          throw err instanceof Error ? err : new Error(String(err))
        } finally {
          endCapture()
        }
      }
      const result = saveChain.then(run, run)
      saveChain = result.then(
        () => undefined,
        () => undefined
      )
      return result
    },
    destroy() {
      stopPrepare?.()
      stopPrepare = null
      try {
        docEditor?.destroyEditor()
      } catch {
        /* ignore */
      }
      docEditor = null
      for (const url of ownedBlobUrls) {
        try {
          URL.revokeObjectURL(url)
        } catch {
          /* ignore */
        }
      }
      ownedBlobUrls.length = 0
      host.innerHTML = ''
    }
  }

  return editor
}

export type { CreateEditorOptions, OfficeEditor, SaveResult }
