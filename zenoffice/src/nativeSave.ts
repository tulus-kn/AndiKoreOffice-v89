function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf)
  let s = ''
  const CH = 0x8000
  for (let i = 0; i < bytes.length; i += CH) {
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH) as unknown as number[])
  }
  return btoa(s)
}

export async function saveNative(
  name: string,
  buffer: ArrayBuffer,
  overwrite: boolean
): Promise<{ name: string; path: string } | null> {
  const cap = (window as any).Capacitor
  if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform()) return null
  if (typeof cap.nativePromise !== 'function') return null
  try {
    return await cap.nativePromise('FileSave', 'save', { name, data: toBase64(buffer), overwrite })
  } catch (e) {
    console.warn('native save failed', e)
    return null
  }
}
