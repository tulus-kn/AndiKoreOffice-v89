import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { tr, useTx } from './tx'
import { Dialog } from './Dialog'
import type { DialogSpec } from './Dialog'
import { DAYS, deleteForever, emptyTrash, purgeExpired, readTrash, restoreItem } from './zoTrash'
import type { TrashItem } from './zoTrash'

function toast(t: string) {
  const d = document.createElement('div')
  d.className = 'zs-toast zo-nt'
  d.textContent = t
  document.body.appendChild(d)
  window.setTimeout(() => d.remove(), 2700)
}

function daysLeft(it: TrashItem): number {
  return Math.max(0, Math.ceil((it.at + DAYS * 864e5 - Date.now()) / 864e5))
}

export function TrashPage() {
  useTx()
  const [items, setItems] = useState<TrashItem[]>(() => readTrash())
  const [leaving, setLeaving] = useState('')
  const [spec, setSpec] = useState<DialogSpec | null>(null)

  useEffect(() => {
    void purgeExpired()
      .then(() => setItems(readTrash()))
      .catch(() => {})
  }, [])

  function drop(id: string) {
    setLeaving(id)
    window.setTimeout(() => {
      setItems(readTrash())
      setLeaving('')
    }, 260)
  }

  async function doRestore(it: TrashItem) {
    try {
      await restoreItem(it)
      drop(it.id)
      toast(tr('trashRestored'))
    } catch (e: any) {
      toast(String((e && e.message) || e))
    }
  }

  function askForever(it: TrashItem) {
    setSpec({
      title: tr('trashDeleteForever'),
      text: tr('trashAskForever', { n: it.name }),
      actions: [
        { label: tr('cancel'), tone: 'plain', onClick: () => setSpec(null) },
        {
          label: tr('trashDeleteForever'),
          tone: 'danger',
          onClick: async () => {
            setSpec(null)
            await deleteForever(it)
            drop(it.id)
          },
        },
      ],
    })
  }

  function askAll() {
    setSpec({
      title: tr('trashEmptyAll'),
      text: tr('trashAskAll'),
      actions: [
        { label: tr('cancel'), tone: 'plain', onClick: () => setSpec(null) },
        {
          label: tr('trashEmptyAll'),
          tone: 'danger',
          onClick: async () => {
            setSpec(null)
            await emptyTrash()
            setItems(readTrash())
          },
        },
      ],
    })
  }

  return (
    <section className="trash-page">
      <div className="trash-head">
        <div>
          <h2>{tr('vTrash')}</h2>
          <p>{tr('trashNote')}</p>
        </div>
        {items.length > 0 && (
          <button type="button" className="trash-btn danger" onClick={askAll}>
            {tr('trashEmptyAll')}
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <div className="trash-empty">{tr('trashEmpty')}</div>
      ) : (
        <ul className="trash-list">
          {items.map((it) => (
            <li key={it.id} className={'trash-item' + (leaving === it.id ? ' leaving' : '')}>
              <div className="tn">
                <b>{it.name}</b>
                <small>{tr('trashDaysLeft', { n: String(daysLeft(it)) })}</small>
              </div>
              <div className="trash-acts">
                <button type="button" className="trash-btn" onClick={() => void doRestore(it)}>
                  {tr('trashRestore')}
                </button>
                <button type="button" className="trash-btn danger" onClick={() => askForever(it)}>
                  {tr('trashDeleteForever')}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {createPortal(<Dialog spec={spec} onDismiss={() => setSpec(null)} />, document.body)}
    </section>
  )
}
