// Mendeley sekarang plugin bawaan aplikasi (public/vendor/sdkjs-plugins/mendeley).
// Kalau pengguna pernah menekan Remove di Plugin Manager (versi github.io), GUID yang sama
// tersimpan di asc_plugins_removed dan menyembunyikan plugin lokal. Dibersihkan saat start.
const GUID = 'asc.{BE5CBF95-C0AD-4842-B157-AC40FEDD9441}'
const KEY = 'asc_plugins_removed'

export function installPluginClean(w: Window): void {
  try {
    const raw = w.localStorage.getItem(KEY)
    if (!raw) return
    const o = JSON.parse(raw)
    if (o && typeof o === 'object' && !Array.isArray(o) && GUID in o) {
      delete o[GUID]
      w.localStorage.setItem(KEY, JSON.stringify(o))
    }
  } catch (e) {
    /* abaikan: penyimpanan tidak tersedia atau isi rusak */
  }
}
