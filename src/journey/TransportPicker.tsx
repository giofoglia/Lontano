import { useEffect, useState } from 'react'
import './journey.css'
import type { Place, TransportId } from '../types'
import { useNow } from '../lib/clock'
import { useT } from '../lib/i18n'
import { roughDuration, viewerLocale } from './format'
import { haversineKm } from './geo'
import { estimateJourney, isTransportAvailable, preloadRouting } from './routing'
import { onSeaReady } from './seaGraph'
import { TRANSPORTS, TRANSPORT_ORDER } from './transports'
import { CourierSprite } from './sprites'

export interface TransportPickerProps {
  from: Place
  to: Place
  value: TransportId | null
  onChange: (id: TransportId) => void
}

/** The tariff board of a post office hall: every carrier with its moving illustration, how long it takes and when it arrives.
 *  One line per carrier on narrow screens, cards four across on wide ones (container query). */
export function TransportPicker({ from, to, value, onChange }: TransportPickerProps) {
  const t = useT()
  const nowMs = useNow(30000)
  const [, bump] = useState(0)
  useEffect(() => {
    preloadRouting()
    return onSeaReady(() => bump(n => n + 1))
  }, [])

  const ok = !!from && !!to
  const D = 864e5
  // a compact arrival: "Sun 09:47" when it is within three days, "6 Dec" otherwise
  const when = (ms: number, fromNow: number) => new Intl.DateTimeFormat(viewerLocale(), fromNow < 3 * D
    ? { weekday: 'short', hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short' }).format(ms)
  const same = ok && haversineKm([from.lon, from.lat], [to.lon, to.lat]) < 0.05

  return (
    <div className="tariff">
      <div className="tariff-head">
        <span className="tariff-title">{t('journey.picker.title')}</span>
        <span className="tariff-sub">{t('journey.picker.motto')}{ok ? ' · ' + t('journey.picker.subtitle', { from: from.name, to: to.name }) : ''}</span>
      </div>
      {!ok ? <p className="tariff-empty">{t('journey.picker.choose')}</p> : (
        <div className="tariff-list" role="radiogroup" aria-label={t('journey.picker.title')}>
          {TRANSPORT_ORDER.map(id => {
            const info = TRANSPORTS[id]
            const available = !same && isTransportAvailable(from, to, id)
            const est = available ? estimateJourney(from, to, id) : null
            return (
              <button key={id} type="button" role="radio" aria-checked={value === id} disabled={!available}
                className="tariff-row" onClick={() => onChange(id)}>
                <span className="tariff-art"><CourierSprite mode={id} motion={available ? 'moving' : 'still'} size={46} /></span>
                <span className="tariff-main">
                  <b>{t(info.nameKey)}<em>{info.era}</em></b>
                  <small>{available ? t(info.descKey) : same ? t('journey.picker.samePlace') : t('journey.picker.notRoute')}</small>
                </span>
                <span className="tariff-eta">
                  {est ? <><b>{roughDuration(est.ms)}</b><small>{when(nowMs + est.ms, est.ms)}</small></> : <small>{t('journey.picker.notRoute')}</small>}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
