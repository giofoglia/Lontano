// Pickers for the large catalogues: stamps by series, seal emblems by group with wax finishes and
// trims, keepsakes by group. Used inside the composer drawers; styles are in ../catalog.css.
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useT } from '../../lib/i18n'
import { STAMPS, Stamp, stampById, stampsBySeries } from '../stamps'
import { SEAL_LETTERS, SEAL_TRIMS, WAX_COLORS, WaxSeal, isLetterEmblem, parseSealEmblem, sealEmblemsByGroup, sealLetter, waxSwatch, withSealEmblem, withSealLetter, withSealTrim } from '../seals'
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

// ---------- stamps ----------
export function StampPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const t = useT()
  const groups = stampsBySeries()
  const current = stampById(value)
  const [filter, setFilter] = useState<string>(current.series)
  const shown = filter === 'all' ? groups : groups.filter(g => g.series === filter)
  return (
    <div className="lk-picker">
      <div className="lk-current">
        <span className="lk-current-art"><Stamp id={current.id} width={current.w > 80 ? 84 : 104} /></span>
        <span className="lk-current-text">
          <strong>{t(current.nameKey)}</strong>
          <span>{t('composer.stampSeries.' + current.series)}</span>
          <span className="lk-count">{t('composer.pick.count', { n: STAMPS.length })}</span>
        </span>
      </div>
      <Chips value={filter} onChange={setFilter} label={t('composer.stamp.title')} options={groups.map(g => ({ id: g.series as string, name: t(g.nameKey), n: g.stamps.length }))} />
      <div className="lk-scroll">
        {shown.map(g => (
          <div key={g.series} className="lc-family">
            {filter === 'all' && <h4 className="lc-family-title">{t(g.nameKey)}</h4>}
            <div className="lc-grid is-stamps lk-stamps">
              {g.stamps.map(s => (
                <Tile key={s.id} selected={value === s.id} label={t(s.nameKey)} onClick={() => onChange(s.id)} className={s.w > 64 ? 'is-wide' : undefined}>
                  <Stamp id={s.id} width={s.w > 64 ? 46 : 50} flat />
                </Tile>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------- wax seals ----------
const WAX_GROUPS: { id: string; match: (w: WaxColorDef) => boolean }[] = [
  { id: 'plain', match: w => w.finish === 'plain' },
  { id: 'metallic', match: w => w.finish === 'metallic' || w.finish === 'pearl' },
  { id: 'marbled', match: w => w.finish === 'marbled' },
]

export function SealPicker({ emblem, color, initial, uid, onChange }: { emblem: string; color: string; initial?: string; uid: string; onChange: (patch: { sealEmblem?: string; sealColor?: string }) => void }) {
  const t = useT()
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
  const groups = sealEmblemsByGroup()
  const currentGroup = groups.find(g => g.emblems.some(e => e.id === emblemId))?.group ?? 'initials'
  const [filter, setFilter] = useState<string>(currentGroup)
  const shown = filter === 'all' ? groups : groups.filter(g => g.group === filter)
  const custom = !WAX_COLORS.some(w => w.color.toLowerCase() === color.toLowerCase())
  const setTrim = (tr: SealTrim | null) => onChange({ sealEmblem: withSealTrim(emblem, tr) })
  return (
    <div className="lk-picker">
      <div className="lk-current">
        <span className="lk-current-art"><WaxSeal color={color} emblem={emblem} initial={initial} uid={uid + 'big'} size={104} /></span>
        <span className="lk-current-text">
          <strong>{t('composer.seal.' + emblemId)}</strong>
          <span>{custom ? t('composer.wax.custom') : t('composer.wax.' + (WAX_COLORS.find(w => w.color.toLowerCase() === color.toLowerCase())?.id ?? 'oxblood'))}</span>
          <span className="lk-trims" role="group" aria-label={t('composer.seal.trim.title')}>
            <span className="lk-trims-label">{t('composer.seal.trim.title')}</span>
            {([null, ...SEAL_TRIMS] as (SealTrim | null)[]).map(tr => (
              <button key={tr ?? 'none'} type="button" className={'lk-chip' + (trim === tr ? ' is-on' : '')} aria-pressed={trim === tr} onClick={() => setTrim(tr)}>{t('composer.seal.trim.' + (tr ?? 'none'))}</button>
            ))}
          </span>
        </span>
      </div>
      {lettered && (
        <div className="lk-letterbox">
          {strip(t(emblemId === 'monogram' ? 'composer.seal.letter.first' : 'composer.seal.letter.title'), first, l => setLetters(l + second))}
          {emblemId === 'monogram' && strip(t('composer.seal.letter.second'), second, l => setLetters(first + l), t('composer.seal.letter.mirror'))}
          <span className="lk-letter-hint">{t('composer.seal.letter.hint')}</span>
        </div>
      )}
      <Chips value={filter} onChange={setFilter} label={t('composer.seal.title')} options={groups.map(g => ({ id: g.group as string, name: t(g.nameKey), n: g.emblems.length }))} />
      <div className="lk-scroll">
        {shown.map(g => (
          <div key={g.group} className="lc-family">
            {filter === 'all' && <h4 className="lc-family-title">{t(g.nameKey)}</h4>}
            <div className="lc-grid is-seals">
              {g.emblems.map(e => (
                <Tile key={e.id} selected={emblemId === e.id} label={t(e.nameKey)} onClick={() => onChange({ sealEmblem: withSealEmblem(emblem, e.id) })}>
                  <WaxSeal cheap color={color} emblem={e.art === null ? withSealLetter(e.id, first) : e.id} initial={initial} uid={uid + e.id} size={50} />
                </Tile>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="lk-wax" role="group" aria-label={t('composer.wax.title')}>
        {WAX_GROUPS.map(wg => (
          <div key={wg.id} className="lc-family">
            <h4 className="lc-family-title">{t('composer.wax.group.' + wg.id)}</h4>
            <div className="lc-grid is-wax">
              {WAX_COLORS.filter(wg.match).map(w => (
                <Tile key={w.id} selected={color.toLowerCase() === w.color} label={t(w.nameKey)} onClick={() => onChange({ sealColor: w.color })}>
                  <span className="lc-waxstick" style={{ background: waxSwatch(w) }} />
                </Tile>
              ))}
              {wg.id === 'plain' && (
                <label className={'lc-swatch lc-waxmix' + (custom ? ' is-selected' : '')} title={t('composer.wax.custom')}>
                  <span className="lc-waxstick is-mix" style={{ background: custom ? color : undefined }} />
                  <input type="color" value={color} onChange={e => onChange({ sealColor: e.target.value })} aria-label={t('composer.wax.custom')} />
                </label>
              )}
            </div>
          </div>
        ))}
      </div>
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
