import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { ChangeEvent, ReactNode, RefObject } from 'react'
import type { Attachment, LetterDesign, User } from '../types'
import { useT } from '../lib/i18n'
import './strings'
import './composer.css'
import { MARGIN_BOTTOM, PAGE_H, PAGE_STEP, hash, quantizeHeight, uid } from './geometry'
import { CUSTOM_PAPER_DEFAULT, PAPERS, PaperSheet, PaperThumb, resolvePaper } from './papers'
import { INKS } from './inks'
import { FONTS } from './fonts'
import { STAMPS, Stamp } from './stamps'
import { SEAL_EMBLEMS, WAX_COLORS, WaxSeal } from './seals'
import { KEEPSAKES, KeepsakeArt, keepsakeById } from './keepsakes'
import { ENVELOPE_STYLES, EnvelopeArt } from './envelopes'
import { AttachmentCard, SheetStage, useTextMetrics } from './sheet'
import { DrawingCanvas } from './DrawingCanvas'
import type { DrawingHandle, DrawingState } from './DrawingCanvas'
import { clearDraft, loadDraft, saveDraft } from './draft'
import type { Draft } from './draft'
import { fileToPhoto, sepiaPhoto } from './photo'

export const MAX_ATTACHMENTS = 4
const FONT_MIN = 18, FONT_MAX = 36
const NIBS = [1.4, 2.4, 3.8, 6]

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
const wide = () => typeof matchMedia !== 'undefined' && matchMedia('(min-width: 900px)').matches
const countWords = (s: string) => { const m = s.trim().match(/\S+/g); return m ? m.length : 0 }

/** The writing desk: paper, writing, envelope and seal, review. */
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
function Drawer({ title, children, open: initialOpen = true, note }: { title: string; children: ReactNode; open?: boolean; note?: ReactNode }) {
  const [open, setOpen] = useState(initialOpen)
  const id = useId()
  return (
    <section className={'lc-drawer' + (open ? ' is-open' : '')}>
      <h3 className="lc-drawer-head">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(o => !o)}>
          <span className="lc-drawer-plate">{title}</span>
          {note != null && <span className="lc-drawer-note">{note}</span>}
          <span className="lc-drawer-knob" aria-hidden="true" />
        </button>
      </h3>
      <div id={id} className="lc-drawer-body" hidden={!open}>{children}</div>
    </section>
  )
}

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
  eraser: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8.6 19.4 L3.4 14.2 a1.6 1.6 0 0 1 0 -2.2 L12 3.4 a1.6 1.6 0 0 1 2.2 0 l6.4 6.4 a1.6 1.6 0 0 1 0 2.2 l-7.4 7.4 Z M7.4 8 l8.6 8.6 M8.6 19.4 H21" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  undo: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 5 L3.5 9.5 L8 14 M4 9.5 h9.5 a6 6 0 0 1 0 12 H9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  redo: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M16 5 L20.5 9.5 L16 14 M20 9.5 h-9.5 a6 6 0 0 0 0 12 H15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  clear: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 7 h14 M9.5 7 V4.5 h5 V7 M7 7 l1 13 h8 l1 -13 M10.5 10.5 v6 M13.5 10.5 v6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
}

// ---------- the sheet being written ----------
interface DeskProps {
  design: LetterDesign
  update: (fn: (d: LetterDesign) => LetterDesign) => void
  drawing: boolean
  tool: 'pen' | 'eraser'
  nib: number
  extraH: number
  drawRef: RefObject<DrawingHandle | null>
  onDrawState: (s: DrawingState) => void
  recipient: User | null
}

function DeskSheet({ design, update, drawing, tool, nib, extraH, drawRef, onDrawState, recipient }: DeskProps) {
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
        <DrawingCanvas ref={drawRef} height={height} active={drawing} tool={tool} color={design.inkColor} nib={nib} base={base}
          blend={m.darkPaper ? 'normal' : 'multiply'} label={t('composer.draw.canvasLabel')} onChange={onDraw} onState={onDrawState} />
      </PaperSheet>
    </SheetStage>
  )
}

// ---------- folding, slipping in, sealing ----------
function SealingScene({ design, sender, recipient }: { design: LetterDesign; sender: User; recipient: User | null }) {
  const t = useT()
  const [run, setRun] = useState(0)
  const [stage, setStage] = useState(() => (reduced() ? 5 : 0))
  useEffect(() => {
    if (reduced()) { setStage(5); return }
    setStage(0)
    const ids = [[900, 1], [1800, 2], [2700, 3], [3500, 4], [4700, 5]].map(([ms, s]) => window.setTimeout(() => setStage(s), ms))
    return () => ids.forEach(clearTimeout)
  }, [run])
  const caption = ['composer.review.anim.fold', 'composer.review.anim.fold', 'composer.review.anim.slip', 'composer.review.anim.close', 'composer.review.anim.seal', 'composer.review.anim.done'][stage]
  return (
    <div className="lc-sealing" data-stage={stage}>
      {stage < 5 ? (
        <div className="lc-sealing-stage">
          <EnvelopeArt design={design} from={sender} to={recipient} side="back" headroom={236}
            flap={stage >= 3 ? 'closed' : 'open'} letter={stage === 0 ? 'flat' : stage === 1 ? 'out' : 'in'} seal={stage >= 4 ? 'pressed' : 'none'} />
        </div>
      ) : (
        <div className="lc-sealing-done">
          <div className="lc-env is-md"><EnvelopeArt design={design} from={sender} to={recipient} side="front" title={t('composer.envelope.front')} /></div>
          <div className="lc-env is-md"><EnvelopeArt design={design} from={sender} to={recipient} side="back" seal="pressed" title={t('composer.envelope.back')} /></div>
        </div>
      )}
      <p className="lc-sealing-caption" aria-live="polite">{t(caption)}</p>
      {stage === 5 && !reduced() && <button type="button" className="lc-link is-light" onClick={() => setRun(r => r + 1)}>{t('composer.review.replay')}</button>}
    </div>
  )
}

// ---------- the composer proper ----------
function Composer({ sender, recipient, initial, onDone, onCancel, draft }: LetterComposerProps & { draft: Draft | null }) {
  const t = useT()
  const [design, setDesign] = useState<LetterDesign>(() => normalize(draft?.design ?? initial ?? defaultDesign(sender), sender))
  const [originals, setOriginals] = useState<Record<string, string>>(() => draft?.originals ?? {})
  const [sepia, setSepia] = useState<Record<string, boolean>>(() => draft?.sepia ?? {})
  const [step, setStep] = useState(0)
  const [mode, setMode] = useState<'type' | 'draw'>('type')
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen')
  const [nib, setNib] = useState(NIBS[1])
  const [extraH, setExtraH] = useState(0)
  const [drawState, setDrawState] = useState<DrawingState>({ canUndo: false, canRedo: false, empty: !design.drawing })
  const [saved, setSaved] = useState(!!draft)
  const [busy, setBusy] = useState(false)
  const [photoError, setPhotoError] = useState(false)
  const [openWide] = useState(wide)
  const drawRef = useRef<DrawingHandle | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const topRef = useRef<HTMLDivElement>(null)
  const latest = useRef({ design, originals, sepia })
  latest.current = { design, originals, sepia }
  const done = useRef(false)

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

  const go = (s: number) => {
    setStep(Math.max(0, Math.min(3, s)))
    if (s !== 1) setMode('type')
    requestAnimationFrame(() => {
      const el = topRef.current
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' })
    })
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
    const d = latest.current.design
    clearDraft(sender.id, recipient?.id ?? null).finally(() => onDone(d))
  }

  const m = useTextMetrics(design)
  const words = countWords(design.text)
  const isEmpty = words === 0 && !design.drawing && atts.length === 0
  const steps = ['paper', 'write', 'envelope', 'review'] as const
  const customPaper = design.customPaper ?? CUSTOM_PAPER_DEFAULT
  const isInkCustom = !INKS.some(i => i.color.toLowerCase() === design.inkColor.toLowerCase())
  const isWaxCustom = !WAX_COLORS.some(w => w.color.toLowerCase() === design.envelope.sealColor.toLowerCase())
  const sealUid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const initialLetter = sender.name.trim().slice(0, 1)

  const paperDrawers = (
    <>
      <Drawer key="paper" title={t('composer.paper.title')}>
        <div className="lc-grid is-papers">
          {PAPERS.map(p => (
            <Swatch key={p.id} named selected={design.paperId === p.id} label={t(p.nameKey)} onClick={() => patch({ paperId: p.id })}><PaperThumb paper={p} /></Swatch>
          ))}
          <Swatch named selected={design.paperId === 'custom'} label={t('composer.paper.custom')} onClick={() => patch({ paperId: 'custom', customPaper })}>
            <PaperThumb paper={resolvePaper({ paperId: 'custom', customPaper })} />
          </Swatch>
        </div>
      </Drawer>
      {design.paperId === 'custom' && (
        <Drawer key="custom" title={t('composer.paper.customTitle')}>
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
        </Drawer>
      )}
    </>
  )

  const writeDrawers = (
    <>
      <Drawer key="font" title={t('composer.font.title')} open={openWide}>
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
      </Drawer>
      <Drawer key="ink" title={t('composer.ink.title')} open={openWide}>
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
      </Drawer>
      <Drawer key="att" title={t('composer.att.title')} open={openWide} note={`${atts.length}/${MAX_ATTACHMENTS}`}>
        <p className="lc-hint">{full ? t('composer.att.full', { n: MAX_ATTACHMENTS }) : t('composer.att.hint', { n: MAX_ATTACHMENTS })}</p>
        <div className="lc-grid is-keeps">
          {KEEPSAKES.map(k => (
            <Swatch key={k.id} named label={t(k.nameKey)} onClick={() => addKeepsake(k.id)} disabled={full}><KeepsakeArt id={k.id} width={44} /></Swatch>
          ))}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="lc-visually-hidden" onChange={onFile} tabIndex={-1} aria-hidden="true" />
        <button type="button" className="lc-btn is-quiet lc-addphoto" disabled={full || busy} onClick={() => fileRef.current?.click()}>
          {busy ? t('composer.att.developing') : t('composer.att.addPhoto')}
        </button>
        {photoError && <p className="lc-hint is-error" role="alert">{t('composer.att.photoError')}</p>}
        {atts.length > 0 && (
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
      </Drawer>
    </>
  )

  const envDrawers = (
    <>
      <Drawer key="env" title={t('composer.env.title')}>
        <div className="lc-grid is-envs">
          {ENVELOPE_STYLES.map(s => (
            <Swatch key={s.id} named selected={design.envelope.styleId === s.id} label={t(s.nameKey)} onClick={() => patchEnv({ styleId: s.id, color: s.color })}>
              <span className="lc-envthumb"><EnvelopeArt cheap design={{ ...design, envelope: { ...design.envelope, styleId: s.id, color: s.color } }} from={null} to={null} side="back" flap="open" headroom={124} /></span>
            </Swatch>
          ))}
        </div>
        <div className="lc-field">
          <label className="lc-color-well"><input type="color" value={design.envelope.color} onChange={e => patchEnv({ color: e.target.value })} /><span>{t('composer.env.color')}</span></label>
        </div>
      </Drawer>
      <Drawer key="stamp" title={t('composer.stamp.title')} open={openWide}>
        <div className="lc-grid is-stamps">
          {STAMPS.map(s => (
            <Swatch key={s.id} selected={design.envelope.stampId === s.id} label={t(s.nameKey)} onClick={() => patchEnv({ stampId: s.id })}><Stamp id={s.id} width={50} /></Swatch>
          ))}
        </div>
      </Drawer>
      <Drawer key="seal" title={t('composer.seal.title')} open={openWide}>
        <div className="lc-grid is-seals">
          {SEAL_EMBLEMS.map(e => (
            <Swatch key={e.id} selected={design.envelope.sealEmblem === e.id} label={t(e.nameKey)} onClick={() => patchEnv({ sealEmblem: e.id })}>
              <WaxSeal cheap color={design.envelope.sealColor} emblem={e.id} initial={initialLetter} uid={sealUid + e.id} size={50} />
            </Swatch>
          ))}
        </div>
        <div className="lc-grid is-wax" role="group" aria-label={t('composer.wax.title')}>
          {WAX_COLORS.map(w => (
            <Swatch key={w.id} selected={design.envelope.sealColor.toLowerCase() === w.color} label={t(w.nameKey)} onClick={() => patchEnv({ sealColor: w.color })}>
              <span className="lc-waxstick" style={{ background: w.color }} />
            </Swatch>
          ))}
          <label className={'lc-swatch lc-waxmix' + (isWaxCustom ? ' is-selected' : '')} title={t('composer.wax.custom')}>
            <span className="lc-waxstick is-mix" style={{ background: isWaxCustom ? design.envelope.sealColor : undefined }} />
            <input type="color" value={design.envelope.sealColor} onChange={e => patchEnv({ sealColor: e.target.value })} aria-label={t('composer.wax.custom')} />
          </label>
        </div>
      </Drawer>
    </>
  )

  return (
    <div className="lc-composer" data-step={steps[step]} ref={topRef}>
      <header className="lc-head">
        <div className="lc-head-title">
          <h2>{recipient ? t('composer.title.to', { name: recipient.name }) : t('composer.title')}</h2>
          <p>{recipient ? t('composer.subtitle.to', { from: sender.place.name, to: recipient.place.name }) : t('composer.subtitle')}</p>
        </div>
        <button type="button" className="lc-btn is-ghost lc-cancel" onClick={onCancel}>{t('composer.cancel')}</button>
        <nav className="lc-steps" aria-label={t('composer.steps')}>
          <ol>
            {steps.map((s, i) => (
              <li key={s}>
                <button type="button" className={'lc-step' + (i === step ? ' is-current' : '') + (i < step ? ' is-done' : '')} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>
                  <span className="lc-step-n" aria-hidden="true">{i + 1}</span><span className="lc-step-label">{t('composer.step.' + s)}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      {step === 1 && (
        <div className="lc-tray" role="toolbar" aria-label={t('composer.tray')}>
          <div className="lc-seg" role="group" aria-label={t('composer.mode')}>
            <button type="button" aria-pressed={mode === 'type'} onClick={() => setMode('type')}>{Icon.type}<span>{t('composer.mode.type')}</span></button>
            <button type="button" aria-pressed={mode === 'draw'} onClick={() => setMode('draw')}>{Icon.pen}<span>{t('composer.mode.draw')}</span></button>
          </div>
          {mode === 'draw' && (
            <>
              <div className="lc-seg is-nibs" role="group" aria-label={t('composer.draw.nib')}>
                {NIBS.map((n, i) => (
                  <button key={n} type="button" aria-pressed={tool === 'pen' && nib === n} aria-label={t('composer.draw.nibN', { n: i + 1 })} title={t('composer.draw.nibN', { n: i + 1 })} onClick={() => { setNib(n); setTool('pen') }}>
                    <span className="lc-nibdot" style={{ width: n * 2.2 + 2, height: n * 2.2 + 2, background: design.inkColor }} />
                  </button>
                ))}
              </div>
              <div className="lc-seg" role="group" aria-label={t('composer.draw.tools')}>
                <button type="button" aria-pressed={tool === 'eraser'} aria-label={t('composer.draw.eraser')} title={t('composer.draw.eraser')} onClick={() => setTool(tool === 'eraser' ? 'pen' : 'eraser')}>{Icon.eraser}</button>
                <button type="button" disabled={!drawState.canUndo} aria-label={t('composer.draw.undo')} title={t('composer.draw.undo')} onClick={() => drawRef.current?.undo()}>{Icon.undo}</button>
                <button type="button" disabled={!drawState.canRedo} aria-label={t('composer.draw.redo')} title={t('composer.draw.redo')} onClick={() => drawRef.current?.redo()}>{Icon.redo}</button>
                <button type="button" disabled={drawState.empty} aria-label={t('composer.draw.clear')} title={t('composer.draw.clear')} onClick={() => drawRef.current?.clear()}>{Icon.clear}</button>
              </div>
            </>
          )}
          <span className="lc-tray-count">{t(words === 1 ? 'composer.words.one' : 'composer.words', { n: words })}</span>
        </div>
      )}

      <div className="lc-desk">
        {step <= 1 && (
          <div className="lc-desk-main">
            {step === 1 && mode === 'draw' && <p className="lc-desk-note">{t('composer.draw.hint')}</p>}
            <div className="lc-desk-sheet">
              <DeskSheet design={design} update={update} drawing={step === 1 && mode === 'draw'} tool={tool} nib={nib} extraH={extraH} drawRef={drawRef} onDrawState={setDrawState} recipient={recipient} />
            </div>
            <div className="lc-desk-under">
              <button type="button" className="lc-link is-light" onClick={() => setExtraH(h => h + PAGE_STEP)}>{t('composer.write.morePaper')}</button>
              <span className="lc-saved" aria-live="polite">{saved ? t('composer.saved') : ''}</span>
            </div>
            {atts.length > 0 && (
              <ul className="lc-desk-atts" aria-label={t('composer.att.title')}>
                {atts.map(a => <li key={a.id}><AttachmentCard att={a} family={m.family} ink={design.inkColor} /></li>)}
              </ul>
            )}
          </div>
        )}
        {step === 2 && (
          <div className="lc-desk-main is-envelopes">
            <figure className="lc-envfig">
              <div className="lc-env is-lg"><EnvelopeArt design={design} from={sender} to={recipient} side="front" title={t('composer.envelope.front')} /></div>
              <figcaption>{t('composer.envelope.front')}</figcaption>
            </figure>
            <figure className="lc-envfig">
              <div className="lc-env is-lg"><EnvelopeArt design={design} from={sender} to={recipient} side="back" seal="pressed" title={t('composer.envelope.back')} /></div>
              <figcaption>{t('composer.envelope.back')}</figcaption>
            </figure>
          </div>
        )}
        {step === 3 && (
          <div className="lc-desk-main is-review">
            <SealingScene design={design} sender={sender} recipient={recipient} />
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
              <div className="lc-review-actions">
                <button type="button" className="lc-btn is-quiet" onClick={() => go(1)}>{t('composer.review.back')}</button>
                <button type="button" className="lc-btn is-primary" disabled={isEmpty} onClick={finish}>{t('composer.review.confirm')}</button>
              </div>
            </div>
          </div>
        )}
        {step < 3 && (
          <aside className="lc-desk-side" aria-label={t('composer.drawers')}>
            {step === 0 ? paperDrawers : step === 1 ? writeDrawers : envDrawers}
          </aside>
        )}
      </div>

      {step < 3 && (
        <footer className="lc-foot">
          {step > 0 ? <button type="button" className="lc-btn is-ghost" onClick={() => go(step - 1)}>‹ {t('composer.step.' + steps[step - 1])}</button> : <span />}
          <button type="button" className="lc-btn is-primary" onClick={() => go(step + 1)}>{t('composer.next', { step: t('composer.step.' + steps[step + 1]) })} ›</button>
        </footer>
      )}
    </div>
  )
}
