// Pickers for the large catalogues: stamps by series, seal emblems by group with wax finishes and
// trims, keepsakes by group. Used inside the composer drawers; styles are in ../catalog.css.
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useT } from '../../lib/i18n'
import { Stamp, stampById, stampsBySeries } from '../stamps'
import { SEAL_EMBLEMS, SEAL_LETTERS, SEAL_TRIMS, WAX_COLORS, WaxSeal, isLetterEmblem, parseSealEmblem, sealEmblemsByGroup, sealLetter, waxSwatch, withSealEmblem, withSealLetter, withSealTrim } from '../seals'
import type { SealTrim, WaxColorDef } from '../seals'
import { KEEPSAKES, KeepsakeArt, keepsakesByGroup } from '../keepsakes'

function Chips<T extends string>({ value, options, onChange, label }: { value: T | 'all'; options: { id: T; name: string; n: number }[]; onChange: (v: T | 'all') => void; label: string }) {
  const t = useT()
  return (
    <div className="lk-chips" role="group" aria-label={label}>
      <button type="button" className={'lk-chip' + (value === 'all' ? ' is-on' : '')} aria-pressed={value === 'all'} onClick={() => onChange('all')}>{t('composer.pick.all')}</button>
      {options.map(o => (
        <button key={o.id} type="button" className={'lk-chip' + (value === o.id ? ' is-on' : '')} aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.name} <span className="lk-chip-n">{o.n}</span>
        </button>
      ))}
    </div>
  )
}

function Tile({ selected, label, onClick, children, named, disabled, className }: { selected?: boolean; label: string; onClick: () => void; children: ReactNode; named?: boolean; disabled?: boolean; className?: string }) {
  return (
    <button type="button" className={'lc-swatch' + (selected ? ' is-selected' : '') + (className ? ' ' + className : '')} aria-pressed={selected}
      aria-label={named ? undefined : label} title={label} onClick={onClick} disabled={disabled}>
      {children}
      {named && <span className="lc-swatch-name">{label}</span>}
    </button>
  )
}

// ---------- stamps: an album, one page per series ----------
export function StampAlbum({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const t = useT()
  const current = stampById(value)
  return (
    <div className="lk-album">
      <div className="lk-chosen">
        <span className="lk-chosen-art"><Stamp id={current.id} width={current.w > 64 ? 70 : 84} /></span>
        <span className="lk-chosen-text">
          <small>{t('composer.stamp.chosen')}</small>
          <strong>{t(current.nameKey)}</strong>
          <span>{t('composer.stampSeries.' + current.series)}</span>
        </span>
      </div>
      {stampsBySeries().map(g => (
        <section key={g.series} className="lk-page" aria-label={t(g.nameKey)}>
          <h4 className="lk-page-title">{t(g.nameKey)}</h4>
          <div className="lk-page-grid">
            {g.stamps.map(s => (
              <button key={s.id} type="button" className={'lk-mount' + (value === s.id ? ' is-selected' : '')} aria-pressed={value === s.id}
                aria-label={t(s.nameKey)} title={t(s.nameKey)} onClick={() => onChange(s.id)}>
                <Stamp id={s.id} width={64} />
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

// ---------- wax seals ----------
const WAX_GROUPS: { id: string; match: (w: WaxColorDef) => boolean }[] = [
  { id: 'plain', match: w => w.finish === 'plain' },
  { id: 'metallic', match: w => w.finish === 'metallic' || w.finish === 'pearl' },
  { id: 'marbled', match: w => w.finish === 'marbled' },
]

type SealTab = 'emblem' | 'wax' | 'trim'

/** The wax seal step: the seal as it stands on top, then one tab at a time (emblem, wax, what lies under it). */
export function SealDesk({ emblem, color, initial, uid, onChange }: { emblem: string; color: string; initial?: string; uid: string; onChange: (patch: { sealEmblem?: string; sealColor?: string }) => void }) {
  const t = useT()
  const [tab, setTab] = useState<SealTab>('emblem')
  const { emblem: emblemId, trim } = parseSealEmblem(emblem)
  // the letter on the lettered emblems: the chosen one, else the sender's initial
  const lettered = isLetterEmblem(emblemId)
  const letters = lettered ? sealLetter(emblem, initial) : sealLetter(withSealLetter('initial', parseSealEmblem(emblem).letter), initial)
  const first = letters.slice(0, 1), second = emblemId === 'monogram' ? letters.slice(1, 2) : ''
  const setLetters = (l: string) => onChange({ sealEmblem: withSealLetter(emblem, l) })
  const strip = (label: string, current: string, pick: (l: string) => void, none?: string) => (
    <span className="lk-letters" role="group" aria-label={label}>
      <span className="lk-trims-label">{label}</span>
      <span className="lk-letter-grid">
        {none !== undefined && <button type="button" className={'lk-letter is-none' + (current === '' ? ' is-on' : '')} aria-pressed={current === ''} onClick={() => pick('')}>{none}</button>}
        {SEAL_LETTERS.map(l => (
          <button key={l} type="button" className={'lk-letter' + (current === l ? ' is-on' : '')} aria-pressed={current === l} aria-label={t('composer.seal.letter.pick', { l })} onClick={() => pick(l)}>{l}</button>
        ))}
      </span>
    </span>
  )
  const waxDef = WAX_COLORS.find(w => w.color.toLowerCase() === color.toLowerCase())
  const custom = !waxDef
  const tabs: { id: SealTab; n: number }[] = [{ id: 'emblem', n: SEAL_EMBLEMS.length }, { id: 'wax', n: WAX_COLORS.length }, { id: 'trim', n: SEAL_TRIMS.length + 1 }]
  return (
    <div className="lk-sealdesk">
      <div className="lk-chosen">
        <span className="lk-chosen-art is-seal"><WaxSeal color={color} emblem={emblem} initial={initial} uid={uid + 'big'} size={84} /></span>
        <span className="lk-chosen-text">
          <small>{t('composer.seal.yours')}</small>
          <strong>{t('composer.seal.' + emblemId)}</strong>
          <span>{custom ? t('composer.wax.custom') : t(waxDef.nameKey)}</span>
          {trim && <span>{t('composer.seal.trim.' + trim)}</span>}
        </span>
      </div>
      <div className="lk-seg" role="tablist" aria-label={t('composer.seal.title')}>
        {tabs.map(x => (
          <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} className={'lk-seg-tab' + (tab === x.id ? ' is-on' : '')} onClick={() => setTab(x.id)}>
            {t('composer.seal.tab.' + x.id)} <span>{x.n}</span>
          </button>
        ))}
      </div>
      {tab === 'emblem' && (
        <div role="tabpanel">
          {lettered && (
            <div className="lk-letterbox">
              {strip(t(emblemId === 'monogram' ? 'composer.seal.letter.first' : 'composer.seal.letter.title'), first, l => setLetters(l + second))}
              {emblemId === 'monogram' && strip(t('composer.seal.letter.second'), second, l => setLetters(first + l), t('composer.seal.letter.mirror'))}
            </div>
          )}
          {sealEmblemsByGroup().map(g => (
            <section key={g.group} aria-label={t(g.nameKey)}>
              <h4 className="lc-family-title">{t(g.nameKey)}</h4>
              <div className="lk-seal-grid">
                {g.emblems.map(e => {
                  const on = emblemId === e.id
                  return (
                    <button key={e.id} type="button" className={'lk-seal' + (on ? ' is-selected' : '')} aria-pressed={on} onClick={() => onChange({ sealEmblem: withSealEmblem(emblem, e.id) })}>
                      <WaxSeal cheap color={color} emblem={e.art === null ? withSealLetter(e.id, first) : e.id} initial={initial} uid={uid + e.id} size={52} />
                      <span>{t(e.nameKey)}</span>
                    </button>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}
      {tab === 'wax' && (
        <div role="tabpanel">
          {WAX_GROUPS.map(wg => (
            <section key={wg.id}>
              <h4 className="lc-family-title">{t('composer.wax.group.' + wg.id)}</h4>
              {WAX_COLORS.filter(wg.match).map(w => {
                const on = color.toLowerCase() === w.color
                return (
                  <button key={w.id} type="button" className={'lk-waxrow' + (on ? ' is-selected' : '')} aria-pressed={on} onClick={() => onChange({ sealColor: w.color })}>
                    <span className="lk-waxrow-stick" style={{ background: waxSwatch(w) }} aria-hidden="true" />
                    <span className="lk-waxrow-name">{t(w.nameKey)}</span>
                    <small>{on ? t('composer.env.chosen') : ''}</small>
                  </button>
                )
              })}
              {wg.id === 'plain' && (
                <label className={'lk-waxrow' + (custom ? ' is-selected' : '')}>
                  <span className="lk-waxrow-stick is-mix" style={custom ? { background: color } : undefined} aria-hidden="true" />
                  <span className="lk-waxrow-name">{t('composer.wax.custom')}</span>
                  <small>{custom ? t('composer.env.chosen') : ''}</small>
                  <input type="color" className="lc-visually-hidden" value={color} onChange={e => onChange({ sealColor: e.target.value })} />
                </label>
              )}
            </section>
          ))}
        </div>
      )}
      {tab === 'trim' && (
        <div role="tabpanel">
          <h4 className="lc-family-title">{t('composer.seal.trim.title')}</h4>
          {([null, ...SEAL_TRIMS] as (SealTrim | null)[]).map(tr => {
            const on = trim === tr
            return (
              <button key={tr ?? 'none'} type="button" className={'lk-waxrow is-trim' + (on ? ' is-selected' : '')} aria-pressed={on} onClick={() => onChange({ sealEmblem: withSealTrim(emblem, tr) })}>
                <span className="lk-waxrow-seal"><WaxSeal cheap color={color} emblem={withSealTrim(emblem, tr)} initial={initial} uid={uid + 'tr' + (tr ?? 'none')} size={52} /></span>
                <span className="lk-waxrow-name">{t('composer.seal.trim.' + (tr ?? 'none'))}</span>
                <small>{on ? t('composer.env.chosen') : ''}</small>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ---------- keepsakes ----------
export function KeepsakePicker({ onPick, disabled }: { onPick: (id: string) => void; disabled?: boolean }) {
  const t = useT()
  const groups = keepsakesByGroup()
  const [filter, setFilter] = useState<string>('flowers')
  const shown = filter === 'all' ? groups : groups.filter(g => g.group === filter)
  return (
    <div className="lk-picker">
      <Chips value={filter} onChange={setFilter} label={t('composer.att.title')} options={groups.map(g => ({ id: g.group as string, name: t(g.nameKey), n: g.keepsakes.length }))} />
      <div className="lk-scroll">
        {shown.map(g => (
          <div key={g.group} className="lc-family">
            {filter === 'all' && <h4 className="lc-family-title">{t(g.nameKey)}</h4>}
            <div className="lc-grid is-keeps">
              {g.keepsakes.map(k => (
                <Tile key={k.id} named label={t(k.nameKey)} onClick={() => onPick(k.id)} disabled={disabled}><KeepsakeArt id={k.id} width={60} /></Tile>
              ))}
            </div>
          </div>
        ))}
      </div>
      <span className="lk-count">{t('composer.pick.count', { n: KEEPSAKES.length })}</span>
    </div>
  )
}
