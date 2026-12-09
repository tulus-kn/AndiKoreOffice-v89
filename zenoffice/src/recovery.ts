/** Salinan pemulihan dokumen belum tersimpan (IndexedDB). Langkah 1: simpan, hapus, daftar. */
export type RecRec = {
  key: string
  title: string
  fileType: string
  path: string
  nativeName: string
  buffer: ArrayBuffer
  t: number
}

const DB = 'oo-web-local-recovery'
const ST = 'docs'

export const recStat = {
  step: 1,
  saved: 0,
  deleted: 0,
  last: '',
  error: '',
  list: (): Promise<string[]> =>
    recList().then((a) => a.map((x) => x.title + ' | ' + x.buffer.byteLength + ' byte | ' + new Date(x.t).toLocaleTimeString()))
}
;(window as any).__ooRecovery = recStat

function openDb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const rq = indexedDB.open(DB, 1)
    rq.onupgradeneeded = () => {
      rq.result.createObjectStore(ST, { keyPath: 'key' })
    }
    rq.onsuccess = () => res(rq.result)
    rq.onerror = () => rej(rq.error)
  })
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((res, rej) => {
    tx.oncomplete = () => res()
    tx.onerror = () => rej(tx.error)
    tx.onabort = () => rej(tx.error)
  })
}

export async function recPut(r: RecRec): Promise<void> {
  const db = await openDb()
  try {
    const tx = db.transaction(ST, 'readwrite')
    tx.objectStore(ST).put(r)
    await done(tx)
  } finally {
    db.close()
  }
  recStat.saved++
  recStat.last = 'simpan ' + r.title + ' ' + r.buffer.byteLength + ' byte'
}

export async function recDel(key: string): Promise<void> {
  const db = await openDb()
  let had = false
  try {
    const tx = db.transaction(ST, 'readwrite')
    const st = tx.objectStore(ST)
    const g = st.get(key)
    g.onsuccess = () => {
      if (g.result) {
        had = true
        st.delete(key)
      }
    }
    await done(tx)
  } finally {
    db.close()
  }
  if (had) {
    recStat.deleted++
    recStat.last = 'hapus ' + key
  }
}

export async function recList(): Promise<RecRec[]> {
  const db = await openDb()
  try {
    const tx = db.transaction(ST, 'readonly')
    const q = tx.objectStore(ST).getAll()
    await done(tx)
    return (q.result as RecRec[]).sort((a, b) => b.t - a.t)
  } finally {
    db.close()
  }
}

/** Hash cepat (FNV-1a) untuk membandingkan isi dokumen. */
export function recHash(buf: ArrayBuffer): string {
  const b = new Uint8Array(buf)
  let h = 0x811c9dc5
  for (let i = 0; i < b.length; i++) {
    h ^= b[i]
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16) + '-' + b.length
}
