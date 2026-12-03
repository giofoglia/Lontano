// The instruments of the writing desk, drawn in SVG. All share one set of gradients (<DeskDefs/>, rendered
// once by the shelf). Everything stands on a ground line at y = 122 in a 130 unit tall box and is lit from
// the upper left, where the candle is.
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { shade } from '../geometry'

const G = 122

/** Gradients and filters shared by every instrument. */
export function DeskDefs() {
  return (
    <svg className="dk-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="dkBrassH" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#6b4a14" /><stop offset=".18" stopColor="#f3dc96" /><stop offset=".34" stopColor="#c99a3c" />
          <stop offset=".7" stopColor="#8c6420" /><stop offset=".9" stopColor="#b98f3e" /><stop offset="1" stopColor="#4d340c" />
        </linearGradient>
        <linearGradient id="dkBrassV" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f6e2a2" /><stop offset=".35" stopColor="#c99a3c" /><stop offset="1" stopColor="#5e400f" />
        </linearGradient>
        <radialGradient id="dkBrassR" cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#fbeab4" /><stop offset=".45" stopColor="#c99a3c" /><stop offset="1" stopColor="#59390c" />
        </radialGradient>
        <linearGradient id="dkWoodH" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#24120a" /><stop offset=".2" stopColor="#8a5530" /><stop offset=".38" stopColor="#5a321a" />
          <stop offset=".8" stopColor="#2e170c" /><stop offset="1" stopColor="#170a05" />
        </linearGradient>
        <linearGradient id="dkWoodV" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8d5a34" /><stop offset=".3" stopColor="#5d351c" /><stop offset="1" stopColor="#2a150a" />
        </linearGradient>
        <linearGradient id="dkEbonyH" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#0c0907" /><stop offset=".22" stopColor="#5b5048" /><stop offset=".4" stopColor="#231c17" /><stop offset="1" stopColor="#050403" />
        </linearGradient>
        <linearGradient id="dkGlassH" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#dfeee9" stopOpacity=".75" /><stop offset=".14" stopColor="#ffffff" stopOpacity=".5" />
          <stop offset=".4" stopColor="#bcd3cc" stopOpacity=".2" /><stop offset=".85" stopColor="#7c9a93" stopOpacity=".34" /><stop offset="1" stopColor="#4c655f" stopOpacity=".62" />
        </linearGradient>
        {/* cylinder shading to lay over any flat colour */}
        <linearGradient id="dkShadeH" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".38" /><stop offset=".2" stopColor="#fff" stopOpacity=".42" /><stop offset=".42" stopColor="#fff" stopOpacity="0" />
          <stop offset=".75" stopColor="#000" stopOpacity=".2" /><stop offset="1" stopColor="#000" stopOpacity=".5" />
        </linearGradient>
        <linearGradient id="dkShadeV" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".38" /><stop offset=".35" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".42" />
        </linearGradient>
        <linearGradient id="dkTallow" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#b9a67c" /><stop offset=".25" stopColor="#fff8e2" /><stop offset=".6" stopColor="#ead9b0" /><stop offset="1" stopColor="#8f7b52" />
        </linearGradient>
        <radialGradient id="dkFlame" cx=".5" cy=".72" r=".6">
          <stop offset="0" stopColor="#fffbe0" /><stop offset=".4" stopColor="#ffd766" /><stop offset=".8" stopColor="#f08a1c" /><stop offset="1" stopColor="#c8500a" stopOpacity=".7" />
        </radialGradient>
        <radialGradient id="dkHalo" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#ffd98a" stopOpacity=".75" /><stop offset=".4" stopColor="#ffb84a" stopOpacity=".28" /><stop offset="1" stopColor="#ff9a2a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dkShadow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#000" stopOpacity=".62" /><stop offset=".55" stopColor="#000" stopOpacity=".3" /><stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dkDial" cx=".4" cy=".35" r=".75">
          <stop offset="0" stopColor="#fffdf2" /><stop offset=".7" stopColor="#efe4c6" /><stop offset="1" stopColor="#cbb98c" />
        </radialGradient>
        <linearGradient id="dkSteel" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#5d646b" /><stop offset=".3" stopColor="#f2f5f7" /><stop offset=".55" stopColor="#a9b1b8" /><stop offset="1" stopColor="#474d53" />
        </linearGradient>
        <linearGradient id="dkPaperEdge" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".05" /><stop offset="1" stopColor="#000" stopOpacity=".32" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function Art({ w, children, h = 130 }: { w: number; children: ReactNode; h?: number }) {
  return <svg className="dk-art" viewBox={`0 0 ${w} ${h}`} style={{ aspectRatio: `${w} / ${h}` }} aria-hidden="true" focusable="false">{children}</svg>
}
/** soft contact shadow on the shelf, pulled to the right, away from the candle */
const Ground = ({ cx, rx, ry = 5 }: { cx: number; rx: number; ry?: number }) => <ellipse cx={cx + 5} cy={G + 1} rx={rx} ry={ry} fill="url(#dkShadow)" />

// ---------- candle in a brass chamberstick ----------
export function CandleArt({ lit }: { lit: boolean }) {
  return (
    <Art w={84}>
      {lit && <circle className="dk-halo" cx="38" cy="36" r="36" fill="url(#dkHalo)" />}
      <Ground cx={40} rx={36} ry={6} />
      {/* ring handle */}
      <ellipse cx="70" cy="108" rx="8" ry="7" fill="none" stroke="url(#dkBrassV)" strokeWidth="3.4" />
      {/* saucer */}
      <ellipse cx="38" cy="114" rx="33" ry="7.5" fill="#5e400f" />
      <ellipse cx="38" cy="112" rx="33" ry="7.5" fill="url(#dkBrassH)" />
      <ellipse cx="38" cy="111.4" rx="25" ry="4.8" fill="#8c6420" opacity=".7" />
      <ellipse cx="30" cy="110.5" rx="12" ry="1.6" fill="#fff3c4" opacity=".55" />
      {/* socket */}
      <path d="M28 110 q0 -9 3 -12 h14 q3 3 3 12 q-10 3.4 -20 0z" fill="url(#dkBrassH)" />
      <ellipse cx="38" cy="98" rx="9" ry="2.6" fill="url(#dkBrassH)" stroke="#5e400f" strokeWidth=".5" />
      {/* candle */}
      <path d="M31 98 V55 q7 -2.6 14 0 V98 q-7 2.4 -14 0z" fill="url(#dkTallow)" />
      <ellipse cx="38" cy="55" rx="7" ry="2.2" fill="#fff6dc" stroke="#cdb98a" strokeWidth=".5" />
      <path d="M32.5 56 q.6 9 -.6 15 q-1.6 4 .2 7 q2.2 1 1.9 -3 q.4 -10 .5 -18z M43.2 56.5 q1.2 6 .2 11 q.9 2.6 1.6 -.4 v-10.6z" fill="#fff8e2" stroke="#cdb98a" strokeWidth=".35" />
      {lit && <path d="M31 98 V58 q7 -2.6 14 0 V72 q-7 -6 -14 0z" fill="#ffcf7a" opacity=".42" />}
      <path d="M38 55 q-.8 -4 .6 -7" fill="none" stroke="#2a1a10" strokeWidth="1.3" strokeLinecap="round" />
      {lit ? (
        <g className="dk-flame">
          <path d="M38.4 49 c-7 -7 -3.4 -15 .4 -25 c3 9 8 17 -.4 25z" fill="url(#dkFlame)" />
          <path d="M38.5 48.6 c-2.6 -3 -1.4 -6.4 .1 -9.6 c1.6 3.2 2.6 6.6 -.1 9.6z" fill="#5a78c8" opacity=".55" />
        </g>
      ) : (
        <g className="dk-smoke" fill="none" stroke="#d9d2c4" strokeLinecap="round">
          <circle cx="38.6" cy="47.6" r="1.1" fill="#e2622a" stroke="none" className="dk-ember" />
          <path d="M38.6 45 c-4 -6 4 -9 0 -15 c-3 -5 3 -8 1 -14" strokeWidth="1.5" opacity=".5" />
        </g>
      )}
    </Art>
  )
}

// ---------- a ream of the chosen paper ----------
export function PaperStackArt({ color }: { color: string }) {
  const edge = shade(color, -0.22), top = color, dark = shade(color, -0.4)
  return (
    <Art w={104}>
      <Ground cx={52} rx={48} ry={6} />
      {/* blotter board under the ream */}
      <path d="M4 108 L66 96 L100 108 L36 121z" fill="#2c3f31" stroke="#17241b" strokeWidth=".6" />
      {/* the pile */}
      <path d="M8 96 L34 108 V118 L8 106z" fill={edge} />
      <path d="M34 108 L96 97 V107 L34 118z" fill={shade(color, -0.12)} />
      <path d="M8 96 L34 108 V118 L8 106z" fill="url(#dkPaperEdge)" />
      <g stroke={dark} strokeWidth=".35" opacity=".55">
        <path d="M8 98.5 L34 110.5 L96 99.5 M8 101 L34 113 L96 102 M8 103.500 L34 115.5 L96 104.5" fill="none" />
      </g>
      <path d="M8 96 L68 85 L96 97 L34 108z" fill={top} stroke={edge} strokeWidth=".5" />
      {/* the top sheet sits a little askew */}
      <path d="M13 92.500 L71 83.500 L97 93.500 L37 104z" fill={shade(color, 0.12)} stroke={edge} strokeWidth=".45" />
      <path d="M13 92.500 L71 83.500 L97 93.500 L37 104z" fill="url(#dkShadeV)" opacity=".28" />
      {/* glass paperweight */}
      <ellipse cx="57" cy="93" rx="13" ry="5.4" fill="#1d2a26" opacity=".3" />
      <path d="M44 91 a13 11 0 0 1 26 0 a13 5 0 0 1 -26 0z" fill="#9fc0b6" opacity=".55" />
      <path d="M44 91 a13 11 0 0 1 26 0 a13 5 0 0 1 -26 0z" fill="url(#dkGlassH)" />
      <circle cx="57" cy="89" r="3.4" fill="#b8402c" opacity=".8" /><circle cx="57" cy="89" r="1.4" fill="#f1d27a" />
      <path d="M48 87 q3 -5 8 -5.600" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity=".8" />
    </Art>
  )
}

// ---------- a copybook of hands ----------
export function CopybookArt({ family }: { family: string }) {
  return (
    <Art w={80}>
      <Ground cx={40} rx={30} />
      <g transform="rotate(-7 40 120)">
        <path d="M17 44 h48 a2 2 0 0 1 2 2 v74 h-52 v-74 a2 2 0 0 1 2 -2z" fill="#1c0f09" />
        <path d="M19 47 h46 v72 h-46z" fill="#f4ead2" />
        <path d="M14 42 h48 a2 2 0 0 1 2 2 v76 h-52 v-76 a2 2 0 0 1 2 -2z" fill="#5a1d1a" />
        <path d="M12 44 v76 h7 v-78 h-5 a2 2 0 0 0 -2 2z" fill="#3a0f0e" />
        <path d="M14 42 h48 a2 2 0 0 1 2 2 v76 h-52 v-76 a2 2 0 0 1 2 -2z" fill="url(#dkShadeV)" opacity=".5" />
        <rect x="22.500" y="46.500" width="38" height="69" fill="none" stroke="#d9b566" strokeWidth=".8" opacity=".85" />
        <rect x="27" y="62" width="29" height="30" rx="1" fill="#f6ecd2" stroke="#c9a85a" strokeWidth=".8" />
        <text x="41.500" y="84" textAnchor="middle" fontSize="19" style={{ fontFamily: family }} fill="#2e2118">Aa</text>
        <path d="M32 100 h19 M35 104 h13" stroke="#d9b566" strokeWidth=".8" opacity=".7" />
        <path d="M32 54 h19" stroke="#d9b566" strokeWidth=".8" opacity=".7" />
      </g>
    </Art>
  )
}

// ---------- cut glass inkwell with a hinged brass cap, full of the chosen ink ----------
export function InkwellArt({ color }: { color: string }) {
  const deep = shade(color, -0.35)
  return (
    <Art w={84}>
      <Ground cx={42} rx={36} ry={6} />
      {/* brass tray */}
      <path d="M6 114 h72 l-3 7 h-66z" fill="url(#dkBrassV)" stroke="#4d340c" strokeWidth=".5" />
      {/* glass body */}
      <path d="M17 78 q0 -5 5 -5 h40 q5 0 5 5 v34 q0 3 -3 3 h-44 q-3 0 -3 -3z" fill="#cfe2dc" opacity=".35" />
      <path d="M20 86 h44 v25 q0 2 -2 2 h-40 q-2 0 -2 -2z" fill={color} />
      <path d="M20 86 h44 v4 h-44z" fill={deep} opacity=".7" />
      <path d="M20 86 h44 v25 q0 2 -2 2 h-40 q-2 0 -2 -2z" fill="url(#dkShadeH)" opacity=".55" />
      <path d="M17 78 q0 -5 5 -5 h40 q5 0 5 5 v34 q0 3 -3 3 h-44 q-3 0 -3 -3z" fill="url(#dkGlassH)" stroke="#e8f4f0" strokeOpacity=".55" strokeWidth=".7" />
      {/* facets */}
      <path d="M28 74 v40 M56 74 v40" stroke="#fff" strokeWidth=".6" opacity=".35" />
      <path d="M21 78 v30" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".7" />
      <path d="M62 82 v24" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity=".3" />
      {/* collar and open well */}
      <path d="M28 73 v-7 h28 v7z" fill="url(#dkBrassH)" stroke="#4d340c" strokeWidth=".4" />
      <ellipse cx="42" cy="66" rx="14" ry="3.6" fill="url(#dkBrassH)" stroke="#4d340c" strokeWidth=".4" />
      <ellipse cx="42" cy="66" rx="10.500" ry="2.500" fill={deep} />
      <ellipse cx="39" cy="65.500" rx="4" ry=".8" fill="#fff" opacity=".45" />
      {/* hinged cap thrown back */}
      <path d="M56 66 q9 -3 12 -14 q2 -8 -3 -13 q-7 -1 -11 6 q-3 8 -1 20z" fill="url(#dkBrassR)" stroke="#4d340c" strokeWidth=".5" />
      <path d="M57 62 q7 -4 9 -12 q1 -6 -2 -9" fill="none" stroke="#fff3c4" strokeWidth="1" opacity=".6" />
      <circle cx="56.500" cy="66.500" r="1.800" fill="#f3dc96" stroke="#4d340c" strokeWidth=".4" />
      {/* a drop on the tray */}
      <ellipse cx="72" cy="116.500" rx="2.600" ry="1" fill={color} />
    </Art>
  )
}

// ---------- pen stand: quill in a pot, dip pen and pencil on the rest ----------
export function PensArt({ color }: { color: string }) {
  return (
    <Art w={118}>
      <Ground cx={60} rx={54} ry={6} />
      {/* quill */}
      <g>
        <path d="M92 104 C84 78 62 40 22 6" fill="none" stroke="#e9dfc6" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M84 84 C70 74 44 52 18 4 C34 10 62 26 78 54 C84 64 88 76 84 84z" fill="#f4eedd" stroke="#bfb294" strokeWidth=".5" />
        <path d="M84 84 C70 74 44 52 18 4 C30 22 54 50 84 84z" fill="#cfc5aa" opacity=".65" />
        <g stroke="#a59a7e" strokeWidth=".4" fill="none" opacity=".8">
          <path d="M30 14 l10 2 M36 22 l12 3 M42 30 l14 4 M49 39 l15 5 M56 48 l15 6 M63 57 l14 6 M70 66 l11 6" />
          <path d="M34 26 l-4 -8 M42 37 l-6 -9 M51 48 l-8 -10 M60 59 l-9 -10 M70 70 l-9 -9" />
        </g>
        <path d="M60 30 l5 -3 M70 44 l5 -2" stroke="#f4eedd" strokeWidth="1.2" />
      </g>
      {/* shot pot holding the quill */}
      <path d="M80 100 h24 l-2 20 h-20z" fill="url(#dkEbonyH)" />
      <ellipse cx="92" cy="100" rx="12" ry="3.2" fill="#3a302a" stroke="#0c0907" strokeWidth=".5" />
      <ellipse cx="92" cy="100" rx="9" ry="2.100" fill="#17110d" />
      <path d="M80 108 h24" stroke="url(#dkBrassH)" strokeWidth="2.2" />
      {/* brass pen rest */}
      <path d="M8 121 v-9 q0 -3 3 -3 q3 0 3 3 v3 h44 v-3 q0 -3 3 -3 q3 0 3 3 v9z" fill="url(#dkBrassV)" stroke="#4d340c" strokeWidth=".5" />
      {/* dip pen */}
      <g transform="rotate(-3 40 108)">
        <path d="M-2 106 q20 -3.400 46 -1.600 l0 4 q-26 1.800 -46 -1.400z" fill="url(#dkWoodV)" />
        <path d="M-2 106 q20 -3.400 46 -1.600" fill="none" stroke="#c98f5a" strokeWidth=".7" opacity=".7" />
        <rect x="44" y="104" width="9" height="4.600" rx="1" fill="url(#dkBrassV)" stroke="#4d340c" strokeWidth=".3" />
        <path d="M53 104.300 q10 0 17 2 q-7 2 -17 2z" fill="url(#dkSteel)" stroke="#3b4046" strokeWidth=".3" />
        <path d="M58 106.300 h11" stroke="#2c3035" strokeWidth=".4" />
        <path d="M66 105.600 l4.200 .7 l-4.200 .7z" fill={color} />
      </g>
      {/* pencil */}
      <g transform="rotate(2 36 116)">
        <path d="M2 113 h54 v4.400 h-54z" fill="#7a2a1c" />
        <path d="M2 113 h54 v1.500 h-54z" fill="#b5503a" />
        <path d="M56 113 l8 2.200 l-8 2.200z" fill="#e3c08f" />
        <path d="M61.500 114.500 l2.500 .7 l-2.500 .7z" fill="#3a3a3f" />
        <rect x="2" y="113" width="4" height="4.400" fill="url(#dkBrassV)" />
      </g>
    </Art>
  )
}

// ---------- rocker blotter ----------
export function BlotterArt({ color, spots = 0 }: { color: string; spots?: number }) {
  const dots = [[30, 115.500, 2.2], [52, 118, 3], [66, 114.500, 1.800], [42, 117.400, 1.500], [22, 111.800, 1.400], [74, 110.800, 1.600]]
  return (
    <Art w={96}>
      <Ground cx={48} rx={40} ry={5} />
      <g className="dk-rock">
        {/* turned knob */}
        <path d="M43 92 q-1 -5 -5 -8 q-3 -6 2 -10 q8 -4 16 0 q5 4 2 10 q-4 3 -5 8z" fill="url(#dkWoodH)" />
        <ellipse cx="48" cy="75" rx="7.500" ry="2.400" fill="#a66c40" opacity=".7" />
        {/* top plate */}
        <path d="M8 92 h80 a2 2 0 0 1 2 2 v5 h-84 v-5 a2 2 0 0 1 2 -2z" fill="url(#dkWoodV)" stroke="#1c0d06" strokeWidth=".5" />
        <path d="M10 93.500 h76" stroke="#d9a878" strokeWidth=".8" opacity=".6" />
        {/* rocker body and blotting paper */}
        <path d="M8 99 h80 q-8 21 -40 21 q-32 0 -40 -21z" fill="url(#dkWoodV)" stroke="#1c0d06" strokeWidth=".5" />
        <path d="M6 99 q8 23 42 23 q34 0 42 -23 l-2.600 0 q-8 19 -39.400 19 q-31.400 0 -39.400 -19z" fill="#f0d9cf" stroke="#bfa294" strokeWidth=".4" />
        {dots.slice(0, spots).map(([x, y, r], i) => <circle key={i} cx={x} cy={y + 2.2} r={r} fill={color} opacity=".75" />)}
        <circle cx="12" cy="96" r="1.500" fill="url(#dkBrassR)" /><circle cx="84" cy="96" r="1.500" fill="url(#dkBrassR)" />
      </g>
    </Art>
  )
}

// ---------- pounce pot ----------
export function PounceArt() {
  return (
    <Art w={60}>
      <Ground cx={30} rx={22} />
      <g className="dk-shake">
        <path d="M12 121 q-2 -8 4 -14 q4 -5 2 -12 q-3 -5 -5 -8 h34 q-2 3 -5 8 q-2 7 2 12 q6 6 4 14z" fill="url(#dkWoodH)" />
        <path d="M17.500 104 h25 M18 97 h24" stroke="#1c0d06" strokeWidth=".7" opacity=".7" />
        <path d="M17 105.200 h26" stroke="#d9a878" strokeWidth=".5" opacity=".5" />
        <ellipse cx="30" cy="87" rx="17" ry="4.600" fill="url(#dkWoodH)" stroke="#1c0d06" strokeWidth=".5" />
        <ellipse cx="30" cy="87.600" rx="13" ry="3.200" fill="#3a2012" />
        <g fill="#0e0603"><circle cx="24" cy="87" r=".9" /><circle cx="28" cy="88.600" r=".9" /><circle cx="32" cy="86.600" r=".9" /><circle cx="36" cy="88" r=".9" /><circle cx="29" cy="86" r=".8" /><circle cx="33.500" cy="89.200" r=".8" /></g>
      </g>
      <g className="dk-sand" fill="#e7d6a8"><circle cx="46" cy="118" r=".8" /><circle cx="49" cy="120" r=".6" /><circle cx="52" cy="118.600" r=".7" /><circle cx="44" cy="120.400" r=".6" /><circle cx="54" cy="120.600" r=".5" /></g>
    </Art>
  )
}

// ---------- keepsake box ----------
export function KeepsakeBoxArt({ count }: { count: number }) {
  return (
    <Art w={100}>
      <Ground cx={50} rx={44} ry={6} />
      {/* lid thrown back */}
      <path d="M12 92 L20 62 H84 L90 92z" fill="url(#dkWoodV)" stroke="#1c0d06" strokeWidth=".6" />
      <path d="M22 66 H82 L86 89 H17z" fill="#6d1f24" />
      <path d="M22 66 H82 L86 89 H17z" fill="url(#dkShadeV)" opacity=".5" />
      {/* what is inside */}
      <g transform="rotate(-9 40 90)">
        <rect x="26" y="68" width="30" height="36" fill="#f4ecd8" stroke="#b9a67c" strokeWidth=".5" />
        <rect x="29" y="71" width="24" height="24" fill="#7b6a52" />
        <path d="M29 95 l8 -10 l6 6 l5 -5 l5 9z" fill="#4a3d2e" /><circle cx="46" cy="77" r="2.600" fill="#c9b792" />
      </g>
      <g transform="rotate(12 70 90)" fill="none" strokeLinecap="round">
        <path d="M70 102 C70 88 72 78 74 66" stroke="#59703f" strokeWidth="1.200" />
        <g stroke="#7d5fa8" strokeWidth="2.600"><path d="M73 70 l-3 -1 M74 66 l3 -2 M72.500 75 l3 -1 M72 79 l-3 -1 M71.500 83 l3 -1" /></g>
        <path d="M70.500 92 q-6 -2 -8 -7 M70.300 96 q5 -2 7 -6" stroke="#59703f" strokeWidth="1" />
      </g>
      {/* box */}
      <path d="M8 92 h84 v26 q0 2 -2 2 h-80 q-2 0 -2 -2z" fill="url(#dkWoodV)" stroke="#1c0d06" strokeWidth=".6" />
      <path d="M10 95 h80" stroke="#d9a878" strokeWidth=".7" opacity=".55" />
      <path d="M8 92 h84 v4 h-84z" fill="#1c0d06" opacity=".35" />
      <path d="M14 100 h72 v14 h-72z" fill="none" stroke="#d9b566" strokeWidth=".6" opacity=".55" />
      <path d="M45 92 h10 v9 q-5 4 -10 0z" fill="url(#dkBrassV)" stroke="#4d340c" strokeWidth=".4" /><circle cx="50" cy="97" r="1.200" fill="#4d340c" />
      {count > 0 && <g><circle cx="86" cy="64" r="9" fill="#8c1f1f" stroke="#f3dc96" strokeWidth="1" /><text x="86" y="68.500" textAnchor="middle" fontSize="12" fill="#fff4e0" style={{ fontFamily: 'var(--font-type)' }}>{count}</text></g>}
    </Art>
  )
}

// ---------- letter rack with envelopes ----------
export function LetterRackArt({ color }: { color: string }) {
  const line = shade(color, -0.3)
  return (
    <Art w={104}>
      <Ground cx={52} rx={46} ry={6} />
      <g transform="rotate(-5 30 110)"><rect x="12" y="52" width="70" height="60" fill="#e6d8b8" stroke="#a8946a" strokeWidth=".5" /></g>
      <g transform="rotate(3 60 110)"><rect x="22" y="56" width="72" height="56" fill="#cdd6de" stroke="#8d99a4" strokeWidth=".5" /></g>
      {/* back rail */}
      <path d="M8 84 h88 v6 h-88z" fill="url(#dkBrassV)" opacity=".001" />
      {/* the chosen envelope, back showing */}
      <g transform="rotate(-2 52 110)">
        <rect x="14" y="64" width="76" height="50" rx="1" fill={color} stroke={line} strokeWidth=".6" />
        <path d="M14 64 L52 92 L90 64" fill={shade(color, 0.1)} stroke={line} strokeWidth=".7" strokeLinejoin="round" />
        <path d="M14 114 L42 88 M90 114 L62 88" stroke={line} strokeWidth=".5" opacity=".7" />
        <rect x="14" y="64" width="76" height="50" rx="1" fill="url(#dkShadeV)" opacity=".3" />
      </g>
      {/* rack: brass gallery in front */}
      <path d="M6 121 v-17 q0 -3 3 -3 t3 3 v8 h80 v-8 q0 -3 3 -3 t3 3 v17z" fill="url(#dkBrassV)" stroke="#4d340c" strokeWidth=".5" />
      <path d="M12 113.500 h80" stroke="#fff3c4" strokeWidth=".7" opacity=".6" />
      <circle cx="9" cy="99.500" r="2.600" fill="url(#dkBrassR)" stroke="#4d340c" strokeWidth=".4" /><circle cx="95" cy="99.500" r="2.600" fill="url(#dkBrassR)" stroke="#4d340c" strokeWidth=".4" />
    </Art>
  )
}

// ---------- stamp box ----------
export function StampBoxArt() {
  const perf = (x: number, y: number, c: string, k: number) => (
    <g key={k} transform={`translate(${x} ${y})`}>
      <rect width="17" height="21" fill="#f6efdc" stroke="#b9a67c" strokeWidth=".4" strokeDasharray="1.2 1" />
      <rect x="2.200" y="2.200" width="12.600" height="16.600" fill={c} />
      <ellipse cx="8.500" cy="10" rx="3.800" ry="4.800" fill="#f6efdc" opacity=".85" />
      <circle cx="8.500" cy="8.600" r="1.700" fill={c} /><path d="M5.600 13.500 q2.900 -3.400 5.800 0z" fill={c} />
    </g>
  )
  return (
    <Art w={92}>
      <Ground cx={46} rx={40} ry={6} />
      {/* sloped lid, open */}
      <path d="M14 96 L22 70 H76 L80 96z" fill="url(#dkWoodV)" stroke="#1c0d06" strokeWidth=".6" />
      <path d="M24 74 H74 L77 93 H18.500z" fill="#20372a" />
      <path d="M34 78 h30 v10 h-30z" fill="none" stroke="#d9b566" strokeWidth=".6" opacity=".7" />
      {/* a strip of stamps spilling out */}
      <g transform="rotate(-8 40 96)">{perf(26, 78, '#8c1f1f', 0)}{perf(43, 78, '#26384d', 1)}</g>
      <g transform="rotate(14 66 100)">{perf(58, 82, '#2f5d3a', 2)}</g>
      {/* box */}
      <path d="M10 96 h72 v22 q0 2 -2 2 h-68 q-2 0 -2 -2z" fill="url(#dkWoodV)" stroke="#1c0d06" strokeWidth=".6" />
      <path d="M10 96 h72 v3.500 h-72z" fill="#1c0d06" opacity=".4" />
      <path d="M12 100.500 h68" stroke="#d9a878" strokeWidth=".7" opacity=".5" />
      {/* inlay and escutcheon */}
      <path d="M16 104 h60 v12 h-60z" fill="none" stroke="#e8cf8c" strokeWidth=".7" opacity=".6" />
      <path d="M46 102 l4 5 l-4 5 l-4 -5z" fill="url(#dkBrassR)" stroke="#4d340c" strokeWidth=".4" />
      <path d="M54 121 l14 -3 l1 3z" fill="#f6efdc" opacity=".0" />
    </Art>
  )
}

// ---------- stick of sealing wax and brass seal ----------
export function WaxSealArt({ color }: { color: string }) {
  return (
    <Art w={100}>
      <Ground cx={50} rx={44} ry={5.500} />
      {/* seal: turned handle, brass matrix */}
      <path d="M67 60 q0 -9 9 -9 q9 0 9 9 q0 7 -4 12 q-2 5 0 12 q3 8 5 18 h-20 q2 -10 5 -18 q2 -7 0 -12 q-4 -5 -4 -12z" fill="url(#dkWoodH)" />
      <path d="M70.500 84 h11 M71 72 h10" stroke="#170a05" strokeWidth=".7" opacity=".7" />
      <path d="M71.500 58 q1 -4 4 -4.600" fill="none" stroke="#e7b98a" strokeWidth="1.300" strokeLinecap="round" opacity=".7" />
      <path d="M65 102 h22 l2 6 h-26z" fill="url(#dkBrassH)" stroke="#4d340c" strokeWidth=".4" />
      <path d="M62 108 h28 v10 q0 3 -3 3 h-22 q-3 0 -3 -3z" fill="url(#dkBrassH)" stroke="#4d340c" strokeWidth=".4" />
      <path d="M62 110.500 h28" stroke="#fff3c4" strokeWidth=".6" opacity=".6" />
      {/* wax stick lying in front, one end melted */}
      <g transform="rotate(-4 30 114)">
        <path d="M6 109 h44 q5 1 5 5 q0 4 -5 5 h-44 q-2 0 -2 -2 v-6 q0 -2 2 -2z" fill={color} />
        <path d="M6 109 h44 q5 1 5 5 q0 4 -5 5 h-44 q-2 0 -2 -2 v-6 q0 -2 2 -2z" fill="url(#dkShadeV)" opacity=".75" />
        <path d="M50 109 q7 0 8 4 q1 3 -2 5 q-2 2 -6 1z" fill={shade(color, -0.28)} />
        <path d="M8 111 h36" stroke="#fff" strokeWidth="1.100" strokeLinecap="round" opacity=".5" />
        <rect x="16" y="109" width="12" height="10" fill="#e8cf8c" opacity=".85" /><path d="M18 112 h8 M18 115.500 h8" stroke="#6b4a14" strokeWidth=".6" />
      </g>
      <ellipse cx="57" cy="119.500" rx="4.200" ry="1.500" fill={color} /><ellipse cx="55.800" cy="119" rx="1.500" ry=".5" fill="#fff" opacity=".45" />
    </Art>
  )
}

// ---------- pocket watch on its stand, telling the real local time ----------
export function useNow(tickMs = 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), tickMs)
    return () => clearInterval(id)
  }, [tickMs])
  return now
}
export function WatchArt({ now }: { now: Date }) {
  const s = now.getSeconds(), m = now.getMinutes() + s / 60, h = (now.getHours() % 12) + m / 60
  const cx = 42, cy = 70
  const hand = (deg: number, len: number, w: number, color: string, tail = 0) => (
    <line x1={cx} y1={cy + tail} x2={cx} y2={cy - len} stroke={color} strokeWidth={w} strokeLinecap="round" transform={`rotate(${deg} ${cx} ${cy})`} />
  )
  return (
    <Art w={84}>
      <Ground cx={42} rx={30} />
      {/* stand */}
      <path d="M20 121 q0 -6 8 -7 h28 q8 1 8 7z" fill="url(#dkWoodV)" stroke="#1c0d06" strokeWidth=".5" />
      <path d="M66 114 C76 96 76 44 60 26 C54 20 46 20 43 26" fill="none" stroke="url(#dkBrassV)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="43" cy="27" r="2.200" fill="url(#dkBrassR)" />
      {/* bow and crown */}
      <ellipse cx="42" cy="33" rx="5.500" ry="6" fill="none" stroke="url(#dkBrassV)" strokeWidth="2.200" />
      <rect x="39" y="38" width="6" height="6" rx="1.200" fill="url(#dkBrassH)" stroke="#4d340c" strokeWidth=".4" />
      {/* case */}
      <circle cx={cx} cy={cy} r="28" fill="url(#dkBrassR)" stroke="#4d340c" strokeWidth=".6" />
      <circle cx={cx} cy={cy} r="24.500" fill="#6b4a14" />
      <circle cx={cx} cy={cy} r="23.500" fill="url(#dkDial)" />
      <g stroke="#2e2118">
        {Array.from({ length: 60 }, (_, i) => i % 5 ? (
          <line key={i} x1={cx} y1={cy - 22.500} x2={cx} y2={cy - 21.300} strokeWidth=".35" transform={`rotate(${i * 6} ${cx} ${cy})`} />
        ) : (
          <line key={i} x1={cx} y1={cy - 22.500} x2={cx} y2={cy - (i % 15 ? 18.500 : 16.500)} strokeWidth={i % 15 ? 1 : 1.700} transform={`rotate(${i * 6} ${cx} ${cy})`} />
        ))}
      </g>
      <circle cx={cx} cy={cy + 11} r="5" fill="none" stroke="#2e2118" strokeWidth=".4" opacity=".7" />
      {hand(h * 30, 12, 2.200, '#1c2b44')}
      {hand(m * 6, 19, 1.500, '#1c2b44')}
      <g className="dk-second">{hand(s * 6, 20.500, .6, '#8c1f1f', 5)}</g>
      <circle cx={cx} cy={cy} r="1.800" fill="url(#dkBrassR)" stroke="#4d340c" strokeWidth=".3" />
      {/* crystal */}
      <path d="M24 60 a21 21 0 0 1 26 -11" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" opacity=".5" />
      <circle cx={cx} cy={cy} r="23.500" fill="url(#dkShadeV)" opacity=".16" />
    </Art>
  )
}

// ---------- things lying on the desk top, seen from above ----------
export function LetterBundleArt() {
  return (
    <svg className="dk-flat" viewBox="0 0 130 104" aria-hidden="true" focusable="false">
      <g transform="rotate(-8 65 52)">
        <rect x="20" y="24" width="92" height="60" fill="#d9c9a4" stroke="#a48f63" strokeWidth=".6" />
        <rect x="16" y="20" width="92" height="60" fill="#e9dcbd" stroke="#a48f63" strokeWidth=".6" transform="rotate(3 62 50)" />
        <rect x="18" y="18" width="92" height="60" fill="#f1e6cb" stroke="#a48f63" strokeWidth=".6" />
        <path d="M18 18 L64 50 L110 18" fill="none" stroke="#b8a57c" strokeWidth=".7" />
        <path d="M24 60 q14 -3 30 0 M24 66 q10 -2 22 0" stroke="#5e3b1c" strokeWidth=".7" fill="none" opacity=".55" />
        <rect x="90" y="22" width="14" height="17" fill="#8c1f1f" opacity=".8" /><circle cx="88" cy="34" r="9" fill="none" stroke="#2e2118" strokeWidth=".6" opacity=".5" />
        <rect x="18" y="18" width="92" height="60" fill="url(#dkShadeV)" opacity=".22" />
        {/* ribbon */}
        <path d="M58 15 h9 v67 h-9z" fill="#27496b" /><path d="M58 15 h3 v67 h-3z" fill="#3f6a94" />
        <path d="M14 44 h100 v8 h-100z" fill="#27496b" /><path d="M14 44 h100 v2.600 h-100z" fill="#3f6a94" />
        <path d="M62 48 q-18 -20 -22 -6 q-2 10 22 6z M62 48 q18 -20 22 -6 q2 10 -22 6z" fill="#2f5a84" stroke="#18304a" strokeWidth=".6" />
        <path d="M62 48 q-8 12 -12 22 l5 -2 l2 5 q5 -12 5 -25z M62 48 q8 12 13 20 l-6 -1 l-1 6 q-6 -12 -6 -25z" fill="#27496b" stroke="#18304a" strokeWidth=".5" />
        <ellipse cx="62" cy="48" rx="4.200" ry="3.600" fill="#3f6a94" stroke="#18304a" strokeWidth=".5" />
      </g>
    </svg>
  )
}

export function SpectaclesArt() {
  return (
    <svg className="dk-flat" viewBox="0 0 130 70" aria-hidden="true" focusable="false">
      <g transform="rotate(7 65 35)" fill="none">
        <path d="M22 30 C8 20 4 44 16 62 M108 30 C122 20 126 44 114 62" stroke="#8c6420" strokeWidth="1.600" strokeLinecap="round" />
        <ellipse cx="42" cy="32" rx="20" ry="15" fill="#dbeae6" fillOpacity=".2" stroke="url(#dkBrassV)" strokeWidth="2.400" />
        <ellipse cx="88" cy="32" rx="20" ry="15" fill="#dbeae6" fillOpacity=".2" stroke="url(#dkBrassV)" strokeWidth="2.400" />
        <path d="M62 30 q3 -7 6 0" stroke="url(#dkBrassV)" strokeWidth="2.400" />
        <path d="M29 26 q5 -6 12 -6 M75 26 q5 -6 12 -6" stroke="#fff" strokeWidth="1.800" strokeLinecap="round" opacity=".6" />
      </g>
    </svg>
  )
}

export function LetterOpenerArt() {
  return (
    <svg className="dk-flat" viewBox="0 0 130 34" aria-hidden="true" focusable="false">
      <g transform="rotate(-4 65 17)">
        <path d="M44 12 L124 16 L44 22z" fill="url(#dkSteel)" stroke="#474d53" strokeWidth=".4" />
        <path d="M46 17 L120 16.400" stroke="#fff" strokeWidth=".7" opacity=".7" />
        <path d="M40 9 h5 v16 h-5z" fill="url(#dkBrassV)" stroke="#4d340c" strokeWidth=".4" />
        <path d="M6 13 q16 -5 34 -2 v12 q-18 3 -34 -2 q-3 -4 0 -8z" fill="#efe6d0" stroke="#a89a78" strokeWidth=".5" />
        <path d="M8 15 q14 -3 30 -1.500" fill="none" stroke="#fff" strokeWidth="1.200" opacity=".8" />
        <path d="M12 20 h24 M16 17.500 h18" stroke="#b9ab88" strokeWidth=".4" />
      </g>
    </svg>
  )
}
