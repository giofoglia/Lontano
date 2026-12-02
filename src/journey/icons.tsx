// Engraving-style transport silhouettes. All drawn facing right on a 64x48 canvas, in currentColor.
import type { CSSProperties } from 'react'

export interface IconProps { size?: number; className?: string; style?: CSSProperties; title?: string }

function Svg({ size = 32, className, style, title, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 64 48" width={size * (64 / 48)} height={size} className={className} style={style}
      fill="currentColor" stroke="none" role="img" aria-hidden={title ? undefined : true} aria-label={title}>
      {children}
    </svg>
  )
}

const hair = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

export function WalkerIcon(p: IconProps) {
  return (
    <Svg {...p}>
      {/* hat and head */}
      <path d="M26.5 9.2h13.2c.6 0 .6 1.2 0 1.2H26.5c-.6 0-.6-1.2 0-1.2z" />
      <path d="M29.5 9.4c-.4-4.6 1.2-6.4 3.7-6.4s4 1.800 3.600 6.400z" />
      <circle cx="33.200" cy="12.800" r="3.100" />
      {/* cloak / torso */}
      <path d="M29.6 16.200c2.200-1 5-1 7 .200l2.200 6.800.6 7.400-10.800.4-.600-7.600z" />
      {/* satchel */}
      <path d="M24.800 22.600l5.400-1.200 1.200 6.400-5.600 1.200z" />
      <path {...hair} strokeWidth="1" d="M36.200 16.600L27.600 22" />
      {/* arm to staff */}
      <path d="M36.600 17.400l8.400 6.200-1.400 1.900-8.600-4.900z" />
      <path {...hair} strokeWidth="1.500" d="M44.800 15.500L47.600 45" />
      {/* legs */}
      <path d="M33.800 29.600l4.800-.4 5.600 13.400 3.200.9v1.700h-5.600L36 33.500z" />
      <path d="M29 30.200l5.200.2-3.600 8.200-5.400 5.400 1.200 1.200h-5.200l-.4-1.900 5.600-5.300z" />
    </Svg>
  )
}

export function HorseIcon(p: IconProps) {
  return (
    <Svg {...p}>
      {/* horse body, neck and head */}
      <path d="M11.500 22.500c1.500-3.200 5-4.500 9.500-4.500h12c3.500 0 6-1.500 7.500-4.500l2.800-5.800c.8-1.700 2.200-2.500 3.700-2.300l.6-2.400 1.800 2.900c2.200 1.200 3.600 3.200 4.600 5.600l2.600 4.200c.5.900.2 1.700-.6 2.100l-1.800.8c-.8.300-1.500.1-2-.5l-2.200-2.400-3.700-.6-1.500 3.100c.6 4.200-.4 7.800-3 10.600l-2.300 1.500H23l-6.500-1.300c-3-1.200-4.800-3.400-5-6.500z" />
      {/* tail */}
      <path d="M12.500 21c-3.500.5-6 2.800-7.500 6.500-1 2.700-2.300 4.300-4 5 3 .6 5.600-.6 7.400-3.200 1.400-2.200 2.900-3.600 4.900-4.400z" />
      {/* front legs (galloping) */}
      <path d="M38.500 27.500l8.500 3.500 5.500-1.500.8 2.200-6.300 3.300-11-3.500z" />
      <path d="M52.800 29.300l3.200.4-.6 3.300-2.400-.6z" />
      <path d="M34 28.500l4 1.500 1.500 8 4.500 4.500-1.700 1.900-6-4.900z" />
      <path d="M42.300 42.300l3 .9-1 2.600-3.200-1.400z" />
      {/* hind legs */}
      <path d="M17 26l6 2.500-4.500 6.500 1.500 8.500-2.600.5-3.400-9z" />
      <path d="M17.400 43.800l3.200-.5.8 2.500h-3.800z" />
      <path d="M13 25.500l5 3-7.500 5-5 6.500-2.200-1.500 4.200-8z" />
      <path d="M3.200 38.700l2.300 1.700-1.900 2.500-2.400-1.900z" />
      {/* rider: postilion with hat and horn */}
      <path d="M24.500 18.500c-.5-4.500.5-8 3-10.500l4.500.5c1.500 2.500 2 5.500 1.500 9l-1 2.500 3.500 6-2.300 1.300-5.200-6.300z" />
      <circle cx="30.200" cy="5.200" r="2.900" />
      <path d="M26.300 3.300h8.200c.5 0 .5 1 0 1h-8.200c-.5 0-.5-1 0-1z" />
      <path d="M28.200 3.500c0-2.300.9-3.200 2.300-3.200s2.300.9 2.300 3.200z" />
      <path d="M30.500 10.500l8 3.200-.7 1.800-8.300-2.200z" />
      {/* reins */}
      <path {...hair} strokeWidth=".7" d="M38.300 14.300l7.200-3.300" />
    </Svg>
  )
}

export function CoachIcon(p: IconProps) {
  return (
    <Svg {...p}>
      {/* body of the coach */}
      <path d="M5 13.500c0-1.400 1-2.300 2.300-2.300h21.400c1.300 0 2.300.9 2.300 2.300v10.300c0 4.500-2.300 7.700-6 7.700H11c-3.700 0-6-3.200-6-7.700z" />
      {/* windows (cut out with paper colour via evenodd) */}
      <path fill="var(--icon-paper, #f1e6cf)" d="M8 14.200h5.500v6H8zM15.300 14.200h5.500v6h-5.500zM22.600 14.200H28v6h-5.400z" />
      {/* roof with luggage */}
      <path d="M3.500 9.200h29c.7 0 .7 1.600 0 1.600h-29c-.7 0-.7-1.600 0-1.600z" />
      <path d="M8 5h7v3.800H8zM16.500 6h9v2.800h-9z" />
      {/* driver's box and coachman */}
      <path d="M31 18h6.500l1.500 8h-8z" />
      <path d="M32.800 9.500c1.800-.9 3.800-.6 5.200.8l1.200 6.700-6 .9z" />
      <circle cx="35.600" cy="6.300" r="2.500" />
      <path d="M32.300 4.600h6.800c.5 0 .5 1 0 1h-6.800c-.5 0-.5-1 0-1zM33.900 4.700c0-2.700 3.600-2.700 3.600 0z" />
      <path {...hair} strokeWidth=".7" d="M38 11.500l10.500 5.500" />
      <path {...hair} strokeWidth=".8" d="M38.500 10.500L46 3.500" />
      {/* wheels */}
      <g {...hair} strokeWidth="1.600">
        <circle cx="11" cy="35.500" r="8" />
        <circle cx="29" cy="37.500" r="6" />
      </g>
      <g {...hair} strokeWidth=".8">
        <path d="M11 27.500v16M3 35.500h16M5.300 29.800l11.400 11.400M16.700 29.800L5.300 41.200" />
        <path d="M29 31.500v12M23 37.500h12M24.800 33.300l8.400 8.400M33.200 33.300l-8.400 8.400" />
      </g>
      <circle cx="11" cy="35.500" r="1.600" /><circle cx="29" cy="37.500" r="1.400" />
      <path {...hair} strokeWidth="1" d="M33 30h10" />
      {/* horse */}
      <path d="M41.500 22c.8-2 2.600-2.800 5-2.800h6c1.600 0 2.800-.8 3.500-2.300l1.300-3c.4-.9 1.100-1.300 1.900-1.200l.3-1.300 1 1.600c1.100.6 1.800 1.600 2.300 2.900l1 1.900c.3.500.1.900-.3 1.100l-.9.400c-.4.200-.8.100-1-.2l-1.100-1.300-1.800-.3-.8 1.600c.3 2.200-.2 4-1.500 5.500l-1.200.8h-8.500l-3.200-.7c-1.500-.6-2.200-1.300-2-2.700z" />
      <path d="M42 21.500c-1.800.3-3 1.500-3.800 3.400-.5 1.400-1.100 2.200-2 2.600 1.500.3 2.800-.3 3.700-1.700.7-1.100 1.500-1.800 2.500-2.200z" />
      <path d="M54.500 25l4.500 2 3-.8.5 1.300-3.500 1.800-5.500-2zM52.500 25.500l2 .8.8 7.200 2 2.500-1.200 1-3-3.500zM44.500 24.500l3 1.300-2.300 4.700.8 6.500h-1.700l-1.800-6.500zM42.500 24l2.500 1.500-3.800 3.500-2.500 5-1.400-.9 2.200-5.600z" />
    </Svg>
  )
}

export function LocomotiveIcon(p: IconProps) {
  return (
    <Svg {...p}>
      {/* cab */}
      <path d="M6 12h15v19H6z" />
      <path d="M4 9.500h19c.7 0 .7 2.500 0 2.500H4c-.7 0-.7-2.500 0-2.500z" />
      <path fill="var(--icon-paper, #f1e6cf)" d="M9 15h9v6.500H9z" />
      {/* boiler */}
      <path d="M21 17.500h29c2 0 3.500 1.500 3.500 3.500v10H21z" />
      {/* domes and funnel */}
      <path d="M28 17.800c0-4.400 6-4.400 6 0zM38 17.800c0-3.200 4.500-3.200 4.500 0z" />
      <path d="M45 18l-1.500-10h7L49 18z" />
      <path d="M42.500 6h9c.7 0 .7 2.200 0 2.200h-9c-.7 0-.7-2.200 0-2.200z" />
      {/* lamp and buffer */}
      <path d="M53.500 20h3v3.500h-3zM53 28h5.500v2H53z" />
      {/* frame and cowcatcher */}
      <path d="M4 30.500h51v3H4z" />
      <path d="M54 33l8.500 8.500H52z" />
      {/* wheels */}
      <g {...hair} strokeWidth="1.800">
        <circle cx="13" cy="37.500" r="6.500" />
        <circle cx="28" cy="37.500" r="6.500" />
      </g>
      <g {...hair} strokeWidth="1.400">
        <circle cx="41" cy="40" r="4" />
        <circle cx="50" cy="40" r="4" />
      </g>
      <g {...hair} strokeWidth=".8">
        <path d="M13 31v13M6.500 37.500h13M8.400 32.900l9.200 9.200M17.600 32.900l-9.200 9.200M28 31v13M21.500 37.500h13M23.400 32.900l9.200 9.200M32.600 32.900l-9.200 9.200" />
      </g>
      <circle cx="13" cy="37.500" r="1.700" /><circle cx="28" cy="37.500" r="1.700" /><circle cx="41" cy="40" r="1.200" /><circle cx="50" cy="40" r="1.200" />
      {/* connecting rod */}
      <path {...hair} strokeWidth="1.500" d="M13 40.500h15l12-2" />
    </Svg>
  )
}

export function SailIcon(p: IconProps) {
  return (
    <Svg {...p}>
      {/* hull */}
      <path d="M5 34.500h4.500l1.500 2h36l5-3.500h9l-5 8.500c-.8 1.300-2 2-3.500 2H13c-2 0-3.500-1-4.500-2.700z" />
      <path d="M5 34.500l-2.500-4 6 1.500.5 2.500z" />
      {/* masts */}
      <path {...hair} strokeWidth="1.100" d="M17 36V7M31 36V3M44 36V8" />
      {/* bowsprit and rigging */}
      <path {...hair} strokeWidth=".9" d="M52 33.500L63 27" />
      <path {...hair} strokeWidth=".5" d="M44 9l18.500 18M31 4L5 33M31 4l13 5M17 8l14-4" />
      {/* square sails, bellied by the wind */}
      <path d="M12.500 10c3.200.9 6.800.9 10 0 1 3.300 1 6.200 0 9-3.200-.9-6.800-.9-10 0 1-2.800 1-5.700 0-9zM11.500 20.500c3.800 1 8.200 1 12 0 1.200 4 1.200 7.500 0 11-3.800-1-8.200-1-12 0 1.200-3.500 1.200-7 0-11z" />
      <path d="M26 5.500c3.300.8 7 .8 10.300 0 .9 2.700.9 5 0 7.300-3.300-.8-7-.8-10.300 0 .9-2.300.9-4.600 0-7.300zM25 14c3.900 1 8.400 1 12.300 0 1.100 3.200 1.100 6 0 8.800-3.900-1-8.400-1-12.300 0 1.100-2.800 1.100-5.600 0-8.800zM24.300 24c4.300 1.100 9.300 1.100 13.600 0 1.200 3.200 1.200 6 0 8.800-4.300-1.100-9.300-1.100-13.600 0 1.200-2.800 1.200-5.600 0-8.800z" />
      <path d="M39.800 11c2.800.8 5.800.8 8.600 0 .9 3 .9 5.600 0 8.200-2.800-.8-5.800-.8-8.600 0 .9-2.600.9-5.200 0-8.200zM39 20.500c3.300.9 7 .9 10.300 0 1.100 3.700 1.100 7 0 10.300-3.300-.9-7-.9-10.300 0 1.100-3.300 1.100-6.600 0-10.300z" />
      {/* jib */}
      <path d="M50 12.500L61.500 27l-11 3.500c1-6 .8-12-.5-18z" />
      {/* pennant */}
      <path d="M31 1.500l6 1.300-6 1.300z" />
    </Svg>
  )
}

export function SteamerIcon(p: IconProps) {
  return (
    <Svg {...p}>
      {/* hull */}
      <path d="M2 30h60l-5.500 11c-.6 1.300-1.800 2-3.200 2H10.500c-1.500 0-2.700-.8-3.400-2z" />
      <path fill="var(--icon-paper, #f1e6cf)" d="M6 33.500h51.500l-.6 1.200H6.600z" />
      {/* superstructure */}
      <path d="M13 24.500h36V30H13zM18 20h24v4.500H18z" />
      <path fill="var(--icon-paper, #f1e6cf)" d="M16 26.300h2.200v2H16zM20.500 26.300h2.200v2h-2.200zM25 26.300h2.200v2H25zM29.500 26.300h2.200v2h-2.200zM34 26.300h2.200v2H34zM38.500 26.300h2.200v2h-2.200zM43 26.300h2.200v2H43z" />
      {/* funnels, raked */}
      <path d="M23.500 20l-1.500-12h6l1.500 12zM33.500 20L32 8h6l1.500 12z" />
      <path fill="var(--icon-paper, #f1e6cf)" d="M22.300 10.500h6l.2 1.800h-6zM32.300 10.500h6l.2 1.800h-6z" />
      {/* masts and rigging */}
      <path {...hair} strokeWidth="1" d="M9 30V7M54 30V10" />
      <path {...hair} strokeWidth=".5" d="M9 8l13 12M54 11L42 21M9 8L3 30M54 11l7.500 19" />
      <path d="M9 6.500l-5.500 1.200L9 9z" />
      {/* bridge */}
      <path d="M42 17.500h5V20h-5z" />
    </Svg>
  )
}

export function PigeonIcon(p: IconProps) {
  return (
    <Svg {...p}>
      {/* body */}
      <path d="M12 27c4-4.500 10-6.500 17-6 4.500.3 8.500-.5 11.500-3 2.200-1.800 5-2.300 7.300-1.300 1.800.8 3 2.300 3.400 4.100l5.300 1.700-5.200 1.200c-.4 3.500-2.300 6.500-5.500 8.500-4 2.500-9 3.300-14.500 2.300l-9-2.500L5 34.500l3-4.500-6-.5z" />
      {/* far wing (up) */}
      <path d="M27 21.500c-2.500-6-2-12 1.500-18.500 1.500 4 3.800 7 7 9.500 2.500 2 4 4.500 4.300 7.300z" opacity=".75" />
      {/* near wing (up, forward) */}
      <path d="M22 23c-4.500-5.500-6.500-11.500-5.500-18.500 3 3.500 6.500 6 10.800 7.800 4.200 1.700 7 4.700 8.200 8.700l-4 4.500z" />
      {/* eye */}
      <circle cx="46.300" cy="20" r=".9" fill="var(--icon-paper, #f1e6cf)" />
      {/* message capsule on leg */}
      <path d="M30 34.500l1.500 4.500h2.500l-1-4z" />
      <path {...hair} strokeWidth=".8" d="M24 34l-1 4.500" />
    </Svg>
  )
}

export function BiplaneIcon(p: IconProps) {
  return (
    <Svg {...p}>
      {/* fuselage */}
      <path d="M4 23.500l6-1.500h34c4.500 0 8 1.500 10 4l1 2.500-1.500 2c-2 1.500-5 2.500-9 2.500H26l-16-4z" />
      {/* tail fin and plane */}
      <path d="M3 24l-1.500-9.500h4.500l6 8zM1 23.500h11v1.800H1z" />
      {/* upper and lower wings (side view, slightly from above) */}
      <path d="M24 9.500h26c1.500 0 1.500 3 0 3H24c-1.500 0-1.500-3 0-3zM27 28.500h22c1.500 0 1.500 3 0 3H27c-1.500 0-1.500-3 0-3z" />
      {/* struts and wires */}
      <path {...hair} strokeWidth="1" d="M29 12.500v16M46 12.500v16M37 12.500l-1.500 9.500" />
      <path {...hair} strokeWidth=".5" d="M29 12.500l17 16M46 12.500l-17 16" />
      {/* cockpit and pilot */}
      <circle cx="32" cy="19.800" r="2.300" />
      <path {...hair} strokeWidth=".7" d="M30 19.500l-5 1.500" />
      {/* engine cowl and propeller */}
      <path d="M54 23.500h3.500v6H54z" />
      <path className="lj-prop" d="M58.500 12c1.200 0 1.800 6 1.200 14.500.6 8.500 0 14.500-1.200 14.500s-1.800-6-1.200-14.500c-.6-8.500 0-14.500 1.200-14.500z" opacity=".8" />
      <circle cx="58.500" cy="26.500" r="1.700" />
      {/* undercarriage */}
      <path {...hair} strokeWidth="1" d="M40 32l-2 8M46 32l-3 8" />
      <circle cx="40.500" cy="41" r="3.200" />
      <circle cx="40.500" cy="41" r="1.100" fill="var(--icon-paper, #f1e6cf)" />
      <path {...hair} strokeWidth=".9" d="M5 27l-2 4" />
    </Svg>
  )
}
