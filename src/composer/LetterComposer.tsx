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
import { STAMPS } from './stamps'
import { WAX_COLORS } from './seals'
import { KeepsakeArt, keepsakeById } from './keepsakes'
import { KeepsakePicker, SealPicker, StampPicker } from './catalog/pickers'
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
import { BlotRun, DeskClutter, DeskShelf, STEPS } from './desk/Desk'
import type { StepId } from './desk/Desk'
import { useDeskTextures } from './desk/textures'

export const MAX_ATTACHMENTS = 4
const FONT_MIN = 18, FONT_MAX = 36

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

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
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

function InkBottle({ color }: { color: string }) {
  return (
    <svg width="34" height="42" viewBox="0 0 36 44" aria-hidden="true">
      <rect x="12" y="1.5" width="12" height="7.5" rx="1.5" fill="#3b2a1c" />
      <path d="M10.5 9 h15 v4 l6.5 5.5 v22 a2 2 0 0 1 -2 2 h-24 a2 2 0 0 1 -2 -2 v-22 l6.5 -5.5z" fill="rgba(255,255,255,.5)" stroke="#5b4a3a" strokeWidth="1" />
      <path d="M5.2 22 h25.6 v17.6 a1.6 1.6 0 0 1 -1.6 1.6 h-22.4 a1.6 1.6 0 0 1 -1.6 -1.6z" fill={color} />
      <rect x="10" y="26.5" width="16" height="9.5" fill="#f3e8d0" stroke="rgba(0,0,0,.25)" strokeWidth=".5" />
      <path d="M12.5 30 h11 M12.5 33 h7" stroke={color} strokeWidth="1" />
      <path d="M8 21 v17" stroke="#fff" strokeWidth="1.4" opacity=".45" strokeLinecap="round" />
    </svg>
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
  update: (fn: (d: LetterDesign) => LetterDesign) => void
  drawing: boolean
  tool: ToolId | 'eraser'
  size: number
  extraH: number
  drawRef: RefObject<DrawingHandle | null>
  onDrawState: (s: DrawingState) => void
  recipient: User | null
}

function DeskSheet({ design, update, drawing, tool, size, extraH, drawRef, onDrawState, recipient }: SheetProps) {
  const t = useT()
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
        <div ref={mirror} className="lc-ink-text lc-mirror" aria-hidden="true" style={m.textStyle}>{design.text}{'​'}</div>
        <textarea
          className="lc-ink-text lc-ink-input"
          style={{ ...m.textStyle, height: height - m.top - 20 }}
          value={design.text}
          onChange={e => { const text = e.target.value; update(d => ({ ...d, text })) }}
          placeholder={t('composer.write.placeholder', { name: recipient?.name.split(' ')[0] ?? '…' })}
          aria-label={t('composer.write.textLabel')}
          spellCheck={false} autoCapitalize="sentences" tabIndex={drawing ? -1 : 0}
        />
        <DrawingCanvas ref={drawRef} height={height} active={drawing} tool={tool} color={design.inkColor} size={size} base={base}
          blend={m.darkPaper ? 'normal' : 'multiply'} label={t('composer.draw.canvasLabel')} onChange={onDraw} onState={onDrawState} />
      </PaperSheet>
    </SheetStage>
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
  const pen = usePenPrefs()
  const [erasing, setErasing] = useState(false)
  const tool: ToolId | 'eraser' = erasing ? 'eraser' : pen.tool
  const [extraH, setExtraH] = useState(0)
  const [drawState, setDrawState] = useState<DrawingState>({ canUndo: false, canRedo: false, empty: !design.drawing })
  const [saved, setSaved] = useState(!!draft)
  const [busy, setBusy] = useState(false)
  const [photoError, setPhotoError] = useState(false)
  const [lit, setLitState] = useState(() => store.get<boolean>(LIT_KEY) ?? true)
  const setLit = (v: boolean) => { setLitState(v); store.set(LIT_KEY, v) }
  const [blots, setBlots] = useState(0)
  const [blotting, setBlotting] = useState(false)
  const blotTimer = useRef(0)
  useEffect(() => () => clearTimeout(blotTimer.current), [])
  const tex = useDeskTextures()
  const drawRef = useRef<DrawingHandle | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const topRef = useRef<HTMLDivElement>(null)
  const panelHead = useRef<HTMLHeadingElement>(null)
  const latest = useRef({ design, originals, sepia })
  latest.current = { design, originals, sepia }
  const done = useRef(false)
  // the last step: true once the sealing ceremony has run and the wax has set
  const [sealed, setSealed] = useState(false)
  const reviewActions = useRef<HTMLDivElement>(null)
  const onSealed = useCallback(() => {
    setSealed(true)
    window.setTimeout(() => reviewActions.current?.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }), 1100)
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
    if (STEPS[n] !== 'write') { setMode('type'); setErasing(false) }
    requestAnimationFrame(() => {
      const el = topRef.current
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' })
      if (focus) panelHead.current?.focus({ preventScroll: true })
    })
  }
  const goId = (id: StepId, opts?: { draw?: boolean }) => {
    go(STEPS.indexOf(id), false)
    if (opts?.draw) setMode('draw')
  }
  const blot = () => {
    setBlots(n => n + 1)
    setBlotting(true)
    clearTimeout(blotTimer.current)
    blotTimer.current = window.setTimeout(() => setBlotting(false), 1900)
  }

  // attachments
  const atts = design.attachments
  const full = atts.length >= MAX_ATTACHMENTS
  const addKeepsake = (id: string) => {
    const k = keepsakeById(id)
    if (!k || full) return
    update(d => d.attachments.length >= MAX_ATTACHMENTS ? d : { ...d, attachments: [...d.attachments, { id: uid(), kind: k.kind, src: id }] })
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
    } catch { setPhotoError(true) } finally { setBusy(false) }
  }
  const patchAtt = (id: string, p: Partial<Attachment>) => update(d => ({ ...d, attachments: d.attachments.map(a => a.id === id ? { ...a, ...p } : a) }))
  const removeAtt = (id: string) => {
    update(d => ({ ...d, attachments: d.attachments.filter(a => a.id !== id) }))
    setOriginals(o => { const n = { ...o }; delete n[id]; return n })
    setSepia(o => { const n = { ...o }; delete n[id]; return n })
  }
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
  const isEmpty = words === 0 && !design.drawing && atts.length === 0
  const id = STEPS[step]
  const customPaper = design.customPaper ?? CUSTOM_PAPER_DEFAULT
  const isInkCustom = !INKS.some(i => i.color.toLowerCase() === design.inkColor.toLowerCase())
  const sealUid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const initialLetter = sender.name.trim().slice(0, 1)
  const label = (s: StepId) => t('composer.step.' + s)
  const onSheet = step <= STEPS.indexOf('enclose')
  const drawing = id === 'write' && mode === 'draw'

  // ---------- the choices of each step ----------
  const choices: Record<StepId, ReactNode> = {
    paper: (
      <>
        {PAPER_FAMILIES.map(fam => (
          <div key={fam.id} className="lc-family">
            <h4 className="lc-family-title">{t(fam.nameKey)}</h4>
            <div className="lc-grid is-papers">
              {PAPERS.filter(p => p.family === fam.id).map(p => (
                <Swatch key={p.id} named selected={paperBaseId(design.paperId) === p.id} label={t(p.nameKey)} onClick={() => patch({ paperId: paperIdFor(p, sender.name) })}><PaperThumb paper={p} /></Swatch>
              ))}
            </div>
          </div>
        ))}
        <div className="lc-family">
          <h4 className="lc-family-title">{t('composer.paperfam.custom')}</h4>
          <div className="lc-grid is-papers">
            <Swatch named selected={design.paperId === 'custom'} label={t('composer.paper.custom')} onClick={() => patch({ paperId: 'custom', customPaper })}>
              <PaperThumb paper={resolvePaper({ paperId: 'custom', customPaper })} />
            </Swatch>
          </div>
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
      </>
    ),
    hand: (
      <>
        <div className="lc-grid is-fonts">
          {FONTS.map(f => (
            <Swatch key={f.id} selected={design.fontId === f.id} label={`${f.name} (${t(f.kindKey)})`} onClick={() => patch({ fontId: f.id })} className="lc-fontcard">
              <span className="lc-fontcard-sample" style={{ fontFamily: f.family, fontSize: 21 * f.scale }}>{t('composer.font.sample')}</span>
              <span className="lc-swatch-name">{f.name}</span>
            </Swatch>
          ))}
        </div>
        <div className="lc-field lc-range">
          <label htmlFor={sealUid + 'fs'}>{t('composer.font.size')}</label>
          <span className="lc-range-a" aria-hidden="true" style={{ fontFamily: m.family }}>a</span>
          <input id={sealUid + 'fs'} type="range" min={FONT_MIN} max={FONT_MAX} step={1} value={design.fontSize} onChange={e => patch({ fontSize: Number(e.target.value) })} />
          <span className="lc-range-A" aria-hidden="true" style={{ fontFamily: m.family }}>A</span>
        </div>
      </>
    ),
    ink: (
      <div className="lc-grid is-inks">
        {INKS.map(i => (
          <Swatch key={i.id} named selected={design.inkColor.toLowerCase() === i.color} label={t(i.nameKey)} onClick={() => patch({ inkColor: i.color })}><InkBottle color={i.color} /></Swatch>
        ))}
        <label className={'lc-swatch lc-inkmix' + (isInkCustom ? ' is-selected' : '')}>
          <InkBottle color={design.inkColor} />
          <input type="color" value={design.inkColor} onChange={e => patch({ inkColor: e.target.value })} aria-label={t('composer.ink.custom')} />
          <span className="lc-swatch-name">{t('composer.ink.custom')}</span>
        </label>
      </div>
    ),
    write: (
      <>
        <p className="lc-hint">{t('composer.write.typeHint')}</p>
        <p className="lc-hint">{t('composer.write.byHand')}</p>
        <p className="lc-count">{t(words === 1 ? 'composer.words.one' : 'composer.words', { n: words })}</p>
      </>
    ),
    enclose: (
      <>
        <p className={'lc-hint' + (full ? ' is-error' : '')}>{full ? t('composer.att.full', { n: MAX_ATTACHMENTS }) : t('composer.att.hint', { n: MAX_ATTACHMENTS })} ({atts.length}/{MAX_ATTACHMENTS})</p>
        <KeepsakePicker onPick={addKeepsake} disabled={full} />
        <input ref={fileRef} type="file" accept="image/*" className="lc-visually-hidden" onChange={onFile} tabIndex={-1} aria-hidden="true" />
        <button type="button" className="lc-btn is-quiet lc-addphoto" disabled={full || busy} onClick={() => fileRef.current?.click()}>
          {busy ? t('composer.att.developing') : t('composer.att.addPhoto')}
        </button>
        {photoError && <p className="lc-hint is-error" role="alert">{t('composer.att.photoError')}</p>}
        <h4 className="lc-family-title">{t('composer.enclose.laid')}</h4>
        {atts.length === 0 ? <p className="lc-hint">{t('composer.enclose.none')}</p> : (
          <ul className="lc-attlist">
            {atts.map(a => {
              const name = a.kind === 'photo' ? t('composer.att.photo') : t(keepsakeById(a.src)?.nameKey ?? 'composer.att.keepsake')
              return (
                <li key={a.id}>
                  <span className="lc-attlist-thumb">{a.kind === 'photo' ? <img src={a.src} alt="" /> : <KeepsakeArt id={a.src} width={30} />}</span>
                  <span className="lc-attlist-main">
                    <span className="lc-attlist-name">{name}</span>
                    <input type="text" value={a.caption ?? ''} maxLength={60} placeholder={t('composer.att.caption')} aria-label={t('composer.att.captionFor', { what: name })}
                      onChange={e => patchAtt(a.id, { caption: e.target.value || undefined })} />
                    {a.kind === 'photo' && (
                      <label className="lc-check"><input type="checkbox" checked={!!sepia[a.id]} onChange={() => toggleSepia(a)} /> {t('composer.att.sepia')}</label>
                    )}
                  </span>
                  <button type="button" className="lc-iconbtn" onClick={() => removeAtt(a.id)} aria-label={t('composer.att.remove', { what: name })} title={t('composer.att.remove', { what: name })}>{Icon.clear}</button>
                </li>
              )
            })}
          </ul>
        )}
      </>
    ),
    envelope: (
      <>
        {ENVELOPE_FAMILIES.map(fam => (
          <div key={fam.id} className="lc-family">
            <h4 className="lc-family-title">{t(fam.nameKey)}</h4>
            <div className="lc-grid is-envs">
              {ENVELOPE_STYLES.filter(s => s.family === fam.id).map(s => (
                <Swatch key={s.id} named selected={design.envelope.styleId === s.id} label={t(s.nameKey)} onClick={() => patchEnv({ styleId: s.id, color: s.color })}>
                  <span className="lc-envthumb"><EnvelopeArt cheap design={{ ...design, envelope: { ...design.envelope, styleId: s.id, color: s.color } }} from={null} to={null} side="back" flap="open" headroom={142} /></span>
                </Swatch>
              ))}
            </div>
          </div>
        ))}
        <div className="lc-field">
          <label className="lc-color-well"><input type="color" value={design.envelope.color} onChange={e => patchEnv({ color: e.target.value })} /><span>{t('composer.env.color')}</span></label>
        </div>
      </>
    ),
    stamp: <StampPicker value={design.envelope.stampId} onChange={sid => patchEnv({ stampId: sid })} />,
    seal: <SealPicker emblem={design.envelope.sealEmblem} color={design.envelope.sealColor} initial={initialLetter} uid={sealUid} onChange={patchEnv} />,
    post: null,
  }

  // ---------- what lies on the leather pad ----------
  const sheet = (
    <div className="lc-desk-main">
      {id === 'write' && (
        <div className="lc-tray" role="toolbar" aria-label={t('composer.tray')}>
          <div className="lc-seg" role="group" aria-label={t('composer.mode')}>
            <button type="button" aria-pressed={mode === 'type'} onClick={() => setMode('type')}>{Icon.type}<span>{t('composer.mode.type')}</span></button>
            <button type="button" aria-pressed={mode === 'draw'} onClick={() => setMode('draw')}>{Icon.pen}<span>{t('composer.mode.draw')}</span></button>
          </div>
          {mode === 'draw' && (
            <>
              <PenTray tool={tool} pen={pen.tool} onTool={x => { if (x === 'eraser') setErasing(true); else { setErasing(false); pen.setTool(x) } }}
                size={pen.size} onSize={pen.setSize} inkColor={design.inkColor}
                canUndo={drawState.canUndo} canRedo={drawState.canRedo} empty={drawState.empty}
                onUndo={() => drawRef.current?.undo()} onRedo={() => drawRef.current?.redo()} onClear={() => drawRef.current?.clear()} />
            </>
          )}
          <span className="lc-tray-count">{t(words === 1 ? 'composer.words.one' : 'composer.words', { n: words })}</span>
        </div>
      )}
      {drawing && <p className="lc-desk-note">{t('composer.draw.hint')}</p>}
      <div className="dk-pad">
        <div className={'lc-desk-sheet' + (blotting ? ' is-blotted' : '')}>
          <DeskSheet design={design} update={update} drawing={drawing} tool={tool} size={pen.size} extraH={extraH} drawRef={drawRef} onDrawState={setDrawState} recipient={recipient} />
          {blotting && !reduced() && <BlotRun key={blots} color={design.inkColor} />}
        </div>
        {atts.length > 0 && (id === 'enclose' || id === 'write') && (
          <ul className="lc-desk-atts" aria-label={t('composer.att.title')}>
            {atts.map(a => <li key={a.id}><AttachmentCard att={a} family={m.family} ink={design.inkColor} /></li>)}
          </ul>
        )}
      </div>
      <div className="lc-desk-under">
        <button type="button" className="lc-link is-light" onClick={() => setExtraH(h => h + PAGE_STEP)}>{t('composer.write.morePaper')}</button>
        <span className="lc-saved" aria-live="polite">{saved ? t('composer.saved') : ''}</span>
      </div>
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
      <div className="lc-desk-under"><span /><span className="lc-saved" aria-live="polite">{saved ? t('composer.saved') : ''}</span></div>
    </div>
  )
  const post = (
    <div className="lc-desk-main is-review">
      <SealingStep design={design} sender={sender} recipient={recipient} disabled={isEmpty} onSealed={onSealed} />
      <div className="lc-review-card">
        <h3>{t('composer.review.title')}</h3>
        <dl>
          <div><dt>{t('composer.review.to')}</dt><dd>{recipient ? `${recipient.name}, ${recipient.place.name}` : '…'}</dd></div>
          <div><dt>{t('composer.review.from')}</dt><dd>{sender.name}, {sender.place.name}</dd></div>
          <div><dt>{t('composer.review.letter')}</dt><dd>{t(words === 1 ? 'composer.words.one' : 'composer.words', { n: words })}{design.drawing ? ' · ' + t('composer.review.handwriting') : ''}</dd></div>
          <div><dt>{t('composer.review.enclosed')}</dt><dd>{atts.length ? atts.map(a => a.kind === 'photo' ? t('composer.att.photo') : t(keepsakeById(a.src)?.nameKey ?? 'composer.att.keepsake')).join(', ') : t('composer.review.nothing')}</dd></div>
        </dl>
        {isEmpty && <p className="lc-hint is-error" role="alert">{t('composer.review.empty')}</p>}
        <p className="lc-hint">{t('composer.review.note')}</p>
        <div className="lc-review-actions" ref={reviewActions}>
          <button type="button" className="lc-btn is-quiet" onClick={() => go(STEPS.indexOf('write'))}>{t('composer.review.back')}</button>
          {sealed && <button type="button" className="lc-btn is-primary" disabled={isEmpty} onClick={finish}>{t('composer.seal3d.post')}</button>}
        </div>
      </div>
    </div>
  )

  return (
    <div className="lc-composer dk-root" data-step={id} data-lit={lit ? 'true' : 'false'} ref={topRef} style={tex}>
      <div className="dk-light" aria-hidden="true" />
      <header className="lc-head">
        <div className="lc-head-title">
          <h2>{recipient ? t('composer.title.to', { name: recipient.name }) : t('composer.title')}</h2>
          <p>{recipient ? t('composer.subtitle.to', { from: sender.place.name, to: recipient.place.name }) : t('composer.subtitle')}</p>
        </div>
        <button type="button" className="lc-btn is-ghost lc-cancel" onClick={onCancel}>{t('composer.cancel')}</button>
      </header>

      <nav className="lc-progress" aria-label={t('composer.steps')}>
        <ol>
          {STEPS.map((s, i) => {
            const reached = i <= maxReached
            return (
              <li key={s} className={(i === step ? 'is-current' : '') + (i < maxReached || (i < step) ? ' is-done' : '')}>
                <button type="button" className="lc-pstep" aria-current={i === step ? 'step' : undefined} disabled={!reached}
                  aria-label={`${i + 1}. ${label(s)}${i < maxReached && i !== step ? ', ' + t('composer.progress.done') : ''}`} onClick={() => go(i)}>
                  <span className="lc-pstep-n" aria-hidden="true">{i < maxReached && i !== step ? Icon.check : i + 1}</span>
                  <span className="lc-pstep-label" aria-hidden="true">{label(s)}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <p className="lc-progress-now" aria-hidden="true">{t('composer.progress', { n: step + 1, total: STEPS.length })} · <b>{label(id)}</b></p>
      </nav>

      <DeskShelf step={id} onGo={goId} lit={lit} onLit={setLit} inkColor={design.inkColor} paperColor={m.paper.color} envelopeColor={design.envelope.color}
        waxColor={design.envelope.sealColor} fontFamily={m.family} enclosed={atts.length} blots={blots} onBlot={blot} />
      <span className="lc-visually-hidden" aria-live="polite">{blotting ? t('composer.desk.blotted') : ''}</span>

      <div className="lc-desk">
        <DeskClutter />
        {onSheet ? sheet : id === 'post' ? post : envelopes}
        {id !== 'post' && (
          <section className="lc-panel" aria-labelledby={sealUid + 'ph'}>
            <h3 className="lc-panel-head" id={sealUid + 'ph'} ref={panelHead} tabIndex={-1}>
              <span className="lc-panel-n" aria-hidden="true">{step + 1}</span>{label(id)}
            </h3>
            <p className="lc-panel-lead">{t('composer.lead.' + id)}</p>
            <div className="lc-panel-body">{choices[id]}</div>
          </section>
        )}
        {id === 'post' && <h3 className="lc-visually-hidden" ref={panelHead} tabIndex={-1}>{label(id)}</h3>}
      </div>

      <footer className="lc-foot">
        {step > 0 ? <button type="button" className="lc-btn is-ghost" onClick={() => go(step - 1)}>‹ <span className="lc-foot-long">{t('composer.back', { step: label(STEPS[step - 1]) })}</span></button> : <span />}
        {step < LAST && <button type="button" className="lc-btn is-primary" onClick={() => go(step + 1)}>{t('composer.next', { step: label(STEPS[step + 1]) })} ›</button>}
      </footer>
    </div>
  )
}
