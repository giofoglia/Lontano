// The railway post: a tank engine with turning drivers and working rods, and a mail van behind.
import { ACCENT, GroundMarks, Glow, INK, J, LAMP, PAPER, Puffs, Wheel, cloud, cut, hair, useMotion } from './parts'

const D = 0.92 // one turn of the driving wheels, in seconds

function Driver({ cx }: { cx: number }) {
  return (
    <Wheel cx={cx} cy={78.5} r={9.5} spokes={10} rim={1.8} paper>
      {/* counterweight and crank pin */}
      <path d={`M${cx - 7.4} ${78.5 - 2.6}A7.800 7.800 0 0 0 ${cx - 7.4} ${78.5 + 2.6}L${cx - 3} ${78.5 + 1.6}V${78.5 - 1.6}Z`} />
      <circle cx={cx + 3.4} cy={78.5} r="1.500" />
    </Wheel>
  )
}

export function TrainArt() {
  const m = useMotion()
  return (
    <g className="ljs-train" style={{ ['--ljs-d' as string]: `${D}s` }}>
      {/* a telegraph pole slips by behind */}
      {m === 'moving' && (
        <g className="ljs-fxo ljs-train-pole" opacity=".5">
          <path d="M0 34V88M-6 39.500h12M-4.500 45h9" {...hair} strokeWidth="1.100" />
          <path d="M-6 39.500v-2.200M6 39.500v-2.200M-4.500 45v-2M4.500 45v-2" {...hair} strokeWidth="1.300" />
        </g>
      )}
      {/* the rail */}
      <path d="M4 88.600h120" {...hair} strokeWidth="1" opacity=".75" />
      <path d="M-3 88.600h4M127 88.600h4" {...hair} strokeWidth="1" opacity=".35" />
      <GroundMarks period={0.55} from={124} to={2} y={91.4} count={3} long />

      {/* smoke and steam */}
      <Puffs x={108.5} y={27} count={7} k="smoke" r={3.6} period={2.5} fill2="#d9c9a6" />
      <Puffs x={108.5} y={27} count={3} k="smoke-lazy" r={3} period={5.4} only="resting" />
      <Puffs x={121} y={81.5} count={2} k="steam-low" r={2.2} period={D} sw={0.5} />
      {m === 'moving' && (
        <g transform="translate(69.500 43)">
          <path className="ljs-fxo ljs-train-whistle" d={cloud(4.2, 8, 1)} fill={PAPER} stroke={INK} strokeWidth=".6" />
        </g>
      )}

      {/* ── the mail van ── */}
      <J x={24} y={88} k="train-rock" ph={0.4}>
        <path d="M46 70h6.500" {...hair} strokeWidth="1.600" />
        <path d="M2.500 41.800q21.500-3 43.500 0v2.700h-43.500z" />
        <path d="M10 39.500h28q1.500 0 1.500 1.200h-31q0-1.200 1.500-1.200z" />
        <path d="M4 44.500h40.500v24.500h-40.500z" />
        <path d="M4 60h40.500v9h-40.500z" fill={ACCENT} />
        <path d="M4 60h40.500" {...cut} strokeWidth=".7" />
        <path d="M7.500 48.500h6v7h-6zM35 48.500h6v7h-6z" fill={LAMP} />
        <path d="M18 47h12.500v20.500h-12.500z" fill="none" stroke={PAPER} strokeWidth=".8" />
        <path d="M24.200 47v20.500" {...cut} strokeWidth=".6" />
        {/* post horn on the door */}
        <path d="M20.500 56.500a2.300 2.300 0 1 1 3 2.200h4.500l1.800-1.600v3.800l-1.800-1.400" {...cut} strokeWidth=".8" />
        <path d="M2 69h44.500v3.200h-44.500z" />
        <path d="M.5 70.500h2M2 66.500h2v3h-2z" {...hair} strokeWidth="1.400" />
        <circle cx="3" cy="65" r="1.300" fill={ACCENT} stroke={PAPER} strokeWidth=".4" />
        <path d="M9 72l4 9.500 4-9.500M32 72l4 9.500 4-9.500" {...hair} strokeWidth="1.100" />
      </J>
      <g style={{ ['--ljs-d' as string]: `${D * 0.6}s` }}>
        <Wheel cx={13} cy={82.4} r={5.6} spokes={8} rim={1.4} paper />
        <Wheel cx={36} cy={82.4} r={5.6} spokes={8} rim={1.4} paper />
      </g>

      {/* ── the engine ── */}
      <g style={{ ['--ljs-d' as string]: `${D * 0.5}s` }}><Wheel cx={119} cy={83.5} r={4.6} spokes={6} rim={1.300} paper /></g>
      <J x={88} y={88} k="train-rock">
        {/* frame, cab and bunker */}
        <path d="M52 66.500h70v5h-70z" />
        <path d="M52.500 40h14v27h-14z" />
        <path d="M50 37.200q9.500-3 19.500 0v2.900h-19.500z" />
        <path d="M56 43.500q3.500-2 7 0v8h-7z" fill={LAMP} />
        <path d="M52.500 56.500h14M55 60h9v4.500h-9z" {...cut} strokeWidth=".7" />
        {/* boiler, tank, smokebox */}
        <path d="M66 47.500h39v19.500h-39z" />
        <path d="M104 46h8.500q3.500 4 3.500 10.500t-3.500 10.500h-8.500z" />
        <path d="M68.500 55h27v11.500h-27z" stroke={PAPER} strokeWidth=".7" />
        <path d="M71 57.500h22v6.500h-22z" fill="none" stroke={PAPER} strokeWidth=".5" opacity=".8" />
        <path d="M78.500 47.500v7.500M98.500 47.500v19M104 46v21" {...cut} strokeWidth=".7" />
        <path d="M112.500 51q1.500 5.500 0 11" {...cut} strokeWidth=".6" />
        <circle cx="109" cy="56.500" r="1" fill={PAPER} />
        {/* chimney with its copper cap, dome, whistle */}
        <path d="M105.800 47l1-15.500h3.800l1 15.500z" />
        <path d="M105.200 28.800h7l.9 3.200h-8.800z" fill={ACCENT} stroke={INK} strokeWidth=".7" />
        <path d="M83 48c0-9.500 10-9.500 10 0z" fill={ACCENT} stroke={INK} strokeWidth=".8" />
        <path d="M86 43q2-2.500 4.500-1" {...cut} strokeWidth=".7" />
        <path d="M69.500 47.500v-4" {...hair} strokeWidth="1.500" />
        <path d="M68.300 43.200h2.400" {...hair} strokeWidth="1" />
        {/* lamp and buffer beam */}
        <Glow cx={115.5} cy={44} r={11} />
        <path d="M113.500 42h3.600v4.200h-3.600z" fill={LAMP} stroke={INK} strokeWidth=".8" />
        <path d="M115.300 40.500v1.500" {...hair} strokeWidth="1" />
        <path d="M121 64.500h3.200v9.500h-3.200z" fill={ACCENT} stroke={INK} strokeWidth=".7" />
        <path d="M124.200 69.500h2.300M126.500 67.500v4" {...hair} strokeWidth="1.400" />
        {/* cylinder */}
        <path d="M108.500 74.500h11.500v8h-11.500z" stroke={PAPER} strokeWidth=".6" />
        <path d="M110.500 74.500v8M117.500 74.500v8" {...cut} strokeWidth=".5" />
      </J>
      <Driver cx={70} />
      <Driver cx={90} />
      {/* coupling rod, connecting rod and crosshead */}
      <J k="train-xhead">
        <path d="M103.400 78.500H110" {...hair} strokeWidth="1.300" />
        <path d="M102 76.300h3v4.400h-3z" stroke={PAPER} strokeWidth=".5" />
      </J>
      <J k="train-crank">
        <path d="M73.400 78.500h20" {...hair} strokeWidth="2.200" />
        <path d="M73.400 78.500h20" {...cut} strokeWidth=".6" />
        <J x={93.4} y={78.5} k="train-rod">
          <path d="M93.400 78.500h10" {...hair} strokeWidth="1.800" />
        </J>
        <circle cx="73.400" cy="78.500" r="1.300" fill={PAPER} stroke={INK} strokeWidth=".6" />
        <circle cx="93.400" cy="78.500" r="1.300" fill={PAPER} stroke={INK} strokeWidth=".6" />
      </J>
    </g>
  )
}
