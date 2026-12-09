import { tr, useTx } from './tx'
import { useEffect, useState, type CSSProperties } from 'react'
import { lastSaveDir, rememberSaveDir } from './nativeFiles'
import { PROFILE_COLORS, getProfile, initials, photoFromFile, setProfile } from './profile'
import { clearRecents } from './recents'
import { clearRecentLog } from './recentLog'
import { clearRecentPaths } from './recentPath'
import type { Theme } from './theme'
import { ZoLayoutPicker } from './ZoLayoutPicker'
import { ThemePicker } from './ThemePicker'
import { LanguagePicker } from './LanguagePicker'
import { useMountTransition } from './useMountTransition'
import zoLogo from './zoLogoData'

const ZO_VERSION = '1.0'
const ZO_SAWERIA = 'https://saweria.co/zenoffice'
const ZO_CREDITS = [
  { name: 'ONLYOFFICE', tag: '%o', url: 'https://www.onlyoffice.com' },
  { name: 'Zotero', tag: '%z', url: 'https://www.zotero.org' },
  { name: 'OpenMarkdown AI', tag: '%m', url: 'https://openmarkdown.ai/' }
] as const
function zoOpenUrl(u: string) {
  window.open(u, '_blank')
}

export type SettingsSection = 'profile' | 'appearance' | 'layout' | 'language' | 'files' | 'data' | 'about'
const SECS: { k: SettingsSection; label: string }[] = [
  { k: 'profile', get label() { return tr('tabProfile') } },
  { k: 'appearance', get label() { return tr('tabAppearance') } },
  { k: 'layout', get label() { return tr('homeLayout') } },
  { k: 'language', get label() { return tr('tabLanguage') } },
  { k: 'data', get label() { return tr('tabData') } },
  { k: 'about', get label() { return tr('tabAbout') } }
]

export function ZenSettings(props: {
  open: boolean
  section: SettingsSection
  onClose: () => void
  theme: Theme
  setTheme: (t: Theme) => void
}) {
  const { open, section, onClose, theme, setTheme } = props
  const { mounted, visible } = useMountTransition(open, 260)
  const [sec, setSec] = useState<SettingsSection>(section === 'files' ? 'profile' : section)
  const [dirn, setDirn] = useState<'fwd' | 'back'>('fwd')
  const [name, setName] = useState('')
  const [color, setColor] = useState(PROFILE_COLORS[0])
  const [photo, setPhoto] = useState<string | undefined>(undefined)
  const [dir, setDir] = useState('')
  const [msg, setMsg] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)

  useEffect(() => {
    if (!open) return
    const p = getProfile()
    setSec(section === 'files' ? 'profile' : section)
    setDirn('fwd')
    setName(p.name)
    setColor(p.color)
    setPhoto(p.photo)
    setDir(lastSaveDir())
    setMsg('')
    setConfirmClear(false)
  }, [open, section])

  useEffect(() => {
    if (!open) return
    const f = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [open, onClose])

  if (!mounted) return null

  const idx = Math.max(0, SECS.findIndex((x) => x.k === sec))

  function go(k: SettingsSection) {
    const ni = SECS.findIndex((x) => x.k === k)
    setDirn(ni >= idx ? 'fwd' : 'back')
    setSec(k)
    setMsg('')
    setConfirmClear(false)
  }

  useTx()

  function saveProfile() {
    const n = name.trim().slice(0, 40)
    if (!n) {
      setMsg(tr('nameEmpty'))
      return
    }
    setProfile({ name: n, color })
    setName(n)
    setMsg(tr('savedProfile'))
  }

  function saveDir() {
    const d = dir.trim().replace(/^\/+|\/+$/g, '')
    if (!d) {
      setMsg('Folder cannot be empty')
      return
    }
    rememberSaveDir(d)
    setDir(d)
    setMsg('Saved')
  }

  function refresh() {
    window.dispatchEvent(new Event('oo-recents-changed'))
    setMsg(tr('indexRefreshed'))
  }

  async function clearAll() {
    if (!confirmClear) {
      setConfirmClear(true)
      return
    }
    try {
      await clearRecents()
      clearRecentLog()
      clearRecentPaths()
    } catch {}
    setConfirmClear(false)
    setMsg(tr('recentCleared'))
  }

  return (
    <div className={`zs-modal-bg${visible ? ' in' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="zs-modal" role="dialog" aria-label={tr('settings')}>
        <nav className="zs-modal-nav">
          <h2>{tr('settings')}</h2>
          <div className="zs-modal-tabs">
            <i className="zs-nav-pill" style={{ transform: `translateY(${idx * 40}px)` }} />
            {SECS.map((x, i) => (
              <button key={x.k} type="button" className={sec === x.k ? 'on' : ''} style={{ '--i': i } as CSSProperties} onClick={() => go(x.k)}>
                {x.label}
              </button>
            ))}
          </div>
        </nav>
        <div className="zs-modal-body">
          <div className="zs-modal-head">
            <h3 key={sec} className="zs-h3">
              {SECS[idx].label}
            </h3>
            <button type="button" className="zs-x" aria-label="Close" onClick={onClose}>
              ×
            </button>
          </div>
          <div className="zs-modal-scroll">
            <div key={sec} className={`zs-pane ${dirn}`}>
              {sec === 'profile' && (
                <>
                  <div className="zs-prof-prev">
                    <span className="zs-avatar big" style={photo ? { backgroundImage: `url(${photo})`, backgroundSize: 'cover', backgroundPosition: 'center' } : { background: color }}>
                      {photo ? null : initials(name)}
                    </span>
                    <p className="zs-hint">{tr('profNote')}</p>
                  </div>
                  <div className="zs-field">
                    <label htmlFor="zs-name">{tr('displayName')}</label>
                    <input id="zs-name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div className="zs-field">
                    <label>{tr('photo')}</label>
                    <div className="zs-chips">
                      <button type="button" onClick={() => document.getElementById('zs-photo-in')?.click()}>
                        {tr('choosePhoto')}
                      </button>
                      {photo && (
                        <button type="button" onClick={() => { setPhoto(undefined); setProfile({ photo: undefined }) }}>
                          {tr('remove')}
                        </button>
                      )}
                      <input
                        id="zs-photo-in"
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => {
                          const f = e.target.files?.[0]
                          e.target.value = ''
                          if (f) void photoFromFile(f).then((d) => { setPhoto(d); setProfile({ photo: d }) }).catch(() => {})
                        }}
                      />
                    </div>
                  </div>
                  <div className="zs-field">
                    <label>{tr('avatarColor')}</label>
                    <div className="zs-swatches">
                      {PROFILE_COLORS.map((c) => (
                        <button key={c} type="button" className={color === c ? 'on' : ''} style={{ background: c }} aria-label={c} onClick={() => setColor(c)} />
                      ))}
                    </div>
                  </div>
                  <button type="button" className="zs-primary" onClick={saveProfile}>
                    {tr('saveProfile')}
                  </button>
                </>
              )}
              {sec === 'language' && (
                <div className="zs-field">
                  <label>{tr('langTitle')}</label>
                  <LanguagePicker />
                </div>
              )}
              {sec === 'appearance' && (
                <>
                  <div className="zs-field">
                    <label>{tr('ifaceTheme')}</label>
                    <ThemePicker theme={theme} setTheme={setTheme} />
                  </div>
                </>
              )}
              {sec === 'layout' && (
                <div className="zs-field">
                  <label>{tr('homeLayout')}</label>
                  <ZoLayoutPicker />
                </div>
              )}
              {sec === 'files' && (
                <>
                  <div className="zs-field">
                    <label htmlFor="zs-dir">Default save folder</label>
                    <input id="zs-dir" value={dir} onChange={(e) => setDir(e.target.value)} />
                  </div>
                  <button type="button" className="zs-primary" onClick={saveDir}>
                    Save folder
                  </button>
                </>
              )}
              {sec === 'data' && (
                <div className="zs-chips">
                  <button type="button" onClick={refresh}>
                    {tr('refreshIndex')}
                  </button>
                  <button type="button" className={`danger${confirmClear ? ' on' : ''}`} onClick={() => void clearAll()}>
                    {confirmClear ? tr('tapClear') : tr('clearRecent')}
                  </button>
                </div>
              )}
              {sec === 'about' && (
                <div className="zo-about">
                  <div className="zo-about-head">
                    <img className="zo-about-logo" src={zoLogo} alt="" />
                    <div>
                      <div className="zo-about-name">Andy Kore Office</div>
                      <div className="zo-about-ver">{tr('aboutVersion')} {ZO_VERSION}</div>
                    </div>
                  </div>
                  <p className="zo-about-text">{tr('aboutDesc')}</p>
                  <div className="zs-field">
                    <label>{tr('aboutCredits')}</label>
                    <p className="zo-about-text">
                      {tr('aboutThanks').split(/(%[ozm])/).map((part, i) => {
                        const c = ZO_CREDITS.find((x) => x.tag === part)
                        return c ? (
                          <a key={i} className="zo-about-a" href={c.url} onClick={(e) => { e.preventDefault(); zoOpenUrl(c.url) }}><bdi>{c.name}</bdi></a>
                        ) : part
                      })}
                    </p>
                  </div>
                  <div className="zs-field">
                    <label>{tr('aboutSupport')}</label>
                    <p className="zo-about-text">{tr('aboutSupportText')}</p>
                    <button type="button" className="zs-primary" onClick={() => zoOpenUrl(ZO_SAWERIA)}>
                      {tr('aboutSupportBtn')}
                    </button>
                  </div>
                </div>
              )}
              {msg && <p className="zs-msg">{msg}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
