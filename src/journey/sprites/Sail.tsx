// The sailing packet: a brig pitching on the swell, sails drawing, pennant and gull; at anchor her sails are furled.
import { ACCENT, Glow, INK, J, LAMP, PAPER, Pennant, cut, hair, useMotion } from './parts'
import { Afloat, BowWave, Wake, Wavelets } from './Sea'

/** A square sail on its yard: set and bellied by the wind, or furled along the yard at anchor. */
function Square({ x0, x1, y0, y1, belly = 3, ph = 0, seams = 3 }: { x0: number; x1: number; y0: number; y1: number; belly?: number; ph?: number; seams?: number }) {
  const m = useMotion()
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2
  const yard = <path d={`M${x0 - 1.2} ${y0}H${x1 + 1.2}`} {...hair} strokeWidth="1.300" />
  if (m === 'resting') {
    return (
      <>
        <path d={`M${x0} ${y0 + 1.5}q${(x1 - x0) / 4} 1.800 ${(x1 - x0) / 2} 0t${(x1 - x0) / 2} 0`} fill="none" stroke={INK} strokeWidth="3.600" strokeLinecap="round" />
        <path d={`M${x0} ${y0 + 1.5}q${(x1 - x0) / 4} 1.800 ${(x1 - x0) / 2} 0t${(x1 - x0) / 2} 0`} fill="none" stroke={PAPER} strokeWidth="2.200" strokeLinecap="round" />
        {yard}
      </>
    )
  }
  const lines: string[] = []
  for (let i = 1; i <= seams; i++) {
    const x = x0 + ((x1 - x0) * i) / (seams + 1)
    lines.push(`M${x} ${y0 + 1}Q${x + belly * 0.9} ${my} ${x + 0.6} ${y1 - 1.6}`)
  }
  return (
    <>
      <J x={x0} y={my} k="sail-billow" ph={ph}>
        <path d={`M${x0} ${y0}Q${mx} ${y0 + 1.2} ${x1} ${y0}Q${x1 + belly} ${my} ${x1 + 1} ${y1}Q${mx} ${y1 - 3} ${x0 + 1} ${y1}Q${x0 + belly * 0.8} ${my} ${x0} ${y0}Z`}
          fill={PAPER} stroke={INK} strokeWidth=".9" strokeLinejoin="round" />
        <path d={lines.join('')} {...hair} strokeWidth=".4" opacity=".55" />
        <path d={`M${x0 + 2} ${y1 - 3.4}Q${mx} ${y1 - 6} ${x1 - 0.5} ${y1 - 3.4}`} {...hair} strokeWidth=".4" opacity=".4" />
      </J>
      {yard}
    </>
  )
}

export function SailArt() {
  const m = useMotion()
  const rest = m === 'resting'
  return (
    <g className="ljs-sail">
      <Wavelets spots={[[112, 82, 0], [70, 86, 0.3, true], [124, 88, 0.55], [44, 90, 0.7], [96, 91, 0.15, true], [20, 84, 0.45], [134, 79, 0.85]]} />
      <Wake x={22} y={79} />
      <Afloat>
        <J x={62} y={78} k="ship-roll" kr="ship-roll-lazy">
          {/* spars and standing rigging */}
          <path d="M56 6.500V63M82 11.500V63" {...hair} strokeWidth="1.700" />
          <path d="M100 59.500L125 51" {...hair} strokeWidth="1.500" />
          <path d="M56 9L24 57M82 14L56 24M82 14l42 37.500M82 27l30 28.500M56 23.500L47.500 62M56 23.500L64.500 62M82 26.500L74.500 62M82 26.500L89.500 62M56 9l26 5" {...hair} strokeWidth=".4" opacity=".7" />
          {/* spanker on gaff and boom */}
          <path d="M56 36L35 29.500M56 56.500L28.500 54.500" {...hair} strokeWidth="1.200" />
          {rest
            ? <path d="M55 37.500L36.500 31.800" fill="none" stroke={PAPER} strokeWidth="2" strokeLinecap="round" />
            : (
              <J x={56} y={46} k="sail-billow" ph={0.4}>
                <path d="M55 37.300L36 31.300Q34.500 43.500 30.500 53.600L55 55.500Q57 46.500 55 37.300Z" fill={PAPER} stroke={INK} strokeWidth=".9" strokeLinejoin="round" />
                <path d="M48.500 35.500Q49.500 45.500 47 54.800M42 33.500Q42 44 38.500 54.200" {...hair} strokeWidth=".4" opacity=".55" />
              </J>
            )}
          {/* head sails */}
          {rest
            ? <path d="M84.500 18.500L122 50.500" fill="none" stroke={PAPER} strokeWidth="1.300" strokeLinecap="round" />
            : (
              <J x={90} y={40} k="sail-billow" ph={0.7}>
                <path d="M86.500 20.500L119.500 50.500 93.500 55.500Q95.500 38 86.500 20.500Z" fill={PAPER} stroke={INK} strokeWidth=".9" strokeLinejoin="round" />
                <path d="M85 35.500L105.500 54.800 87.500 57.800Q88.500 46 85 35.500Z" fill={PAPER} stroke={INK} strokeWidth=".9" strokeLinejoin="round" />
                <path d="M93 31.500Q100 42 105.500 53" {...hair} strokeWidth=".4" opacity=".5" />
              </J>
            )}
          {/* square sails, mainmast then foremast */}
          <Square x0={44.5} x1={67} y0={41} y1={57.5} belly={3.4} seams={3} ph={0} />
          <Square x0={46.5} x1={65} y0={24.5} y1={39} belly={3} seams={3} ph={0.2} />
          <Square x0={49.5} x1={62.5} y0={11.5} y1={22.5} belly={2.4} seams={2} ph={0.4} />
          <Square x0={71.5} x1={92.5} y0={43.5} y1={58.5} belly={3.2} seams={3} ph={0.1} />
          <Square x0={73.5} x1={90.5} y0={28} y1={41.5} belly={2.8} seams={3} ph={0.3} />
          <Square x0={76} x1={88} y0={16} y1={26} belly={2.2} seams={2} ph={0.5} />
          {/* pennant at the main truck */}
          <Pennant x={56} y={7.5} len={15} h={4.4} fwd rest={62} />

          {/* hull */}
          <path d="M20.500 55.500L40.500 58 41.500 62.500H88.500L90.500 59.500 104.500 57.500C103.500 66 99.500 75 93 86H30C26 77 22.500 66 20.500 55.500Z" />
          <path d="M26.500 78h70.500l-4 8h-63.500z" fill={ACCENT} />
          <path d="M23 64.500Q62 71.500 102 63.500" fill="none" stroke={PAPER} strokeWidth="2.800" />
          <path d="M30 66.200v.1M37 67.200v.1M44 67.800v.1M51 68.100v.1M58 68.200v.1M65 68.100v.1M72 67.700v.1M79 67.100v.1M86 66.300v.1M93 65.200v.1" fill="none" stroke={INK} strokeWidth="1.700" strokeLinecap="square" />
          <path d="M22 59.500L40 61.500M90.500 61.500L103.500 59.500" {...cut} strokeWidth=".6" />
          {/* stern windows and lantern */}
          <path d="M23.500 60.500h3v2.600h-3zM28 61h3v2.600h-3z" fill={LAMP} />
          <Glow cx={19} cy={50.5} r={9} />
          <path d="M20.500 55.500L19.300 53" {...hair} strokeWidth=".8" />
          <path d="M17.700 48.500h3.200l.5 4.500h-4.200z" fill={LAMP} stroke={INK} strokeWidth=".8" />
          {/* figurehead scroll and anchor cable */}
          <path d="M104.500 57.500q3.500.5 4.500 3.500-2.500-.5-4.800 1.500z" />
          {rest && <path d="M99.500 66.500L108.500 90" {...hair} strokeWidth=".8" />}
        </J>
      </Afloat>
      <BowWave x={98.5} y={79} />
      <Wavelets spots={[[58, 80.5, 0.2, true], [88, 82, 0.65], [36, 82.500, 0.9, true]]} period={2.6} />
      {/* a gull keeps her company */}
      {m === 'moving' && (
        <g transform="translate(22 24)">
          <g className="ljs-gull-x"><g className="ljs-gull-y">
            <path className="ljs-gull-l" d="M0 0q-2.500-3.500-7-2" {...hair} strokeWidth=".9" />
            <path className="ljs-gull-r" d="M0 0q2.500-3.500 7-2" {...hair} strokeWidth=".9" />
          </g></g>
        </g>
      )}
    </g>
  )
}
