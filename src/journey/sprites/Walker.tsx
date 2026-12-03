// The courier on foot: a walking postman with satchel, staff and lantern.
import { ACCENT, GroundMarks, Glow, INK, J, LAMP, PAPER, Puffs, cut, hair, limb } from './parts'

function Leg({ x, y, a, ph, far }: { x: number; y: number; a: [number, number]; ph: number; far?: boolean }) {
  return (
    <J x={x} y={y} a={a[0]} r={0} k="wk-th" ph={ph}>
      <path d={limb(x, y, 14.5, 7.4, 5.4)} />
      <J x={x} y={y + 14} a={a[1]} r={0} k="wk-sh" ph={ph}>
        {/* stocking and buckled shoe */}
        <path d={limb(x, y + 14, 11.5, 5, 3.4)} fill={far ? INK : PAPER} stroke={INK} strokeWidth=".9" />
        <path d={`M${x - 2.3} ${y + 24.6}h4.2l1 2.2q4.4.5 5.3 2.2v1h-10.5z`} />
        {!far && <path d={`M${x - 0.6} ${y + 26.6}h2.6`} {...cut} strokeWidth=".8" />}
      </J>
    </J>
  )
}

export function WalkerArt() {
  return (
    <g className="ljs-foot">
      <ellipse cx="63" cy="89.4" rx="14" ry="1.7" opacity=".2" />
      <GroundMarks period={1.9} from={104} to={24} y={91} count={3} />
      <Puffs x={50} y={86} count={3} k="dust" r={3} period={1.16} stroke={INK} sw={0.6} />

      <J k="wk-bob">
        {/* staff with its lantern, in the far hand */}
        <J x={83.5} y={41.5} a={-9} r={0} k="wk-staff">
          <path d="M83.500 17V87.500" {...hair} strokeWidth="1.900" />
          <circle cx="83.500" cy="16.500" r="1.700" />
          <path d="M83.500 85.500v2.500" {...hair} stroke={ACCENT} strokeWidth="1.900" />
          <path d="M83.500 20.500q4.300-3.600 5 1.700" {...hair} strokeWidth=".8" />
          <J x={88.5} y={22} k="sway" kr="sway-slow">
            <Glow cx={88.5} cy={27.5} r={11} />
            <path d="M86.400 24h4.200l.8 6.400h-5.800z" fill={LAMP} stroke={INK} strokeWidth=".9" />
            <path d="M85.900 23.800h5.200M88.500 22v1.800M86.200 30.800h4.600" {...hair} strokeWidth="1.100" />
          </J>
        </J>

        {/* far leg and far arm */}
        <g className="ljs-far">
          <Leg x={63} y={58} a={[20, 17]} ph={0.5} far />
        </g>
        <J x={65} y={35.5} a={-48} opacity={0.62}>
          <path d={limb(65, 35.5, 11.5, 5.2, 4.2)} />
          <J x={65} y={47} a={-52}>
            <path d={limb(65, 47, 9.5, 4.2, 3.2)} />
            <circle cx="65" cy="57" r="2.100" />
          </J>
        </J>

        <Leg x={62} y={58} a={[-24, 5]} ph={0} />

        {/* coat: back flap sways, torso leans a little into the road */}
        <g transform="rotate(4 62 58)">
          <J x={57} y={50} k="wk-tail">
            <path d="M54.800 47.500L51 64.500l7.500-.6 2.500-14z" fill={ACCENT} />
            <path d="M54.200 62.500l3.200-12" {...cut} strokeWidth=".7" />
          </J>
          <J x={62} y={58} kr="breathe">
            <path d="M59.800 30.800c-3.800 2.400-5.400 9-5 17.200l-.6 15 6.800 1.300 8.800-1.400.4-15c.5-8-1-14-3.800-17z" fill={ACCENT} />
            {/* collar, belt, buttons and lapel, cut in light lines */}
            <path d="M54.800 50.200h15.400" {...cut} strokeWidth="1.100" />
            <path d="M66.200 32.500c1.400 4.500 1.800 10 1.500 16M64.500 52.500l.2 10" {...cut} strokeWidth=".7" />
            <path d="M68.900 37.500v.1M69.300 42v.1M69.400 46.500v.1M68.800 55v.1M68.700 59.500v.1" {...cut} strokeWidth="1.300" />
            <path d="M60 29.500h6.500v3h-6.500z" />
            {/* head in profile, broad hat with a feather */}
            <circle cx="65.300" cy="25" r="4.700" />
            <path d="M69.300 22.800l2.700 3-2.300.9.300 1.800-2.400.8z" />
            <path d="M60.900 26.500q-1.500 2.600-.6 5.500l2.500-1.500z" />
            <path d="M55.500 20.900q10-3.200 21.200-.2 1 1.200-.2 1.900-10.300-2-20.600.2-1.200-.8-.4-1.900z" />
            <path d="M60.300 20.400c-.8-5.600.9-8.600 5.300-8.600s6 3 5.300 8.300z" />
            <path d="M60.500 18.300q5-1.300 10.300-.2" {...cut} strokeWidth=".9" />
            <J x={61.5} y={15.5} k="sway" kr="sway-slow">
              <path d="M62 15.800c-2.600-4.600-7.500-6.200-13-4.600 3.300.3 5.300 1.300 6.800 2.900-2.200-.3-3.900.2-5.200 1.300 3.500-.5 7.500.6 11.400.4z" fill={ACCENT} stroke={PAPER} strokeWidth=".4" />
            </J>
            {/* satchel on its strap, a letter peeping out */}
            <path d="M67 32.500L57 52" {...cut} strokeWidth="1.500" />
            <J x={57} y={52} k="wk-bag">
              <path d="M52.600 52.500l1.700-4.200 6.400 1.100-.9 3.100z" fill={PAPER} stroke={INK} strokeWidth=".7" />
              <circle cx="56.600" cy="50.700" r=".9" fill={ACCENT} />
              <path d="M50.800 52h11.400q1.300 0 1.300 1.300v8.400q0 1.800-1.800 1.800h-10.400q-1.800 0-1.800-1.800v-8.400q0-1.300 1.300-1.300z" fill={PAPER} stroke={INK} strokeWidth="1" />
              <path d="M49.700 56.200q6.800 3.600 13.600 0" {...hair} strokeWidth=".8" />
              <path d="M55.800 57.600h1.600v2.600h-1.600z" />
            </J>
          </J>
          {/* near arm swings against the near leg */}
          <J x={62.5} y={35.500} a={22} r={5} k="wk-arm">
            <path d={limb(62.5, 35.5, 11.5, 5.8, 4.6)} fill={ACCENT} stroke={PAPER} strokeWidth=".7" />
            <J x={62.5} y={47} a={-12} r={-6} k="wk-fore">
              <path d={limb(62.5, 47, 8.5, 4.6, 3.6)} fill={ACCENT} stroke={PAPER} strokeWidth=".7" />
              <path d="M60.700 54.800h3.600" {...cut} strokeWidth="1.300" />
              <circle cx="62.500" cy="57.300" r="2.200" />
            </J>
          </J>
        </g>
      </J>
    </g>
  )
}
