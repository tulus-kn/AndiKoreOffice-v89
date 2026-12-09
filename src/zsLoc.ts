export function ensureLocCss(): void {
  if (document.getElementById('zs-loc-css')) return
  const st = document.createElement('style')
  st.id = 'zs-loc-css'
  st.textContent =
    '@keyframes zsLocIn{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}' +
    '.zs-loc{animation:zsLocIn .26s cubic-bezier(.2,.8,.2,1) both}'
  document.head.appendChild(st)
}
