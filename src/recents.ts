const DB_NAME = 'oo-recents'
const STORE = 'files'
const MAX_ITEMS = 30

export type RecentItem = {
  name: string
  fileType: string
  lastModified: number
  size: number
  buffer: ArrayBuffer
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) {
        req.result.createObjectStore(STORE, { keyPath: 'name' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function getAll(db: IDBDatabase): Promise<RecentItem[]> {
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).getAll()
    req.onsuccess = () => resolve(req.result as RecentItem[])
    req.onerror = () => reject(req.error)
  })
}

export async function listRecents(): Promise<RecentItem[]> {
  const db = await openDb()
  try {
    const all = await getAll(db)
    return all.sort((a, b) => b.lastModified - a.lastModified)
  } finally {
    db.close()
  }
}

export async function addRecent(r: { name: string; fileType: string; buffer: ArrayBuffer }): Promise<void> {
  try {
    const db = await openDb()
    const item: RecentItem = {
      name: r.name,
      fileType: r.fileType,
      lastModified: Date.now(),
      size: r.buffer.byteLength,
      buffer: r.buffer
    }
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite')
      tx.objectStore(STORE).put(item)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
    const all = (await getAll(db)).sort((a, b) => b.lastModified - a.lastModified)
    if (all.length > MAX_ITEMS) {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite')
        all.slice(MAX_ITEMS).forEach((x) => tx.objectStore(STORE).delete(x.name))
        tx.oncomplete = () => resolve()
        tx.onerror = () => reject(tx.error)
      })
    }
    db.close()
    window.dispatchEvent(new Event('oo-recents-changed'))
  } catch (e) {
    console.warn('recent failed', e)
  }
}

export async function clearRecents(): Promise<void> {
  try {
    const db = await openDb()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite')
      tx.objectStore(STORE).clear()
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
    db.close()
  } catch (e) {
    console.warn('clear recents failed', e)
  }
  window.dispatchEvent(new Event('oo-recents-changed'))
}

export async function removeRecent(name: string): Promise<void> {
  try {
    const db = await openDb()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite')
      tx.objectStore(STORE).delete(name)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
    db.close()
  } catch (e) {
    console.warn('remove recent failed', e)
  }
}
