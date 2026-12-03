// The carrier pigeon: a real wingbeat with a glide now and then, a message tube on the leg; at rest it perches on a post.
import { ACCENT, INK, J, PAPER, cut, hair, useMotion } from './parts'

const SHADE = '#d9c9a6'
// a raised wing, hinged along the back at (66,45): leading edge to the right, fingered primaries at the tip
const WING = 'M79.500 43C80.500 27 74 8 59 -4.500 60 3.500 59 9.500 56 15 58.500 15 60.200 16 61 18 56.500 20.500 53.500 25 52 30 54.500 29.500 57 30.500 58 32.500 54.500 35.500 52.500 40.500 53 47Z'

function Wing({ far, glide }: { far?: boolean; glide?: boolean }) {
  return (
    <J x={66} y={45} a={far ? -3 : -8} k={glide ? 'pg-glide' : 'pg-wing'} ph={far && !glide ? 0.06 : 0}>
      <g transform={far ? 'translate(4.500 -1.500)' : undefined}>
        <path d={WING} fill={far ? SHADE : PAPER} stroke={INK} strokeWidth=".9" strokeLinejoin="round" />
        {!far && <>
          {/* feather shafts, two dark bars across the coverts, dark tips */}
          <path d="M75.500 40.500C75 26.500 70 11.500 61.500 1.500M70 42.500C69.500 33 66 23.500 61.200 18.500M64 44C63.500 39.500 61.200 35 58.200 32.800" {...hair} strokeWidth=".45" opacity=".75" />
          <path d="M77.500 33.500L66 36.500M76 26L64.500 29.500" {...hair} strokeWidth="1.500" />
          <path d="M59 -4.500C60 3.500 59 9.500 56 15 58.500 15 60.200 16 61 18L64.500 6.500Z" />
        </>}
      </g>
    </J>
  )
}

function Flying() {
  const m = useMotion()
  return (
    <J k="pg-bob">
      <J k="pg-beat">
        <g transform="translate(0 5)">
          <g className={m === 'moving' ? 'ljs-pg-flapset' : undefined}><Wing far /></g>
          {m === 'moving' && <g className="ljs-fxo ljs-pg-glideset"><Wing far glide /></g>}
          {/* tail fan with its dark band */}
          <J x={43} y={50.5} k="pg-tail">
            <path d="M44 46.500L22.500 42 18.500 46.500 20.500 49.500 17.500 52.500 21 56.800 44.500 54.800Z" fill={PAPER} stroke={INK} strokeWidth=".9" strokeLinejoin="round" />
            <path d="M27 43L22.500 42 18.500 46.500 20.500 49.500 17.500 52.500 21 56.800 26.500 56.300Z" />
            <path d="M41 48.500 27 46.500M41 50.800 26.500 51M41 53 27 54.500" {...hair} strokeWidth=".4" opacity=".7" />
          </J>
          {/* tucked leg with the message tube */}
          <path d="M63.500 57.500L55.500 62l1 1.500 3.400-.8-.4 1.800 5.800-3.800z" />
          <path d="M62.300 57.300l-4.800 2.400 1.200 2.400 4.800-2.400z" fill={ACCENT} stroke={INK} strokeWidth=".5" />
          {/* body: small round head, full breast */}
          <path d="M41 47.500C50 42 62 39 72 39.500 77 38 80 34 83.500 31 87 28 92 29 93.500 33 94.200 35.500 93.800 37.500 93 39.500 94.500 43.500 93 49.500 88.500 53.500 83 58 74 59.500 64 58.800 55 58 47 56 41.500 54Z"
            fill={PAPER} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
          <path d="M41 47.500C50 42 62 39 72 39.500 77 38 80 34 83.500 31 87 28 92 29 93.500 33 94.200 35.500 93.800 37.500 93 39.500 94.500 43.500 93 49.500 88.500 53.500 83 58 74 59.500 64 58.800 55 58 47 56 41.500 54Z" opacity={m === 'still' ? 0.42 : 0.2} />
          <path d="M93.300 33.400L100 36.300 93.600 37.800Z" />
          <circle cx="89.300" cy="33.400" r="1.050" />
          <path d="M81.500 35.500q2.500 4 1 8.500M84.500 33.800q3 4.500 1.500 10M78.800 37.800q1.500 3 .5 6M87.300 38.500q1.200 2.500 .2 5" {...hair} strokeWidth=".5" opacity=".8" />
          <path d="M86 54.500q-9 3.500-22 2.800M72 52.500q-6 1.500-12 .8" {...hair} strokeWidth=".4" opacity=".6" />
          <g className={m === 'moving' ? 'ljs-pg-flapset' : undefined}><Wing /></g>
          {m === 'moving' && <g className="ljs-fxo ljs-pg-glideset"><Wing glide /></g>}
        </g>
      </J>
    </J>
  )
}

function Perched() {
  return (
    <>
      <ellipse cx="64" cy="89.600" rx="9" ry="1.400" opacity=".2" />
      {/* a milestone post */}
      <path d="M59.500 71.500h9.500l1 17.500h-11.500z" />
      <path d="M57.500 69.500h13.500q1 0 1 1.200t-1 1.200h-13.500q-1 0-1-1.200t1-1.200z" />
      <path d="M62 76v9M66.500 75v6" {...cut} strokeWidth=".6" opacity=".8" />
      <J x={62} y={62} kr="breathe">
        <J x={50} y={59} kr="pg-flick">
          <path d="M51.500 55.500L35 65.500l1 3 2.500-.5-.5 3 16.500-8.500z" fill={PAPER} stroke={INK} strokeWidth=".9" strokeLinejoin="round" />
          <path d="M39.500 62.800L35 65.500l1 3 2.500-.5-.5 3 4.500-2.300z" />
        </J>
        <path d="M60 69.500v-6M65.500 69.500v-6.500M58 69.600h3.800M63.500 69.600h3.800" {...hair} strokeWidth="1.100" />
        <path d="M58.800 64h2.400v3.600h-2.400z" fill={ACCENT} stroke={INK} strokeWidth=".4" />
        <path d="M46.500 60C44.500 52 50.500 44 62.500 42.500 66.500 41.800 69.500 42.500 71 44 76.500 49.500 75 58 67.500 62.500 60.500 66 51 65.500 46.500 60Z" fill={PAPER} stroke={INK} strokeWidth="1" />
        <path d="M46.500 60C44.500 52 50.500 44 62.500 42.500 66.500 41.800 69.500 42.500 71 44 76.500 49.500 75 58 67.500 62.500 60.500 66 51 65.500 46.500 60Z" opacity=".2" />
        {/* folded wing with its two bars */}
        <path d="M52 50.500C57.500 46 65.500 46.500 69 51.500 66 58 56.500 62 46.800 60.500" {...hair} strokeWidth=".7" />
        <path d="M53.500 58l9-3.400M50.500 60.300l10.500-3.800" {...hair} strokeWidth="1.500" />
        <J x={70} y={45} kr="pg-peck">
          <path d="M66.500 47.500C68 42 69 36.500 72.500 34 76.500 31.500 81 34 81 38 81 41.500 78.500 43 76.500 44.500L73.500 50.500Z" fill={PAPER} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
          <path d="M67.500 47.200L73.200 49.800" fill="none" stroke={PAPER} strokeWidth="1.600" />
          <path d="M80.600 36.500L86 38.600 80.800 40Z" />
          <circle cx="77" cy="37" r="1" />
          <path d="M69.800 42.500q1.500 2.500 4.200 3.500M70.800 39.500q1.500 2.500 4.500 3.200" {...hair} strokeWidth=".5" opacity=".8" />
        </J>
      </J>
    </>
  )
}

export function PigeonArt() {
  const m = useMotion()
  return <g className="ljs-pigeon">{m === 'resting' ? <Perched /> : <Flying />}</g>
}
