import { useCallback, useState } from 'react'
import { SIZES, TOOLS } from './engine'
import type { ToolId } from './engine'

const KEY = 'lontano.pen'
export interface PenPrefs { tool: ToolId; sizes: Record<ToolId, number> }

const defaults = (): PenPrefs => ({ tool: 'fountain', sizes: { pencil: 1, pen: 1, quill: 1, fountain: 1 } })

export function loadPenPrefs(): PenPrefs {
  const p = defaults()
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<PenPrefs> | null
    if (raw && TOOLS.includes(raw.tool as ToolId)) p.tool = raw.tool as ToolId
    for (const t of TOOLS) {
      const n = raw?.sizes?.[t]
      if (typeof n === 'number' && n >= 0 && n < SIZES) p.sizes[t] = Math.round(n)
    }
  } catch { /* blocked or malformed: defaults */ }
  return p
}
function save(p: PenPrefs) { try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* ignore */ } }

/** The instrument in hand and its size, remembered across sessions (each instrument keeps its own size). */
export function usePenPrefs() {
  const [prefs, setPrefs] = useState(loadPenPrefs)
  const setTool = useCallback((tool: ToolId) => setPrefs(p => { const n = { ...p, tool }; save(n); return n }), [])
  const setSize = useCallback((size: number) => setPrefs(p => { const n = { ...p, sizes: { ...p.sizes, [p.tool]: size } }; save(n); return n }), [])
  return { tool: prefs.tool, size: prefs.sizes[prefs.tool], setTool, setSize }
}
