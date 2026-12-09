import { useEffect, useRef, useState } from 'react'
import { useTx } from './tx'
import { ZrQuickCopy } from './ZrQuickCopy'
import { ZrAdvanced } from './ZrAdvanced' // ZADV1
import { ZrGeneral } from './ZrGeneral' // ZGEN1
import { ZrCite } from './ZrCite' // ZCITE1
import { cancelLogin, getAccount, logout, startLogin, waitLogin, type Account } from './zotLogin'

// ZLOGIN-3: popup login dan jendela Settings (pane Account). Belum dipanggil dari mana pun.
type Mode = 'prompt' | 'settings'

const REG = 'https://www.zotero.org/user/register'
const ABOUT = 'https://www.zotero.org/support/sync'

export function ZrLogin(props: { mode: Mode; onClose: () => void }) {
  const tr = useTx()
  const [mode, setMode] = useState<Mode>(props.mode)
  const [out, setOut] = useState(false)
  const [acct, setAcct] = useState<Account | null>(getAccount)
  const [wait, setWait] = useState(false)
  const [url, setUrl] = useState('')
  const [err, setErr] = useState('')
  const [tab, setTab] = useState<'account' | 'export' | 'adv' | 'cite' | 'general'>('account')
  const stop = useRef<{ cancelled: boolean }>({ cancelled: false })
  const tok = useRef('')
  const alive = useRef(true)
  const gone = useRef(false)
  const tm = useRef(0)

  function close() {
    if (gone.current) return
    gone.current = true
    setOut(true)
    tm.current = window.setTimeout(props.onClose, 170)
  }

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close()
      }
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [])

  useEffect(
    () => () => {
      alive.current = false
      stop.current.cancelled = true
      window.clearTimeout(tm.current)
      if (tok.current) void cancelLogin(tok.current)
    },
    []
  )

  async function begin() {
    if (wait) return
    const st = { cancelled: false }
    stop.current = st
    setErr('')
    setWait(true)
    try {
      const s = await startLogin()
      if (st.cancelled) {
        void cancelLogin(s.token)
        return
      }
      tok.current = s.token
      setUrl(s.url)
      try {
        window.open(s.url, '_blank')
      } catch {
        /* tautan Open login page jadi cadangan */
      }
      const a = await waitLogin(s.token, st)
      tok.current = ''
      if (alive.current && a) setAcct(a)
    } catch (e: any) {
      if (alive.current && !st.cancelled) setErr(e && e.status === 410 ? tr('zlErrExp') : tr('zlErrNet'))
    } finally {
      if (alive.current && stop.current === st) {
        setWait(false)
        setUrl('')
      }
    }
  }

  function cancel() {
    stop.current.cancelled = true
    if (tok.current) void cancelLogin(tok.current)
    tok.current = ''
    setWait(false)
    setUrl('')
  }

  async function doLogout() {
    setAcct(null)
    await logout()
  }

  if (mode === 'prompt') {
    return (
      <div className={`zr-dlg zl-top${out ? ' out' : ''}`} onClick={close}>
        <div key="p" className="zr-card zl-pr" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
          <p className="zr-dm">{tr('zlPrompt')}</p>
          <div className="zr-da">
            <button
              type="button"
              className="zr-btn zl-go"
              onClick={() => {
                setMode('settings')
                void begin()
              }}
            >
              {tr('zlLogin')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`zr-dlg zl-ctr${out ? ' out' : ''}`} onClick={close}>
      <div key="s" className="zr-card zl-set" role="dialog" aria-modal="true" aria-label={tr('zlSettings')} onClick={(e) => e.stopPropagation()}>
        <h3 className="zr-dt">{tr('zlSettings')}</h3>
        <div className="zl-body">
          <div className="zl-nav">
            <button type="button" className={'zl-ni' + (tab === 'general' ? ' on' : '')} aria-current={tab === 'general' ? 'page' : undefined} onClick={() => setTab('general')}>{tr('zlGeneral')}</button>
            <button type="button" className={'zl-ni' + (tab === 'account' ? ' on' : '')} aria-current={tab === 'account' ? 'page' : undefined} onClick={() => setTab('account')}>{tr('zlAccount')}</button>
            <button type="button" className={'zl-ni' + (tab === 'export' ? ' on' : '')} aria-current={tab === 'export' ? 'page' : undefined} onClick={() => setTab('export')}>{tr('zlExport')}</button>
            <button type="button" className={'zl-ni' + (tab === 'cite' ? ' on' : '')} aria-current={tab === 'cite' ? 'page' : undefined} onClick={() => setTab('cite')}>{tr('zlCite')}</button>
            <button type="button" className={'zl-ni' + (tab === 'adv' ? ' on' : '')} aria-current={tab === 'adv' ? 'page' : undefined} onClick={() => setTab('adv')}>{tr('zlAdvanced')}</button>
          </div>
          {tab === 'general' ? <div className="zl-pane zl-in" key="ge"><ZrGeneral /></div> : tab === 'cite' ? <div className="zl-pane zl-in" key="ci"><ZrCite /></div> : tab === 'adv' ? <div className="zl-pane zl-in" key="ad"><ZrAdvanced /></div> : tab === 'export' ? <div className="zl-pane zl-in" key="ex"><ZrQuickCopy /></div> : <div className="zl-pane zl-in" key="ac">
            <h4 className="zl-ph">{tr('zlAccount')}</h4>
            {acct ? (
              <>
                <p className="zr-dm">{tr('zlLoggedAs', { u: acct.username || acct.userId })}</p>
                <button type="button" className="zr-btn" onClick={doLogout}>{tr('zlLogout')}</button>
              </>
            ) : (
              <>
                <p className="zr-dm">{tr('zlAcctDesc')}</p>
                <div className="zl-row">
                  {wait ? (
                    <>
                      <svg className="zl-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5" />
                      </svg>
                      <span>{tr('zlWaiting')}</span>
                      <button type="button" className="zr-btn" onClick={cancel}>{tr('cancel')}</button>
                    </>
                  ) : (
                    <button type="button" className="zr-btn" onClick={() => void begin()}>{tr('zlLogin')}</button>
                  )}
                </div>
                {url && <a className="zl-lk" href={url} target="_blank" rel="noopener noreferrer">{tr('zlOpenLogin')}</a>}
                <a className="zl-lk" href={REG} target="_blank" rel="noopener noreferrer">{tr('zlCreate')}</a>
                <a className="zl-lk" href={ABOUT} target="_blank" rel="noopener noreferrer">{tr('zlAbout')}</a>
                {err && <div className="zr-fail zl-err">{err}</div>}
              </>
            )}
          </div>}
        </div>
        <div className="zr-da">
          <button type="button" className="zr-btn" onClick={close}>{tr('zlClose')}</button>
        </div>
      </div>
    </div>
  )
}
