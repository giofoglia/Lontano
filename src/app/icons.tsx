/* Thin line icons for the app shell and the mailbox. 24 unit grid, stroke only, inherit colour. */
import type { SVGProps } from 'react'

const base = (p: SVGProps<SVGSVGElement>): SVGProps<SVGSVGElement> =>
  ({ viewBox: '0 0 24 24', width: 24, height: 24, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false, ...p })

export const IconMail = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><rect x="3" y="6" width="18" height="13" rx="1.5" /><path d="m3.5 7 8.5 6.5L20.5 7" /></svg>)
export const IconFriends = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><circle cx="9" cy="8.5" r="3.2" /><circle cx="16.5" cy="9.5" r="2.6" /><path d="M3.5 19c.6-3.4 2.8-5.2 5.5-5.2s4.9 1.8 5.5 5.2M15 19.2c.3-2.4 1.6-4 3.5-4 1.2 0 2.2.6 2.9 1.7" /></svg>)
export const IconOffice = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M3 20h18M5 20V9l7-5 7 5v11" /><circle cx="12" cy="11" r="2.6" strokeWidth="1.4" /><path d="M12 9.6V11l1 .8M9.5 20v-4h5v4" strokeWidth="1.4" /></svg>)
export const IconQuill = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M20 4c-6 .5-10.5 3.5-12.5 9.5L6 19.5M20 4c.3 5.5-2.5 9.5-8 11.5l-2.5-2" /><path d="M13 9.5 9.5 13" strokeWidth="1.4" /></svg>)
export const IconSeal = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="7.5" /><circle cx="12" cy="12" r="3.5" strokeWidth="1.2" /></svg>)
export const IconOpen = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M4 10.5 12 4l8 6.5V20H4z" /><path d="m4 11 8 5.5L20 11" strokeWidth="1.4" /></svg>)
export const IconSent = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M4 12 20 5l-4 15-5-6z" /><path d="m11 14 9-9" strokeWidth="1.3" /></svg>)
export const IconBack = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M14.5 5.5 8 12l6.5 6.5" /></svg>)

/* Plain white envelope shown for letters that must stay a surprise (sealed or still travelling). */
export function PlainEnvelope({ travelling }: { travelling?: boolean }) {
  return (
    <svg className="plain-env" viewBox="0 0 104 72" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="102" height="70" rx="2" fill="#fbf8f1" stroke="#d9d0bd" />
      {travelling
        ? <>
            <path d="M12 38h34M12 45h44M12 52h28" stroke="#1e2a22" strokeWidth="1.2" strokeLinecap="round" opacity=".55" />
            <path d="M12 28q8-4 16 0t16 0" fill="none" stroke="#1e2a22" strokeWidth="1.1" opacity=".55" />
            <rect x="78" y="7" width="18" height="22" fill="none" stroke="#d9d0bd" strokeDasharray="1.6 1.6" />
          </>
        : <>
            <path d="M1 1 52 40 103 1" fill="#f3eee2" stroke="#d9d0bd" strokeLinejoin="round" />
            <path d="M1 71 40 36M103 71 64 36" fill="none" stroke="#e6dfcf" />
            <g transform="translate(52 42)" opacity=".5" fill="none" stroke="#1e2a22" strokeWidth=".9"><circle r="9" /><circle r="6.5" /></g>
          </>}
    </svg>)
}
export const IconMap = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z M9 4v13.5M15 6.5V20" /></svg>)
export const IconFlag = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M6 21V4h11l-2 4 2 4H6" /></svg>)
export const IconHome = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M4 11 12 4l8 7v9H4z M10 20v-5h4v5" /></svg>)
export const IconFwd = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M9.5 5.5 16 12l-6.5 6.5" strokeWidth="1.8" /></svg>)
