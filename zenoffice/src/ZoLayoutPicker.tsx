import { useState } from 'react'
import { tr, useTx } from './tx'
import { ZO_LAYOUTS, getZoLayout, applyZoLayout, getZoOpt, setZoOpt, type ZoOpt } from './zoLayout'

export function ZoLayoutPicker() {
  useTx()
  const [cur, setCur] = useState(getZoLayout())
  const [, bump] = useState(0)
  const rows: { k: ZoOpt; label: string }[] = [
    { k: 'ov', label: tr('homeShowOverview') },
    { k: 'tools', label: tr('homeShowTools') }
  ]
  return (
    <>
      <div className="zs-chips" role="listbox" aria-label={tr('homeLayout')}>
        {ZO_LAYOUTS.map((x) => (
          <button
            key={x.value}
            type="button"
            role="option"
            aria-selected={cur === x.value}
            className={cur === x.value ? 'on' : ''}
            onClick={() => { setCur(x.value); applyZoLayout(x.value) }}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div className="zo-opts">
        {rows.map((r) => {
          const on = getZoOpt(cur, r.k)
          return (
            <div key={r.k} className="zo-opt">
              <span>{r.label}</span>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-label={r.label}
                className={'zo-sw' + (on ? ' on' : '')}
                onClick={() => { setZoOpt(cur, r.k, !on); bump((n) => n + 1) }}
              >
                <i />
              </button>
            </div>
          )
        })}
      </div>
    </>
  )
}
