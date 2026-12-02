import { useEffect, useState } from 'react'
import './journey.css'
import type { Place, TransportId } from '../types'
import { useNow } from '../lib/clock'
import { useT } from '../lib/i18n'
import { fmtArrival, fmtKm, roughDuration } from './format'
import { haversineKm } from './geo'
import { estimateJourney, isTransportAvailable, preloadRouting } from './routing'
import { onSeaReady } from './seaGraph'
import { TRANSPORTS, TRANSPORT_ORDER } from './transports'

export interface TransportPickerProps {
  from: Place
  to: Place
  value: TransportId | null
  onChange: (id: TransportId) => void
}

/** A vintage tariff board: every way the post can carry the letter, with distance, time and arrival. */
export function TransportPicker({ from, to, value, onChange }: TransportPickerProps) {
  const t = useT()
  const nowMs = useNow(30000)
  const [, bump] = useState(0)
  useEffect(() => {
    preloadRouting()
    return onSeaReady(() => bump(n => n + 1))
  }, [])

  const ok = !!from && !!to
  const same = ok && haversineKm([from.lon, from.lat], [to.lon, to.lat]) < 0.05

  return (
    <div className="lj-tariff">
      <div className="lj-tariff-head">
        <span className="lj-tariff-title">{t('journey.picker.title')}</span>
        {ok && <span className="lj-tariff-sub">{t('journey.picker.subtitle', { from: from.name, to: to.name })}</span>}
      </div>
      {!ok ? <p className="lj-tariff-empty">{t('journey.picker.choose')}</p> : (
        <div className="lj-tariff-list" role="radiogroup" aria-label={t('journey.picker.title')}>
          {TRANSPORT_ORDER.map(id => {
            const info = TRANSPORTS[id]
            const available = !same && isTransportAvailable(from, to, id)
            const est = available ? estimateJourney(from, to, id) : null
            const Icon = info.icon
            return (
              <button key={id} type="button" role="radio" aria-checked={value === id} disabled={!available}
                className="lj-tariff-row" onClick={() => onChange(id)}>
                <span className="lj-tariff-icon"><Icon size={34} /></span>
                <span className="lj-tariff-main">
                  <span><span className="lj-tariff-name">{t(info.nameKey)}</span><span className="lj-tariff-era">{info.era}</span></span>
                  <span className="lj-tariff-desc">{t(info.descKey)}</span>
                </span>
                {est ? (
                  <span className="lj-tariff-est">
                    <span className="lj-tariff-time">{t('journey.about', { x: roughDuration(est.ms) })}</span>
                    <span className="lj-tariff-meta">≈ {fmtKm(Math.round(est.km / 10) * 10 || Math.round(est.km))} km · {t('journey.picker.perDay', { km: fmtKm(info.kmPerDay) })}</span>
                    <span className="lj-tariff-meta">{t('journey.picker.arrives', { date: fmtArrival(nowMs + est.ms, est.ms) })}</span>
                  </span>
                ) : (
                  <span className="lj-tariff-reason">
                    {same ? t('journey.picker.samePlace') : info.maxRangeKm ? t('journey.picker.tooFar', { max: fmtKm(info.maxRangeKm) }) : t('journey.error.unavailable')}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
