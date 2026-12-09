import type { RefItem } from './refStore'
import type { Meta } from './refMeta'
import { getApiKey, ZotError } from './zotApi'
import { getAccount } from './zotLogin'
import { planPull } from './zotPull'
import { applyPull, type ApplyOut } from './zotApply'
import { emptySync, loadSync } from './zotSync'

// ZSYNC-6: satu putaran tarik. Tidak menulis ke disk. Pemanggil menyimpan berurutan:
// saveRefs(items), saveMeta(meta), lalu saveSync(sync) paling akhir.
export async function runSync(items: RefItem[], meta: Meta, now: number): Promise<ApplyOut> {
  const acct = getAccount()
  const key = getApiKey()
  if (!acct || !key) throw new ZotError('belum login', 401, 0)
  let s = await loadSync()
  if (s.userId && s.userId !== acct.userId) s = emptySync()
  s = { ...s, userId: acct.userId }
  const plan = await planPull(acct.userId, key, s.noteSync ? s.libVersion : 0)
  return applyPull(items, meta, s, plan, now)
}
