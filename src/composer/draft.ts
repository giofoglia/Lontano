import { del, get, set } from 'idb-keyval'
import type { LetterDesign } from '../types'

export interface Draft {
  v: 1
  design: LetterDesign
  /** untouched photo data URLs by attachment id, so the sepia toggle can be undone */
  originals: Record<string, string>
  sepia: Record<string, boolean>
  savedAt: number
}

const key = (senderId: string, recipientId: string | null | undefined) => `lontano.draft.${senderId}.${recipientId ?? '_'}`
const lsKey = (k: string) => k + '.lite'

export async function loadDraft(senderId: string, recipientId: string | null | undefined): Promise<Draft | undefined> {
  const k = key(senderId, recipientId)
  try {
    const d = await get<Draft>(k)
    if (d && d.v === 1 && d.design) return d
  } catch { /* IndexedDB unavailable: fall through */ }
  try {
    const raw = localStorage.getItem(lsKey(k))
    if (raw) { const d = JSON.parse(raw) as Draft; if (d && d.v === 1 && d.design) return d }
  } catch { /* ignore */ }
  return undefined
}

export async function saveDraft(senderId: string, recipientId: string | null | undefined, draft: Draft): Promise<void> {
  const k = key(senderId, recipientId)
  try { await set(k, draft); return } catch { /* fall back to a text-only copy */ }
  try {
    const lite: Draft = { ...draft, originals: {}, design: { ...draft.design, drawing: undefined, attachments: draft.design.attachments.filter(a => a.kind !== 'photo') } }
    localStorage.setItem(lsKey(k), JSON.stringify(lite))
  } catch { /* storage full or blocked */ }
}

/** Forget the autosaved draft of a letter from senderId to recipientId. */
export async function clearDraft(senderId: string, recipientId: string | null): Promise<void> {
  const k = key(senderId, recipientId)
  try { localStorage.removeItem(lsKey(k)) } catch { /* ignore */ }
  try { await del(k) } catch { /* ignore */ }
}
