// ZBIDI1: preferensi teks dua arah. Hidup (bawaan) = judul dan isian memakai dir="auto" seperti sekarang.
// Mati = teks mengikuti arah antarmuka. Diterapkan lewat atribut data-zbidi di <html>.
const KEY = 'zs-bidi'

export function readBidi(): boolean {
  try { return localStorage.getItem(KEY) !== '0' } catch { return true }
}

export function bidiApply(on: boolean = readBidi()) {
  if (on) document.documentElement.removeAttribute('data-zbidi')
  else document.documentElement.setAttribute('data-zbidi', 'off')
}

export function saveBidi(on: boolean) {
  try { localStorage.setItem(KEY, on ? '1' : '0') } catch { /* ignore */ }
  bidiApply(on)
}

bidiApply()
