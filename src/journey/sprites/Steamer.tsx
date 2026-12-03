// The mail steamer: two raked funnels streaming smoke, a long wake, the house flag at the main.
import { ACCENT, Glow, INK, J, LAMP, PAPER, Pennant, Puffs, cut, hair, useMotion } from './parts'
import { Afloat, BowWave, Wake, Wavelets } from './Sea'

function Funnel({ x }: { x: number }) {
  return (
    <>
      <path d={`M${x} 49.500L${x - 2.2} 26.500h7.400L${x + 7.4} 49.500Z`} fill={ACCENT} stroke={INK} strokeWidth=".9" strokeLinejoin="round" />
      <path d={`M${x - 2.2} 26.500h7.400l.5 5.500h-7.400z`} stroke={INK} strokeWidth=".9" strokeLinejoin="round" />
      <path d={`M${x - 1.2} 37.500h7.300`} {...cut} strokeWidth=".7" />
    </>
  )
}

export function SteamerArt() {
  const m = useMotion()
  const rest = m === 'resting'
  return (
    <g className="ljs-steamer">
      <Wavelets spots={[[126, 83, 0], [78, 87, 0.3, true], [136, 89, 0.55], [50, 91, 0.7], [104, 91.500, 0.15, true], [22, 86, 0.45], [140, 80, 0.85]]} />
      <Wake x={8} y={79} count={5} long />
      {/* smoke streams aft and drifts */}
      <Puffs x={59.5} y={24} count={6} k="smoke-sea" r={3.6} period={4.2} fill="#d9c9a6" fill2={PAPER} />
      <Puffs x={73.5} y={24} count={6} k="smoke-sea" r={3.6} period={3.7} fill={PAPER} fill2="#d9c9a6" />
      <Puffs x={59.5} y={24} count={3} k="smoke-lazy" r={2.8} period={6.4} only="resting" />
      <Puffs x={73.5} y={24} count={3} k="smoke-lazy" r={2.8} period={5.6} only="resting" />
      <Afloat from={2} to={126}>
        <J x={64} y={78} k="ship-heave" kr="ship-roll-lazy">
          {/* masts, derricks and rigging */}
          <path d="M100 60L98.500 21M27 60.500L25.500 23" {...hair} strokeWidth="1.500" />
          <path d="M98.500 22L120 57.500M98.500 22L80 46M25.500 24L6.500 59M25.500 24L44 54M99.300 40L111 56M26.300 41L16 58" {...hair} strokeWidth=".4" opacity=".7" />
          <Pennant x={25.3} y={24.5} len={13} h={5.6} rest={-58} />
          <Glow cx={98.6} cy={24} r={8} />
          <circle cx="98.600" cy="24.500" r="1.200" fill={LAMP} stroke={INK} strokeWidth=".5" />
          {/* funnels */}
          <Funnel x={57} />
          <Funnel x={71} />
          {/* boats on their davits */}
          <path d="M44.500 46.500h9q-.6 3-2.600 3h-4.400q-1.600 0-2-3zM81.500 46.500h9q-.6 3-2.600 3h-4.400q-1.600 0-2-3z" />
          <path d="M45.500 46.500v-2.500q0-1.200 1.200-1.200M52.500 46.500v-2.500q0-1.200-1.200-1.200M82.500 46.500v-2.500q0-1.200 1.200-1.200M89.500 46.500v-2.500q0-1.200-1.200-1.200" {...hair} strokeWidth=".6" />
          {/* white upper works: boat deck, bridge, deckhouse */}
          <path d="M42 49.500h50.500v5h-50.500z" fill={PAPER} stroke={INK} strokeWidth=".9" />
          <path d="M86.500 43h8v6.500h-8z" fill={PAPER} stroke={INK} strokeWidth=".9" />
          <path d="M85.500 42.200h10.500" {...hair} strokeWidth="1.300" />
          <path d="M88.200 44.800h1.800v2h-1.800zM91.200 44.800h1.800v2h-1.800z" />
          <path d="M34 54.500h66v6.500h-66z" fill={PAPER} stroke={INK} strokeWidth=".9" />
          <path d="M38 57.500v.1M43 57.500v.1M48 57.500v.1M53 57.500v.1M58 57.500v.1M63 57.500v.1M68 57.500v.1M73 57.500v.1M78 57.500v.1M83 57.500v.1M88 57.500v.1M93 57.500v.1" fill="none" stroke={INK} strokeWidth="1.600" strokeLinecap="round" />
          <path d="M45 52v.1M50 52v.1M55 52v.1M66 52v.1M78 52v.1M83 52v.1" fill="none" stroke={INK} strokeWidth="1.200" strokeLinecap="round" />
          {/* hull: straight stem, counter stern */}
          <path d="M3.500 59.500Q14 61.800 34 61.500H100Q112 61 122.500 56.500L120.500 86H17C12.500 80 5.500 70 3.500 59.500Z" />
          <path d="M11 78h110l-.5 8h-103.500z" fill={ACCENT} />
          <path d="M5.500 63.500Q30 66 64 66T121.800 61.500" {...cut} strokeWidth=".8" />
          <path d="M16 70v.1M23 70.300v.1M30 70.500v.1M37 70.600v.1M44 70.700v.1M51 70.700v.1M58 70.700v.1M65 70.700v.1M72 70.700v.1M79 70.600v.1M86 70.500v.1M93 70.300v.1M100 70v.1M107 69.600v.1M114 69v.1" fill="none" stroke={LAMP} strokeWidth="1.500" strokeLinecap="round" />
          <path d="M3.500 59.500L2 51.500" {...hair} strokeWidth=".8" />
          <path d="M112 62.500l5.500-1.800" {...cut} strokeWidth=".6" />
          {rest && <path d="M118.500 66L124.500 90" {...hair} strokeWidth=".8" />}
        </J>
      </Afloat>
      <BowWave x={119.5} y={79} s={1.15} />
      <Wavelets spots={[[60, 80.5, 0.2, true], [96, 82, 0.65], [34, 82.500, 0.9, true]]} period={2.6} />
    </g>
  )
}
