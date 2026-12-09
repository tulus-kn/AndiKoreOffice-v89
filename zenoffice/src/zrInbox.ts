// ZINB-1: kotak surat plugin -> jalur konektor. Kunci: oo-web-local-zr-inbox:<id>, nilai: JSON {items:[data Zotero]}
const PFX = 'oo-web-local-zr-inbox:'
const taken = new Set<string>()

export function takeInbox(): string[] {
  const out: string[] = []
  try {
    const ls = window.localStorage
    const keys: string[] = []
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i)
      if (k && k.indexOf(PFX) === 0) keys.push(k)
    }
    keys.sort()
    keys.forEach((k) => {
      if (taken.has(k)) return
      const v = ls.getItem(k) || ''
      let ok = false
      try {
        const j = JSON.parse(v)
        ok = !!(j && Array.isArray(j.items) && j.items.length > 0)
      } catch {
        ok = false
      }
      if (!ok) {
        ls.removeItem(k)
        return
      }
      taken.add(k)
      out.push(v)
    })
  } catch {
    // localStorage tidak tersedia: tidak ada kotak surat
  }
  return out
}

export function inboxAck(): void {
  try {
    taken.forEach((k) => window.localStorage.removeItem(k))
  } catch {
    // dibiarkan
  }
  taken.clear()
}
