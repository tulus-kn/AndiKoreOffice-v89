import { tr } from './tx'
import { FormaIcon, kindFromName } from './formaIcons'
import { useEffect, useRef, useState } from 'react'
import { HomePage } from './HomePage'
import { RefSwitch } from './RefSwitch' // ZUI-2
import { MdPage } from './MdPage'
import { NewMenu } from './NewMenu'
import { HamburgerMenu } from './HamburgerMenu'
import { ZenSettings, type SettingsSection } from './ZenSettings'
import { Dialog, type DialogSpec } from './Dialog'
import { RecoveryDialog } from './RecoveryDialog'
import { recList, recDel, type RecRec } from './recovery'
import { EditorPage, type EditorHandle } from './EditorPage'
import { useLocale } from './i18n'
import { AddFontButton } from './AddFontButton'
import { clearPendingDoc, getPendingDoc, setPendingDoc, type PendingDoc } from './pendingDoc'
import { parseEditorQuery } from './route'
import { applyTheme, getInitialTheme, type Theme } from './theme'
import { hasAllFiles, requestAllFiles } from './nativeFiles'

// zoAllFilesAsk: izin All files access diminta sekali per proses saat aplikasi dibuka
let zoAllFilesAsked = false

const MAX_TABS = 15
let seq = 0

type Tab = { id: string; doc: PendingDoc; modified: boolean; status: string; error: string }

export default function App() {
  const { t } = useLocale()
  const [tabs, setTabs] = useState<Tab[]>([])
  const [active, setActive] = useState('home')
  const [refOpen, setRefOpen] = useState(false)
  const [mdOpen, setMdOpen] = useState(false)
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [saving, setSaving] = useState(false)
  const [menu, setMenu] = useState<{ left: number; bottom: number } | null>(null)
  const [hmAnchor, setHmAnchor] = useState<{ left: number; bottom: number } | null>(null)
  // zoAllFilesAsk
  useEffect(() => {
    if (zoAllFilesAsked) return
    zoAllFilesAsked = true
    window.setTimeout(() => {
      void hasAllFiles().then((ok) => { if (!ok) void requestAllFiles() }).catch(() => {})
    }, 800)
  }, [])
  // zoTabScroll: tab aktif digulir ke area terlihat, roda mouse menggeser tab bar
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const el = document.querySelector('.tabs > .tab.on') as HTMLElement | null
      if (el) el.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' })
    })
    return () => cancelAnimationFrame(raf)
  }, [active])
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const t = e.target as HTMLElement | null
      const q = (s: string) => (t && t.closest ? (t.closest(s) as HTMLElement | null) : null)
      if (e.ctrlKey) {
        // zoCtrlWheel: Ctrl+roda tidak boleh men-zoom seluruh layar (editor punya zoom sendiri di iframe)
        e.preventDefault()
        const bar = q('.tabbar')
        const tabs = bar ? (bar.querySelector('.tabs') as HTMLElement | null) : null
        if (tabs && tabs.scrollWidth > tabs.clientWidth) tabs.scrollLeft += e.deltaY
        return
      }
      const el = q('.tabs')
      if (!el || el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return
      e.preventDefault()
      el.scrollLeft += e.deltaY
    }
    window.addEventListener('wheel', onWheel, { passive: false, capture: true })
    return () => window.removeEventListener('wheel', onWheel, { capture: true })
  }, [])
  const [dlg, setDlg] = useState<DialogSpec | null>(null)
  const [recItems, setRecItems] = useState<RecRec[]>([])
  const [recOpen, setRecOpen] = useState(false)
  useEffect(() => {
    recList().then((l) => { if (l.length) { setRecItems(l); setRecOpen(true) } }).catch(() => {})
  }, [])
  const [settingsAnchor, setSettingsAnchor] = useState<{ left: number; bottom: number } | null>(null)
  const [settingsSec, setSettingsSec] = useState<SettingsSection>('appearance')
  useEffect(() => {
    const f = (e: Event) => {
      setSettingsSec(((e as CustomEvent).detail as SettingsSection) || 'profile')
      setSettingsAnchor({ left: 0, bottom: 0 })
    }
    window.addEventListener('zs-open-settings', f)
    return () => window.removeEventListener('zs-open-settings', f)
  }, [])
  useEffect(() => {
    const f = (e: Event) => {
      const d = (e as CustomEvent).detail as { left: number; bottom: number } | undefined
      if (d) setMenu({ left: d.left, bottom: d.bottom })
    }
    window.addEventListener('zs-open-new', f)
    return () => window.removeEventListener('zs-open-new', f)
  }, [])
  const handles = useRef<Record<string, EditorHandle>>({})
  useEffect(() => {
    const w = window as any
    const ok = ['system', 'light', 'classic-light', 'dark', 'contrast-dark', 'gray', 'modern-light', 'modern-dark', 'zen-light', 'zen-dark']
    w.__zenSetTheme = (v: string) => { if (ok.includes(v)) setTheme(v as Theme) }
    return () => { delete w.__zenSetTheme }
  }, [])

  useEffect(() => {
    applyTheme(theme)
    Object.values(handles.current).forEach((h) => h.setTheme(theme))
  }, [theme])

  useEffect(() => {
    if (theme !== 'system') return undefined
    let mq: MediaQueryList
    try { mq = window.matchMedia('(prefers-color-scheme: dark)') } catch { return undefined }
    const f = () => {
      applyTheme(theme)
      Object.values(handles.current).forEach((h) => h.setTheme(theme))
    }
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [theme])

  const patch = (id: string, p: Partial<Tab>) =>
    setTabs((ts) => ts.map((x) => (x.id === id ? { ...x, ...p } : x)))

  const register = (id: string, h: EditorHandle | null) => {
    if (h) handles.current[id] = h
    else delete handles.current[id]
  }

  useEffect(() => {
    const f = (e: Event) => {
      const d = (e as CustomEvent).detail as { id: string; title: string } | undefined
      if (!d) return
      setTabs((ts) => ts.map((x) => (x.id === d.id ? { ...x, doc: Object.assign(x.doc, { title: d.title }) } : x)))
    }
    window.addEventListener('zs-tab-rename', f)
    return () => window.removeEventListener('zs-tab-rename', f)
  }, [])

  const navigate = (to: string) => {
    if (to === '/md') {
      setMdOpen(true)
      setActive('md')
      return
    }
    if (to === '/ref') {
      setRefOpen(true)
      setActive('ref')
      return
    }
    if (!to.startsWith('/editor')) {
      setActive('home')
      return
    }
    const q = parseEditorQuery(to.includes('?') ? to.slice(to.indexOf('?')) : '')
    const doc: PendingDoc | null =
      getPendingDoc() ||
      (q
        ? {
            title: `${q.isNew ? t('newDocTitle') : t('docTitle')}.${q.fileType}`,
            fileType: q.fileType,
            buffer: null,
            ephemeral: true
          }
        : null)
    clearPendingDoc()
    if (!doc) return
    if (tabs.length >= MAX_TABS) {
      setDlg({
        title: tr('tabLimit'),
        text: tr('tabLimitText', { n: MAX_TABS }),
        actions: [{ label: tr('ok'), tone: 'primary', onClick: () => setDlg(null) }]
      })
      return
    }
    const id = `t${++seq}`
    setTabs((ts) => [...ts, { id, doc, modified: !!doc.recovered, status: '', error: '' }])
    setActive(id)
  }

  function dropRec(r: RecRec) {
    const rest = recItems.filter((x) => x.key !== r.key)
    setRecItems(rest)
    if (!rest.length) setRecOpen(false)
  }

  function restoreRec(r: RecRec) {
    setPendingDoc({
      title: r.title,
      fileType: r.fileType,
      buffer: r.buffer,
      path: r.path || undefined,
      nativeName: r.nativeName || undefined,
      recovered: true,
      recKey: r.key
    })
    navigate('/editor')
    dropRec(r)
  }

  function discardRec(r: RecRec) {
    recDel(r.key).catch(() => {})
    dropRec(r)
  }

  function removeTab(id: string) {
    setTabs((ts) => {
      const idx = ts.findIndex((x) => x.id === id)
      if (idx < 0) return ts
      const rest = ts.filter((x) => x.id !== id)
      setActive((cur) => (cur === id ? (rest[Math.min(idx, rest.length - 1)]?.id ?? 'home') : cur))
      return rest
    })
  }

  function closeTab(id: string) {
    const tb = tabs.find((x) => x.id === id)
    if (!tb) return
    if (!tb.modified) {
      removeTab(id)
      return
    }
    setDlg({
      title: tr('saveChangesQ'),
      text: tr('unsavedText', { n: String(tb.doc.title) }),
      actions: [
        { label: tr('cancel'), tone: 'plain', onClick: () => setDlg(null) },
        {
          label: tr('discard'),
          tone: 'danger',
          onClick: () => {
            setDlg(null)
            removeTab(id)
          }
        },
        {
          label: tr('save'),
          tone: 'primary',
          onClick: async () => {
            setDlg(null)
            try {
              await handles.current[id]?.save()
              removeTab(id)
            } catch (e) {
              console.warn(e)
            }
          }
        }
      ]
    })
  }

  async function onSave() {
    if (active === 'home') return
    setSaving(true)
    try {
      await handles.current[active]?.save()
    } finally {
      setSaving(false)
    }
  }

  const activeTab = tabs.find((x) => x.id === active)

  return (
    <div className="shell">
      <div className="tabbar">
        <div className="tabs-lead">
          <button
            type="button"
            className="tab"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              setHmAnchor({ left: r.left, bottom: r.bottom })
            }}
            aria-label={tr('more')} aria-haspopup="menu"
          >
            ☰
          </button>
          <button
            type="button"
            className={`tab${active === 'home' ? ' on' : ''}`}
            onClick={() => setActive('home')}
            aria-label={tr('vHome')}
          >
            ⌂
          </button>
        </div>
        <div className="tabs">
          {tabs.map((tb) => (
            <div
              key={tb.id}
              className={`tab${active === tb.id ? ' on' : ''}`}
              data-kind={kindFromName(tb.doc.title)}
              onClick={() => setActive(tb.id)}
            >
              {tb.modified && <span className="dot" />}
              <FormaIcon kind={kindFromName(tb.doc.title)} size={16} style={{ flex: 'none', marginRight: 6 }} />
              <span className="name">{tb.doc.title}</span>
              <button
                type="button"
                className="x"
                onClick={(e) => {
                  e.stopPropagation()
                  closeTab(tb.id)
                }}
              >
                ✕
              </button>
            </div>
          ))}
          {mdOpen && (
            <div className={`tab${active === 'md' ? ' on' : ''}`} onClick={() => setActive('md')}>
              <FormaIcon kind="md" size={16} style={{ flex: 'none', marginRight: 6 }} />
              <span className="name">{tr('mdT')}</span>
              <button
                type="button"
                className="x"
                onClick={(e) => {
                  e.stopPropagation()
                  setMdOpen(false)
                  if (active === 'md') setActive('home')
                }}
              >
                ✕
              </button>
            </div>
          )}
          {refOpen && (
            <div className={`tab${active === 'ref' ? ' on' : ''}`} onClick={() => setActive('ref')}>
              <FormaIcon kind="ref" size={16} style={{ flex: 'none', marginRight: 6 }} />
              <span className="name">{tr('refT')}</span>
              <button
                type="button"
                className="x"
                onClick={(e) => {
                  e.stopPropagation()
                  setRefOpen(false)
                  if (active === 'ref') setActive('home')
                }}
              >
                ✕
              </button>
            </div>
          )}
          <button
            type="button"
            className="tab"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              setMenu({ left: r.left, bottom: r.bottom })
            }}
            aria-label={tr('newLbl')}
          >
            +
          </button>
        </div>
        {activeTab && <span className="tabbar-status" />}
        <AddFontButton />
        {activeTab && (
          <button type="button" className="btn primary" disabled={saving} onClick={() => void onSave()}>
            {saving ? t('saving') : t('save')}
          </button>
        )}
      </div>
      <NewMenu anchor={menu} onClose={() => setMenu(null)} navigate={navigate} />
      <HamburgerMenu anchor={hmAnchor} onClose={() => setHmAnchor(null)} goHome={() => setActive('home')} onSettings={() => { setSettingsSec('appearance'); setSettingsAnchor({ left: 0, bottom: 0 }) }} />
      <ZenSettings open={!!settingsAnchor} section={settingsSec} onClose={() => setSettingsAnchor(null)} theme={theme} setTheme={setTheme} />
      <Dialog spec={dlg} onDismiss={() => setDlg(null)} />
      <RecoveryDialog items={recItems} open={recOpen} onClose={() => setRecOpen(false)} onRestore={restoreRec} onDiscard={discardRec} />
      <div className="views">
        <div className={`view${active === 'home' ? ' on' : ''}`}>
          <HomePage navigate={navigate} />
        </div>
        <div className={`view${active === 'md' ? ' on' : ''}`}>{mdOpen && <MdPage />}</div>
        <div className={`view${active === 'ref' ? ' on' : ''}`}>{refOpen && <RefSwitch navigate={navigate} />}</div>
        {tabs.map((tb) => (
          <div key={tb.id} className={`view ed${active === tb.id ? ' on' : ''}`}>
            <EditorPage
              id={tb.id}
              doc={tb.doc}
              theme={theme}
              error={tb.error}
              register={register}
              onStatus={(id, s) => patch(id, { status: s })}
              onModified={(id, m) => patch(id, { modified: m })}
              onError={(id, m) => patch(id, { error: m })}
              onClose={closeTab}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
