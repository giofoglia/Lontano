import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { ChangeEvent, ReactNode, RefObject } from 'react'
import type { Attachment, LetterDesign, User } from '../types'
import { useT } from '../lib/i18n'
import './strings'
import './composer.css'
import { MARGIN_BOTTOM, PAGE_H, PAGE_STEP, hash, quantizeHeight, uid } from './geometry'
import { CUSTOM_PAPER_DEFAULT, PAPERS, PAPER_FAMILIES, PaperSheet, PaperThumb, paperBaseId, paperIdFor, resolvePaper } from './papers'
import { INKS } from './inks'
import { FONTS } from './fonts'
import { HandSample } from './HandSample'
import { STAMPS, Stamp, stampById, stampsBySeries } from './stamps'
import { SEAL_EMBLEMS, WAX_COLORS, WaxSeal, parseSealEmblem, sealEmblemsByGroup, waxSwatch, withSealEmblem } from './seals'
import { KeepsakeArt, keepsakeById, keepsakesByGroup } from './keepsakes'
import { SealPicker, StampPicker } from './catalog/pickers'
import { ENVELOPE_STYLES, ENVELOPE_FAMILIES, EnvelopeArt } from './envelopes'
import { AttachmentCard, SheetStage, useTextMetrics } from './sheet'
import { DrawingCanvas } from './DrawingCanvas'
import type { DrawingHandle, DrawingState } from './DrawingCanvas'
import { clearDraft, loadDraft, saveDraft } from './draft'
import type { Draft } from './draft'
import { fileToPhoto, sepiaPhoto } from './photo'
import { SealingStep } from './sealing/SealingStep'
import { PenTray, usePenPrefs } from './pens'
import type { ToolId } from './pens'
import { DeskShelf, STEPS } from './desk/Desk'
import type { StepId } from './desk/Desk'
import { useDeskTextures } from './desk/textures'
import { Room, canUseRoom } from './room/Room'

export const MAX_ATTACHMENTS = 4
const FONT_MIN = 18, FONT_MAX = 36

// ---------- the first row of each step: a few good choices; the whole catalogue is one tap away ----------
const pickIds = <T extends { id: string }>(all: T[], ids: string[]) => ids.map(i => all.find(x => x.id === i)).filter((x): x is T => !!x)
/** keep the current choice in sight: if it is not in the row, it takes the first place */
const withCurrent = <T extends { id: string }>(row: T[], current: T | undefined) =>
  !current || row.some(x => x.id === current.id) ? row : [current, ...row.slice(0, -1)]
const firstOfEach = <G, T>(groups: G[], items: (g: G) => T[], n: number) => groups.map(g => items(g)[0]).filter(Boolean).slice(0, n)
const FONT_KINDS = ['script', 'hand', 'typewriter', 'serif'] as const
const CURATED_WAX = pickIds(WAX_COLORS, ['oxblood', 'vermilion', 'gold', 'forest', 'navy', 'violet', 'black', 'ivory'])
const CURATED_STAMPS = firstOfEach(stampsBySeries(), g => g.stamps, 8)
const CURATED_EMBLEMS = firstOfEach(sealEmblemsByGroup(), g => g.emblems, 6)
const KEEP_GROUPS = keepsakesByGroup()

export function defaultDesign(sender: User): LetterDesign {
  return {
    paperId: 'cream-laid',
    inkColor: INKS[1].color,
    fontId: 'belle',
    fontSize: 24,
    text: '',
    attachments: [],
    envelope: {
      styleId: 'classic',
      color: ENVELOPE_STYLES[0].color,
      stampId: STAMPS[hash(sender.id) % STAMPS.length].id,
      sealColor: WAX_COLORS[0].color,
      sealEmblem: 'initial',
    },
  }
}

function normalize(d: LetterDesign, sender: User): LetterDesign {
  const base = defaultDesign(sender)
  return { ...base, ...d, attachments: (d.attachments ?? []).slice(0, MAX_ATTACHMENTS), envelope: { ...base.envelope, ...(d.envelope ?? {}) } }
}

export interface LetterComposerProps {
  sender: User
  recipient: User | null
  initial?: LetterDesign
  onDone: (design: LetterDesign) => void
  onCancel: () => void
}

const countWords = (s: string) => { const m = s.trim().match(/\S+/g); return m ? m.length : 0 }
const LAST = STEPS.length - 1
const POST = STEPS.indexOf('post')

// small per-viewer memory: where the writer was at the desk, and whether the candle burns
const store = {
  get<T>(k: string): T | undefined { try { const v = localStorage.getItem(k); return v == null ? undefined : JSON.parse(v) as T } catch { return undefined } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } },
  del(k: string) { try { localStorage.removeItem(k) } catch { /* private mode */ } },
}
const progressKey = (s: string, r: string | undefined) => `lontano.desk.progress.${s}>${r ?? '_'}`
const LIT_KEY = 'lontano.desk.candle'

/** The writing desk: nine steps from the blank sheet to the post. */
export function LetterComposer(props: LetterComposerProps) {
  const t = useT()
  const { sender, recipient } = props
  const [draft, setDraft] = useState<Draft | null | undefined>(undefined)
  useEffect(() => {
    let live = true
    setDraft(undefined)
    loadDraft(sender.id, recipient?.id).then(d => { if (live) setDraft(d ?? null) })
    return () => { live = false }
  }, [sender.id, recipient?.id])
  if (draft === undefined) return <div className="lc-composer is-loading" aria-busy="true"><p>{t('composer.loading')}</p></div>
  return <Composer key={sender.id + '>' + (recipient?.id ?? '_')} {...props} draft={draft} />
}

// ---------- small building blocks ----------
function Swatch({ selected, label, onClick, children, className, named, disabled }: { selected?: boolean; label: string; onClick: () => void; children: ReactNode; className?: string; named?: boolean; disabled?: boolean }) {
  return (
    <button type="button" className={'lc-swatch' + (selected ? ' is-selected' : '') + (className ? ' ' + className : '')}
      aria-pressed={selected} aria-label={named ? undefined : label} title={label} onClick={onClick} disabled={disabled}>
      {children}
      {named && <span className="lc-swatch-name">{label}</span>}
    </button>
  )
}

const Icon = {
  type: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 18 L9 6 h1.4 L15.4 18 M6 14 h7.4 M17 18 v-7 M17 13 c1-2.6 5-2.4 5 .6 V18 M22 15 c-3-.6-5.2 0-5.2 1.6 c0 2 4 2 5.2-.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  pen: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 21 l2.2-6.4 L16.6 3.2 a2 2 0 0 1 2.8 0 l1.4 1.4 a2 2 0 0 1 0 2.8 L9.4 18.8 Z M14.6 5.2 l4.2 4.2 M3 21 l4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  clear: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 7 h14 M9.5 7 V4.5 h5 V7 M7 7 l1 13 h8 l1 -13 M10.5 10.5 v6 M13.5 10.5 v6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  check: <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3 8.5 l3 3 l7 -7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
}

// ---------- the sheet being written ----------
interface SheetProps {
  design: LetterDesign
  /** show a sample passage in the chosen hand (never saved): the sheet is still blank */
  sample?: boolean
  update: (fn: (d: LetterDesign) => LetterDesign) => void
  drawing: boolean
  tool: ToolId | 'eraser'
  size: number
  extraH: number
  drawRef: RefObject<DrawingHandle | null>
  onDrawState: (s: DrawingState) => void
  recipient: User | null
}

function DeskSheet({ design, update, drawing, tool, size, extraH, drawRef, onDrawState, recipient, sample }: SheetProps) {
  const t = useT()
  const sampleText = sample ? t('composer.sample.text') : ''
  const m = useTextMetrics(design)
  const mirror = useRef<HTMLDivElement>(null)
  const [textH, setTextH] = useState(0)
  const [extent, setExtent] = useState(0)
  const [base] = useState(() => design.drawing)
  useLayoutEffect(() => {
    const el = mirror.current
    if (!el) return
    const measure = () => setTextH(el.offsetHeight)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const height = Math.max(quantizeHeight(m.top + textH + MARGIN_BOTTOM), quantizeHeight(extent), PAGE_H + extraH)
  const onDraw = useCallback((png: string | undefined, ext: number) => {
    setExtent(ext)
    update(d => (d.drawing === png ? d : { ...d, drawing: png }))
  }, [update])
  return (
    <SheetStage height={height} className={drawing ? 'is-drawing' : ''}>
      <PaperSheet paper={m.paper} height={height} lh={m.lh} baseY={m.baseY}>
        <div ref={mirror} className="lc-ink-text lc-mirror" aria-hidden="true" style={m.textStyle}>{sampleText || design.text}{'​'}</div>
        {sample && <div className="lc-ink-text lc-sample" aria-hidden="true" style={m.textStyle}>{sampleText}</div>}
        <textarea
          className="lc-ink-text lc-ink-input"
          style={{ ...m.textStyle, height: height - m.top - 20 }}
          value={design.text}
          onChange={e => { const text = e.target.value; update(d => ({ ...d, text })) }}
          placeholder={sample ? '' : t('composer.write.placeholder', { name: recipient?.name.split(' ')[0] ?? '…' })}
          aria-label={t('composer.write.textLabel')}
          spellCheck={false} autoCapitalize="sentences" tabIndex={drawing ? -1 : 0}
        />
        <DrawingCanvas ref={drawRef} height={height} active={drawing} tool={tool} color={design.inkColor} size={size} base={base}
          blend={m.darkPaper ? 'normal' : 'multiply'} label={t('composer.draw.canvasLabel')} onChange={onDraw} onState={onDrawState} />
      </PaperSheet>
    </SheetStage>
  )
}

/** Drawers of sheets: one row per family, scrolled sideways; the chosen sheet is brought into view once. */
function Drawers({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const on = ref.current?.querySelector<HTMLElement>('.lc-swatch.is-selected')
    const strip = on?.parentElement
    if (on && strip) strip.scrollLeft = on.offsetLeft - strip.offsetLeft - 12
  }, [])
  return <div className="lc-drawers" ref={ref}>{children}</div>
}

/** "See all …": the full catalogue in place of the first row, and back. */
function SeeAll({ open, onToggle, label, row, children }: { open: boolean; onToggle: () => void; label: string; row: ReactNode; children: ReactNode }) {
  const t = useT()
  return open ? (
    <>
      <button type="button" className="lc-more is-open" aria-expanded="true" onClick={onToggle}><span aria-hidden="true">{'‹\u00a0'}</span>{t('composer.flow.fewer')}</button>
      <div className="lc-all">{children}</div>
    </>
  ) : (
    <>
      {row}
      <button type="button" className="lc-more" aria-expanded="false" onClick={onToggle}>{label}<span aria-hidden="true">{'\u00a0›'}</span></button>
    </>
  )
}

// ---------- the composer proper ----------
function Composer({ sender, recipient, initial, onDone, onCancel, draft }: LetterComposerProps & { draft: Draft | null }) {
  const t = useT()
  const pKey = progressKey(sender.id, recipient?.id)
  const [design, setDesign] = useState<LetterDesign>(() => normalize(draft?.design ?? initial ?? defaultDesign(sender), sender))
  const [originals, setOriginals] = useState<Record<string, string>>(() => draft?.originals ?? {})
  const [sepia, setSepia] = useState<Record<string, boolean>>(() => draft?.sepia ?? {})
  // where the writer was: restored with the draft, never past the sealing (a sealed letter has been posted)
  const [progress] = useState(() => {
    const p = draft ? store.get<{ step: number; max: number }>(pKey) : undefined
    const max = Math.max(0, Math.min(POST, p?.max ?? 0))
    return { step: Math.max(0, Math.min(max, p?.step ?? 0, POST - 1)), max }
  })
  const [step, setStep] = useState(progress.step)
  const [maxReached, setMaxReached] = useState(progress.max)
  const [mode, setMode] = useState<'type' | 'draw'>('type')
  const [all, setAll] = useState(false)
  const pen = usePenPrefs()
  const [erasing, setErasing] = useState(false)
  const tool: ToolId | 'eraser' = erasing ? 'eraser' : pen.tool
  const [extraH, setExtraH] = useState(0)
  const [drawState, setDrawState] = useState<DrawingState>({ canUndo: false, canRedo: false, empty: !design.drawing })
  const [saved, setSaved] = useState(!!draft)
  const [busy, setBusy] = useState(false)
  const [photoError, setPhotoError] = useState(false)
  const [attSel, setAttSel] = useState<string | null>(null)
  const [lit, setLitState] = useState(() => store.get<boolean>(LIT_KEY) ?? true)
  const setLit = (v: boolean) => { setLitState(v); store.set(LIT_KEY, v) }
  const tex = useDeskTextures()
  // the backdrop: the candlelit 3D room when it can run, else the CSS desk; 'intro' while the camera sits down
  const [room, setRoom] = useState<'css' | 'intro' | 'live'>(() => (canUseRoom() ? 'intro' : 'css'))
  const onSeated = useCallback(() => setRoom(r => (r === 'intro' ? 'live' : r)), [])
  const onRoomFail = useCallback(() => setRoom('css'), [])
  const drawRef = useRef<DrawingHandle | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const topRef = useRef<HTMLDivElement>(null)
  const footRef = useRef<HTMLElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const panelHead = useRef<HTMLHeadingElement>(null)
  const latest = useRef({ design, originals, sepia })
  latest.current = { design, originals, sepia }
  const done = useRef(false)
  // the last step: true once the sealing ceremony has run and the wax has set
  const [sealed, setSealed] = useState(false)
  const onSealed = useCallback(() => setSealed(true), [])
  // "Clean the paper": every pen stroke gone in one tap, and one tap to bring them back
  const [cleaned, setCleaned] = useState(false)
  const cleanTimer = useRef(0)
  useEffect(() => () => clearTimeout(cleanTimer.current), [])

  // the bar of Back and Next: its height keeps the phone's sheet of choices just above it
  useLayoutEffect(() => {
    const f = footRef.current, r = topRef.current
    if (!f || !r) return
    const set = () => r.style.setProperty('--lc-foot', f.offsetHeight + 'px')
    set()
    const ro = new ResizeObserver(set)
    ro.observe(f)
    return () => ro.disconnect()
  }, [])

  const update = useCallback((fn: (d: LetterDesign) => LetterDesign) => {
    setDesign(d => { const n = fn(d); latest.current = { ...latest.current, design: n }; return n })
  }, [])
  const patch = (p: Partial<LetterDesign>) => update(d => ({ ...d, ...p }))
  const patchEnv = (p: Partial<LetterDesign['envelope']>) => update(d => ({ ...d, envelope: { ...d.envelope, ...p } }))

  // autosave
  const persist = useCallback(() => {
    if (done.current) return Promise.resolve()
    const l = latest.current
    return saveDraft(sender.id, recipient?.id, { v: 1, design: l.design, originals: l.originals, sepia: l.sepia, savedAt: Date.now() })
  }, [sender.id, recipient?.id])
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    setSaved(false)
    const id = window.setTimeout(() => { persist().then(() => setSaved(true)) }, 600)
    return () => clearTimeout(id)
  }, [design, originals, sepia, persist])
  useEffect(() => () => { window.setTimeout(() => { persist() }, 0) }, [persist])
  useEffect(() => { if (!done.current) store.set(pKey, { step, max: maxReached }) }, [pKey, step, maxReached])

  const go = (s: number, focus = true) => {
    const n = Math.max(0, Math.min(LAST, s))
    setStep(n)
    setMaxReached(m => Math.max(m, n))
    setSealed(false)
    setAll(false)
    if (STEPS[n] !== 'write') { setMode('type'); setErasing(false) }
    requestAnimationFrame(() => {
      const el = topRef.current
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' })
      const panel = panelRef.current
      panel?.scrollTo({ top: 0 })
      // a long list opens on the choice already made
      const pick = panel?.querySelector<HTMLElement>('.lc-envrow.is-selected, .lc-hand.is-selected')
      if (panel && pick) {
        const pr = panel.getBoundingClientRect(), er = pick.getBoundingClientRect()
        if (er.bottom > pr.bottom - 24) panel.scrollTo({ top: er.top - pr.top - pr.height / 3 })
      }
      if (focus) panelHead.current?.focus({ preventScroll: true })
    })
  }
  const toggleAll = () => {
    setAll(a => !a)
    requestAnimationFrame(() => panelRef.current?.scrollTo({ top: 0 }))
  }

  // attachments
  const atts = design.attachments
  const full = atts.length >= MAX_ATTACHMENTS
  const addKeepsake = (id: string) => {
    const k = keepsakeById(id)
    if (!k || full) return
    const nid = uid()
    update(d => d.attachments.length >= MAX_ATTACHMENTS ? d : { ...d, attachments: [...d.attachments, { id: nid, kind: k.kind, src: id }] })
    setAttSel(nid)
  }
  const toggleKeepsake = (id: string) => {
    const inside = atts.filter(a => a.kind !== 'photo' && a.src === id)
    if (inside.length) removeAtt(inside[inside.length - 1].id)
    else addKeepsake(id)
  }
  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || full) return
    setBusy(true); setPhotoError(false)
    try {
      const src = await fileToPhoto(file)
      const id = uid()
      setOriginals(o => ({ ...o, [id]: src }))
      update(d => d.attachments.length >= MAX_ATTACHMENTS ? d : { ...d, attachments: [...d.attachments, { id, kind: 'photo', src }] })
      setAttSel(id)
    } catch { setPhotoError(true) } finally { setBusy(false) }
  }
  const patchAtt = (id: string, p: Partial<Attachment>) => update(d => ({ ...d, attachments: d.attachments.map(a => a.id === id ? { ...a, ...p } : a) }))
  const removeAtt = (id: string) => {
    update(d => ({ ...d, attachments: d.attachments.filter(a => a.id !== id) }))
    setOriginals(o => { const n = { ...o }; delete n[id]; return n })
    setSepia(o => { const n = { ...o }; delete n[id]; return n })
  }
  const attName = (a: Attachment) => a.kind === 'photo' ? t('composer.att.photo') : t(keepsakeById(a.src)?.nameKey ?? 'composer.att.keepsake')
  const selAtt = atts.find(a => a.id === attSel)
  const toggleSepia = async (a: Attachment) => {
    const on = !sepia[a.id]
    const orig = originals[a.id] ?? a.src
    if (!originals[a.id]) setOriginals(o => ({ ...o, [a.id]: orig }))
    setSepia(s => ({ ...s, [a.id]: on }))
    try { patchAtt(a.id, { src: on ? await sepiaPhoto(orig) : orig }) } catch { setSepia(s => ({ ...s, [a.id]: !on })) }
  }

  const finish = () => {
    if (done.current) return
    done.current = true
    store.del(pKey)
    const d = latest.current.design
    clearDraft(sender.id, recipient?.id ?? null).finally(() => onDone(d))
  }

  const m = useTextMetrics(design)
  const words = countWords(design.text)
  const wordCount = t(words === 1 ? 'composer.words.one' : 'composer.words', { n: words })
  const isEmpty = words === 0 && !design.drawing && atts.length === 0
  const id = STEPS[step]
  const customPaper = design.customPaper ?? CUSTOM_PAPER_DEFAULT
  const isInkCustom = !INKS.some(i => i.color.toLowerCase() === design.inkColor.toLowerCase())
  const sealUid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const initialLetter = sender.name.trim().slice(0, 1)
  const label = (s: StepId) => t('composer.step.' + s)
  const onSheet = step <= STEPS.indexOf('enclose')
  const drawing = id === 'write' && mode === 'draw'
  const optional = id === 'enclose'
  const cleanPaper = () => {
    drawRef.current?.clear()
    setCleaned(true)
    clearTimeout(cleanTimer.current)
    cleanTimer.current = window.setTimeout(() => setCleaned(false), 8000)
  }
  useEffect(() => { if (!drawState.empty) setCleaned(false) }, [drawState.empty])
  const undoClean = () => { drawRef.current?.undo(); setCleaned(false); clearTimeout(cleanTimer.current) }
  const cleanButton = cleaned
    ? <button type="button" className="lc-btn is-quiet lc-clean" onClick={undoClean}>{t('composer.clean.undo')}</button>
    : (drawing || !drawState.empty) && <button type="button" className="lc-btn is-quiet lc-clean" disabled={drawState.empty} onClick={cleanPaper}>{Icon.clear}<span>{t('composer.clean')}</span></button>

  // ---------- the choices of each step ----------
  const paperSwatch = (p: typeof PAPERS[number]) => (
    <Swatch key={p.id} named selected={paperBaseId(design.paperId) === p.id} label={t(p.nameKey)} onClick={() => patch({ paperId: paperIdFor(p, sender.name) })}><PaperThumb paper={p} width={84} /></Swatch>
  )
  const customSwatch = (
    <Swatch key="custom" named selected={design.paperId === 'custom'} label={t('composer.paper.custom')} onClick={() => patch({ paperId: 'custom', customPaper })}>
      <PaperThumb paper={resolvePaper({ paperId: 'custom', customPaper })} width={84} />
    </Swatch>
  )
  const emblemId = parseSealEmblem(design.envelope.sealEmblem).emblem
  const handText = recipient ? t('composer.hand.sample', { name: recipient.name.split(' ')[0] }) : t('composer.font.sample')
  const curFontScale = FONTS.find(f => f.id === design.fontId)?.scale
  const curInk = INKS.find(i => i.color.toLowerCase() === design.inkColor.toLowerCase())
  const curEnv = ENVELOPE_STYLES.find(e => e.id === design.envelope.styleId)
  const isEnvTinted = !!curEnv && curEnv.color.toLowerCase() !== design.envelope.color.toLowerCase()
  const curStamp = stampById(design.envelope.stampId)
  const curEmblem = SEAL_EMBLEMS.find(e => e.id === emblemId)
  const curWax = WAX_COLORS.find(w => w.color.toLowerCase() === design.envelope.sealColor.toLowerCase())

  const fontSize = (
    <div className="lc-field lc-range">
      <label htmlFor={sealUid + 'fs'}>{t('composer.font.size')}</label>
      <span className="lc-range-a" aria-hidden="true" style={{ fontFamily: m.family }}>a</span>
      <input id={sealUid + 'fs'} type="range" min={FONT_MIN} max={FONT_MAX} step={1} value={design.fontSize} onChange={e => patch({ fontSize: Number(e.target.value) })} />
      <span className="lc-range-A" aria-hidden="true" style={{ fontFamily: m.family }}>A</span>
    </div>
  )

  const choices: Record<StepId, ReactNode> = {
    paper: (
      <Drawers>
        {PAPER_FAMILIES.map(fam => {
          const list = PAPERS.filter(p => p.family === fam.id)
          return (
            <div key={fam.id} className="lc-drawer-row">
              <h4 className="lc-family-title"><span>{t(fam.nameKey)}</span><small>{list.length}</small></h4>
              <div className="lc-strip is-papers">{list.map(paperSwatch)}</div>
            </div>
          )
        })}
        <div className="lc-drawer-row">
          <h4 className="lc-family-title"><span>{t('composer.paperfam.custom')}</span><small>1</small></h4>
          <div className="lc-strip is-papers">{customSwatch}</div>
          {design.paperId === 'custom' && (
            <div className="lc-custom">
              <div className="lc-field">
                <label className="lc-color-well"><input type="color" value={customPaper.color} onChange={e => patch({ customPaper: { ...customPaper, color: e.target.value } })} /><span>{t('composer.paper.color')}</span></label>
              </div>
              <fieldset className="lc-choice">
                <legend>{t('composer.paper.pattern')}</legend>
                {(['plain', 'lined', 'grid', 'dots', 'laid'] as const).map(p => (
                  <button key={p} type="button" className="lc-chip" aria-pressed={customPaper.pattern === p} onClick={() => patch({ customPaper: { ...customPaper, pattern: p } })}>{t('composer.pattern.' + p)}</button>
                ))}
              </fieldset>
              <fieldset className="lc-choice">
                <legend>{t('composer.paper.edge')}</legend>
                {(['straight', 'deckle', 'scalloped'] as const).map(p => (
                  <button key={p} type="button" className="lc-chip" aria-pressed={customPaper.edge === p} onClick={() => patch({ customPaper: { ...customPaper, edge: p } })}>{t('composer.edge.' + p)}</button>
                ))}
              </fieldset>
            </div>
          )}
        </div>
      </Drawers>
    ),
    hand: (
      <>
        <div className="lc-handlist">
          {FONT_KINDS.map(kind => (
            <div key={kind} className="lc-handgroup">
              <h4 className="lc-family-title">{t('composer.fontkind.' + kind)}</h4>
              {FONTS.filter(f => f.kind === kind).map(f => (
                <button key={f.id} type="button" className={'lc-hand' + (design.fontId === f.id ? ' is-selected' : '')} aria-pressed={design.fontId === f.id} onClick={() => patch({ fontId: f.id })}>
                  <HandSample family={f.family} text={handText} maxSize={24 * f.scale} height={44} />
                  <span className="lc-hand-name">{f.name}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
        {fontSize}
      </>
    ),
    ink: (
      <>
        <div className="lc-inktry" style={{ color: design.inkColor }}>
          <HandSample family={m.family} text={handText} maxSize={30 * (curFontScale ?? 1)} height={52} />
          <span className="lc-inktry-name">{curInk ? t(curInk.nameKey) : t('composer.ink.custom')}</span>
        </div>
        <div className="lc-drops">
          {INKS.map(i => {
            const on = design.inkColor.toLowerCase() === i.color
            return (
              <button key={i.id} type="button" className={'lc-drop' + (on ? ' is-selected' : '')} aria-pressed={on} onClick={() => patch({ inkColor: i.color })}>
                <i style={{ background: i.color }} aria-hidden="true" />
                <span>{t(i.nameKey)}</span>
              </button>
            )
          })}
        </div>
        <label className={'lc-inkown' + (isInkCustom ? ' is-selected' : '')}>
          <span className="lc-inkown-well" style={isInkCustom ? { background: design.inkColor } : undefined} aria-hidden="true" />
          <input type="color" className="lc-visually-hidden" value={design.inkColor} onChange={e => patch({ inkColor: e.target.value })} />
          <span>{t('composer.ink.custom')}</span>
          <small>{t('composer.ink.any')}</small>
        </label>
      </>
    ),
    write: (
      <>
        <p className="lc-count">{wordCount}</p>
        <div className="lc-optional">
          <h4 className="lc-family-title">{t('composer.flow.handwriting')} <span className="lc-opt">{t('composer.flow.optional')}</span></h4>
          <p className="lc-hint">{t('composer.flow.handwriting.help')}</p>
          <div className="lc-seg" role="group" aria-label={t('composer.mode')}>
            <button type="button" aria-pressed={mode === 'type'} onClick={() => setMode('type')}>{Icon.type}<span>{t('composer.mode.type')}</span></button>
            <button type="button" aria-pressed={mode === 'draw'} onClick={() => setMode('draw')}>{Icon.pen}<span>{t('composer.mode.draw')}</span></button>
          </div>
          {!drawing && cleanButton}
        </div>
      </>
    ),
    enclose: (
      <>
        <input ref={fileRef} type="file" accept="image/*" className="lc-visually-hidden" onChange={onFile} tabIndex={-1} aria-hidden="true" />
        <div className="lc-encl">
          <p className="lc-encl-head"><span>{t('composer.enclose.in')}</span><span>{t('composer.enclose.count', { n: atts.length, max: MAX_ATTACHMENTS })}</span></p>
          <ul className="lc-encl-slots">
            {Array.from({ length: MAX_ATTACHMENTS }, (_, i) => {
              const a = atts[i]
              if (!a) return <li key={'e' + i} className="lc-encl-slot is-empty" aria-hidden="true" />
              const name = attName(a)
              return (
                <li key={a.id} className="lc-encl-slot">
                  <button type="button" className={'lc-encl-item' + (selAtt?.id === a.id ? ' is-selected' : '')} aria-pressed={selAtt?.id === a.id}
                    aria-label={t('composer.att.captionFor', { what: name })} onClick={() => setAttSel(a.id)}>
                    {a.kind === 'photo' ? <img className="is-photo" src={a.src} alt="" /> : <KeepsakeArt id={a.src} width={40} />}
                  </button>
                  <button type="button" className="lc-encl-x" onClick={() => removeAtt(a.id)} aria-label={t('composer.att.remove', { what: name })} title={t('composer.att.remove', { what: name })}>×</button>
                </li>
              )
            })}
          </ul>
          {selAtt && (
            <div className="lc-encl-edit">
              <input type="text" value={selAtt.caption ?? ''} maxLength={60} placeholder={t('composer.att.caption')} aria-label={t('composer.att.captionFor', { what: attName(selAtt) })}
                onChange={e => patchAtt(selAtt.id, { caption: e.target.value || undefined })} />
              {selAtt.kind === 'photo' && (
                <label className="lc-check"><input type="checkbox" checked={!!sepia[selAtt.id]} onChange={() => toggleSepia(selAtt)} /> {t('composer.att.sepia')}</label>
              )}
            </div>
          )}
        </div>
        <button type="button" className="lc-btn is-quiet lc-addphoto" disabled={full || busy} onClick={() => fileRef.current?.click()}>
          {busy ? t('composer.att.developing') : t('composer.att.addPhoto')}
        </button>
        {photoError && <p className="lc-hint is-error" role="alert">{t('composer.att.photoError')}</p>}
        {full && <p className="lc-hint is-error">{t('composer.att.full', { n: MAX_ATTACHMENTS })}</p>}
        {KEEP_GROUPS.map(g => (
          <div key={g.group} className="lc-keepgroup">
            <h4 className="lc-family-title">{t(g.nameKey)}</h4>
            {g.keepsakes.map(k => {
              const inside = atts.some(a => a.kind !== 'photo' && a.src === k.id)
              return (
                <button key={k.id} type="button" className={'lc-keep' + (inside ? ' is-in' : '')} aria-pressed={inside} disabled={full && !inside} onClick={() => toggleKeepsake(k.id)}>
                  <span className="lc-keep-art"><KeepsakeArt id={k.id} width={40} /></span>
                  <span className="lc-keep-name">{t(k.nameKey)}</span>
                  <span className="lc-keep-pill">{inside ? t('composer.enclose.added') : t('composer.enclose.add')}</span>
                </button>
              )
            })}
          </div>
        ))}
      </>
    ),
    envelope: (
      <>
        {ENVELOPE_FAMILIES.map(fam => (
          <div key={fam.id} className="lc-handgroup">
            <h4 className="lc-family-title">{t(fam.nameKey)}</h4>
            {ENVELOPE_STYLES.filter(s => s.family === fam.id).map(s => {
              const on = design.envelope.styleId === s.id
              return (
                <button key={s.id} type="button" className={'lc-envrow' + (on ? ' is-selected' : '')} aria-pressed={on} onClick={() => patchEnv({ styleId: s.id, color: s.color })}>
                  <span className="lc-envrow-art"><EnvelopeArt cheap design={{ ...design, envelope: { ...design.envelope, styleId: s.id, color: s.color } }} from={null} to={null} side="back" flap="open" headroom={142} /></span>
                  <span className="lc-envrow-name">{t(s.nameKey)}</span>
                  <small>{on ? t('composer.env.chosen') : ''}</small>
                </button>
              )
            })}
          </div>
        ))}
        <label className={'lc-inkown' + (isEnvTinted ? ' is-selected' : '')}>
          <span className="lc-inkown-well is-env" style={isEnvTinted ? { background: design.envelope.color } : undefined} aria-hidden="true" />
          <input type="color" className="lc-visually-hidden" value={design.envelope.color} onChange={e => patchEnv({ color: e.target.value })} />
          <span>{t('composer.env.own')}</span>
          <small>{t('composer.ink.any')}</small>
        </label>
      </>
    ),
    stamp: (
      <SeeAll open={all} onToggle={toggleAll} label={t('composer.flow.seeAll.stamp', { n: STAMPS.length })}
        row={<div className="lc-grid is-stamps lk-stamps lc-row">{withCurrent(CURATED_STAMPS, curStamp).map(s => (
          <Swatch key={s.id} selected={design.envelope.stampId === s.id} label={t(s.nameKey)} onClick={() => patchEnv({ stampId: s.id })} className={s.w > 64 ? 'is-wide' : undefined}>
            <Stamp id={s.id} width={s.w > 64 ? 50 : 46} flat />
          </Swatch>
        ))}</div>}>
        <StampPicker value={design.envelope.stampId} onChange={sid => patchEnv({ stampId: sid })} />
      </SeeAll>
    ),
    seal: (
      <SeeAll open={all} onToggle={toggleAll} label={t('composer.flow.seeAll.seal', { n: SEAL_EMBLEMS.length })}
        row={<>
          <h4 className="lc-family-title">{t('composer.flow.seal.wax')}</h4>
          <div className="lc-grid is-wax lc-row">{withCurrent(CURATED_WAX, curWax).map(w => (
            <Swatch key={w.id} selected={design.envelope.sealColor.toLowerCase() === w.color} label={t(w.nameKey)} onClick={() => patchEnv({ sealColor: w.color })}>
              <span className="lc-waxstick" style={{ background: waxSwatch(w) }} />
            </Swatch>
          ))}</div>
          <h4 className="lc-family-title">{t('composer.flow.seal.emblem')}</h4>
          <div className="lc-grid is-seals lc-row">{withCurrent(CURATED_EMBLEMS, curEmblem).map(e => (
            <Swatch key={e.id} selected={emblemId === e.id} label={t(e.nameKey)} onClick={() => patchEnv({ sealEmblem: withSealEmblem(design.envelope.sealEmblem, e.id) })}>
              <WaxSeal cheap color={design.envelope.sealColor} emblem={e.id} initial={initialLetter} uid={sealUid + 'q' + e.id} size={46} />
            </Swatch>
          ))}</div>
        </>}>
        <SealPicker emblem={design.envelope.sealEmblem} color={design.envelope.sealColor} initial={initialLetter} uid={sealUid} onChange={patchEnv} />
      </SeeAll>
    ),
    post: (
      <>
        <dl className="lc-summary">
          <div><dt>{t('composer.review.to')}</dt><dd>{recipient ? `${recipient.name}, ${recipient.place.name}` : '…'}</dd></div>
          <div><dt>{t('composer.review.from')}</dt><dd>{sender.name}, {sender.place.name}</dd></div>
          <div><dt>{t('composer.review.letter')}</dt><dd>{wordCount}{design.drawing ? ' · ' + t('composer.review.handwriting') : ''}</dd></div>
          <div><dt>{t('composer.review.enclosed')}</dt><dd>{atts.length ? atts.map(a => a.kind === 'photo' ? t('composer.att.photo') : t(keepsakeById(a.src)?.nameKey ?? 'composer.att.keepsake')).join(', ') : t('composer.review.nothing')}</dd></div>
        </dl>
        {isEmpty && <p className="lc-hint is-error" role="alert">{t('composer.review.empty')}</p>}
        <p className="lc-hint">{t('composer.review.note')}</p>
      </>
    ),
  }

  // a quiet shortcut back to an earlier step, under the preview
  const change = step >= 1 && step <= STEPS.indexOf('enclose') && id !== 'write' ? { to: 'paper' as StepId, key: 'composer.flow.change.paper' }
    : step > STEPS.indexOf('enclose') ? { to: 'write' as StepId, key: 'composer.flow.change.letter' } : null
  const under = (
    <div className="lc-desk-under">
      {id === 'write'
        ? <button type="button" className="lc-link is-light" onClick={() => setExtraH(h => h + PAGE_STEP)}>{t('composer.write.morePaper')}</button>
        : change ? <button type="button" className="lc-link is-light" onClick={() => go(STEPS.indexOf(change.to))}>{t(change.key)}</button> : <span />}
      <span className="lc-saved" aria-live="polite">{saved ? t('composer.saved') : ''}</span>
    </div>
  )

  // ---------- what lies on the leather pad ----------
  const sheet = (
    <div className="lc-desk-main">
      {drawing && (
        <div className="lc-encl" role="toolbar" aria-label={t('composer.tray')}>
          <PenTray tool={tool} pen={pen.tool} onTool={x => { if (x === 'eraser') setErasing(true); else { setErasing(false); pen.setTool(x) } }}
            size={pen.size} onSize={pen.setSize} inkColor={design.inkColor}
            canUndo={drawState.canUndo} canRedo={drawState.canRedo} empty={drawState.empty}
            onUndo={() => drawRef.current?.undo()} onRedo={() => drawRef.current?.redo()} onClear={() => drawRef.current?.clear()} />
          {cleanButton}
          <button type="button" className="lc-btn is-quiet lc-tray-done" onClick={() => setMode('type')}>{Icon.type}<span>{t('composer.mode.type')}</span></button>
        </div>
      )}
      {drawing && <p className="lc-desk-note">{t('composer.draw.hint')}</p>}
      <div className="dk-pad">
        <div className="lc-desk-sheet">
          <DeskSheet sample={(id === 'paper' || id === 'hand' || id === 'ink') && !design.text.trim()} design={design} update={update} drawing={drawing} tool={tool} size={pen.size} extraH={extraH} drawRef={drawRef} onDrawState={setDrawState} recipient={recipient} />
        </div>
        {atts.length > 0 && (id === 'enclose' || id === 'write') && (
          <ul className="lc-desk-atts" aria-label={t('composer.att.title')}>
            {atts.map(a => <li key={a.id}><AttachmentCard att={a} family={m.family} ink={design.inkColor} /></li>)}
          </ul>
        )}
      </div>
      {under}
    </div>
  )
  const envelopes = (
    <div className="lc-desk-main">
      <div className="dk-pad">
        <div className={'lc-envstage is-' + id}>
          {(id === 'envelope' || id === 'stamp') && (
            <figure className="lc-envfig">
              <div className="lc-env is-lg"><EnvelopeArt design={design} from={sender} to={recipient} side="front" title={t('composer.envelope.front')} /></div>
              <figcaption>{t('composer.envelope.front')}</figcaption>
            </figure>
          )}
          {(id === 'envelope' || id === 'seal') && (
            <figure className="lc-envfig">
              <div className="lc-env is-lg"><EnvelopeArt design={design} from={sender} to={recipient} side="back" seal={id === 'seal' ? 'pressed' : 'none'} title={t('composer.envelope.back')} /></div>
              <figcaption>{t('composer.envelope.back')}</figcaption>
            </figure>
          )}
        </div>
      </div>
      {under}
    </div>
  )
  const post = (
    <div className="lc-desk-main is-review">
      <SealingStep design={design} sender={sender} recipient={recipient} disabled={isEmpty} onSealed={onSealed} />
      {under}
    </div>
  )
  const next = step < LAST ? STEPS[step + 1] : null

  return (
    <div className={'lc-composer ' + (room === 'css' ? 'dk-root' : 'rm-root')} data-step={id} data-lit={lit ? 'true' : 'false'} data-room={room} ref={topRef} style={tex}>
      {room === 'css'
        ? <div className="dk-light" aria-hidden="true" />
        : <Room rootRef={topRef} lit={lit} onLit={setLit} paperColor={m.paper.color} envelopeColor={design.envelope.color} waxColor={design.envelope.sealColor}
            paused={id === 'post'} onSeated={onSeated} onFail={onRoomFail} />}
      <header className="lc-head">
        <div className="lc-head-title">
          <h2>{recipient ? t('composer.title.to', { name: recipient.name }) : t('composer.title')}</h2>
          <p>{recipient ? t('composer.subtitle.to', { from: sender.place.name, to: recipient.place.name }) : t('composer.subtitle')}</p>
        </div>
        <button type="button" className="lc-btn is-ghost lc-cancel" onClick={onCancel}>{t('composer.cancel')}</button>
      </header>

      {room === 'css' && <DeskShelf step={id} lit={lit} onLit={setLit} inkColor={design.inkColor} paperColor={m.paper.color} envelopeColor={design.envelope.color}
        waxColor={design.envelope.sealColor} fontFamily={m.family} enclosed={atts.length} />}

      <div className="lc-desk">
        {onSheet ? sheet : id === 'post' ? post : envelopes}
        <section className="lc-panel" ref={panelRef} aria-labelledby={sealUid + 'ph'}>
          <h3 className="lc-panel-head" id={sealUid + 'ph'} ref={panelHead} tabIndex={-1}>
            {t('composer.flow.q.' + id)}
            {optional && <span className="lc-opt">{t('composer.flow.optional')}</span>}
          </h3>
          <p className="lc-panel-lead">{id === 'enclose' ? t('composer.flow.help.enclose', { n: MAX_ATTACHMENTS }) : t('composer.flow.help.' + id)}</p>
          <div className="lc-panel-body">{choices[id]}</div>
        </section>
      </div>

      <footer className="lc-foot" ref={footRef}>
        <p className="lc-where">
          <span className="lc-dots" aria-hidden="true">
            {STEPS.map((s, i) => <i key={s} className={i === step ? 'is-now' : i < maxReached || i < step ? 'is-done' : ''} />)}
          </span>
          <span>{t('composer.progress', { n: step + 1, total: STEPS.length })} · <b>{label(id)}</b></span>
        </p>
        {step > 0
          ? <button type="button" className="lc-btn is-ghost lc-back" onClick={() => go(step - 1)}><span aria-hidden="true">{'‹\u00a0'}</span>{t('composer.flow.back')}</button>
          : <span className="lc-back" />}
        {next
          ? <button type="button" className="lc-btn is-primary lc-next" onClick={() => go(step + 1)}>{t('composer.flow.next.' + next)}<span aria-hidden="true">{'\u00a0›'}</span></button>
          : <button type="button" className="lc-btn is-primary lc-next" disabled={!sealed || isEmpty} onClick={finish}>{t('composer.flow.post')}</button>}
      </footer>
    </div>
  )
}
