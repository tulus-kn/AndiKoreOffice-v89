let current: HTMLDivElement | null = null

export function zsToast(msg: string, ms = 3000): void {
  if (current) {
    const old = current
    old.style.opacity = '0'
    window.setTimeout(() => old.remove(), 150)
  }
  const d = document.createElement('div')
  current = d
  d.textContent = msg
  d.setAttribute('role', 'status')
  d.style.cssText =
    'position:fixed;left:50%;bottom:56px;transform:translateX(-50%) translateY(12px) scale(.96);z-index:100000;background:#2b2b2b;color:#fff;padding:9px 16px;border-radius:8px;font:13px system-ui,sans-serif;max-width:80vw;box-shadow:0 6px 20px rgba(0,0,0,.3);opacity:0;transition:opacity .22s ease,transform .26s cubic-bezier(.2,.8,.2,1);pointer-events:none'
  document.body.appendChild(d)
  window.requestAnimationFrame(() => {
    d.style.opacity = '1'
    d.style.transform = 'translateX(-50%) translateY(0) scale(1)'
  })
  window.setTimeout(() => {
    d.style.opacity = '0'
    d.style.transform = 'translateX(-50%) translateY(8px) scale(.98)'
    window.setTimeout(() => {
      d.remove()
      if (current === d) current = null
    }, 280)
  }, ms)
}
