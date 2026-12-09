import { useEffect, useRef, useState } from 'react'
import { HomePage } from './HomePage'
import { NewMenu } from './NewMenu'
import { SettingsMenu } from './SettingsMenu'
import { Dialog, type DialogSpec } from './Dialog'
import { EditorPage, type EditorHandle } from './EditorPage'
import { useLocale } from './i18n'
import { clearPendingDoc, getPendingDoc, type PendingDoc } from './pendingDoc'
import { parseEditorQuery } from './route'
import { applyTheme, getInitialTheme, type Theme } from './theme'

const MAX_TABS = 5
let seq = 0

type Tab = { id: string; doc: PendingDoc; modified: boolean; status: string; error: string }

export default function App() {
  const { t } = useLocale()
  const [tabs, setTabs] = useState<Tab[]>([])
  const [active, setActive] = useState('home')
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [saving, setSaving] = useState(false)
  const [menu, setMenu] = useState<{ left: number; bottom: number } | null>(null)
  const [dlg, setDlg] = useState<DialogSpec | null>(null)
  const [settingsAnchor, setSettingsAnchor] = useState<{ left: number; bottom: number } | null>(null)
  const handles = useRef<Record<string, EditorHandle>>({})

  useEffect(() => {
    applyTheme(theme)
    Object.values(handles.current).forEach((h) => h.setTheme(theme))
  }, [theme])

  const patch = (id: string, p: Partial<Tab>) =>
    setTabs((ts) => ts.map((x) => (x.id === id ? { ...x, ...p } : x)))

  const register = (id: string, h: EditorHandle | null) => {
    if (h) handles.current[id] = h
    else delete handles.current[id]
  }

  const navigate = (to: string) => {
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
        title: 'Tab limit reached',
        text: `You can have up to ${MAX_TABS} tabs open. Close one first.`,
        actions: [{ label: 'OK', tone: 'primary', onClick: () => setDlg(null) }]
      })
      return
    }
    const id = `t${++seq}`
    setTabs((ts) => [...ts, { id, doc, modified: false, status: '', error: '' }])
    setActive(id)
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
      title: 'Save changes?',
      text: `"${tb.doc.title}" has unsaved changes.`,
      actions: [
        { label: 'Cancel', tone: 'plain', onClick: () => setDlg(null) },
        {
          label: 'Discard',
          tone: 'danger',
          onClick: () => {
            setDlg(null)
            removeTab(id)
          }
        },
        {
          label: 'Save',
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
        <div className="tabs">
          <button
            type="button"
            className="tab"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              setSettingsAnchor({ left: r.left, bottom: r.bottom })
            }}
            aria-label="Settings"
          >
            ☰
          </button>
          <button
            type="button"
            className={`tab${active === 'home' ? ' on' : ''}`}
            onClick={() => setActive('home')}
            aria-label="Home"
          >
            ⌂
          </button>
          {tabs.map((tb) => (
            <div
              key={tb.id}
              className={`tab${active === tb.id ? ' on' : ''}`}
              onClick={() => setActive(tb.id)}
            >
              {tb.modified && <span className="dot" />}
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
          <button
            type="button"
            className="tab"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              setMenu({ left: r.left, bottom: r.bottom })
            }}
            aria-label="New"
          >
            +
          </button>
        </div>
        {activeTab && <span className="tabbar-status">{activeTab.status}</span>}
        {activeTab && (
          <button type="button" className="btn primary" disabled={saving} onClick={() => void onSave()}>
            {saving ? t('saving') : t('save')}
          </button>
        )}
      </div>
      <NewMenu anchor={menu} onClose={() => setMenu(null)} navigate={navigate} />
      <SettingsMenu anchor={settingsAnchor} onClose={() => setSettingsAnchor(null)} theme={theme} setTheme={setTheme} />
      <Dialog spec={dlg} onDismiss={() => setDlg(null)} />
      <div className="views">
        <div className={`view${active === 'home' ? ' on' : ''}`}>
          <HomePage navigate={navigate} />
        </div>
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
