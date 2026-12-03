// The mail coach: spoked wheels, a body swaying on its springs, coachman with a whip, guard with the post horn, two trotting horses.
import { ACCENT, GroundMarks, Glow, INK, J, LAMP, PAPER, Puffs, Wheel, cut, hair, useMotion } from './parts'
import { Horse } from './Horse'

export function CoachArt() {
  const m = useMotion()
  return (
    <g className="ljs-coach">
      <ellipse cx="36" cy="89.600" rx="33" ry="1.700" opacity=".2" />
      <ellipse cx="100" cy="89.600" rx="24" ry="1.500" opacity=".2" />
      <GroundMarks period={0.95} from={122} to={2} y={91} count={3} long />
      <Puffs x={8} y={85} count={4} k="dust-far" r={3.4} period={1.5} sw={0.6} />
      <Puffs x={76} y={86.5} count={2} k="dust" r={2.2} period={0.62} sw={0.5} />

      {/* the team: the off horse a little ahead and paler */}
      <g className="ljs-far" transform="translate(63.500 33.800) scale(.6)">
        <Horse gait="trot" ph={0.5} collar />
      </g>
      {/* pole, reins and traces */}
      <path d="M60 77.500L104 70.500" {...hair} strokeWidth="1.300" />
      <path d="M64 40.500L120 57M64 40.500L125 55.500" {...hair} strokeWidth=".45" />
      <g transform="translate(58 35.200) scale(.6)">
        <Horse gait="trot" collar
          tack={<path d="M88 60.500L48 62M50 46.500v20M78 45v21.500" {...cut} strokeWidth="1.100" />} />
      </g>
      <path d="M86 73L62 74.500" {...hair} strokeWidth=".7" />

      {/* undercarriage */}
      <path d="M20 74.500L52 77.500" {...hair} strokeWidth="1.800" />
      <path d="M13.500 73.500c-6.500-5-7.500-12-3-18.500M57.500 75.500c6-4.500 6.500-10.500 3-16" {...hair} strokeWidth="1.400" />

      <J x={32} y={72} k="coach-sway">
        {/* hind boot with the guard, who sounds the horn now and then */}
        <path d="M2.500 48.500h8.500v12.500h-6.500z" />
        <path d="M3.500 37.500c.5-3 5.500-3 6.500 0l1 11h-8z" fill={ACCENT} stroke={PAPER} strokeWidth=".5" />
        <circle cx="7.200" cy="32.200" r="3.100" />
        <path d="M3.800 30h7q1.200 0 1.200.8t-1.200.8h-7q-1.200 0-1.200-.8t1.200-.8zM4.800 30l.3-4.600h4.400l.4 4.600z" />
        <J x={10} y={33.5} a={-26} r={52} k="coach-horn">
          <path d="M9.500 33.500L27.500 33.500" {...hair} strokeWidth="1" />
          <path d="M26.500 33.500l3.500-2.200v4.400z" />
          {m === 'moving' && <path className="ljs-fxo ljs-coach-toot" d="M32.500 31q2 2.500 0 5M35.500 29.500q3 4 0 8" {...hair} strokeWidth=".7" />}
        </J>
        <path d="M7 38.500l4.500-3.500" fill="none" stroke={ACCENT} strokeWidth="2.400" strokeLinecap="round" />

        {/* roof and mail on top */}
        <path d="M16 26.500h9.500v6.500h-9.500zM27.500 33c-.8-4.500 1.200-7 4.200-7s5 2.500 4.200 7zM38 28.500h7.500v4.500h-7.500z" />
        <path d="M16 29.500h9.500M20.700 26.500v6.500M30 28q1.700 1 3.400 0" {...cut} strokeWidth=".6" />
        <path d="M11.500 30.500v3M49 30.500v3M11.500 30.500h37.500" {...hair} strokeWidth=".7" />
        <path d="M8.500 33.200q21.500-2.700 43.500 0 1.300.3 1.300 1.500t-1.300 1.300h-43.500q-1.300 0-1.300-1.300t1.300-1.500z" />
        {/* body: black upper quarters with windows, oxblood lower panels */}
        <path d="M10.500 36h39.500v15h-39.500z" />
        <path d="M13.500 38.800h8v8.200h-8zM24.800 38.800h9.400v8.200h-9.400zM37.500 38.800h8.500v8.200h-8.500z" fill={PAPER} />
        <path d="M13.500 41.500l8 3.500M37.500 41l8.500 4" {...hair} strokeWidth=".5" opacity=".6" />
        <path d="M9.500 50.500h41.500c0 8.500-4.500 14.500-12 14.500h-17.500c-7.500 0-12-6-12-14.500z" fill={ACCENT} stroke={INK} strokeWidth="1" />
        <path d="M23.500 51v13.500M35.500 51v13.500M12 54.500h9M38 54.500h10" {...cut} strokeWidth=".7" />
        <circle cx="29.500" cy="56.500" r="2.300" fill="none" stroke={PAPER} strokeWidth=".7" />
        <path d="M29.500 54.900v3.200M27.900 56.500h3.200" {...cut} strokeWidth=".6" />
        <path d="M33.200 51.800v1.600" {...cut} strokeWidth="1" />
        {/* fore boot, footboard and the coachman */}
        <path d="M50.500 45h10.500l2.500 15.500h-13z" />
        <path d="M61.500 58.500l6.500-3.500" {...hair} strokeWidth="1.400" />
        <path d="M52.500 49h7M52.500 53h8" {...cut} strokeWidth=".6" />
        <path d="M52.200 33.500c1-3.500 7-3.500 8.300.5l1.500 11.500h-10.300z" fill={ACCENT} stroke={PAPER} strokeWidth=".5" />
        <path d="M52.500 38.500q4.500 2.500 8.800.4" {...cut} strokeWidth=".7" />
        <path d="M59 44.500l5.500 2.500-1 8" {...hair} strokeWidth="2.600" />
        <circle cx="56.800" cy="28.200" r="3.300" />
        <path d="M59.700 26.800l1.900 2-1.600.7.200 1.300-1.700.5z" />
        <path d="M53 25.600h7.600q1.300 0 1.300.9t-1.300.9h-7.600q-1.300 0-1.300-.9t1.300-.9zM53.800 25.700l.2-5.600h5.400l.4 5.600z" />
        <path d="M57.500 35.500l6.500 5" fill="none" stroke={ACCENT} strokeWidth="2.500" strokeLinecap="round" />
        <circle cx="64.300" cy="40.700" r="1.400" />
        {/* the whip: a flick now and then */}
        <J x={62} y={38} a={-8} r={-30} k="coach-whip">
          <path d="M62 38L77 16.500" {...hair} strokeWidth=".9" />
          <path d="M77 16.500c5-3 10-1.500 13 3.500" {...hair} strokeWidth=".5" />
        </J>
        {/* lamp */}
        <Glow cx={52.5} cy={43} r={10} />
        <path d="M51 40.500h3.200l.5 4.500h-4.200z" fill={LAMP} stroke={INK} strokeWidth=".8" />
        <path d="M50.600 40.300h4M52.600 38.800v1.500" {...hair} strokeWidth=".9" />
      </J>

      <g style={{ ['--ljs-d' as string]: '1.5s' }}><Wheel cx={20} cy={74.5} r={13.5} spokes={10} rim={1.7} paper /></g>
      <g style={{ ['--ljs-d' as string]: '1.2s' }}><Wheel cx={52} cy={77.5} r={10.5} spokes={8} rim={1.6} paper /></g>
    </g>
  )
}
