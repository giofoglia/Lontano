// A horse with articulated legs (gallop for the post rider, trot in harness), and the post rider himself.
import type { ReactNode } from 'react'
import { ACCENT, GroundMarks, INK, J, PAPER, Puffs, cut, hair, limb } from './parts'

type Gait = 'gal' | 'trot'
type Pose = [number, number]

/** still poses: [upper, lower] for near fore, far fore, near hind, far hind */
const STILL: Record<Gait, [Pose, Pose, Pose, Pose]> = {
  gal: [[-52, 12], [-38, 3], [49, -5], [38, -2]],
  trot: [[-26, 46], [20, 2], [36, -8], [0, -50]],
}
/** phase of each leg within the stride */
const PHASE: Record<Gait, [number, number, number, number]> = {
  gal: [0.6, 0.5, 0, 0.9],
  trot: [0, 0.5, 0.5, 0],
}

function Fore({ pose, ph, gait }: { pose: Pose; ph: number; gait: Gait }) {
  return (
    <J x={84} y={57} a={pose[0]} r={0} k={gait + '-fu'} ph={ph}>
      <path d={limb(84, 57, 14.5, 6.8, 4)} />
      <J x={84} y={71.5} a={pose[1]} r={0} k={gait + '-fl'} ph={ph}>
        <path d={limb(84, 71.5, 10.5, 3.7, 2.9)} />
        <path d="M82.500 81.400l-1.500 4.900q0 1.500 1.500 1.500h4.300q1.200 0 .9-1.300l-1.700-5.100z" />
      </J>
    </J>
  )
}

function Hind({ pose, ph, gait }: { pose: Pose; ph: number; gait: Gait }) {
  return (
    <J x={41} y={56} a={pose[0]} r={18} k={gait + '-hu'} ph={ph}>
      <path d={limb(41, 56, 16, 9, 4.2)} />
      <J x={41} y={72} a={pose[1]} r={-18} k={gait + '-hl'} ph={ph}>
        <path d={limb(41, 72, 11.5, 4, 3)} />
        <path d="M39.500 82.900l-1.500 4.400q0 1.500 1.500 1.500h4.300q1.200 0 .9-1.300l-1.700-4.600z" />
      </J>
    </J>
  )
}

/** The horse, facing right, hooves on y=88. `tack` is drawn over the body, `rider` on top of everything. */
export function Horse({ gait, ph = 0, rider, tack, collar }: { gait: Gait; ph?: number; rider?: ReactNode; tack?: ReactNode; collar?: boolean }) {
  const st = STILL[gait], p = PHASE[gait]
  const f = (x: number) => (x + ph) % 1
  return (
    <J x={62} y={62} k={gait + '-bob'} ph={ph}>
      <g className="ljs-far">
        <Fore pose={st[1]} ph={f(p[1])} gait={gait} />
        <Hind pose={st[3]} ph={f(p[3])} gait={gait} />
      </g>
      {/* tail: streams when running, hangs at rest */}
      <J x={33.5} y={50} a={gait === 'gal' ? 0 : -38} r={-70} k={gait + '-tail'} kr="tail-swish" ph={ph}>
        <path d="M35 47.200C29.500 43.800 24 43.600 19.500 45.500 22.500 47 25 49.800 26.500 53.500 30 54.200 33 53.200 35.500 51z" />
        <J x={22} y={47.5} a={gait === 'gal' ? 0 : -12} r={-10} k={gait + '-tail2'} ph={ph}>
          <path d="M25.500 44.200C18 41.600 10.500 43.500 4 49.500 10 48.200 15.500 50 20 54.200 23.500 53.200 26 50.500 27 47z" />
          <path d="M22 47.500C17 46.200 12 47 8 48.500M22.500 50.500C19 49.800 16 50 14 50.600" {...cut} strokeWidth=".6" />
        </J>
      </J>

      <path d="M79 44.500C73 44 66 47.500 58 47 52 46.500 47 44 42 44.500 36 45 32 49 32 55 32 60 35 64 40 66 46 68 54 67 60 67.500 68 68.500 76 68 81 65 86 63.500 90 60 91 55 91.500 50 88 46 84 43Z" />
      <Hind pose={st[2]} ph={f(p[2])} gait={gait} />
      <Fore pose={st[0]} ph={f(p[0])} gait={gait} />
      {/* muscle and flank, cut in light lines */}
      <path d="M36 53.500C37 58 39.500 61.500 43.500 63.500M47.500 62.500C51 64 56 64.200 60 63.800M79.500 49.500C81 54 81 59 79 63" {...cut} strokeWidth=".7" opacity=".85" />
      {tack}

      {/* neck and head */}
      <J x={84} y={50} a={gait === 'gal' ? 10 : 2} r={-2} k={gait + '-neck'} kr="nod" ph={ph}>
        <path d="M95.500 22.500l.5-4.800 2.300 3.800z" />
        <path d="M77 46C80 38 88 28 96 22.500L97.500 17.200 100.500 21.500C103 22.500 105.500 25 107.500 29L112.500 37C113.500 39 113 41.500 110.500 42 108.500 42.400 107 41.500 106 40 104 38.500 102 37.500 100 37.500 98.500 40 97 44 95.500 48 94 53 92 57 89 60 84 60 78 54 77 46Z" />
        {/* mane, lock by lock */}
        {([[80, 40.5, 0], [83.5, 35.5, 0.12], [87.5, 30.5, 0.24], [91.5, 26.3, 0.36], [95.5, 23, 0.48]] as [number, number, number][]).map(([bx, by, d], i) => (
          <J key={i} x={bx} y={by} a={gait === 'gal' ? 0 : -42} r={-78} k={gait + '-mane'} ph={(ph + d) % 1}>
            <path d={`M${bx + 1.6} ${by - 1.6}q-3.600-4.600-9.800-3.200 4.200.8 6 5.800z`} />
          </J>
        ))}
        <circle cx="103.600" cy="27.400" r=".95" fill={PAPER} />
        <circle cx="110.800" cy="39.200" r=".6" fill={PAPER} />
        <path d="M99.500 23.500L108 40.500M105.800 36.200l4.600-2.600M100.500 26.500l4.400-2.400" {...cut} strokeWidth=".65" />
        {collar
          ? <path d="M79.500 44.500C83 49 86.500 55 88.500 60.500" fill="none" stroke={ACCENT} strokeWidth="2.600" strokeLinecap="round" />
          : <>
            <path d="M107.500 40.800C100 44 90 44.500 81 42.600" {...hair} strokeWidth="1.500" />
            <path d="M107.500 40.800C100 44 90 44.500 81 42.600" {...cut} strokeWidth=".6" />
          </>}
      </J>
      {rider}
    </J>
  )
}

function Rider() {
  return (
    <>
      {/* saddle cloth and saddlebag */}
      <path d="M51.500 46.200q8.500 2.600 18 0l1.500 9.300q-10.500 3.200-21 0z" fill={PAPER} stroke={INK} strokeWidth=".9" />
      <path d="M51.300 52.800q9.500 2.600 19.200.2" fill="none" stroke={ACCENT} strokeWidth="1.100" />
      <J x={52} y={50} k="rd-bag">
        <path d="M46.500 50.500h8.500q1 0 1 1v7.500q0 1.500-1.500 1.500h-7.500q-1.500 0-1.500-1.500v-7.500q0-1 1-1z" fill={PAPER} stroke={INK} strokeWidth=".9" />
        <path d="M45.500 54.200q5.200 2.800 10.500 0M50.200 55.500v2.300" {...hair} strokeWidth=".8" />
      </J>
      {/* near leg: white breeches, black boot in the stirrup */}
      <path d="M69.500 52.600v14" {...hair} strokeWidth=".7" />
      <path d={limb(59, 45, 13, 7.2, 5.6)} transform="rotate(-54 59 45)" fill={PAPER} stroke={INK} strokeWidth=".9" />
      <g transform="rotate(14 69.5 52.600)">
        <path d={limb(69.5, 52.6, 11.5, 5.4, 3.8)} stroke={PAPER} strokeWidth=".7" />
        <path d="M67.600 63.600h3.800l1 1.800q3.600.4 4.400 1.900v1h-9.200z" stroke={PAPER} strokeWidth=".6" />
      </g>
      {/* body: red coat with flying tails, arm to the reins, low top hat */}
      <J x={59} y={45} a={14} r={3} k="rd-post" kr="breathe">
        <J x={58} y={43} r={-58} k="rd-tails">
          <path d="M59 40C52.500 38.500 45.500 40 39.500 45 45 44.600 49.500 46.500 53 50L60 46.500z" fill={ACCENT} stroke={PAPER} strokeWidth=".5" />
          <path d="M56 43C51 42.500 47 43.500 44 45" {...cut} strokeWidth=".6" />
        </J>
        <path d="M55.300 46.500C54.800 38 57.500 31 61.800 26.300L68.300 27.300C70 33 68.600 40.500 65.500 47.500Z" fill={ACCENT} />
        <path d="M56 42.500l10.800 1.300M64.500 28.500c1.600 4 1.500 9 .5 13.500" {...cut} strokeWidth=".8" />
        <path d="M62.500 23.500h5.500v4h-5.500z" />
        <circle cx="66.800" cy="20.800" r="4.300" />
        <path d="M70.500 18.800l2.500 2.800-2.100.8.300 1.700-2.300.7z" />
        <path d="M62.500 17.100h10.200q1.800 0 1.800 1t-1.800 1h-10.200q-1.800 0-1.800-1t1.800-1z" />
        <path d="M63 17.200l.3-7.400h7.400l.5 7.400z" />
        <path d="M63.200 15.200h8" {...cut} strokeWidth=".9" />
        <J x={63} y={22.5} k="sway" r={-70}>
          <path d="M63.500 21.500q-5.500-1.600-9.500 1.300 4.500-.2 7.500 2.200z" fill={ACCENT} stroke={PAPER} strokeWidth=".4" />
        </J>
        <g transform="rotate(-36 65.500 30)">
          <path d={limb(65.5, 30, 10, 5.4, 4.2)} fill={ACCENT} stroke={PAPER} strokeWidth=".7" />
          <g transform="rotate(-46 65.500 40)">
            <path d={limb(65.5, 40, 8.5, 4.2, 3.2)} fill={ACCENT} stroke={PAPER} strokeWidth=".7" />
            <circle cx="65.500" cy="49.800" r="1.900" />
          </g>
        </g>
      </J>
    </>
  )
}

export function HorseArt() {
  return (
    <g className="ljs-horse">
      <ellipse cx="62" cy="89.6" rx="30" ry="1.8" opacity=".2" />
      <GroundMarks period={0.52} from={120} to={4} y={91} count={3} long />
      <Puffs x={30} y={85} count={4} k="dust-far" r={3.6} period={1.12} sw={0.6} />
      <Horse gait="gal" rider={<Rider />} />
    </g>
  )
}
