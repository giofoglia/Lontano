// The air mail: an open biplane of the 1920s. Propeller disc, pilot's scarf, a thread of exhaust and passing clouds.
import { ACCENT, INK, J, PAPER, Pennant, Puffs, cut, hair, useMotion } from './parts'

const WISP = 'M-2 0q1.500-4 6.500-3.500 2.500-4.500 8-2.500 3-3.500 7.500-.5 5.500-.5 6.500 3.500M2 2.200h24M8 4.400h22M-4 4.400h7M5 6.600h13'

function Machine() {
  const m = useMotion()
  const rest = m === 'resting'
  return (
    <>
      {/* far wheel, struts and wires behind the fuselage */}
      <path d="M71.500 30.500L69 54M92 30.500L89.500 54M80.500 40.500L82 30.500M89 40.500v-10" {...hair} strokeWidth="1.300" />
      <path d="M71.500 30.500L89.500 54M92 30.500L69 54" {...hair} strokeWidth=".4" opacity=".7" />
      <path d="M78 54.500L83.500 68.500 90 54.500" {...hair} strokeWidth="1.300" />
      {/* tail: fin with striped rudder, tailplane, skid */}
      <path d="M23 44.500L15.500 30.500Q11.500 28.500 8.500 31.500L8 46.500Z" />
      <path d="M8.300 37.500L13.800 36.500 13.200 31 9 31.800Z" fill={ACCENT} stroke={PAPER} strokeWidth=".4" />
      <path d="M8.200 42.500L16.500 41.200M8.300 37.800L15 36.800" {...cut} strokeWidth=".6" />
      <path d="M19 49L12.500 57.500" {...hair} strokeWidth="1.300" />
      {/* fuselage */}
      <path d="M108.500 41.500Q110 47 108.500 52.500L96 54.800 60 54.500 14.500 49 14 44.500 46 40.500H96Z" />
      <path d="M96 40.500v14.300" {...cut} strokeWidth=".7" />
      <path d="M99 43.500h7M99 46.500h7.500M99 49.500h7" {...cut} strokeWidth=".6" />
      <path d="M26 43v5.500M30 42.500v6.500" fill="none" stroke={ACCENT} strokeWidth="2" />
      <path d="M24.700 43.200v5.200M28 42.800v6M31.300 42.300v6.800" {...cut} strokeWidth=".4" />
      <circle cx="40.500" cy="46.300" r="2.700" fill={PAPER} stroke={INK} strokeWidth=".5" />
      <circle cx="40.500" cy="46.300" r="1.100" fill={ACCENT} />
      <path d="M4.500 45.800h19.500q1.500 0 1.500 1.300t-1.500 1.300h-19.500q-2-1.300 0-2.600z" stroke={PAPER} strokeWidth=".5" />
      <path d="M98.500 40.500v-3.500M101.500 40.500v-3.500M104.500 41v-3" {...hair} strokeWidth="1.100" />
      {/* cockpit, windscreen, the pilot and his scarf */}
      <path d="M48.500 40.500q5.500-2.200 11.500 0zM64 40.500q4-1.800 8.500 0z" fill={PAPER} stroke={INK} strokeWidth=".6" />
      <path d="M60 40.500L62.500 35" {...hair} strokeWidth=".9" />
      <g transform="rotate(9 52.500 37.800)"><Pennant x={52.5} y={37.8} len={18} h={4.6} segs={3} rest={-80} /></g>
      <circle cx="54.800" cy="36.200" r="3.900" />
      <path d="M55.800 35.200h3.200" fill="none" stroke={PAPER} strokeWidth="1.700" strokeLinecap="round" />
      <path d="M51.500 39h6.500v2h-6.500z" fill={ACCENT} />
      {/* wings: doped linen with ribs */}
      <path d="M65 27h31q3.200 0 3.200 2t-3.200 2h-31q-3.200 0-3.200-2t3.200-2z" fill={PAPER} stroke={INK} strokeWidth=".9" />
      <path d="M68 27.400v3.200M73 27.400v3.200M78 27.400v3.200M83 27.400v3.200M88 27.400v3.200M93 27.400v3.200" {...hair} strokeWidth=".4" opacity=".6" />
      <path d="M62 53.500h31q3.200 0 3.200 2t-3.200 2h-31q-3.200 0-3.200-2t3.200-2z" fill={PAPER} stroke={INK} strokeWidth=".9" />
      <path d="M65 53.900v3.200M70 53.900v3.200M75 53.900v3.200M80 53.900v3.200M85 53.900v3.200M90 53.900v3.200" {...hair} strokeWidth=".4" opacity=".6" />
      {/* near wheel */}
      <path d="M76.500 57.500L83.500 68.500 88.500 57.500" {...hair} strokeWidth="1.200" />
      <circle cx="83.500" cy="69.500" r="5.200" />
      <circle cx="83.500" cy="69.500" r="2.300" fill={PAPER} />
      <circle cx="83.500" cy="69.500" r=".8" />
      {/* propeller */}
      <path d="M108.500 44.500h2.500q1.500 2.500 0 5h-2.500z" />
      {rest
        ? <path d="M111.500 47C113 41 113.500 35 112.300 29.500 110.500 35 110.300 41 111.500 47ZM111.500 47C110 53 109.500 59 110.700 64.500 112.500 59 112.700 53 111.500 47Z" transform="rotate(14 111.500 47)" />
        : <>
          <ellipse cx="112" cy="47" rx="2.300" ry="18" fill={PAPER} opacity=".4" stroke={INK} strokeWidth=".35" />
          <J x={112} y={47} k="bp-prop">
            <path d="M112 47C113.500 41 114 35 112.800 29.500 111 35 110.800 41 112 47ZM112 47C110.500 53 110 59 111.200 64.500 113 59 113.200 53 112 47Z" opacity=".85" />
          </J>
        </>}
    </>
  )
}

export function BiplaneArt() {
  const m = useMotion()
  if (m === 'resting') {
    return (
      <g className="ljs-biplane">
        <ellipse cx="60" cy="89.600" rx="40" ry="1.700" opacity=".2" />
        <g transform="translate(0 13.300) rotate(-12.500 83.500 74.700)"><Machine /></g>
        <path d="M88.500 88.500h5.500l-3.500-5z" />
      </g>
    )
  }
  return (
    <g className="ljs-biplane">
      {m === 'moving' && <>
        <g transform="translate(0 16)"><path className="ljs-fxo ljs-bp-wisp" d={WISP} {...hair} strokeWidth=".7" style={{ animationDuration: '6.5s' }} /></g>
        <g transform="translate(0 80) scale(.7)"><path className="ljs-fxo ljs-bp-wisp" d={WISP} {...hair} strokeWidth=".8" style={{ animationDuration: '9s', animationDelay: '-3s' }} /></g>
      </>}
      <Puffs x={99} y={36} count={5} k="bp-exhaust" r={1.9} period={1.3} sw={0.5} fill="#d9c9a6" />
      <J x={64} y={48} k="bp-fly">
        <Machine />
      </J>
      {m === 'moving' && <g transform="translate(0 66) scale(1.1)"><path className="ljs-fxo ljs-bp-wisp" d={WISP} {...hair} strokeWidth=".7" style={{ animationDuration: '4.2s', animationDelay: '-1.5s' }} /></g>}
    </g>
  )
}
