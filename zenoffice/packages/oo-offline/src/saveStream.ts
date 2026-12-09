import type { SaveResult } from './types'

const STREAM_TYPE = 'onlyoffice-file-stream'
const SAVE_TIMEOUT_MS = 60000

type DownloadFn = (data: ArrayBuffer | Uint8Array, fileName: string, mime?: string) => void

function findEditorIframe(container: HTMLElement): HTMLIFrameElement | null {
  return container.querySelector('iframe')
}

function setStreamFlagOnFrame(frame: HTMLIFrameElement | null, value: boolean): void {
  if (value) window.OO_FILE_STREAM_ONLY = true
  else delete window.OO_FILE_STREAM_ONLY
  if (!frame || !frame.contentWindow) return
  try {
    if (value) frame.contentWindow.OO_FILE_STREAM_ONLY = true
    else delete frame.contentWindow.OO_FILE_STREAM_ONLY
  } catch {
    /* ignore cross-origin */
  }
}

/**
 * 离线产物里 _downloadAsFromLocal 直接走 DownloadFileFromBytes，不会发 file-stream。
 * 在编辑器帧内 hook：始终 postMessage；仅当 OO_FILE_STREAM_ONLY 时跳过浏览器下载
 *（供宿主 imperative save 使用）。平时不置位，以便文件菜单「下载为」正常落盘。
 */
function hookDownloadInFrame(frame: HTMLIFrameElement): boolean {
  try {
    const win = frame.contentWindow as Window & {
      AscCommon?: { DownloadFileFromBytes?: DownloadFn }
    }
    if (!win || !win.AscCommon || typeof win.AscCommon.DownloadFileFromBytes !== 'function') {
      return false
    }
    const original = win.AscCommon.DownloadFileFromBytes
    if ((original as DownloadFn & { __ooHooked?: boolean }).__ooHooked) return true

    const hooked: DownloadFn & { __ooHooked?: boolean } = function (data, fileName, mime) {
      let buffer: ArrayBuffer
      if (data instanceof ArrayBuffer) {
        buffer = data.slice(0)
      } else {
        const copy = new Uint8Array(data.byteLength)
        copy.set(data)
        buffer = copy.buffer
      }
      const ext = String(fileName || '').split('.').pop() || ''
      const payload = {
        type: STREAM_TYPE,
        fileName,
        fileType: ext.toLowerCase(),
        buffer
      }
      try {
        win.parent.postMessage(payload, '*', [buffer])
      } catch {
        win.parent.postMessage({ ...payload, buffer: buffer.slice(0) }, '*')
      }
      // 仅宿主 save() 期间吞掉浏览器下载；文件菜单下载仍走 original
      if (win.OO_FILE_STREAM_ONLY === true || window.OO_FILE_STREAM_ONLY === true) {
        return
      }
      const sa = (window as unknown as { __ooSaveAs?: (d: unknown, n: string, m?: string, fb?: () => void) => boolean }).__ooSaveAs
      if (typeof sa === 'function' && sa(data, fileName, mime, () => original.call(win.AscCommon, data, fileName, mime)) === true) return
      original.call(win.AscCommon, data, fileName, mime)
    }
    hooked.__ooHooked = true
    win.AscCommon.DownloadFileFromBytes = hooked
    return true
  } catch {
    return false
  }
}

/** 挂载后周期性尝试 hook；不永久打开 OO_FILE_STREAM_ONLY */
function ooToast(e: KeyboardEvent, text: string): void {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = e.view as any
    const d: Document = w.document
    let t = d.getElementById('oo-key-toast') as HTMLElement | null
    if (!t) {
      t = d.createElement('div')
      t.id = 'oo-key-toast'
      t.style.cssText = 'position:fixed;top:8px;right:8px;z-index:2147483647;background:#000d;color:#ff8;font:13px monospace;padding:4px 8px;border-radius:6px;pointer-events:none;white-space:pre'
      d.body.appendChild(t)
    }
    const el = t
    const where = String(w.location.pathname).split('/').slice(-3, -1).join('/')
    el.textContent = where + ' ' + text
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const anyEl = el as any
    w.clearTimeout(anyEl.__h)
    anyEl.__h = w.setTimeout(() => { el.textContent = '' }, 2500)
  } catch {
    /* ignore */
  }
}

// OO-KEYS3: shortcut sadar-editor (Word/Sheet/Slide)
function ctrlAction(e: KeyboardEvent): boolean {
  try {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return false
    if ((e as unknown as { __ooFixed?: boolean }).__ooFixed) return false
    let k = String(e.key || '').toLowerCase()
    if (k.length !== 1) {
      const m = /^Key([A-Z])$/.exec(String(e.code || ''))
      k = m ? m[1].toLowerCase() : ''
    }
    if (!k) return false
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = e.view as any
    const ed = w && w.Asc && (w.Asc.editor || w.editor)
    if (!ed) { ooToast(e, 'ctrl+' + k + ' TIDAK ADA editor (Asc.editor)'); return false }
    const d: Document = w.document
    const click = (ids: string[]): boolean => {
      for (const id of ids) {
        const el = d.getElementById(id)
        if (!el) continue
        const b = (el.tagName === 'BUTTON' ? el : el.querySelector('button') || el) as HTMLElement
        if (b.classList.contains('disabled') || el.classList.contains('disabled')) continue
        b.click()
        return true
      }
      return false
    }
    const call = (names: string[]): boolean => {
      for (const n of names) {
        if (typeof ed[n] === 'function') { ed[n](); return true }
      }
      return false
    }
    let ok = false
    if (!e.shiftKey && k === 'b') ok = click(['id-toolbar-btn-bold'])
    else if (!e.shiftKey && k === 'i') ok = click(['id-toolbar-btn-italic'])
    else if (!e.shiftKey && k === 'u') ok = click(['id-toolbar-btn-underline'])
    else if (k === 'z' && !e.shiftKey) ok = call(['Undo', 'asc_Undo', 'asc_undo']) || click(['id-toolbar-btn-undo', 'id-toolbar-btn-undo-header'])
    else if (k === 'y' || (k === 'z' && e.shiftKey)) ok = call(['Redo', 'asc_Redo', 'asc_redo']) || click(['id-toolbar-btn-redo', 'id-toolbar-btn-redo-header'])
    else if (k === 'a' && !e.shiftKey) ok = call(['asc_EditSelectAll', 'asc_selectAll'])
    void ooToast
    if (ok) {
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    return ok
  } catch {
    return false
  }
}

function fixKeys(e: KeyboardEvent): void {
  try {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return
    if ((e as unknown as { __ooFixed?: boolean }).__ooFixed) return
    let ch = String(e.key || '')
    if (ch.length !== 1 || !/[a-z]/i.test(ch)) {
      const m = /^Key([A-Z])$/.exec(String(e.code || ''))
      ch = m ? m[1] : ''
    }
    if (!ch) return
    ch = ch.toLowerCase()
    if (ch === 's' || ch === 'c' || ch === 'v' || ch === 'x') return
    const want = ch.toUpperCase().charCodeAt(0)
    console.log('[oo-key] ctrl+' + ch, 'keyCode=' + e.keyCode, 'which=' + e.which, 'code=' + e.code)
    if (e.keyCode === want) return
    const W = ((e.view as unknown) as typeof window) || window
    const ne = new W.KeyboardEvent('keydown', {
      key: e.key, code: e.code, ctrlKey: e.ctrlKey, metaKey: e.metaKey,
      shiftKey: e.shiftKey, altKey: false, bubbles: true, cancelable: true, composed: true
    })
    Object.defineProperty(ne, 'keyCode', { get: () => want })
    Object.defineProperty(ne, 'which', { get: () => want })
    Object.defineProperty(ne, '__ooFixed', { value: true })
    e.preventDefault()
    e.stopImmediatePropagation()
    if (e.target) (e.target as EventTarget).dispatchEvent(ne)
  } catch {
    /* ignore */
  }
}

function hookNativeClicks(frame: HTMLIFrameElement, host: HTMLElement): void {
  const emit = (type: string, detail: Record<string, unknown>) => {
    host.dispatchEvent(new CustomEvent(type, { detail }))
  }
  try {
    const win = frame.contentWindow as any
    const doc = frame.contentDocument as any
    if (!win || !doc || doc.__ooClickHooked) return
    doc.__ooClickHooked = true
    const SKIP = /save-?as|save-?copy|download|autosave|auto-save|recover|chb|cmb|txt/i
    doc.addEventListener(
      'click',
      (e: Event) => {
        let el = e.target as HTMLElement | null
        for (let i = 0; el && i < 5; i++, el = el.parentElement) {
          const cls = typeof el.className === 'string' ? el.className : ''
          const key = (el.id || '') + ' ' + cls
          if (/save/i.test(key) && !SKIP.test(key)) {
            e.preventDefault()
            e.stopPropagation()
            emit('oo-native-save', { from: el.id || cls })
            return
          }
        }
      },
      true
    )
    doc.addEventListener(
      'keydown',
      (e: KeyboardEvent) => {
        if (ctrlAction(e)) return
        fixKeys(e)
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && String(e.key).toLowerCase() === 's') {
          e.preventDefault()
          e.stopPropagation()
          emit('oo-native-save', { from: 'Ctrl+S' })
        }
      },
      true
    )
  } catch {
    /* ignore */
  }
}

function hookNativeSave(frame: HTMLIFrameElement, host: HTMLElement): string | null {
  const emit = (type: string, detail: Record<string, unknown>) => {
    host.dispatchEvent(new CustomEvent(type, { detail }))
  }
  try {
    const win = frame.contentWindow as any
    if (!win) return null
    const safe = (f: () => any) => { try { return f() } catch { return undefined } }
    const cands: [string, any][] = [
      ['Asc.editor', safe(() => win.Asc && win.Asc.editor)],
      ['editor', safe(() => win.editor)],
      ['DE', safe(() => win.DE.getController('Main').api)],
      ['SSE', safe(() => win.SSE.getController('Main').api)],
      ['PE', safe(() => win.PE.getController('Main').api)],
      ['PDFE', safe(() => win.PDFE.getController('Main').api)]
    ]
    for (const [name, api] of cands) {
      if (api && typeof api.asc_Save === 'function') {
        if (api.asc_Save.__ooHooked) return name
        const fn: any = function () {
          emit('oo-native-save', { from: 'asc_Save' })
        }
        fn.__ooHooked = true
        api.asc_Save = fn
        emit('oo-native-save-hooked', { how: name })
        return name
      }
    }
  } catch {
    /* ignore */
  }
  return null
}

export function prepareSaveStream(container: HTMLElement): () => void {
  let attempts = 0
  const timer = window.setInterval(() => {
    attempts += 1
    const frame = findEditorIframe(container)
    if (frame) hookDownloadInFrame(frame)
    if (frame) hookNativeSave(frame, container)
    if (frame) hookNativeClicks(frame, container)
    if (attempts > 150) window.clearInterval(timer)
  }, 200)

  return () => window.clearInterval(timer)
}

/** 宿主 imperative save 前打开流模式，结束后务必 close */
export function beginFileStreamCapture(container: HTMLElement): () => void {
  const frame = findEditorIframe(container)
  if (frame) hookDownloadInFrame(frame)
  setStreamFlagOnFrame(frame, true)
  return () => setStreamFlagOnFrame(findEditorIframe(container), false)
}

export function waitForFileStream(requestId: string, timeoutMs = SAVE_TIMEOUT_MS): Promise<SaveResult> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      window.removeEventListener('message', onMessage)
      reject(new Error(`保存超时（${timeoutMs}ms），未收到 ${STREAM_TYPE}`))
    }, timeoutMs)

    function onMessage(event: MessageEvent) {
      const data = event.data
      if (!data || data.type !== STREAM_TYPE) return
      if (!data.buffer) {
        window.clearTimeout(timer)
        window.removeEventListener('message', onMessage)
        reject(new Error('未获取到文件流'))
        return
      }
      window.clearTimeout(timer)
      window.removeEventListener('message', onMessage)
      resolve({
        buffer: data.buffer as ArrayBuffer,
        fileName: String(data.fileName || ''),
        fileType: String(data.fileType || '')
      })
    }

    window.addEventListener('message', onMessage)
  })
}
